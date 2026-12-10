import type { ThemeMode } from "./types";

const THEME_STORAGE_KEY = "braco_vivo_theme";
const LEGACY_THEME_STORAGE_KEY = "pentatonica_theme";
let currentTheme: ThemeMode = "dark";

export function getCurrentTheme(): ThemeMode {
  return currentTheme;
}

export function applyTheme(themeName: string): void {
  const normalized: ThemeMode = themeName === "light" ? "light" : "dark";
  currentTheme = normalized;
  const btn = document.getElementById("btnThemeToggle");
  if (normalized === "light") {
    document.documentElement.setAttribute("data-theme", "light");
    if (btn) btn.innerHTML = "&#127769; Tema Escuro";
  } else {
    document.documentElement.removeAttribute("data-theme");
    if (btn) btn.innerHTML = "&#9728;&#65039; Tema Claro";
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
