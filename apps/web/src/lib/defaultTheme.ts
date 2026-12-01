import { THEMES, type ThemeKey } from "@hope/shared";

const KEY = "alento.defaultTheme";

/** Tema usado ao criar um card em branco. Fica guardado neste navegador (ainda não existe campo na conta). */
export function getDefaultTheme(): ThemeKey {
  try {
    const v = localStorage.getItem(KEY);
    if (v && (THEMES as readonly string[]).includes(v)) return v as ThemeKey;
  } catch {
    /* storage indisponível: cai no padrão */
  }
  return "ROMANTIC_DIARY";
}

export function setDefaultTheme(theme: ThemeKey): void {
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* ignora */
  }
}
