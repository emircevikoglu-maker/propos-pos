// Kapsam seçimli veri temizleme (kurulumda demo/eski veriyi tek seferde kaldırmak için). Saf fonksiyonlar.
// Masa düzeni, personel ve marka ayarları korunur; yalnızca seçilen kapsamlar boşaltılır.

export const CLEAR_SCOPES = [
  { id: "openTickets", title: "Açık adisyonlar", desc: "Masalar kalır, üzerindeki siparişler silinir" },
  { id: "sales", title: "Satış geçmişi", desc: "Satışlar, giderler, iptal ve stok hareketleri" },
  { id: "options", title: "Yalnızca ürün çeşitleri", desc: "Boy, süt, ekstra gibi seçenekler tüm ürünlerden kalkar; ürünler kalır" },
  { id: "menu", title: "Menü", desc: "Tüm ürünler, kategoriler ve kampanyalar" },
  { id: "ingredients", title: "Malzemeler ve reçeteler", desc: "Stok kalemleri; ürün ve çeşit reçeteleri boşalır" },
  { id: "esnaf", title: "Esnaf cari hesapları", desc: "Cari kayıtları ve bakiyeleri" }
];

const emptyTable = (t) => ({ ...t, status: "empty", openedAt: null, discount: 0, paidAmount: 0, guests: 0, people: [], items: [] });
const stripRecipes = (p) => ({
  ...p,
  recipe: [],
  options: Array.isArray(p.options) ? p.options.map((g) => ({ ...g, choices: (g.choices || []).map((c) => ({ ...c, recipe: [] })) })) : p.options
});

/** Kapsamın etkileyeceği kayıt sayısı (onay ekranında gösterilir). */
export function scopeCount(state, id) {
  const s = state || {};
  const len = (a) => (Array.isArray(a) ? a.length : 0);
  switch (id) {
    case "openTickets": return (s.tables || []).filter((t) => len(t.items) > 0).length;
    case "sales": return len(s.sales) + len(s.expenses) + len(s.voidLog) + len(s.stockLog);
    case "options": return (s.products || []).filter((p) => len(p.options) > 0).length;
    case "menu": return len(s.products);
    case "ingredients": return len(s.ingredients);
    case "esnaf": return len(s.esnafList);
    default: return 0;
  }
}

/**
 * Seçilen kapsamlara göre yalnızca değişen anahtarları içeren yama döner.
 * @param {object} state {tables, sales, expenses, voidLog, stockLog, products, categories, ingredients, esnafList, brandSettings}
 * @param {string[]} scopes
 */
export function clearPatch(state, scopes) {
  const on = new Set((Array.isArray(scopes) ? scopes : []).filter((x) => CLEAR_SCOPES.some((c) => c.id === x)));
  const s = state || {};
  const patch = {};
  if (on.has("openTickets")) patch.tables = (s.tables || []).map(emptyTable);
  if (on.has("sales")) Object.assign(patch, { sales: [], expenses: [], voidLog: [], stockLog: [] });
  if (on.has("menu")) {
    patch.products = [];
    patch.categories = [];
    patch.brandSettings = { ...(s.brandSettings || {}), campaigns: [] };
  } else {
    let products = s.products || [];
    if (on.has("options")) products = products.map((p) => ({ ...p, options: [] }));
    if (on.has("ingredients")) products = products.map(stripRecipes);
    if (on.has("options") || on.has("ingredients")) patch.products = products;
  }
  if (on.has("ingredients")) patch.ingredients = [];
  if (on.has("esnaf")) patch.esnafList = [];
  return patch;
}
