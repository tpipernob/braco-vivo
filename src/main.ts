import { registerMainTab } from "./core/navigation";
import { loadSavedTheme } from "./core/theme";
import {
  initMcKeyButtons,
  isMcMuted,
  refreshTab2,
} from "./modules/matrizes-caged-triades";
import {
  applyCifraInput,
  isCfMuted,
  refreshCifraTab,
} from "./modules/montador-cifra";
import {
  initPentaKeyButtons,
  isPentaMuted,
  refreshAll,
} from "./modules/pentatonica";
import {
  initWsKeyButtons,
  isWsMuted,
  refreshWorshipTab,
  stopWorshipPad,
} from "./modules/worship-studio";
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

  bindWindowActions(window);
  loadSavedTheme();

  initPentaKeyButtons();
  initMcKeyButtons();
  initWsKeyButtons();

  refreshAll();
  refreshTab2();
  refreshWorshipTab();
  applyCifraInput();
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
