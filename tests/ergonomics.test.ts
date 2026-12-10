import { describe, expect, it } from "vitest";
import { solveChordFingering } from "../src/core/ergonomics";
import { NOTES, STRINGS } from "../src/core/music-theory";
import { getMcState } from "../src/modules/matrizes-caged-triades";
import {
  buildVerticalMatrixSvg,
  buildVerticalTriadSvg,
  getMatrixChordDataForState,
  getTriadInversionsForState,
} from "../src/modules/matrizes-caged-triades/engine";
import {
  CAGED_SHAPE_ORDER,
  type CfStyleId,
  type ChordQuality,
  type ParsedChord,
} from "../src/modules/montador-cifra/data";
import {
  buildAccurateChordVoicing,
  buildCfVerticalSvg,
  parseCifraText,
} from "../src/modules/montador-cifra/parser";
import { getWsState } from "../src/modules/worship-studio";
import {
  buildVerticalWorshipSvg,
  getWorshipChordDataForState,
} from "../src/modules/worship-studio/engine";

const ALL_QUALITIES: readonly ChordQuality[] = [
  "maj",
  "min",
  "sus4",
  "sus2",
  "dom7",
  "maj7",
  "m7",
  "add9",
  "m9",
  "dim",
  "m7b5",
  "power",
];

const ALL_STYLES: readonly CfStyleId[] = [
  "worship",
  "caged_classic",
  "neosoul",
  "rock",
  "bass_slash",
];

describe("Validador Ergonômico CSP e Alocação Real de Dedos (008)", () => {
  it("bloqueia os dois contraexemplos impossíveis reportados (G com D0 solta e D/F# com D7 intermediária)", () => {
    // Contraexemplo 1: G Shape G antigo (E3, A2, D0, G2, B3, e3) — 5 notas pressionadas com D0 solta no meio
    const impossibleG = solveChordFingering([
      { stringIdx: 5, fret: 3 },
      { stringIdx: 4, fret: 2 },
      { stringIdx: 3, fret: 0 },
      { stringIdx: 2, fret: 2 },
      { stringIdx: 1, fret: 3 },
      { stringIdx: 0, fret: 3 },
    ]);
    expect(impossibleG).toBeNull();

    // Contraexemplo 2: D/F# Shape G antigo (A9, D7, G9, B10, e10) — D7 bloqueia pestana A9..G9 e dedo 4 não faz pestana
    const impossibleDOverFSharp = solveChordFingering([
      { stringIdx: 4, fret: 9 },
      { stringIdx: 3, fret: 7 },
      { stringIdx: 2, fret: 9 },
      { stringIdx: 1, fret: 10 },
      { stringIdx: 0, fret: 10 },
    ]);
    expect(impossibleDOverFSharp).toBeNull();

    // 5 notas pressionadas em casas distintas / impossível com 4 dedos
    const fiveFingers = solveChordFingering([
      { stringIdx: 5, fret: 3 },
      { stringIdx: 4, fret: 4 },
      { stringIdx: 3, fret: 5 },
      { stringIdx: 2, fret: 6 },
      { stringIdx: 1, fret: 7 },
    ]);
    expect(fiveFingers).toBeNull();
  });

  it("atribui digitações reais (1–4 e 0) para acordes abertos, pestanas válidas e casos reduzidos", () => {
    // F maior clássico com pestana real de dedo 1 na casa 1
    const fBarre = solveChordFingering([
      { stringIdx: 5, fret: 1 },
      { stringIdx: 4, fret: 3 },
      { stringIdx: 3, fret: 3 },
      { stringIdx: 2, fret: 2 },
      { stringIdx: 1, fret: 1 },
      { stringIdx: 0, fret: 1 },
    ]);
    expect(fBarre).not.toBeNull();
    expect(fBarre!.fingersByString[5]).toBe("1");
    expect(fBarre!.fingersByString[1]).toBe("1");
    expect(fBarre!.fingersByString[0]).toBe("1");
    expect(fBarre!.fingersByString[2]).toBe("2");
    expect(fBarre!.barres.length).toBe(1);
    expect(fBarre!.barres[0]).toMatchObject({ finger: 1, fret: 1, fromString: 5, toString: 0 });

    // D/F# aberto válido (E2, D0, G2, B3, e2): 4 dedos sem pestana atravessando D0
    const openDOverFSharp = solveChordFingering([
      { stringIdx: 5, fret: 2 },
      { stringIdx: 3, fret: 0 },
      { stringIdx: 2, fret: 2 },
      { stringIdx: 1, fret: 3 },
      { stringIdx: 0, fret: 2 },
    ]);
    expect(openDOverFSharp).not.toBeNull();
    expect(openDOverFSharp!.barres.length).toBe(0);
    expect(openDOverFSharp!.fingersByString[3]).toBe("0");
    expect(new Set([
      openDOverFSharp!.fingersByString[5],
      openDOverFSharp!.fingersByString[2],
      openDOverFSharp!.fingersByString[1],
      openDOverFSharp!.fingersByString[0],
    ]).size).toBe(4);

    // Power chord de 2 notas e acorde só com cordas soltas
    const power = solveChordFingering([
      { stringIdx: 5, fret: 5 },
      { stringIdx: 4, fret: 7 },
    ]);
    expect(power).not.toBeNull();
    expect(power!.barres.length).toBe(0);

    const openOnly = solveChordFingering([
      { stringIdx: 3, fret: 0 },
      { stringIdx: 2, fret: 0 },
      { stringIdx: 1, fret: 0 },
    ]);
    expect(openOnly).not.toBeNull();
    expect(openOnly!.fingersByString).toEqual({ 3: "0", 2: "0", 1: "0" });
  });

  it("garante 100% de exequibilidade em todas as 3.600 combinações CAGED (12 tons × 12 qualidades × 5 shapes × 5 estilos)", () => {
    for (let rootPc = 0; rootPc < 12; rootPc++) {
      for (const quality of ALL_QUALITIES) {
        const chordObj: ParsedChord = {
          symbol: `${NOTES[rootPc]}${quality === "maj" ? "" : quality}`,
          rootPc,
          bassPc: null,
          suffix: quality === "maj" ? "" : quality,
          quality,
        };
        for (const shape of CAGED_SHAPE_ORDER) {
          for (const style of ALL_STYLES) {
            const voicing = buildAccurateChordVoicing(chordObj, shape, style, 0);
            const sol = solveChordFingering(voicing.notes);
            expect(sol, `Falha em ${chordObj.symbol} shape=${shape} style=${style}`).not.toBeNull();
            expect(voicing.maxFret).toBeLessThanOrEqual(19);
            expect(voicing.maxFret - voicing.minFret).toBeLessThanOrEqual(4);
            // Cada nota deve carregar exatamente o dedo calculado pelo solver real
            for (const n of voicing.notes) {
              expect(n.finger).toBe(sol!.fingersByString[n.stringIdx]);
            }
          }
        }
      }
    }
  });

  it("garante exequibilidade e preservação do baixo em slash chords (incluindo G e D/F# em Shape G Worship)", () => {
    const gParsed = parseCifraText("G", false)[0];
    const gShapeG = buildAccurateChordVoicing(gParsed, "G", "worship", 0);
    expect(solveChordFingering(gShapeG.notes)).not.toBeNull();
    // Nenhuma pestana atravessando corda solta
    for (const barre of gShapeG.barres) {
      for (const n of gShapeG.notes) {
        if (n.stringIdx >= barre.toString && n.stringIdx <= barre.fromString) {
          expect(n.fret).toBeGreaterThanOrEqual(barre.fret);
        }
      }
    }

    const slashSamples = ["D/F#", "G/B", "C/E", "A/C#", "E/G#", "F/A"];
    for (const sym of slashSamples) {
      const ch = parseCifraText(sym, false)[0];
      for (const shape of CAGED_SHAPE_ORDER) {
        for (const style of ALL_STYLES) {
          const voicing = buildAccurateChordVoicing(ch, shape, style, 0);
          const sol = solveChordFingering(voicing.notes);
          expect(sol, `Slash chord ${sym} falhou em shape=${shape} style=${style}`).not.toBeNull();
          if (style !== "rock") {
            const lowest = [...voicing.notes].sort((a, b) => b.stringIdx - a.stringIdx)[0];
            expect((STRINGS[lowest.stringIdx].pc + lowest.fret) % 12).toBe(ch.bassPc);
          }
        }
      }
    }
  });

  it("aplica alocação real de dedos nas Abas 2 (Matrizes e Tríades) e 3 (Worship Studio)", () => {
    const baseMc = getMcState();
    for (const matrixType of ["am_c", "em_g", "dm_f", "cm_eb", "gm_bb"] as const) {
      for (let degIdx = 0; degIdx < 7; degIdx++) {
        const data = getMatrixChordDataForState({ ...baseMc, matrixType, key: 7 }, degIdx);
        const sol = solveChordFingering(data.activeNotes);
        expect(sol, `Matriz ${matrixType} grau ${degIdx}`).not.toBeNull();
      }
    }

    for (const triadSet of ["high", "mid", "low", "spread"] as const) {
      const invs = getTriadInversionsForState({ ...baseMc, key: 0, triadSet }, 0);
      for (const inv of invs) {
        expect(inv.primary).toBeDefined();
        const sol = solveChordFingering(inv.primary!.points);
        expect(sol, `Tríade ${triadSet} inv ${inv.invIdx}`).not.toBeNull();
        for (const pt of inv.primary!.points) {
          expect(pt.finger).toBe(sol!.fingersByString[pt.stringIdx]);
        }
      }
    }

    const baseWs = getWsState();
    for (const category of ["upper", "open", "spread", "slash", "caged"] as const) {
      for (let degIdx = 0; degIdx < 7; degIdx++) {
        const wsChord = getWorshipChordDataForState({ ...baseWs, key: 7, category }, degIdx);
        const sol = solveChordFingering(wsChord.notes);
        expect(sol, `Worship ${category} grau ${degIdx}`).not.toBeNull();
      }
    }
  });

  it("renderiza barra visual discreta .barre-bar apenas quando há pestana real válida nos diagramas verticais", () => {
    // F maior em Shape E (pestana real casa 1)
    const fChord = parseCifraText("F", false)[0];
    const fVoicing = buildAccurateChordVoicing(fChord, "E", "caged_classic", 0);
    expect(fVoicing.barres.length).toBeGreaterThanOrEqual(1);

    const svgBarre = document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
    buildCfVerticalSvg(svgBarre, fVoicing, "finger", false);
    const barreRects = svgBarre.querySelectorAll("rect.barre-bar");
    expect(barreRects.length).toBe(fVoicing.barres.length);
    expect(svgBarre.innerHTML).toContain("var(--diagram-barre-fill)");

    // C aberto em Shape C (sem pestana real)
    const cChord = parseCifraText("C", false)[0];
    const cVoicing = buildAccurateChordVoicing(cChord, "C", "caged_classic", 0);
    expect(cVoicing.barres.length).toBe(0);
    const svgOpen = document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
    buildCfVerticalSvg(svgOpen, cVoicing, "finger", false);
    expect(svgOpen.querySelectorAll("rect.barre-bar").length).toBe(0);

    // Garantir renderização sem erros nas Abas 2 e 3
    const svgMat = document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
    buildVerticalMatrixSvg(svgMat, getMcState(), getMatrixChordDataForState(getMcState(), 0), false);
    expect(svgMat.innerHTML.length).toBeGreaterThan(0);

    const svgTriad = document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
    const inv = getTriadInversionsForState(getMcState(), 0)[0];
    buildVerticalTriadSvg(svgTriad, inv, getMcState());
    expect(svgTriad.innerHTML.length).toBeGreaterThan(0);

    const svgWs = document.createElementNS("http://www.w3.org/2000/svg", "svg") as unknown as SVGSVGElement;
    buildVerticalWorshipSvg(svgWs, getWorshipChordDataForState(getWsState(), 0), getWsState(), false);
    expect(svgWs.innerHTML.length).toBeGreaterThan(0);
  });
});
