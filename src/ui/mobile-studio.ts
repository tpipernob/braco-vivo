import { MAX_FRET } from "../core/music-theory";
import { getActiveMainTab } from "../core/navigation";
import type { MainTabId } from "../core/types";

export interface FretRange {
  min: number;
  max: number;
}

export interface MobileUiState {
  settingsOpen: Record<MainTabId, boolean>;
  cifraEditorOpen: boolean;
  bpmPopoverOpen: boolean;
  lastFretRangeBySvg: Record<string, FretRange>;
}

export interface MobileAudioContext {
  tabId: MainTabId;
  playLabel: string;
  bpm: number;
  bpmMin: number;
  bpmMax: number;
  isMuted: boolean;
  showPad: boolean;
  padOn: boolean;
}

export interface MobileDockController {
  getContext: () => MobileAudioContext;
  play: () => void;
  stop: () => void;
  toggleMute: () => void;
  updateBpm: (val: string | number) => void;
  togglePad?: () => void;
}

const uiState: MobileUiState = {
  settingsOpen: {
    penta: false,
    chords: false,
    worship: false,
    cifra: false,
  },
  cifraEditorOpen: false,
  bpmPopoverOpen: false,
  lastFretRangeBySvg: {},
};

const dockControllers = new Map<MainTabId, MobileDockController>();

export function getMobileUiState(): MobileUiState {
  return uiState;
}

export function resetMobileUiState(): void {
  uiState.settingsOpen = {
    penta: false,
    chords: false,
    worship: false,
    cifra: false,
  };
  uiState.cifraEditorOpen = false;
  uiState.bpmPopoverOpen = false;
  uiState.lastFretRangeBySvg = {};
}

export function registerMobileDockController(tabId: MainTabId, controller: MobileDockController): void {
  dockControllers.set(tabId, controller);
}

function applySettingsDom(tabId: MainTabId): void {
  const isOpen = uiState.settingsOpen[tabId];
  const panel = document.getElementById(`settingsPanel_${tabId}`);
  const btn = document.getElementById(`btnSettings_${tabId}`);
  if (panel) {
    panel.classList.toggle("is-open", isOpen);
    panel.setAttribute("data-mobile-open", isOpen ? "true" : "false");
  }
  if (btn) {
    btn.classList.toggle("is-open", isOpen);
    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    const labelEl = btn.querySelector(".settings-toggle-text");
    if (labelEl) {
      labelEl.textContent = isOpen ? "Fechar Ajustes" : "Ajustes";
    }
  }
}

export function toggleMobileSettings(tabId: MainTabId): void {
  uiState.settingsOpen[tabId] = !uiState.settingsOpen[tabId];
  applySettingsDom(tabId);
}

export function setMobileSettingsOpen(tabId: MainTabId, open: boolean): void {
  uiState.settingsOpen[tabId] = open;
  applySettingsDom(tabId);
}

export function setCifraEditorOpen(open: boolean): void {
  uiState.cifraEditorOpen = open;
  const panel = document.getElementById("cfEditorPanel");
  const btn = document.getElementById("btnToggleCfEditor");
  if (panel) {
    panel.classList.toggle("is-collapsed", !open);
    panel.setAttribute("data-editor-open", open ? "true" : "false");
  }
  if (btn) {
    btn.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "Recolher Cifra" : "Editar Cifra";
  }
}

export function toggleCifraEditor(): void {
  setCifraEditorOpen(!uiState.cifraEditorOpen);
}

export function closeMobileBpmPopover(): void {
  uiState.bpmPopoverOpen = false;
  const pop = document.getElementById("dockBpmPopover");
  const btn = document.getElementById("dockBpmBtn");
  if (pop) pop.classList.add("hidden");
  if (btn) btn.setAttribute("aria-expanded", "false");
}

export function mobileDockToggleBpm(): void {
  uiState.bpmPopoverOpen = !uiState.bpmPopoverOpen;
  const pop = document.getElementById("dockBpmPopover");
  const btn = document.getElementById("dockBpmBtn");
  if (pop) pop.classList.toggle("hidden", !uiState.bpmPopoverOpen);
  if (btn) btn.setAttribute("aria-expanded", uiState.bpmPopoverOpen ? "true" : "false");
}

export function syncMobileAudioDock(): void {
  const tabId = getActiveMainTab();
  if (typeof document !== "undefined" && document.body) {
    document.body.setAttribute("data-active-tab", tabId);
  }
  const controller = dockControllers.get(tabId);
  if (!controller) return;
  const ctx = controller.getContext();

  const dock = document.getElementById("mobileAudioDock");
  if (dock) {
    dock.setAttribute("data-tab", ctx.tabId);
  }

  const playBtn = document.getElementById("dockPlayBtn");
  if (playBtn) {
    playBtn.setAttribute("aria-label", ctx.playLabel);
    playBtn.setAttribute("title", ctx.playLabel);
    const lbl = playBtn.querySelector(".dock-btn-label");
    if (lbl) lbl.textContent = "Ouvir";
  }

  const padBtn = document.getElementById("dockPadBtn");
  if (padBtn) {
    padBtn.classList.toggle("hidden", !ctx.showPad);
    padBtn.classList.toggle("is-active", ctx.showPad && ctx.padOn);
    padBtn.setAttribute("aria-pressed", ctx.padOn ? "true" : "false");
    const lbl = padBtn.querySelector(".dock-btn-label");
    if (lbl) lbl.textContent = ctx.padOn ? "Pad ON" : "Pad";
  }

  const muteBtn = document.getElementById("dockMuteBtn");
  if (muteBtn) {
    muteBtn.classList.toggle("is-muted", ctx.isMuted);
    muteBtn.setAttribute("aria-pressed", ctx.isMuted ? "true" : "false");
    muteBtn.setAttribute("aria-label", ctx.isMuted ? "Ativar áudio" : "Silenciar áudio");
    const lbl = muteBtn.querySelector(".dock-btn-label");
    if (lbl) lbl.textContent = ctx.isMuted ? "Mudo" : "Som";
  }

  const bpmBtn = document.getElementById("dockBpmBtn");
  if (bpmBtn) {
    const valEl = bpmBtn.querySelector(".dock-bpm-num");
    if (valEl) valEl.textContent = String(ctx.bpm);
  }

  const bpmSlider = document.getElementById("dockBpmSlider") as HTMLInputElement | null;
  if (bpmSlider) {
    bpmSlider.min = String(ctx.bpmMin);
    bpmSlider.max = String(ctx.bpmMax);
    bpmSlider.value = String(ctx.bpm);
  }

  const bpmVal = document.getElementById("dockBpmVal");
  if (bpmVal) {
    bpmVal.textContent = String(ctx.bpm);
  }
}

export function mobileDockPlay(): void {
  dockControllers.get(getActiveMainTab())?.play();
}

export function mobileDockStop(): void {
  dockControllers.get(getActiveMainTab())?.stop();
  syncMobileAudioDock();
}

export function mobileDockToggleMute(): void {
  dockControllers.get(getActiveMainTab())?.toggleMute();
  syncMobileAudioDock();
}

export function mobileDockTogglePad(): void {
  const ctrl = dockControllers.get(getActiveMainTab());
  if (ctrl?.togglePad) {
    ctrl.togglePad();
    syncMobileAudioDock();
  }
}

export function mobileDockUpdateBpm(val: string | number): void {
  const ctrl = dockControllers.get(getActiveMainTab());
  if (!ctrl) return;
  ctrl.updateBpm(val);
  syncMobileAudioDock();
}

function formatFretRangeLabel(min: number, max: number): string {
  if (min === max) return min === 0 ? "Corda solta" : `Casa ${min}`;
  return min === 0 ? `Solta–${max}` : `Casas ${min}–${max}`;
}

export function computeFretScrollLeft(
  minFret: number,
  maxFret: number,
  scrollWidth: number,
  clientWidth: number
): number {
  const maxScroll = Math.max(0, scrollWidth - clientWidth);
  if (maxScroll <= 0 || scrollWidth <= 0) return 0;

  const avgFret = (minFret + maxFret) / 2;
  const totalWidth = 1240;
  const leftMargin = 56;
  const rightMargin = 24;
  const boardWidth = totalWidth - leftMargin - rightMargin;
  const fretWidth = boardWidth / (MAX_FRET + 1);
  const centerSvgX = leftMargin + (avgFret + 0.5) * fretWidth;
  const centerRatio = centerSvgX / totalWidth;

  const desiredCenterPx = centerRatio * scrollWidth;
  return Math.max(0, Math.min(maxScroll, Math.round(desiredCenterPx - clientWidth / 2)));
}

export function focusFretboardRegion(svgId: string, frets: number[], instant = false): void {
  const validFrets = frets.filter((f) => Number.isFinite(f) && f >= 0 && f <= MAX_FRET);
  if (validFrets.length === 0) return;

  const min = Math.min(...validFrets);
  const max = Math.max(...validFrets);
  uiState.lastFretRangeBySvg[svgId] = { min, max };

  const svg = document.getElementById(svgId);
  const scrollContainer = svg?.closest(".fretboard-scroll") as HTMLElement | null;

  const regionBadge = document.querySelector(`[data-fret-region-for="${svgId}"]`);
  if (regionBadge) {
    regionBadge.textContent = formatFretRangeLabel(min, max);
  }

  if (!scrollContainer) return;
  scrollContainer.setAttribute("data-focused-range", `${min}-${max}`);

  const targetLeft = computeFretScrollLeft(
    min,
    max,
    scrollContainer.scrollWidth,
    scrollContainer.clientWidth
  );

  const prefersReduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typeof scrollContainer.scrollTo === "function") {
    try {
      scrollContainer.scrollTo({
        left: targetLeft,
        behavior: instant || prefersReduced ? "auto" : "smooth",
      });
      return;
    } catch {
      // Fallback para ambientes onde scrollTo não aceita objeto de opções
    }
  }
  scrollContainer.scrollLeft = targetLeft;
}

export function centerActiveFretboard(svgId: string): void {
  const range = uiState.lastFretRangeBySvg[svgId];
  if (!range) return;
  focusFretboardRegion(svgId, [range.min, range.max], false);
}

export function initMobileStudioUi(): void {
  (["penta", "chords", "worship", "cifra"] as MainTabId[]).forEach((tabId) => {
    applySettingsDom(tabId);
  });
  setCifraEditorOpen(uiState.cifraEditorOpen);
  closeMobileBpmPopover();
  syncMobileAudioDock();
}
