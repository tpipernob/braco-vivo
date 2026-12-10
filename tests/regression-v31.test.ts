import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resetAudioContextForTests, stopAudio } from "../src/core/audio";
import { switchMainTab } from "../src/core/navigation";
import { initApp } from "../src/main";
import { getMcState } from "../src/modules/matrizes-caged-triades";
import {
  buildVerticalMatrixSvg,
  buildVerticalTriadSvg,
  getMatrixChordDataForState,
  getTriadInversionsForState,
} from "../src/modules/matrizes-caged-triades/engine";
import {
  buildAccurateChordVoicing,
  buildCfVerticalSvg,
  parseCifraText,
} from "../src/modules/montador-cifra/parser";
import {
  getWorshipChordData,
  getWsState,
  setWsKey,
  startWorshipPad,
  stopWorshipPad,
} from "../src/modules/worship-studio";
import { buildVerticalWorshipSvg } from "../src/modules/worship-studio/engine";
import { getWorshipPadNodes } from "../src/modules/worship-studio/pad";

function loadIndexHtmlBody(): void {
  const htmlPath = path.resolve(process.cwd(), "index.html");
  const raw = fs.readFileSync(htmlPath, "utf-8");
  const bodyMatch = raw.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (!bodyMatch) throw new Error("index.html sem <body>");
  document.body.innerHTML = bodyMatch[1].replace(/<script[\s\S]*?<\/script>/gi, "");
}

function createMockAudioContext() {
  const createdOscs: Array<{ stopped: boolean; stop: ReturnType<typeof vi.fn> }> = [];
  const createdGains: Array<{ disconnected: boolean; disconnect: ReturnType<typeof vi.fn> }> = [];

  const mockCtx = {
    currentTime: 10,
    state: "running",
    destination: {},
    resume: vi.fn(),
    createOscillator: vi.fn(() => {
      const osc = {
        type: "sine",
        frequency: { setValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stopped: false,
        stop: vi.fn(() => {
          osc.stopped = true;
        }),
      };
      createdOscs.push(osc);
      return osc;
    }),
    createGain: vi.fn(() => {
      const gain = {
        gain: {
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          setTargetAtTime: vi.fn(),
        },
        connect: vi.fn(),
        disconnected: false,
        disconnect: vi.fn(() => {
          gain.disconnected = true;
        }),
      };
      createdGains.push(gain);
      return gain;
    }),
    createBiquadFilter: vi.fn(() => ({
      type: "lowpass",
      frequency: {
        setValueAtTime: vi.fn(),
        exponentialRampToValueAtTime: vi.fn(),
      },
      Q: { setValueAtTime: vi.fn() },
      connect: vi.fn(),
    })),
  };

  return { mockCtx, createdOscs, createdGains };
}

describe("Regressão v31 — Regras vigiadas W001–W004 e O001", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    loadIndexHtmlBody();
    const { mockCtx } = createMockAudioContext();
    resetAudioContextForTests(mockCtx as unknown as AudioContext);
    initApp();
  });

  afterEach(() => {
    stopWorshipPad();
    vi.runAllTimers();
    vi.useRealTimers();
    resetAudioContextForTests(null);
  });

  it("W001: stopWorshipPad captura referência local e não derruba pad recém-iniciado ao trocar de tom", () => {
    startWorshipPad();
    const firstNodes = getWorshipPadNodes();
    expect(firstNodes).not.toBeNull();
    expect(getWsState().padOn).toBe(true);

    // Troca de tom rápida com o pad ligado (dispara stopWorshipPad + startWorshipPad em < 400ms)
    setWsKey(0);
    const secondNodes = getWorshipPadNodes();
    expect(secondNodes).not.toBeNull();
    expect(secondNodes).not.toBe(firstNodes);
    expect(getWsState().padOn).toBe(true);

    // Avança 500ms para o timer de 400ms do fade-out anterior disparar
    vi.advanceTimersByTime(500);

    // Os osciladores antigos foram parados, mas o novo pad permanece intacto e ativo
    expect(getWorshipPadNodes()).toBe(secondNodes);
    expect(getWsState().padOn).toBe(true);
    const firstOscs = firstNodes!.oscs as unknown as Array<{ stopped: boolean }>;
    const secondOscs = secondNodes!.oscs as unknown as Array<{ stopped: boolean }>;
    expect(firstOscs.every((o) => o.stopped)).toBe(true);
    expect(secondOscs.every((o) => !o.stopped)).toBe(true);
  });

  it("O001: switchMainTab desliga o Ambient Pad ao sair da Aba 3, mas stopAudio interno mantém o pad", () => {
    switchMainTab("worship");
    startWorshipPad();
    expect(getWsState().padOn).toBe(true);
    expect(getWorshipPadNodes()).not.toBeNull();

    // Ação interna na Aba 3 (stopAudio) preserva o Ambient Pad
    stopAudio();
    expect(getWsState().padOn).toBe(true);
    expect(getWorshipPadNodes()).not.toBeNull();

    // Trocar para Aba 1 deve encerrar o Ambient Pad automaticamente
    switchMainTab("penta");
    expect(getWsState().padOn).toBe(false);
    expect(getWorshipPadNodes()).toBeNull();
  });

  it("W002: Aba 2 (Matriz Base, Acorde e Tríade) sempre exibe marcadores X mesmo com muteEnabled=false", () => {
    const mcState = getMcState();
    mcState.muteEnabled = false;
    mcState.matrixType = "am_c"; // mutedStrings: [5] (1 corda abafada na Matriz Base = 2 linhas de X)

    const svgBase = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    buildVerticalMatrixSvg(svgBase, mcState, null, false);
    const baseXLlines = Array.from(svgBase.querySelectorAll("line")).filter(
      (l) => l.getAttribute("stroke-width") === "2.2"
    );
    expect(baseXLlines.length).toBe(2); // 1 X = 2 linhas cruzadas

    const chordData = getMatrixChordDataForState(mcState, 0);
    const svgChord = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    buildVerticalMatrixSvg(svgChord, mcState, chordData, false);
    const chordXLines = Array.from(svgChord.querySelectorAll("line")).filter(
      (l) => l.getAttribute("stroke-width") === "2.2"
    );
    expect(chordXLines.length).toBeGreaterThanOrEqual(2);

    const invs = getTriadInversionsForState(mcState, 0);
    const svgTriad = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    buildVerticalTriadSvg(svgTriad, invs[0], mcState);
    const triadXLines = Array.from(svgTriad.querySelectorAll("line")).filter(
      (l) => l.getAttribute("stroke-width") === "2.2"
    );
    expect(triadXLines.length).toBe(6); // 3 cordas abafadas em tríade = 6 linhas de X
  });

  it("W003: Aba 3 (Worship Studio) sempre exibe marcadores X mesmo com muteEnabled=false", () => {
    const wsState = getWsState();
    wsState.muteEnabled = false;
    wsState.category = "upper";
    const wData = getWorshipChordData(0);

    const svgWs = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    buildVerticalWorshipSvg(svgWs, wData, wsState, false);
    const wsXLines = Array.from(svgWs.querySelectorAll("line")).filter(
      (l) => l.getAttribute("stroke-width") === "2.2"
    );
    const expectedMutedStrings = 6 - new Set(wData.notes.map((n) => n.stringIdx)).size;
    expect(wsXLines.length).toBe(expectedMutedStrings * 2);
  });

  it("W004: Aba 4 (buildCfVerticalSvg) mantém topPad 42/34 e impede corte superior (y >= 1) em cordas soltas", () => {
    const parsed = parseCifraText("G");
    expect(parsed.length).toBe(1);
    const voicing = buildAccurateChordVoicing(parsed[0], "G", "caged_classic", 0);
    expect(voicing.hasOpen).toBe(true);

    // Normal (topPad = 42)
    const svgFull = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    buildCfVerticalSvg(svgFull, voicing, "degree", false);
    const circlesFull = Array.from(svgFull.querySelectorAll("circle"));
    expect(circlesFull.length).toBeGreaterThan(0);
    circlesFull.forEach((c) => {
      const cy = Number(c.getAttribute("cy"));
      const r = Number(c.getAttribute("r"));
      expect(cy - r).toBeGreaterThanOrEqual(1);
    });

    // Mini (topPad = 34)
    const svgMini = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    buildCfVerticalSvg(svgMini, voicing, "degree", true);
    const circlesMini = Array.from(svgMini.querySelectorAll("circle"));
    expect(circlesMini.length).toBeGreaterThan(0);
    circlesMini.forEach((c) => {
      const cy = Number(c.getAttribute("cy"));
      const r = Number(c.getAttribute("r"));
      expect(cy - r).toBeGreaterThanOrEqual(1);
    });
  });
});
