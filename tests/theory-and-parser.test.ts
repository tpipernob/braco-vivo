import { describe, expect, it } from "vitest";
import { STRINGS } from "../src/core/music-theory";
import { formatTabLine } from "../src/core/tab-format";
import { getMcState } from "../src/modules/matrizes-caged-triades";
import {
  getMatrixBaseFret,
  getResolvedSongStepsForState,
  getTriadInversionsForState,
} from "../src/modules/matrizes-caged-triades/engine";
import {
  buildAccurateChordVoicing,
  detectChordQuality,
  getChordShapeCandidates,
  parseCifraText,
  resolveVoicingsForChords,
} from "../src/modules/montador-cifra/parser";
import { getPentaState } from "../src/modules/pentatonica";
import {
  findAllGeometricInstancesForState,
  getCompleteShapePlacementsForState,
  getRootsForState,
} from "../src/modules/pentatonica/engine";
import { getWorshipChordDataForState } from "../src/modules/worship-studio/engine";
import { getWsState } from "../src/modules/worship-studio";

describe("Algoritmos Musicais e Parser PT-BR", () => {
  it("calcula relativas maior/menor corretamente (Am <-> C, G <-> Em)", () => {
    const st = { ...getPentaState(), key: 9, mode: "minor" as const };
    expect(getRootsForState(st)).toEqual({ minorRoot: 9, majorRoot: 0, activeRoot: 9 });

    const stMaj = { ...getPentaState(), key: 7, mode: "major" as const };
    expect(getRootsForState(stMaj)).toEqual({ majorRoot: 7, minorRoot: 4, activeRoot: 7 });
  });

  it("localiza instâncias de células geométricas e placements completos dentro de 0..19", () => {
    const st = { ...getPentaState(), key: 9, mode: "minor" as const };
    const traps = findAllGeometricInstancesForState(st, "trapezoid");
    expect(traps.length).toBeGreaterThan(0);
    traps.forEach((inst) => {
      expect(inst.maxFret - inst.minFret).toBeLessThanOrEqual(4);
      expect(inst.vertices.length).toBe(4);
    });

    const placements = getCompleteShapePlacementsForState(st, "1");
    expect(placements.length).toBeGreaterThanOrEqual(1);
    placements.forEach((p) => {
      expect(p.minF).toBeGreaterThanOrEqual(0);
      expect(p.maxF).toBeLessThanOrEqual(19);
    });
  });

  it("gera 3 inversões de tríades fechadas e spread com abertura <= 4 casas e voice-leading", () => {
    const mc = { ...getMcState(), key: 0, mode: "major" as const, triadSet: "high" as const };
    const invs = getTriadInversionsForState(mc, 0);
    expect(invs.length).toBe(3);
    invs.forEach((inv) => {
      expect(inv.primary).toBeDefined();
      expect(inv.primary!.maxFret - inv.primary!.minFret).toBeLessThanOrEqual(4);
      expect(inv.primary!.points.length).toBe(3);
    });

    const mcSpread = { ...mc, triadSet: "spread" as const, subMode: "triads" as const, songSeq: [0, 4, 5, 3] };
    const steps = getResolvedSongStepsForState(mcSpread);
    expect(steps.length).toBe(4);
    expect(steps.every((s) => s.notes.length === 3)).toBe(true);

    // Casa base nunca pode ser 0 (converte 0 -> 12)
    for (let k = 0; k < 12; k++) {
      expect(getMatrixBaseFret({ ...mc, key: k })).toBeGreaterThanOrEqual(1);
    }
  });

  it("detecta dedos pivô compartilhados no Worship Studio (CAGED)", () => {
    const ws = { ...getWsState(), key: 7, mode: "major" as const, category: "caged" as const, cagedBox: "am_c" as const };
    const chordI = getWorshipChordDataForState(ws, 0);
    expect(chordI.notes.length).toBeGreaterThanOrEqual(3);
    expect(chordI.notes.some((n) => n.isPivot)).toBe(true);
  });

  it("parseia cifras PT-BR filtrando stopwords da letra e preservando acordes A, E e slash-bass D/F#", () => {
    const sample = [
      "[Intro]",
      "Tom: G",
      "G            D/F#          Em7           C",
      "A graça de Deus e o amor me sustentam",
      "A   E/G#   F#m7   D9",
    ].join("\n");

    const chords = parseCifraText(sample, false);
    expect(chords.map((c) => c.symbol)).toEqual(["G", "D/F#", "Em7", "C", "A", "E/G#", "F#m7", "D9"]);

    const dOverFSharp = chords[1];
    expect(dOverFSharp.rootPc).toBe(2); // D
    expect(dOverFSharp.bassPc).toBe(6); // F#
    expect(detectChordQuality("m7(b5)")).toBe("m7b5");
    expect(detectChordQuality("maj7")).toBe("maj7");

    // Injeção de baixo invertido D/F#
    const voicing = buildAccurateChordVoicing(dOverFSharp, "D", "caged_classic", 0);
    const lowestNote = [...voicing.notes].sort((a, b) => b.stringIdx - a.stringIdx)[0];
    expect((STRINGS[lowestNote.stringIdx].pc + lowestNote.fret) % 12).toBe(6); // F# no baixo

    // Voice-leading automático CAGED
    const resolved = resolveVoicingsForChords(chords, "auto", "worship");
    expect(resolved.length).toBe(8);
    expect(resolved.every((v) => v.notes.length >= 3)).toBe(true);
  });

  it("conduz acordes da cifra nas 3 regiões do braço (open, mid, high) dentro de 0..19 casas e abertura <= 4", () => {
    const chords = parseCifraText("G D/F# Em7 C G D/F# Em7 C", false);
    const openList = resolveVoicingsForChords(chords, "auto", "worship", "open");
    const midList = resolveVoicingsForChords(chords, "auto", "worship", "mid");
    const highList = resolveVoicingsForChords(chords, "auto", "worship", "high");

    const avg = (list: typeof openList) =>
      list.reduce((sum, v) => sum + v.avgFret, 0) / list.length;

    expect(avg(openList)).toBeLessThan(avg(midList));
    expect(avg(midList)).toBeLessThan(avg(highList));
    expect(avg(openList)).toBeLessThanOrEqual(4.5);
    expect(avg(midList)).toBeGreaterThanOrEqual(4.5);
    expect(avg(midList)).toBeLessThanOrEqual(8.5);
    expect(avg(highList)).toBeGreaterThanOrEqual(8.0);

    for (const list of [openList, midList, highList]) {
      expect(list[0].selectionReason).toBe("auto_initial");
      expect(list[0].fretDeltaFromPrev).toBeNull();
      expect(list[1].selectionReason).toBe("auto_voice_leading");
      expect(typeof list[1].fretDeltaFromPrev).toBe("number");
      for (const v of list) {
        expect(v.minFret).toBeGreaterThanOrEqual(0);
        expect(v.maxFret).toBeLessThanOrEqual(19);
        expect(v.maxFret - v.minFret).toBeLessThanOrEqual(4);
      }
    }
  });

  it("lista os 5 candidatos CAGED por acorde e aplica override manual pontual sem afetar demais acordes", () => {
    const chords = parseCifraText("G D/F# Em7 C", false);
    const candidates = getChordShapeCandidates(chords[2], "worship");
    expect(candidates.map((c) => c.shapeName)).toEqual(["C", "A", "G", "E", "D"]);
    expect(candidates.every((c) => c.rangeLabel.length > 0 && c.maxFret <= 19)).toBe(true);

    const base = resolveVoicingsForChords(chords, "auto", "worship", "open");
    const altShape = base[2].shapeName === "A" ? "C" : "A";
    const withOverride = resolveVoicingsForChords(chords, "auto", "worship", "open", { 2: altShape });

    expect(withOverride[0].shapeName).toBe(base[0].shapeName);
    expect(withOverride[1].shapeName).toBe(base[1].shapeName);
    expect(withOverride[2].shapeName).toBe(altShape);
    expect(withOverride[2].isManualOverride).toBe(true);
    expect(withOverride[2].selectionReason).toBe("manual_override");
    expect(withOverride[2].autoSuggestedShape).toBe(base[2].shapeName);

    const fixed = resolveVoicingsForChords(chords, "E", "caged_classic", "open");
    expect(fixed.every((v) => v.shapeName === "E" && v.selectionReason === "fixed_shape")).toBe(true);
  });

  it("formata linha ASCII de tablatura preservando colunas", () => {
    const line = formatTabLine("e", [{ col: 2, text: "12" }, { col: 6, text: "15" }], 12);
    expect(line).toBe("e |--12--15----|");
  });
});
