import { registerTabMuteResolver, setActiveTabResolver, stopAudio } from "./audio";
import type { MainTabId, TabRegistration } from "./types";

let activeMainTab: MainTabId = "penta";
const tabRegistry = new Map<MainTabId, TabRegistration>();

setActiveTabResolver(() => activeMainTab);

export function getActiveMainTab(): MainTabId {
  return activeMainTab;
}

export function registerMainTab(tabId: MainTabId, registration: TabRegistration): void {
  tabRegistry.set(tabId, registration);
  registerTabMuteResolver(tabId, registration.isMuted);
}

export function switchMainTab(tabName: MainTabId): void {
  stopAudio();

  // O001: ao navegar para fora de uma aba (ex.: sair da Aba 3 Worship), dispara hook onLeave
  for (const [id, reg] of tabRegistry.entries()) {
    if (id !== tabName && reg.onLeave) {
      reg.onLeave();
    }
  }

  activeMainTab = tabName;

  const viewPenta = document.getElementById("viewPenta");
  const viewChords = document.getElementById("viewChords");
  const viewWorship = document.getElementById("viewWorship");
  const viewCifra = document.getElementById("viewCifra");

  const btnPenta = document.getElementById("navTabPenta");
  const btnChords = document.getElementById("navTabChords");
  const btnWorship = document.getElementById("navTabWorship");
  const btnCifra = document.getElementById("navTabCifra");

  viewPenta?.classList.add("hidden");
  viewChords?.classList.add("hidden");
  viewWorship?.classList.add("hidden");
  viewCifra?.classList.add("hidden");

  btnPenta?.classList.remove("active-tab-penta");
  btnChords?.classList.remove("active-tab-chords");
  btnWorship?.classList.remove("active-tab-worship");
  btnCifra?.classList.remove("active-tab-cifra");

  if (tabName === "penta") {
    viewPenta?.classList.remove("hidden");
    btnPenta?.classList.add("active-tab-penta");
  } else if (tabName === "chords") {
    viewChords?.classList.remove("hidden");
    btnChords?.classList.add("active-tab-chords");
  } else if (tabName === "worship") {
    viewWorship?.classList.remove("hidden");
    btnWorship?.classList.add("active-tab-worship");
  } else {
    viewCifra?.classList.remove("hidden");
    btnCifra?.classList.add("active-tab-cifra");
  }

  tabRegistry.get(tabName)?.onEnter();
}
