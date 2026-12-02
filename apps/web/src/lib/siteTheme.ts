import { THEMES, THEME_CSS_KEY, type ThemeKey } from "@hope/shared";

const KEY = "alento.siteTheme";

export function getSavedSiteTheme(): ThemeKey {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && (THEMES as readonly string[]).includes(saved)) return saved as ThemeKey;
  } catch { /* storage unavailable */ }
  return "ROMANTIC_DIARY";
}

export function applySiteTheme(theme: ThemeKey, root: HTMLElement = document.documentElement) {
  root.setAttribute("data-site-theme", THEME_CSS_KEY[theme]);
  try { localStorage.setItem(KEY, theme); } catch { /* account remains the source of truth */ }
}
