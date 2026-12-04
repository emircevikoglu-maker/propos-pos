// Masada kişiye göre hesap. Saf fonksiyonlar (senkrondan gelen bozuk veri de buradan geçer).
// Veri modeli:
//   table.people: [{ id, name, paidAmount }]   paidAmount kişinin ödediği (masanın paidAmount'una da eklenir)
//   line.personId: satırın sahibi; yoksa ya da kişi silinmişse "Ortak" sayılır.
// Kişinin borcu = kendi satırları (+ istenirse ortak satırların eşit payı) − indirimden payı − ödediği.

import { newId } from "./productOptions";

export const MAX_PEOPLE = 20;
const r2 = (n) => Math.round(n * 100) / 100;
const lineTotal = (i) => (Number(i && i.price) || 0) * (Number(i && i.qty) || 0);
const cleanName = (v) => (typeof v === "string" ? v : "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 30);

/** Geçerli kişi listesi (kimliği olmayan/yinelenen kayıtlar atılır). */
export function tablePeople(table) {
  const seen = new Set();
  return (Array.isArray(table && table.people) ? table.people : []).filter((p) => {
    if (!p || typeof p.id !== "string" || seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  }).slice(0, MAX_PEOPLE).map((p) => ({ id: p.id, name: cleanName(p.name) || "Kişi", paidAmount: Math.max(0, Number(p.paidAmount) || 0) }));
}

/** Satırın sahibi (geçerli kişi değilse ""). */
export function ownerOf(line, people) {
  const id = line && line.personId;
  return id && people.some((p) => p.id === id) ? id : "";
}

/** Kişi ekler. Ad boşsa "Kişi n". Sınır dolarsa person null döner. */
export function addPerson(table, name, id = newId("pp")) {
  const people = tablePeople(table);
  if (people.length >= MAX_PEOPLE) return { table, person: null };
  let n = people.length + 1;
  const taken = new Set(people.map((p) => p.name));
  let label = cleanName(name);
  if (!label) { while (taken.has(`Kişi ${n}`)) n += 1; label = `Kişi ${n}`; }
  const person = { id, name: label, paidAmount: 0 };
  return { table: { ...table, people: [...people, person] }, person };
}

/** Kişiyi siler; satırları Ortak'a döner. Ödeme almış kişi silinmez (null). */
export function removePerson(table, personId) {
  const people = tablePeople(table);
  const p = people.find((x) => x.id === personId);
  if (!p || p.paidAmount > 0) return null;
  const items = (table.items || []).map((i) => {
    if (i.personId !== personId) return i;
    const { personId: _drop, ...rest } = i;
    return rest;
  });
  return { ...table, people: people.filter((x) => x.id !== personId), items: mergeTwins(items) };
}

export function renamePerson(table, personId, name) {
  const label = cleanName(name);
  if (!label) return table;
  return { ...table, people: tablePeople(table).map((p) => (p.id === personId ? { ...p, name: label } : p)) };
}

// Aynı içerik + aynı kişi satırlarını birleştirir (taşıma/silme sonrası ikizler oluşabilir).
const twinKey = (i) => [i.productId, i.note || "", i.optionKey || "", i.price, i.campaignId || "", i.personId || ""].join("\u0001");
function mergeTwins(items) {
  const out = [];
  const at = new Map();
  items.forEach((i) => {
    const k = twinKey(i);
    if (!at.has(k)) { at.set(k, out.length); out.push(i); return; }
    const idx = at.get(k);
    const a = out[idx];
    const sent = (a.sentQty || 0) + (i.sentQty || 0);
    out[idx] = { ...a, qty: a.qty + i.qty, ...(sent ? { sentQty: sent } : {}) };
  });
  return out;
}

/**
 * Satırın `count` adedini kişiye taşır (personId "" → Ortak). Gönderilmiş adet önce kalan kısımda tutulur
 * (editLine ile aynı kural), taşınan kısım aynı kişideki ikiz satıra eklenir.
 */
export function moveLine(items, lineId, personId, count, idFor = () => newId("oi")) {
  const list = Array.isArray(items) ? items : [];
  const idx = list.findIndex((i) => i.id === lineId);
  if (idx === -1) return list;
  const old = list[idx];
  const target = personId || "";
  if ((old.personId || "") === target) return list;
  const n = Math.max(1, Math.min(old.qty, Math.floor(Number(count)) || old.qty));
  const sent = Math.min(old.qty, old.sentQty || 0);
  const sentMoved = Math.max(0, n - (old.qty - sent));
  const moved = { ...old, id: n === old.qty ? old.id : idFor(), qty: n };
  delete moved.sentQty;
  if (sentMoved) moved.sentQty = sentMoved;
  if (target) moved.personId = target; else delete moved.personId;
  const rest = n === old.qty ? [] : [{ ...old, qty: old.qty - n, ...(sent - sentMoved ? { sentQty: sent - sentMoved } : {}) }];
  if (rest[0] && !rest[0].sentQty) delete rest[0].sentQty;
  return mergeTwins([...list.slice(0, idx), ...rest, moved, ...list.slice(idx + 1)]);
}

/**
 * Hesap dökümü.
 * @param {object} table
 * @param {{shareCommon?: boolean}} opts shareCommon: ortak satırlar kişilere eşit bölünür (varsayılan açık)
 * @returns {{ people: Array<{id,name,own,common,discount,paid,due,lines}>, common: {gross, due, lines}, subtotal, remaining }}
 */
export function billBreakdown(table, { shareCommon = true } = {}) {
  const people = tablePeople(table);
  const items = Array.isArray(table && table.items) ? table.items : [];
  const subtotal = r2(items.reduce((s, i) => s + lineTotal(i), 0));
  const discount = Math.min(subtotal, Math.max(0, Number(table && table.discount) || 0));
  const totalPaid = Math.max(0, Number(table && table.paidAmount) || 0);
  const remaining = r2(Math.max(0, subtotal - discount - totalPaid));
  const rate = subtotal > 0 ? discount / subtotal : 0;

  const commonLines = items.filter((i) => !ownerOf(i, people));
  const commonGross = commonLines.reduce((s, i) => s + lineTotal(i), 0);
  const share = shareCommon && people.length ? commonGross / people.length : 0;
  // Kişiye bağlanmamış ödemeler (tutar girerek kısmi ödeme) önce ortak kısımdan düşer.
  const looseRaw = Math.max(0, totalPaid - people.reduce((s, p) => s + p.paidAmount, 0));
  const commonNet = commonGross * (1 - rate);
  const looseForCommon = Math.min(looseRaw, commonNet);

  const rows = people.map((p) => {
    const lines = items.filter((i) => ownerOf(i, people) === p.id);
    const own = lines.reduce((s, i) => s + lineTotal(i), 0);
    const common = share;
    const gross = own + common;
    const disc = gross * rate;
    const commonCredit = shareCommon && people.length ? looseForCommon / people.length : 0;
    const due = Math.max(0, gross - disc - commonCredit - p.paidAmount);
    return { id: p.id, name: p.name, own: r2(own), common: r2(common), discount: r2(disc), paid: r2(p.paidAmount), due: r2(Math.min(due, remaining)), lines };
  });
  const commonDue = shareCommon && people.length ? 0 : Math.max(0, commonNet - looseForCommon);
  // Kuruş yuvarlaması: dökümün toplamı kalanla tutmuyorsa (100/3 gibi) fark son ödenmemiş kaleme eklenir.
  const dues = [...rows.map((r) => r.due), commonDue > 0 ? r2(Math.min(commonDue, remaining)) : 0];
  const diff = r2(remaining - dues.reduce((a, b) => a + b, 0));
  const lastOpen = dues.map((d, i) => (d > 0 ? i : -1)).filter((i) => i >= 0).pop();
  let commonOut = r2(Math.min(commonDue, remaining));
  if (lastOpen !== undefined && diff !== 0 && Math.abs(diff) < 0.05) {
    if (lastOpen < rows.length) rows[lastOpen].due = r2(rows[lastOpen].due + diff);
    else commonOut = r2(commonOut + diff);
  }
  return { people: rows, common: { gross: r2(commonGross), due: commonOut, lines: commonLines }, subtotal, remaining };
}

/** Kişi ödemesini masaya işler (kişi + masa paidAmount). Tutar kalan toplamı aşamaz. */
export function applyPersonPayment(table, personId, amount) {
  const a = r2(Number(amount) || 0);
  const people = tablePeople(table);
  if (a <= 0 || !people.some((p) => p.id === personId)) return table;
  return {
    ...table,
    paidAmount: r2((Number(table.paidAmount) || 0) + a),
    people: people.map((p) => (p.id === personId ? { ...p, paidAmount: r2(p.paidAmount + a) } : p))
  };
}

/** Kişi fişi satırları: kendi ürünleri + (varsa) ortak ürünlerden payı. Fiş toplamı bu satırlar − indirim payı. */
export function personReceiptItems(row) {
  const items = (row && Array.isArray(row.lines) ? row.lines : []).map((i) => ({ ...i }));
  if (row && row.common > 0) items.push({ id: `pp-common-${row.id}`, productId: "__payment", name: "Ortak ürünlerden pay", qty: 1, price: row.common });
  return items;
}

/** İki masanın kişilerini birleştirir (aynı kimlik bir kez). */
export function mergePeople(a, b) {
  const seen = new Set();
  return [...tablePeople({ people: a }), ...tablePeople({ people: b })].filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true))).slice(0, MAX_PEOPLE);
}
