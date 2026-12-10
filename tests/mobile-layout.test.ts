import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { switchMainTab, registerMainTab } from "../src/core/navigation";
import { buildVerticalMatrixSvg, buildVerticalTriadSvg } from "../src/modules/matrizes-caged-triades/engine";
import { getMcState, getMatrixChordData, getTriadInversionsForDegree } from "../src/modules/matrizes-caged-triades";
import { buildCfVerticalSvg, parseCifraText, resolveVoicingsForChords } from "../src/modules/montador-cifra/parser";
import { buildVerticalWorshipSvg } from "../src/modules/worship-studio/engine";
import { getWorshipChordData, getWsState } from "../src/modules/worship-studio";
import {
  computeFretScrollLeft,
  focusFretboardRegion,
  getMobileUiState,
  initMobileStudioUi,
  mobileDockPlay,
  mobileDockToggleMute,
  mobileDockTogglePad,
  registerMobileDockController,
  resetMobileUiState,
  setCifraEditorOpen,
  syncMobileAudioDock,
  toggleCifraEditor,
  toggleMobileSettings,
} from "../src/ui/mobile-studio";

describe("Redesign Mobile-First — Acessibilidade, Tokens e Ergonomia (004)", () => {
  const root = process.cwd();

  it("index.html libera zoom acessível e expõe containers mobile-first (Ajustes, Dock de Áudio e Editor de Cifra)", () => {
    const html = fs.readFileSync(path.resolve(root, "index.html"), "utf-8");

    expect(html).not.toMatch(/user-scalable\s*=\s*no/i);
    expect(html).not.toMatch(/maximum-scale\s*=\s*1(\.0)?\b/i);
    expect(html).toContain('id="mobileAudioDock"');
    expect(html).toContain('id="dockPlayBtn"');
    expect(html).toContain('id="dockStopBtn"');
    expect(html).toContain('id="dockPadBtn"');
    expect(html).toContain('id="dockMuteBtn"');
    expect(html).toContain('id="dockBpmBtn"');

    for (const tab of ["penta", "chords", "worship", "cifra"]) {
      expect(html).toContain(`id="btnSettings_${tab}"`);
      expect(html).toContain(`id="settingsPanel_${tab}"`);
    }
    expect(html).toContain('id="btnToggleCfEditor"');
    expect(html).toContain('id="cfEditorPanel"');
  });

  it("src/styles/main.css usa abordagem mobile-first e tokens Luthiaria Sóbria para diagramas dark/light", () => {
    const css = fs.readFileSync(path.resolve(root, "src/styles/main.css"), "utf-8");

    expect(css).toContain("--diagram-bg:");
    expect(css).toContain("--diagram-nut:");
    expect(css).toContain("--diagram-fret:");
    expect(css).toContain("--diagram-string:");
    expect(css).toContain("--diagram-label:");
    expect(css).toMatch(/@media\s*\(\s*min-width:\s*768px\s*\)/);
    expect(css).toMatch(/@media\s*\(\s*min-width:\s*1024px\s*\)/);
  });

  it("diagramas verticais das Abas 2, 3 e 4 utilizam tokens CSS var(--diagram-*) adaptados ao tema", () => {
    const svgMatrix = document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
    buildVerticalMatrixSvg(svgMatrix, getMcState(), getMatrixChordData(0), false);
    expect(svgMatrix.innerHTML).toContain("var(--diagram-nut)");
    expect(svgMatrix.innerHTML).toContain("var(--diagram-fret)");

    const svgTriad = document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
    const invs = getTriadInversionsForDegree(0);
    buildVerticalTriadSvg(svgTriad, invs[0], getMcState());
    expect(svgTriad.innerHTML).toContain("var(--diagram-nut)");

    const svgWs = document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
    buildVerticalWorshipSvg(svgWs, getWorshipChordData(0), getWsState(), false);
    expect(svgWs.innerHTML).toContain("var(--diagram-nut)");

    const svgCf = document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
    const parsed = parseCifraText("G D Em C", false);
    const voicings = resolveVoicingsForChords(parsed, "auto", "worship");
    buildCfVerticalSvg(svgCf, voicings[0], "degree", false);
    expect(svgCf.innerHTML).toContain("var(--diagram-nut)");
  });

  it("Aba 4 separa Posicionamento CAGED na faixa principal de Visualização em Ajustes e expõe seletor individual (007)", () => {
    const html = fs.readFileSync(path.resolve(root, "index.html"), "utf-8");

    expect(html).not.toContain("Filtro de Shape CAGED &amp; Visualização");
    expect(html).not.toContain("Auto (Condução)");
    expect(html).not.toContain('class="stage-desc"');

    const cifraStart = html.indexOf('id="viewCifra"');
    const settingsStart = html.indexOf('id="settingsPanel_cifra"', cifraStart);
    const singleStart = html.indexOf('id="cfSingleSection"', settingsStart);
    expect(cifraStart).toBeGreaterThan(-1);
    expect(settingsStart).toBeGreaterThan(cifraStart);
    expect(singleStart).toBeGreaterThan(settingsStart);

    const quickBarHtml = html.slice(cifraStart, settingsStart);
    const settingsHtml = html.slice(settingsStart, singleStart);
    const singleHtml = html.slice(singleStart);

    expect(quickBarHtml).toContain('id="cfPositionBlock"');
    expect(quickBarHtml).toContain('id="cfShapeFilterButtons"');
    expect(quickBarHtml).toContain('id="cfRegionButtons"');
    expect(quickBarHtml).toContain('id="cfPositionDesc"');
    expect(quickBarHtml).toContain('data-cfregion="open"');
    expect(quickBarHtml).toContain('data-cfregion="mid"');
    expect(quickBarHtml).toContain('data-cfregion="high"');

    expect(settingsHtml).not.toContain('id="cfShapeFilterButtons"');
    expect(settingsHtml).toContain('id="cfViewButtons"');
    expect(settingsHtml).toContain("Visualização da Cifra");

    expect(singleHtml).toContain('id="cfChordShapePicker"');
    expect(singleHtml).toContain('id="cfChordShapeButtons"');
    expect(singleHtml).toContain('id="btnCfResetChordShape"');
  });
});

describe("Coordenador Mobile Studio — Ajustes, Dock de Áudio e Foco no Braço", () => {
  beforeEach(() => {
    resetMobileUiState();
    document.body.innerHTML = `
      <div id="viewPenta"></div>
      <div id="viewChords" class="hidden"></div>
      <div id="viewWorship" class="hidden"></div>
      <div id="viewCifra" class="hidden"></div>
      <button id="navTabPenta"></button>
      <button id="navTabChords"></button>
      <button id="navTabWorship"></button>
      <button id="navTabCifra"></button>

      <button id="btnSettings_penta" aria-expanded="false"><span class="settings-toggle-text">Ajustes</span></button>
      <div id="settingsPanel_penta"></div>
      <button id="btnToggleCfEditor" aria-expanded="false">Editar Cifra</button>
      <div id="cfEditorPanel"></div>

      <span data-fret-region-for="fretboardSvg"></span>
      <div class="fretboard-scroll">
        <div class="fretboard-wrapper">
          <svg id="fretboardSvg"></svg>
        </div>
      </div>

      <div id="mobileAudioDock">
        <button id="dockPlayBtn"><span class="dock-btn-label">Ouvir</span></button>
        <button id="dockStopBtn">Parar</button>
        <button id="dockPadBtn" class="hidden"><span class="dock-btn-label">Pad</span></button>
        <button id="dockMuteBtn"><span class="dock-btn-label">Som</span></button>
        <button id="dockBpmBtn" aria-expanded="false"><span class="dock-bpm-num">95</span></button>
        <div id="dockBpmPopover" class="hidden">
          <strong id="dockBpmVal">95</strong>
          <input id="dockBpmSlider" type="range" min="55" max="170" value="95" />
        </div>
      </div>
    `;
  });

  it("painel Ajustes inicia recolhido e alterna estado acessível ao tocar", () => {
    initMobileStudioUi();
    expect(getMobileUiState().settingsOpen.penta).toBe(false);
    expect(document.getElementById("btnSettings_penta")?.getAttribute("aria-expanded")).toBe("false");

    toggleMobileSettings("penta");
    expect(getMobileUiState().settingsOpen.penta).toBe(true);
    expect(document.getElementById("btnSettings_penta")?.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById("settingsPanel_penta")?.classList.contains("is-open")).toBe(true);
  });

  it("editor da Aba 4 alterna entre recolhido e expandido", () => {
    setCifraEditorOpen(false);
    expect(document.getElementById("cfEditorPanel")?.classList.contains("is-collapsed")).toBe(true);
    expect(document.getElementById("btnToggleCfEditor")?.textContent).toBe("Editar Cifra");

    toggleCifraEditor();
    expect(document.getElementById("cfEditorPanel")?.classList.contains("is-collapsed")).toBe(false);
    expect(document.getElementById("btnToggleCfEditor")?.textContent).toBe("Recolher Cifra");
  });

  it("focusFretboardRegion calcula rolagem proporcional e atualiza selo de casas", () => {
    expect(computeFretScrollLeft(0, 3, 1080, 360)).toBeLessThan(80);
    expect(computeFretScrollLeft(8, 12, 1080, 360)).toBeGreaterThan(280);

    focusFretboardRegion("fretboardSvg", [5, 7, 8, 9], true);
    const scrollEl = document.querySelector(".fretboard-scroll");
    expect(scrollEl?.getAttribute("data-focused-range")).toBe("5-9");
    expect(document.querySelector('[data-fret-region-for="fretboardSvg"]')?.textContent).toBe("Casas 5–9");
  });

  it("sincroniza dock fixo de áudio por aba exibindo Pad exclusivamente na Aba 3 Worship", () => {
    const playSpy = vi.fn();
    const muteSpy = vi.fn();
    const padSpy = vi.fn();

    registerMainTab("penta", { onEnter: () => {}, isMuted: () => false });
    registerMainTab("worship", { onEnter: () => {}, isMuted: () => false });

    registerMobileDockController("penta", {
      getContext: () => ({
        tabId: "penta",
        playLabel: "Ouvir Shape",
        bpm: 95,
        bpmMin: 55,
        bpmMax: 170,
        isMuted: false,
        showPad: false,
        padOn: false,
      }),
      play: playSpy,
      stop: () => {},
      toggleMute: muteSpy,
      updateBpm: () => {},
    });

    registerMobileDockController("worship", {
      getContext: () => ({
        tabId: "worship",
        playLabel: "Ouvir Voicing",
        bpm: 72,
        bpmMin: 50,
        bpmMax: 130,
        isMuted: true,
        showPad: true,
        padOn: true,
      }),
      play: playSpy,
      stop: () => {},
      toggleMute: muteSpy,
      updateBpm: () => {},
      togglePad: padSpy,
    });

    switchMainTab("penta");
    syncMobileAudioDock();
    expect(document.getElementById("dockPadBtn")?.classList.contains("hidden")).toBe(true);
    expect(document.querySelector(".dock-bpm-num")?.textContent).toBe("95");

    mobileDockPlay();
    mobileDockToggleMute();
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(muteSpy).toHaveBeenCalledTimes(1);

    switchMainTab("worship");
    syncMobileAudioDock();
    expect(document.getElementById("dockPadBtn")?.classList.contains("hidden")).toBe(false);
    expect(document.getElementById("dockPadBtn")?.classList.contains("is-active")).toBe(true);
    expect(document.getElementById("dockMuteBtn")?.classList.contains("is-muted")).toBe(true);
    expect(document.querySelector(".dock-bpm-num")?.textContent).toBe("72");

    mobileDockTogglePad();
    expect(padSpy).toHaveBeenCalledTimes(1);
  });
});
