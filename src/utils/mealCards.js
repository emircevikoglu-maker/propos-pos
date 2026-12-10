// Yemek kartı markaları (3.10.11). Liste işletme ayarında (`brandSettings.mealCards`), Yönetim → Kimlik'ten düzenlenir.
// Ödeme yöntemi raporlarda "Yemek Kartı" olarak kalır; marka satışta ayrı alan (`sale.mealCard`).
// Arayüz yöntemi "Yemek Kartı · Multinet" biçiminde taşır; satış kaydedilirken splitMethod ile ayrılır.

export const MEAL = "Yemek Kartı";
export const DEFAULT_MEAL_CARDS = ["Multinet", "Pluxee (Sodexo)", "Edenred (Ticket)", "Setcard", "Metropol", "Paye"];
const SEP = " · ";

const clean = (v) => (typeof v === "string" ? v : "").replace(/[\u0000-\u001f\u007f·]/g, "").trim().slice(0, 30);

/** Ayardaki liste; hiç ayarlanmamışsa varsayılanlar. Yinelenen/boş adlar atılır, en fazla 20. */
export function mealCardList(settings) {
  const raw = settings && Array.isArray(settings.mealCards) ? settings.mealCards : DEFAULT_MEAL_CARDS;
  const seen = new Set();
  return raw.map(clean).filter((n) => n && !seen.has(n.toLocaleLowerCase("tr-TR")) && seen.add(n.toLocaleLowerCase("tr-TR"))).slice(0, 20);
}

/** "Yemek Kartı" + marka → arayüzün taşıdığı yöntem. Marka yoksa düz "Yemek Kartı". */
export const mealMethod = (brand) => (clean(brand) ? `${MEAL}${SEP}${clean(brand)}` : MEAL);

/** Yöntemi rapor yöntemi + markaya ayırır. */
export function splitMethod(m) {
  const s = typeof m === "string" ? m : "";
  if (s.startsWith(MEAL + SEP)) return { method: MEAL, mealCard: clean(s.slice(MEAL.length + SEP.length)) };
  return { method: s, mealCard: "" };
}

export const isMeal = (m) => splitMethod(m).method === MEAL;
