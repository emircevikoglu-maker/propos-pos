import { describe, it, expect } from "vitest";
import { clearPatch, scopeCount, CLEAR_SCOPES } from "../../src/utils/reset";

const state = () => ({
  tables: [{ id: "t1", name: "M1", status: "occupied", paidAmount: 10, people: [{ id: "a" }], items: [{ id: "i", qty: 1, price: 5 }] }, { id: "t2", name: "M2", items: [] }],
  sales: [{ id: "s" }], expenses: [{ id: "e" }], voidLog: [{ id: "v" }], stockLog: [{ id: "l" }],
  products: [{ id: "p1", name: "Latte", recipe: [{ ingredientId: "x", amount: 1 }], options: [{ id: "g", name: "Boy", choices: [{ id: "c", name: "B", price: 5, recipe: [{ ingredientId: "x", amount: 2 }] }] }] }, { id: "p2", name: "Su", options: [] }],
  categories: ["Kahve"], ingredients: [{ id: "x" }], esnafList: [{ id: "es" }],
  brandSettings: { businessName: "Kafe", campaigns: [{ id: "k" }] }
});

describe("kapsamlı temizleme", () => {
  it("yalnızca çeşitler: ürünler kalır, seçenekleri boşalır, başka şey değişmez", () => {
    const p = clearPatch(state(), ["options"]);
    expect(Object.keys(p)).toEqual(["products"]);
    expect(p.products.map((x) => x.options)).toEqual([[], []]);
    expect(p.products[0].recipe).toHaveLength(1);
  });

  it("menü: ürün, kategori, kampanya; marka adı korunur", () => {
    const p = clearPatch(state(), ["menu", "options"]);
    expect(p.products).toEqual([]);
    expect(p.categories).toEqual([]);
    expect(p.brandSettings).toEqual({ businessName: "Kafe", campaigns: [] });
  });

  it("malzeme: ürün ve çeşit reçeteleri boşalır", () => {
    const p = clearPatch(state(), ["ingredients"]);
    expect(p.ingredients).toEqual([]);
    expect(p.products[0].recipe).toEqual([]);
    expect(p.products[0].options[0].choices[0].recipe).toEqual([]);
  });

  it("açık adisyonlar: masa kalır, sipariş/ödeme/kişi sıfırlanır", () => {
    const p = clearPatch(state(), ["openTickets"]);
    expect(p.tables.map((t) => t.id)).toEqual(["t1", "t2"]);
    expect(p.tables[0]).toMatchObject({ status: "empty", paidAmount: 0, people: [], items: [] });
  });

  it("geçmiş + cari; bilinmeyen kapsam yok sayılır; boş seçim boş yama", () => {
    const p = clearPatch(state(), ["sales", "esnaf", "__proto__", "x"]);
    expect(Object.keys(p).sort()).toEqual(["esnafList", "expenses", "sales", "stockLog", "voidLog"]);
    expect(clearPatch(state(), [])).toEqual({});
    expect(clearPatch(null, "x")).toEqual({});
  });

  it("sayılar", () => {
    const s = state();
    expect(CLEAR_SCOPES.map((c) => scopeCount(s, c.id))).toEqual([1, 4, 1, 2, 1, 1]);
  });
});
