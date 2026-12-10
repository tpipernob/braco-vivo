import { stopAudio } from "./core/audio";
import { registerMainTab, setTabChangeListener } from "./core/navigation";
import { loadSavedTheme } from "./core/theme";
import {
  getMcState,
  initMcKeyButtons,
  isMcMuted,
  playActiveTab2Chord,
  refreshTab2,
  toggleMcMute,
  updateMcBpm,
} from "./modules/matrizes-caged-triades";
import {
  applyCifraInput,
  getCfState,
  isCfMuted,
  playCfSelectedChord,
  refreshCifraTab,
  toggleCfMute,
  updateCfBpm,
} from "./modules/montador-cifra";
import {
  getPentaState,
  initPentaKeyButtons,
  isPentaMuted,
  playCurrentShape,
  refreshAll,
  togglePentaMute,
  updateBpm,
} from "./modules/pentatonica";
import {
  getWsState,
  initWsKeyButtons,
  isWsMuted,
  playActiveWorshipChord,
  refreshWorshipTab,
  stopAllWorshipAudio,
  stopWorshipPad,
  toggleWorshipPad,
  toggleWsMute,
  updateWsBpm,
} from "./modules/worship-studio";
import {
  closeMobileBpmPopover,
  initMobileStudioUi,
  registerMobileDockController,
  syncMobileAudioDock,
} from "./ui/mobile-studio";
import { bindWindowActions } from "./ui/window-actions";

export function initApp(): void {
  registerMainTab("penta", {
    onEnter: refreshAll,
    isMuted: isPentaMuted,
  });

  registerMainTab("chords", {
    onEnter: refreshTab2,
    isMuted: isMcMuted,
  });

  registerMainTab("worship", {
    onEnter: refreshWorshipTab,
    onLeave: stopWorshipPad, // O001: encerra Ambient Pad ao sair da Aba 3
    isMuted: isWsMuted,
  });

  registerMainTab("cifra", {
    onEnter: refreshCifraTab,
    isMuted: isCfMuted,
  });

  registerMobileDockController("penta", {
    getContext: () => ({
      tabId: "penta",
      playLabel: "Ouvir Shape",
      bpm: getPentaState().bpm,
      bpmMin: 55,
      bpmMax: 170,
      isMuted: isPentaMuted(),
      showPad: false,
      padOn: false,
    }),
    play: playCurrentShape,
    stop: stopAudio,
    toggleMute: togglePentaMute,
    updateBpm,
  });

  registerMobileDockController("chords", {
    getContext: () => ({
      tabId: "chords",
      playLabel: "Ouvir Acorde",
      bpm: getMcState().bpm,
      bpmMin: 50,
      bpmMax: 135,
      isMuted: isMcMuted(),
      showPad: false,
      padOn: false,
    }),
    play: playActiveTab2Chord,
    stop: stopAudio,
    toggleMute: toggleMcMute,
    updateBpm: updateMcBpm,
  });

  registerMobileDockController("worship", {
    getContext: () => ({
      tabId: "worship",
      playLabel: "Ouvir Voicing",
      bpm: getWsState().bpm,
      bpmMin: 50,
      bpmMax: 130,
      isMuted: isWsMuted(),
      showPad: true,
      padOn: getWsState().padOn,
    }),
    play: playActiveWorshipChord,
    stop: stopAllWorshipAudio,
    toggleMute: toggleWsMute,
    updateBpm: updateWsBpm,
    togglePad: toggleWorshipPad,
  });

  registerMobileDockController("cifra", {
    getContext: () => ({
      tabId: "cifra",
      playLabel: "Ouvir Acorde da Cifra",
      bpm: getCfState().bpm,
      bpmMin: 50,
      bpmMax: 140,
      isMuted: isCfMuted(),
      showPad: false,
      padOn: false,
    }),
    play: playCfSelectedChord,
    stop: stopAudio,
    toggleMute: toggleCfMute,
    updateBpm: updateCfBpm,
  });

  setTabChangeListener(() => {
    closeMobileBpmPopover();
    syncMobileAudioDock();
  });

  bindWindowActions(window);
  loadSavedTheme();

  initPentaKeyButtons();
  initMcKeyButtons();
  initWsKeyButtons();

  refreshAll();
  refreshTab2();
  refreshWorshipTab();
  applyCifraInput();
  initMobileStudioUi();
}

function bootstrapIfDomReady(): void {
  if (typeof document === "undefined") return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      if (document.getElementById("fretboardSvg")) {
        initApp();
      }
    });
  } else if (document.getElementById("fretboardSvg")) {
    initApp();
  }
}

bootstrapIfDomReady();
