// Açık / koyu tema (3.10.12). Cihaza özel tercih: localStorage "propos_theme" = dark | light | system (varsayılan dark).
// <html data-theme="…"> ile uygulanır; renkler ui-extra.css'teki açık tema token'larından gelir.
const KEY = "propos_theme";
export const THEMES = [["dark", "Koyu"], ["light", "Açık"], ["system", "Sistem"]];

export function loadTheme() {
  try { const v = localStorage.getItem(KEY); return THEMES.some(([k]) => k === v) ? v : "dark"; } catch (e) { return "dark"; }
}

export function applyTheme(theme) {
  const t = THEMES.some(([k]) => k === theme) ? theme : "dark";
  if (typeof document !== "undefined") document.documentElement.setAttribute("data-theme", t);
  try { localStorage.setItem(KEY, t); } catch (e) { /* özel pencere: yalnızca bu oturum */ }
  return t;
}
