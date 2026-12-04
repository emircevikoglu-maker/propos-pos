import { describe, it, expect } from "vitest";
import { addPerson, removePerson, renamePerson, moveLine, billBreakdown, applyPersonPayment, mergePeople, tablePeople, MAX_PEOPLE } from "../../src/utils/people";
import { mergeIntoItems } from "../../src/utils/productOptions";

const L = (id, price, qty, personId, extra = {}) => ({ id, productId: `p-${price}`, name: `Ürün ${price}`, price, qty, note: "", optionKey: "", ...(personId ? { personId } : {}), ...extra });
const base = () => ({ id: "t1", name: "Masa 1", items: [], people: [], discount: 0, paidAmount: 0 });

describe("kişiye göre hesap", () => {
  it("kişi ekler, boş adı Kişi n yapar, sınırı korur", () => {
    let { table, person } = addPerson(base(), "Ahmet", "a");
    expect(person).toEqual({ id: "a", name: "Ahmet", paidAmount: 0 });
    ({ table, person } = addPerson(table, "  ", "b"));
    expect(person.name).toBe("Kişi 2");
    let t = base();
    for (let i = 0; i < MAX_PEOPLE; i++) t = addPerson(t, `K${i}`, `k${i}`).table;
    expect(addPerson(t, "fazla").person).toBe(null);
  });

  it("ayrı kişilerin aynı ürünü ayrı satır kalır", () => {
    let items = mergeIntoItems([], L("1", 90, 1, "a"));
    items = mergeIntoItems(items, L("2", 90, 1, "b"));
    items = mergeIntoItems(items, L("3", 90, 1, "a"));
    expect(items.map((i) => [i.personId, i.qty])).toEqual([["a", 2], ["b", 1]]);
  });

  it("eşit bölme değil: herkes kendi ürününü öder", () => {
    const t = { ...base(), people: [{ id: "a", name: "Ahmet" }, { id: "m", name: "Mahmut" }], items: [L("1", 120, 1, "a"), L("2", 90, 1, "m")] };
    const b = billBreakdown(t);
    expect(b.people.map((p) => p.due)).toEqual([120, 90]);
    expect(b.remaining).toBe(210);
  });

  it("ortak satır isteğe göre eşit paylaşılır; kapalıyken ayrı kalır", () => {
    const t = { ...base(), people: [{ id: "a", name: "A" }, { id: "m", name: "M" }], items: [L("1", 100, 1, "a"), L("2", 60, 1)] };
    expect(billBreakdown(t).people.map((p) => p.due)).toEqual([130, 30]);
    const off = billBreakdown(t, { shareCommon: false });
    expect(off.people.map((p) => p.due)).toEqual([100, 0]);
    expect(off.common.due).toBe(60);
  });

  it("indirim orantılı dağılır, ödenen düşülür, toplam kalanı aşmaz", () => {
    let t = { ...base(), discount: 20, people: [{ id: "a", name: "A" }, { id: "m", name: "M" }], items: [L("1", 150, 1, "a"), L("2", 50, 1, "m")] };
    expect(billBreakdown(t).people.map((p) => p.due)).toEqual([135, 45]);
    t = applyPersonPayment(t, "m", 45);
    expect(t.paidAmount).toBe(45);
    const b = billBreakdown(t);
    expect(b.people.map((p) => p.due)).toEqual([135, 0]);
    expect(b.remaining).toBe(135);
  });

  it("kişiye bağlı olmayan kısmi ödeme önce ortaktan düşer", () => {
    const t = { ...base(), paidAmount: 40, people: [{ id: "a", name: "A" }], items: [L("1", 100, 1, "a"), L("2", 60, 1)] };
    const b = billBreakdown(t, { shareCommon: false });
    expect(b.common.due).toBe(20);
    expect(b.people[0].due).toBe(100);
  });

  it("satırın bir kısmını taşır, gönderilmiş adedi korur, ikizle birleşir", () => {
    const items = [L("x", 90, 3, undefined, { sentQty: 2 }), L("y", 90, 1, "a", { sentQty: 1 })];
    let n = 0;
    const out = moveLine(items, "x", "a", 2, () => `new${++n}`);
    const rest = out.find((i) => !i.personId);
    const a = out.find((i) => i.personId === "a");
    expect(rest.qty).toBe(1);
    expect(rest.sentQty).toBe(1);
    expect(a.qty).toBe(3);
    expect(a.sentQty).toBe(2);
    expect(out.reduce((s, i) => s + i.qty, 0)).toBe(4);
    expect(out.reduce((s, i) => s + (i.sentQty || 0), 0)).toBe(3);
  });

  it("Ortak'a geri taşır; aynı kişiye taşımak değişiklik yapmaz", () => {
    const items = [L("x", 90, 1, "a")];
    expect(moveLine(items, "x", "a")).toBe(items);
    expect(moveLine(items, "x", "")[0].personId).toBeUndefined();
  });

  it("kişi silinince satırları Ortak'a döner; ödeme almış kişi silinmez", () => {
    const t = { ...base(), people: [{ id: "a", name: "A" }], items: [L("1", 90, 1, "a"), L("2", 90, 1)] };
    const r = removePerson(t, "a");
    expect(r.people).toEqual([]);
    expect(r.items).toHaveLength(1);
    expect(r.items[0].qty).toBe(2);
    expect(removePerson(applyPersonPayment(t, "a", 10), "a")).toBe(null);
  });

  it("bozuk veri ve yeniden adlandırma", () => {
    expect(tablePeople({ people: [null, { id: 3 }, { id: "a", name: "<b>\u0000x" }, { id: "a" }] })).toEqual([{ id: "a", name: "<b>x", paidAmount: 0 }]);
    expect(billBreakdown({}).remaining).toBe(0);
    const t = renamePerson({ ...base(), people: [{ id: "a", name: "A" }] }, "a", "Ayşe");
    expect(t.people[0].name).toBe("Ayşe");
    expect(applyPersonPayment(t, "yok", 10)).toBe(t);
    expect(mergePeople([{ id: "a", name: "A" }], [{ id: "a", name: "A2" }, { id: "b", name: "B" }]).map((p) => p.id)).toEqual(["a", "b"]);
  });
});

describe("kuruş yuvarlaması", () => {
  it("100 ₺ ortak 3 kişiye: dökümün toplamı kalana eşit, son ödeme masayı kapatır", () => {
    let t = { ...base(), people: [{ id: "a", name: "A" }, { id: "b", name: "B" }, { id: "c", name: "C" }], items: [L("1", 100, 1)] };
    let b = billBreakdown(t);
    expect(b.people.reduce((s, p) => s + p.due, 0)).toBeCloseTo(100, 6);
    t = applyPersonPayment(t, "a", b.people[0].due);
    t = applyPersonPayment(t, "b", billBreakdown(t).people[1].due);
    b = billBreakdown(t);
    expect(b.people[2].due).toBe(b.remaining);
  });
});

import { personReceiptItems } from "../../src/utils/people";
import { buildSaleReceipt } from "../../src/print/model";

describe("kişi fişi", () => {
  it("yalnızca kişinin ürünleri + ortak payı; fiş toplamı ödenen tutar", () => {
    const t = { ...base(), discount: 29, people: [{ id: "a", name: "Ahmet" }, { id: "m", name: "Mahmut" }], items: [L("1", 95, 1, "a"), L("2", 85, 1, "m"), L("3", 110, 1)] };
    const row = billBreakdown(t).people[0];
    const items = personReceiptItems(row);
    expect(items.map((i) => i.name)).toEqual(["Ürün 95", "Ortak ürünlerden pay"]);
    const r = buildSaleReceipt({ tableName: "Masa 1 · Ahmet", items, discount: row.discount, total: row.due });
    expect(r.subtotal).toBe(150);
    expect(r.total).toBe(row.due);
    expect(r.paid).toBe(0);
    expect(r.lines.some((l) => l.name.includes("Ürün 85"))).toBe(false);
  });
});
