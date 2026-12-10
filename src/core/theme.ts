import type { ThemeMode } from "./types";

const THEME_STORAGE_KEY = "braco_vivo_theme";
const LEGACY_THEME_STORAGE_KEY = "pentatonica_theme";
const THEME_COLOR_DARK = "#111214";
const THEME_COLOR_LIGHT = "#f5f2eb";
let currentTheme: ThemeMode = "dark";

export function getCurrentTheme(): ThemeMode {
  return currentTheme;
}

export function applyTheme(themeName: string): void {
  const normalized: ThemeMode = themeName === "light" ? "light" : "dark";
  currentTheme = normalized;
  const btn = document.getElementById("btnThemeToggle");
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (normalized === "light") {
    document.documentElement.setAttribute("data-theme", "light");
    if (btn) {
      btn.innerHTML = '<span class="theme-icon" aria-hidden="true">&#127769;</span><span class="theme-label">Escuro</span>';
      btn.setAttribute("aria-pressed", "true");
    }
    if (metaTheme) metaTheme.setAttribute("content", THEME_COLOR_LIGHT);
  } else {
    document.documentElement.removeAttribute("data-theme");
    if (btn) {
      btn.innerHTML = '<span class="theme-icon" aria-hidden="true">&#9728;&#65039;</span><span class="theme-label">Claro</span>';
      btn.setAttribute("aria-pressed", "false");
    }
    if (metaTheme) metaTheme.setAttribute("content", THEME_COLOR_DARK);
  }
  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // Fallback silencioso caso localStorage não esteja disponível
  }
}

export function toggleTheme(): void {
  applyTheme(currentTheme === "dark" ? "light" : "dark");
}

export function loadSavedTheme(): void {
  let savedTheme = "dark";
  try {
    savedTheme =
      localStorage.getItem(THEME_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_THEME_STORAGE_KEY) ||
      "dark";
  } catch {
    savedTheme = "dark";
  }
  applyTheme(savedTheme);
}
