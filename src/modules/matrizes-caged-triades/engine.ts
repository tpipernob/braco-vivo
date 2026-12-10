import { playMidiNote } from "../../core/audio";
import { renderVerticalBarreSvg, solveChordFingering, type BarreSpan } from "../../core/ergonomics";
import { HARMONIC_FIELDS, NOTES, NOTE_NAMES_PT, STRINGS } from "../../core/music-theory";
import type { HarmonicDegree } from "../../core/types";
import {
  MATRIX_DEFS,
  TRIAD_STRING_SETS,
  type MatrixChordVariant,
  type McState,
} from "./data";

export interface MatrixActiveNote {
  stringIdx: number;
  relFret: number;
  fret: number;
  pc: number;
  midi: number;
  finger: string;
  chordDeg: string;
}

export interface MatrixChordData {
  degIdx: number;
  deg: HarmonicDegree;
  chordName: string;
  variant: MatrixChordVariant;
  vIdx: number;
  totalVariants: number;
  activeNotes: MatrixActiveNote[];
  barres: BarreSpan[];
}

export interface TriadPoint {
  stringIdx: number;
  fret: number;
  interval: number;
  pc: number;
  midi: number;
  degLabel: string;
  finger: string;
  isRoot: boolean;
  isThird: boolean;
}

export interface TriadOccurrence {
  minFret: number;
  maxFret: number;
  avgFret: number;
  points: TriadPoint[];
  barres: BarreSpan[];
}

export interface TriadInversionData {
  invIdx: number;
  invName: string;
  chordName: string;
  deg: HarmonicDegree;
  primary: TriadOccurrence | undefined;
  allOccurrences: TriadOccurrence[];
}

export interface ResolvedSongStep {
  stepIdx: number;
  degIdx: number;
  roman: string;
  chordName: string;
  invName?: string;
  invIdx?: number;
  notes: Array<{ stringIdx: number; fret: number; midi: number }>;
  matrixChordData: MatrixChordData | null;
  triadOcc: TriadOccurrence | null | undefined;
}

export function getMatrixBaseFret(mcState: McState): number {
  const minorRoot = mcState.mode === "minor" ? mcState.key : (mcState.key + 9) % 12;
  const matDef = MATRIX_DEFS[mcState.matrixType];
  const refStr = matDef.refStr;
  let f = (minorRoot - STRINGS[refStr].pc - matDef.refOffset + 24) % 12;
  if (f === 0) f = 12;
  return f;
}

export function getMatrixChordDataForState(mcState: McState, degIdx: number): MatrixChordData {
  const deg = HARMONIC_FIELDS[mcState.mode][degIdx];
  const matDef = MATRIX_DEFS[mcState.matrixType];
  const variants = matDef.majorChords[deg.majorIdx];
  const vIdx = mcState.variantByDeg[degIdx] % variants.length;
  const variant = variants[vIdx];
  const baseFret = getMatrixBaseFret(mcState);
  const chordRoot = (mcState.key + deg.offset) % 12;

  let chordName = `${NOTES[chordRoot]}${variant.suffix}`;
  if (variant.suffix.includes("V/3ª")) {
    const fifthRoot = mcState.mode === "major" ? (mcState.key + 7) % 12 : (mcState.key + 10) % 12;
    chordName = `${NOTES[fifthRoot]}/${NOTES[chordRoot]}`;
  }

  const degLabelsMap: Record<number, string> = {
    0: "1", 1: "b2", 2: "9", 3: "b3", 4: "3", 5: "4",
    6: "b5", 7: "5", 8: "#5", 9: "6", 10: "b7", 11: "7M",
  };

  const rawPoints = variant.dots.map(([s, rel]) => ({
    stringIdx: s,
    relFret: rel,
    fret: baseFret + rel,
  }));
  const ergonomicSol = solveChordFingering(rawPoints);

  const activeNotes: MatrixActiveNote[] = rawPoints.map((pt) => {
    const pc = (STRINGS[pt.stringIdx].pc + pt.fret) % 12;
    const iv = (pc - chordRoot + 12) % 12;
    const dotMeta = matDef.dots.find((d) => d.s === pt.stringIdx && d.rel === pt.relFret);
    const finger = ergonomicSol
      ? ergonomicSol.fingersByString[pt.stringIdx]
      : dotMeta
        ? dotMeta.finger
        : String(pt.relFret + 1);
    return {
      stringIdx: pt.stringIdx,
      relFret: pt.relFret,
      fret: pt.fret,
      pc,
      midi: STRINGS[pt.stringIdx].midi + pt.fret,
      finger,
      chordDeg: degLabelsMap[iv] || "1",
    };
  });

  return {
    degIdx,
    deg,
    chordName,
    variant,
    vIdx,
    totalVariants: variants.length,
    activeNotes,
    barres: ergonomicSol ? ergonomicSol.barres : [],
  };
}

/**
 * W002 / W003: Marcadores `X` sempre visíveis para cordas abafadas na Matriz Base
 * (`isMutedByMatrix`) e nos acordes (`isMutedByChord`), desacoplados de `mcState.muteEnabled`.
 */
export function buildVerticalMatrixSvg(
  svgEl: SVGSVGElement,
  mcState: McState,
  activeChordData: MatrixChordData | null = null,
  isMini = false
): void {
  svgEl.innerHTML = "";
  const baseFret = getMatrixBaseFret(mcState);
  const matDef = MATRIX_DEFS[mcState.matrixType];

  const width = isMini ? 210 : 250;
  const height = isMini ? 255 : 295;
  const leftPad = isMini ? 36 : 44;
  const rightPad = isMini ? 18 : 22;
  const topPad = isMini ? 34 : 42;
  const bottomPad = isMini ? 26 : 30;

  const gridW = width - leftPad - rightPad;
  const gridH = height - topPad - bottomPad;
  const colStep = gridW / 5;
  const rowStep = gridH / 4;

  const createSvgEl = (tag: string, attrs: Record<string, string | number> = {}): SVGElement => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  };

  const getColX = (stringIdx: number): number => leftPad + (5 - stringIdx) * colStep;
  const getRowY = (relFret: number): number => topPad + relFret * rowStep + rowStep / 2;

  svgEl.appendChild(createSvgEl("line", {
    x1: leftPad, y1: topPad, x2: width - rightPad, y2: topPad,
    stroke: "var(--diagram-nut)", "stroke-width": isMini ? "4" : "5",
  }));

  for (let r = 0; r < 4; r++) {
    const yBottom = topPad + (r + 1) * rowStep;
    svgEl.appendChild(createSvgEl("line", {
      x1: leftPad, y1: yBottom, x2: width - rightPad, y2: yBottom,
      stroke: "var(--diagram-fret)", "stroke-width": "1.3",
    }));

    const fretNumTxt = createSvgEl("text", {
      x: leftPad - (isMini ? 16 : 20),
      y: topPad + r * rowStep + rowStep / 2 + 4,
      fill: r === 0 ? "var(--diagram-fret-accent-cool)" : "var(--diagram-label-muted)",
      "font-size": isMini ? "10" : "11",
      "font-weight": r === 0 ? "800" : "600",
      "text-anchor": "middle",
    });
    fretNumTxt.textContent = `${baseFret + r}ª`;
    svgEl.appendChild(fretNumTxt);
  }

  const activeMap = new Map<string, MatrixActiveNote>();
  const usedStringsSet = new Set<number>();
  if (activeChordData) {
    activeChordData.activeNotes.forEach((n) => {
      activeMap.set(`${n.stringIdx}-${n.relFret}`, n);
      usedStringsSet.add(n.stringIdx);
    });
  }

  const stringOrder = [5, 4, 3, 2, 1, 0];
  stringOrder.forEach((sIdx, colIdx) => {
    const x = leftPad + colIdx * colStep;
    const isMutedByMatrix = matDef.mutedStrings.includes(sIdx);
    const isMutedByChord = Boolean(activeChordData && !usedStringsSet.has(sIdx));
    const showMuteX = isMutedByMatrix || isMutedByChord;

    svgEl.appendChild(createSvgEl("line", {
      x1: x, y1: topPad, x2: x, y2: topPad + gridH,
      stroke: showMuteX ? "var(--diagram-string-muted)" : "var(--diagram-string)",
      "stroke-dasharray": showMuteX ? "3 2" : "none",
      "stroke-width": (1.8 - colIdx * 0.14).toFixed(2),
    }));

    const lbl = createSvgEl("text", {
      x, y: height - (isMini ? 8 : 10),
      fill: showMuteX ? "var(--diagram-label-muted)" : "var(--diagram-label)",
      "font-size": isMini ? "12" : "14",
      "font-weight": "700",
      "text-anchor": "middle",
    });
    lbl.textContent = STRINGS[sIdx].name;
    svgEl.appendChild(lbl);

    if (showMuteX) {
      const xSize = isMini ? 5.5 : 7.5;
      const xY = topPad - (isMini ? 13 : 16);
      const xColor = isMutedByChord && !isMutedByMatrix ? "var(--diagram-mute-x)" : "var(--diagram-label)";
      svgEl.appendChild(createSvgEl("line", {
        x1: x - xSize, y1: xY - xSize, x2: x + xSize, y2: xY + xSize,
        stroke: xColor, "stroke-width": "2.2",
      }));
      svgEl.appendChild(createSvgEl("line", {
        x1: x + xSize, y1: xY - xSize, x2: x - xSize, y2: xY + xSize,
        stroke: xColor, "stroke-width": "2.2",
      }));
    }
  });

  if (activeChordData && activeChordData.barres.length > 0) {
    renderVerticalBarreSvg({
      svgEl,
      barres: activeChordData.barres,
      baseFret,
      span: 4,
      isMini,
      getColX,
      getRowY,
    });
  }

  const dotRadius = isMini ? 11.5 : 14.5;
  matDef.dots.forEach((dot) => {
    const cx = getColX(dot.s);
    const cy = getRowY(dot.rel);
    const fret = baseFret + dot.rel;
    const pc = (STRINGS[dot.s].pc + fret) % 12;
    const midi = STRINGS[dot.s].midi + fret;
    const chordNote = activeMap.get(`${dot.s}-${dot.rel}`);
    const isChordDot = Boolean(chordNote);

    let fillColor = "var(--diagram-ghost-dot)";
    let textColor = "var(--diagram-ghost-text)";

    if (activeChordData === null) {
      if (dot.role === "minor_root") {
        fillColor = "#26a6c9";
        textColor = "#ffffff";
      } else if (dot.role === "major_root") {
        fillColor = "#d9923b";
        textColor = "#ffffff";
      }
    } else if (isChordDot) {
      fillColor = "#2e9660";
      textColor = "#ffffff";
    }

    const g = createSvgEl("g", {
      class: "note-group",
      "data-string": dot.s,
      "data-fret": fret,
      "data-midi": midi,
    });

    g.appendChild(createSvgEl("circle", {
      cx, cy, r: dotRadius,
      fill: fillColor,
      stroke: isChordDot ? "var(--diagram-dot-stroke)" : "none",
      "stroke-width": isChordDot ? "1.5" : "0",
      class: "note-circle",
    }));

    let labelText = dot.finger;
    if (mcState.dotLabel === "note") {
      labelText = NOTES[pc];
    } else if (mcState.dotLabel === "degree") {
      if (chordNote) labelText = chordNote.chordDeg;
      else if (dot.role === "minor_root") labelText = "vi";
      else if (dot.role === "major_root") labelText = "I";
      else labelText = dot.finger;
    }

    const txt = createSvgEl("text", {
      x: cx,
      y: cy + (isMini ? 4 : 5),
      fill: textColor,
      "font-size": isMini ? "10.5" : "12.5",
      "font-weight": "800",
      "text-anchor": "middle",
    });
    txt.textContent = labelText;
    g.appendChild(txt);

    if (!isMini) {
      const updateReadout = (): void => {
        const degHint = chordNote ? ` • Grau no acorde: <strong>${chordNote.chordDeg}</strong>` : "";
        const readout = document.getElementById("mcHoverReadout");
        if (readout) {
          readout.innerHTML =
            `<strong>${NOTES[pc]} (${NOTE_NAMES_PT[NOTES[pc]]})</strong> • Dedo <strong>${dot.finger}</strong>${degHint} • ${STRINGS[dot.s].num}ª corda (${STRINGS[dot.s].name}), casa ${fret}`;
        }
      };
      g.addEventListener("mouseenter", updateReadout);
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        updateReadout();
        playMidiNote(midi, 0.85);
        g.classList.add("playing");
        setTimeout(() => g.classList.remove("playing"), 450);
      });
    }

    svgEl.appendChild(g);
  });
}

export function getTriadInversionsForState(mcState: McState, degIdx: number): TriadInversionData[] {
  const deg = HARMONIC_FIELDS[mcState.mode][degIdx];
  const setCfg = TRIAD_STRING_SETS[mcState.triadSet];
  const chordRoot = (mcState.key + deg.offset) % 12;
  const third = deg.quality === "maj" ? 4 : 3;
  const fifth = deg.quality === "dim" ? 6 : 7;
  const suffix = deg.quality === "min" ? "m" : deg.quality === "dim" ? "dim" : "";
  const chordName = `${NOTES[chordRoot]}${suffix}`;

  const invDefs = setCfg.spread
    ? [
        { name: "Spread Fundamental (1–5–3)", order: [0, fifth, third] },
        { name: "Spread 1ª Inversão (3–1–5)", order: [third, 0, fifth] },
        { name: "Spread 2ª Inversão (5–3–1)", order: [fifth, third, 0] },
      ]
    : [
        { name: "Estado Fundamental (1–3–5)", order: [0, third, fifth] },
        { name: "1ª Inversão (3–5–1)", order: [third, fifth, 0] },
        { name: "2ª Inversão (5–1–3)", order: [fifth, 0, third] },
      ];

  return invDefs.map((inv, invIdx) => {
    const occurrences: TriadOccurrence[] = [];
    const sLow = setCfg.strings[0];
    const pcLow = (chordRoot + inv.order[0]) % 12;

    for (let f0 = 1; f0 <= 16; f0++) {
      if ((STRINGS[sLow].pc + f0) % 12 !== pcLow) continue;
      const pts: Array<{ stringIdx: number; fret: number; interval: number }> = [
        { stringIdx: sLow, fret: f0, interval: inv.order[0] },
      ];
      let ok = true;
      for (let i = 1; i < 3; i++) {
        const sCur = setCfg.strings[i];
        const tPc = (chordRoot + inv.order[i]) % 12;
        const cands: number[] = [];
        for (let f = Math.max(1, f0 - 3); f <= Math.min(18, f0 + 4); f++) {
          if ((STRINGS[sCur].pc + f) % 12 === tPc) cands.push(f);
        }
        if (cands.length === 0) {
          ok = false;
          break;
        }
        cands.sort((a, b) => Math.abs(a - f0) - Math.abs(b - f0));
        pts.push({ stringIdx: sCur, fret: cands[0], interval: inv.order[i] });
      }
      if (!ok) continue;
      const frets = pts.map((p) => p.fret);
      const minF = Math.min(...frets);
      const maxF = Math.max(...frets);
      if (maxF - minF <= 4) {
        const triadSol = solveChordFingering(pts);
        if (!triadSol) continue;
        const enrichedPts: TriadPoint[] = pts.map((p) => {
          const pc = (STRINGS[p.stringIdx].pc + p.fret) % 12;
          const degLbl =
            p.interval === 0
              ? "1"
              : p.interval === third
                ? third === 4
                  ? "3"
                  : "b3"
                : fifth === 7
                  ? "5"
                  : "b5";
          return {
            ...p,
            pc,
            midi: STRINGS[p.stringIdx].midi + p.fret,
            degLabel: degLbl,
            finger: triadSol.fingersByString[p.stringIdx] || String(p.fret - minF + 1),
            isRoot: p.interval === 0,
            isThird: p.interval === third,
          };
        });
        occurrences.push({
          minFret: minF,
          maxFret: maxF,
          avgFret: frets.reduce((a, b) => a + b, 0) / 3,
          points: enrichedPts,
          barres: triadSol.barres,
        });
      }
    }

    occurrences.sort((a, b) => a.minFret - b.minFret);
    const primary = occurrences.find((o) => o.minFret >= 3 && o.minFret <= 10) || occurrences[0];

    return {
      invIdx,
      invName: inv.name,
      chordName,
      deg,
      primary,
      allOccurrences: occurrences,
    };
  });
}

/**
 * W002 / W003: Marcadores `X` sempre visíveis para cordas abafadas em tríades,
 * independentemente de `mcState.muteEnabled`.
 */
export function buildVerticalTriadSvg(
  svgEl: SVGSVGElement,
  invData: TriadInversionData | null | undefined,
  mcState: McState
): void {
  svgEl.innerHTML = "";
  if (!invData || !invData.primary) return;

  const occ = invData.primary;
  const baseFret = occ.minFret;

  const width = 220;
  const height = 260;
  const leftPad = 38;
  const rightPad = 20;
  const topPad = 30;
  const bottomPad = 28;

  const gridW = width - leftPad - rightPad;
  const gridH = height - topPad - bottomPad;
  const colStep = gridW / 5;
  const rowStep = gridH / 4;

  const createSvgEl = (tag: string, attrs: Record<string, string | number> = {}): SVGElement => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  };

  const getColX = (stringIdx: number): number => leftPad + (5 - stringIdx) * colStep;
  const getRowY = (relFret: number): number => topPad + relFret * rowStep + rowStep / 2;

  svgEl.appendChild(createSvgEl("line", {
    x1: leftPad, y1: topPad, x2: width - rightPad, y2: topPad,
    stroke: "var(--diagram-nut)", "stroke-width": "4.5",
  }));

  for (let r = 0; r < 4; r++) {
    const yBottom = topPad + (r + 1) * rowStep;
    svgEl.appendChild(createSvgEl("line", {
      x1: leftPad, y1: yBottom, x2: width - rightPad, y2: yBottom,
      stroke: "var(--diagram-fret)", "stroke-width": "1.3",
    }));

    const fretNumTxt = createSvgEl("text", {
      x: leftPad - 17,
      y: topPad + r * rowStep + rowStep / 2 + 4,
      fill: r === 0 ? "var(--diagram-fret-accent-cool)" : "var(--diagram-label-muted)",
      "font-size": "10.5",
      "font-weight": r === 0 ? "800" : "600",
      "text-anchor": "middle",
    });
    fretNumTxt.textContent = `${baseFret + r}ª`;
    svgEl.appendChild(fretNumTxt);
  }

  const activeStrings = new Set(occ.points.map((p) => p.stringIdx));
  const stringOrder = [5, 4, 3, 2, 1, 0];

  stringOrder.forEach((sIdx, colIdx) => {
    const x = leftPad + colIdx * colStep;
    const isMuted = !activeStrings.has(sIdx);

    svgEl.appendChild(createSvgEl("line", {
      x1: x, y1: topPad, x2: x, y2: topPad + gridH,
      stroke: isMuted ? "var(--diagram-string-muted)" : "var(--diagram-string)",
      "stroke-dasharray": isMuted ? "3 2" : "none",
      "stroke-width": (1.8 - colIdx * 0.14).toFixed(2),
    }));

    const lbl = createSvgEl("text", {
      x, y: height - 9,
      fill: isMuted ? "var(--diagram-label-muted)" : "var(--diagram-label)",
      "font-size": "12.5",
      "font-weight": "700",
      "text-anchor": "middle",
    });
    lbl.textContent = STRINGS[sIdx].name;
    svgEl.appendChild(lbl);

    if (isMuted) {
      const xSize = 6;
      const xY = topPad - 14;
      svgEl.appendChild(createSvgEl("line", {
        x1: x - xSize, y1: xY - xSize, x2: x + xSize, y2: xY + xSize,
        stroke: "var(--diagram-mute-x)", "stroke-width": "2.2",
      }));
      svgEl.appendChild(createSvgEl("line", {
        x1: x + xSize, y1: xY - xSize, x2: x - xSize, y2: xY + xSize,
        stroke: "var(--diagram-mute-x)", "stroke-width": "2.2",
      }));
    }
  });

  renderVerticalBarreSvg({
    svgEl,
    barres: occ.barres,
    baseFret,
    span: 4,
    isMini: true,
    getColX,
    getRowY,
  });

  occ.points.forEach((pt) => {
    const rel = pt.fret - baseFret;
    const cx = getColX(pt.stringIdx);
    const cy = getRowY(rel);

    let fillColor = "#26a6c9";
    if (pt.isRoot) fillColor = "#e05246";
    else if (pt.isThird) fillColor = "#2e9660";

    const g = createSvgEl("g", {
      class: "note-group",
      "data-string": pt.stringIdx,
      "data-fret": pt.fret,
      "data-midi": pt.midi,
    });

    g.appendChild(createSvgEl("circle", {
      cx, cy, r: 12.5,
      fill: fillColor,
      stroke: "var(--diagram-dot-stroke)",
      "stroke-width": "1.5",
      class: "note-circle",
    }));

    let lblText = pt.finger;
    if (mcState.dotLabel === "note") lblText = NOTES[pt.pc];
    else if (mcState.dotLabel === "degree") lblText = pt.degLabel;

    const txt = createSvgEl("text", {
      x: cx, y: cy + 4,
      fill: "#ffffff",
      "font-size": "11.5",
      "font-weight": "800",
      "text-anchor": "middle",
    });
    txt.textContent = lblText;
    g.appendChild(txt);

    g.addEventListener("click", (e) => {
      e.stopPropagation();
      playMidiNote(pt.midi, 0.85);
      g.classList.add("playing");
      setTimeout(() => g.classList.remove("playing"), 450);
    });

    svgEl.appendChild(g);
  });
}

export function getResolvedSongStepsForState(mcState: McState): ResolvedSongStep[] {
  if (mcState.subMode === "matrix") {
    return mcState.songSeq.map((degIdx, stepIdx) => {
      const cData = getMatrixChordDataForState(mcState, degIdx);
      return {
        stepIdx,
        degIdx,
        roman: cData.deg.roman,
        chordName: cData.chordName,
        notes: cData.activeNotes,
        matrixChordData: cData,
        triadOcc: null,
      };
    });
  } else {
    let prevAvg = 6.5;
    return mcState.songSeq.map((degIdx, stepIdx) => {
      const deg = HARMONIC_FIELDS[mcState.mode][degIdx];
      const invs = getTriadInversionsForState(mcState, degIdx);
      let bestInv = invs[0];
      let bestOcc = invs[0].primary;
      let bestDist = 999;

      invs.forEach((inv) => {
        inv.allOccurrences.forEach((occ) => {
          if (occ.minFret >= 2 && occ.maxFret <= 13) {
            const dist = Math.abs(occ.avgFret - prevAvg) + Math.abs(occ.avgFret - 6.5) * 0.4;
            if (dist < bestDist) {
              bestDist = dist;
              bestInv = inv;
              bestOcc = occ;
            }
          }
        });
      });

      if (bestOcc) prevAvg = bestOcc.avgFret;
      return {
        stepIdx,
        degIdx,
        roman: deg.roman,
        chordName: bestInv.chordName,
        invName: bestInv.invName,
        invIdx: bestInv.invIdx,
        notes: bestOcc ? bestOcc.points : [],
        matrixChordData: null,
        triadOcc: bestOcc,
      };
    });
  }
}
