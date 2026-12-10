import { playMidiNote } from "../../core/audio";
import { renderVerticalBarreSvg, solveChordFingering, type BarreSpan } from "../../core/ergonomics";
import {
  HARMONIC_FIELDS,
  NOTES,
  NOTE_NAMES_PT,
  STRINGS,
  WORSHIP_INTERVAL_NAMES,
} from "../../core/music-theory";
import type { HarmonicDegree } from "../../core/types";
import {
  WORSHIP_CAGED_MATRICES,
  WORSHIP_TEMPLATES,
  type WorshipCagedChordVariant,
  type WorshipCagedMatrixDef,
  type WorshipFreeTemplate,
  type WsState,
} from "./data";

export interface WorshipNote {
  stringIdx: number;
  relFret?: number;
  fret: number;
  pc: number;
  midi: number;
  interval: number;
  degLabel: string;
  finger: string;
  isRoot: boolean;
  isColor: boolean;
  isTopNote: boolean;
  sharedWith: string[];
  isPivot?: boolean;
}

export interface WorshipChordData {
  degIdx: number;
  deg: HarmonicDegree;
  chordName: string;
  tpl: WorshipCagedChordVariant | WorshipFreeTemplate;
  vIdx: number;
  totalVariants: number;
  minFret: number;
  maxFret: number;
  isCagedBox: boolean;
  boxDef: WorshipCagedMatrixDef | null;
  notes: WorshipNote[];
  barres: BarreSpan[];
  topNoteName: string;
}

export function getWsCagedBaseFret(wsState: WsState): number {
  const minorRoot = wsState.mode === "minor" ? wsState.key : (wsState.key + 9) % 12;
  const boxDef = WORSHIP_CAGED_MATRICES[wsState.cagedBox];
  const refStr = boxDef.refStr;
  let f = (minorRoot - STRINGS[refStr].pc - boxDef.refOffset + 24) % 12;
  if (f === 0) f = 12;
  return f;
}

export function buildSingleWorshipChord(wsState: WsState, degIdx: number): WorshipChordData {
  const deg = HARMONIC_FIELDS[wsState.mode][degIdx];
  const chordRoot = (wsState.key + deg.offset) % 12;

  if (wsState.category === "caged") {
    const boxDef = WORSHIP_CAGED_MATRICES[wsState.cagedBox];
    const variants = boxDef.majorChords[deg.majorIdx];
    const vIdx = wsState.variantByDeg[degIdx] % variants.length;
    const tpl = variants[vIdx];
    const baseFret = getWsCagedBaseFret(wsState);

    const rawPts = tpl.dots.map(([s, relF]) => ({
      stringIdx: s,
      relFret: relF,
      fret: baseFret + relF,
    }));

    const topStrIdx = Math.min(...rawPts.map((p) => p.stringIdx));
    const cagedSol = solveChordFingering(rawPts);
    const notes: WorshipNote[] = rawPts.map((p) => {
      const pc = (STRINGS[p.stringIdx].pc + p.fret) % 12;
      const iv = (pc - chordRoot + 12) % 12;
      const dotMeta = boxDef.dots.find((d) => d.s === p.stringIdx && d.rel === p.relFret);
      const finger = cagedSol
        ? cagedSol.fingersByString[p.stringIdx]
        : dotMeta
          ? dotMeta.finger
          : String(p.relFret + 1);
      return {
        stringIdx: p.stringIdx,
        relFret: p.relFret,
        fret: p.fret,
        pc,
        midi: STRINGS[p.stringIdx].midi + p.fret,
        interval: iv,
        degLabel: WORSHIP_INTERVAL_NAMES[iv] || "1",
        finger,
        isRoot: iv === 0,
        isColor: [3, 4, 10, 11].includes(iv),
        isTopNote: p.stringIdx === topStrIdx,
        sharedWith: [],
      };
    });

    let chordName = `${NOTES[chordRoot]}${tpl.suffix}`;
    if (tpl.suffix.includes("V/3ª")) {
      const fifthRoot = wsState.mode === "major" ? (wsState.key + 7) % 12 : (wsState.key + 10) % 12;
      chordName = `${NOTES[fifthRoot]}/${NOTES[chordRoot]}`;
    }

    const topNoteObj = notes.find((n) => n.isTopNote);
    return {
      degIdx,
      deg,
      chordName,
      tpl,
      vIdx,
      totalVariants: variants.length,
      minFret: baseFret,
      maxFret: baseFret + 3,
      isCagedBox: true,
      boxDef,
      notes,
      barres: cagedSol ? cagedSol.barres : [],
      topNoteName: topNoteObj ? `${NOTES[topNoteObj.pc]} (${topNoteObj.degLabel})` : "—",
    };
  }

  const catDef = WORSHIP_TEMPLATES[wsState.category];
  const variants = catDef[deg.quality] || catDef.maj;
  const vIdx = wsState.variantByDeg[degIdx] % variants.length;
  const tpl = variants[vIdx];

  const refStr = tpl.refStr;
  let anchorFret = (chordRoot - STRINGS[refStr].pc + 12) % 12;
  const minRel = Math.min(...tpl.rel.map((r) => r[1]));
  const maxRel = Math.max(...tpl.rel.map((r) => r[1]));

  if (anchorFret + minRel < 1) anchorFret += 12;
  if (anchorFret + maxRel > 15 && anchorFret - 12 + minRel >= 1) anchorFret -= 12;

  const rawPts = tpl.rel.map(([s, relF]) => ({
    stringIdx: s,
    fret: anchorFret + relF,
  }));

  const minFret = Math.min(...rawPts.map((p) => p.fret));
  const maxFret = Math.max(...rawPts.map((p) => p.fret));
  const topStrIdx = Math.min(...rawPts.map((p) => p.stringIdx));

  const freeSol = solveChordFingering(rawPts);
  const notes: WorshipNote[] = rawPts.map((p) => {
    const pc = (STRINGS[p.stringIdx].pc + p.fret) % 12;
    const iv = (pc - chordRoot + 12) % 12;
    return {
      stringIdx: p.stringIdx,
      fret: p.fret,
      pc,
      midi: STRINGS[p.stringIdx].midi + p.fret,
      interval: iv,
      degLabel: WORSHIP_INTERVAL_NAMES[iv] || "1",
      finger: freeSol ? freeSol.fingersByString[p.stringIdx] : String(Math.max(1, p.fret - minFret + 1)),
      isRoot: iv === 0,
      isColor: [3, 4, 10, 11].includes(iv),
      isTopNote: p.stringIdx === topStrIdx,
      sharedWith: [],
    };
  });

  let chordName = `${NOTES[chordRoot]}${tpl.suffix}`;
  if (tpl.suffix.includes("V/3ª")) {
    const fifthRoot = wsState.mode === "major" ? (wsState.key + 7) % 12 : (wsState.key + 10) % 12;
    chordName = `${NOTES[fifthRoot]}/${NOTES[chordRoot]}`;
  } else if (tpl.suffix === "/3ª") {
    const thirdPc = (chordRoot + 4) % 12;
    chordName = `${NOTES[chordRoot]}/${NOTES[thirdPc]}`;
  } else if (tpl.suffix === "/5ª") {
    const fifthPc = (chordRoot + 7) % 12;
    chordName = `${NOTES[chordRoot]}/${NOTES[fifthPc]}`;
  }

  const topNoteObj = notes.find((n) => n.isTopNote);

  return {
    degIdx,
    deg,
    chordName,
    tpl,
    vIdx,
    totalVariants: variants.length,
    minFret,
    maxFret,
    isCagedBox: false,
    boxDef: null,
    notes,
    barres: freeSol ? freeSol.barres : [],
    topNoteName: topNoteObj ? `${NOTES[topNoteObj.pc]} (${topNoteObj.degLabel})` : "—",
  };
}

export function getWorshipChordDataForState(wsState: WsState, degIdx: number): WorshipChordData {
  const target = buildSingleWorshipChord(wsState, degIdx);
  const all7 = [0, 1, 2, 3, 4, 5, 6].map((i) =>
    i === degIdx ? target : buildSingleWorshipChord(wsState, i)
  );

  target.notes.forEach((note) => {
    const matches: string[] = [];
    all7.forEach((other) => {
      if (other.degIdx === degIdx) return;
      if (other.notes.some((on) => on.stringIdx === note.stringIdx && on.fret === note.fret)) {
        matches.push(`${other.deg.roman} (${other.chordName})`);
      }
    });
    note.sharedWith = matches;
    note.isPivot = matches.length > 0;
  });

  return target;
}

/**
 * W003: Marcadores `X` de cordas abafadas sempre renderizados independentemente de `wsState.muteEnabled`.
 */
export function buildVerticalWorshipSvg(
  svgEl: SVGSVGElement,
  wData: WorshipChordData | null,
  wsState: WsState,
  isMini = false,
  transitionStatusMap: Map<string, "stay" | "move"> | null = null
): void {
  svgEl.innerHTML = "";
  if (!wData) return;

  const baseFret = wData.minFret;
  const span = Math.max(4, wData.maxFret - wData.minFret + 1);

  const width = isMini ? 215 : 250;
  const height = isMini ? 255 : 295;
  const leftPad = isMini ? 36 : 44;
  const rightPad = isMini ? 18 : 22;
  const topPad = isMini ? 28 : 34;
  const bottomPad = isMini ? 28 : 32;

  const gridW = width - leftPad - rightPad;
  const gridH = height - topPad - bottomPad;
  const colStep = gridW / 5;
  const rowStep = gridH / span;

  const createSvgEl = (tag: string, attrs: Record<string, string | number> = {}): SVGElement => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  };

  const getColX = (stringIdx: number): number => leftPad + (5 - stringIdx) * colStep;
  const getRowY = (relFret: number): number => topPad + relFret * rowStep + rowStep / 2;

  svgEl.appendChild(createSvgEl("line", {
    x1: leftPad, y1: topPad, x2: width - rightPad, y2: topPad,
    stroke: "var(--diagram-nut)", "stroke-width": isMini ? "4" : "5",
  }));

  for (let r = 0; r < span; r++) {
    const yBottom = topPad + (r + 1) * rowStep;
    svgEl.appendChild(createSvgEl("line", {
      x1: leftPad, y1: yBottom, x2: width - rightPad, y2: yBottom,
      stroke: "var(--diagram-fret)", "stroke-width": "1.3",
    }));

    const fretNumTxt = createSvgEl("text", {
      x: leftPad - (isMini ? 16 : 20),
      y: topPad + r * rowStep + rowStep / 2 + 4,
      fill: r === 0 ? "var(--diagram-fret-accent)" : "var(--diagram-label-muted)",
      "font-size": isMini ? "10" : "11",
      "font-weight": r === 0 ? "800" : "600",
      "text-anchor": "middle",
    });
    fretNumTxt.textContent = `${baseFret + r}ª`;
    svgEl.appendChild(fretNumTxt);
  }

  const activeStrings = new Set(wData.notes.map((n) => n.stringIdx));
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
      x, y: height - (isMini ? 8 : 10),
      fill: isMuted ? "var(--diagram-label-muted)" : "var(--diagram-label)",
      "font-size": isMini ? "12" : "14",
      "font-weight": "700",
      "text-anchor": "middle",
    });
    lbl.textContent = STRINGS[sIdx].name;
    svgEl.appendChild(lbl);

    if (isMuted) {
      const xSize = isMini ? 5.5 : 7.5;
      const xY = topPad - (isMini ? 13 : 16);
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
    barres: wData.barres,
    baseFret,
    span,
    isMini,
    getColX,
    getRowY,
  });

  const dotRadius = isMini ? 11.5 : 14;

  if (wData.isCagedBox && wData.boxDef) {
    const activeKeySet = new Set(wData.notes.map((n) => `${n.stringIdx}-${n.relFret}`));
    wData.boxDef.dots.forEach((mdot) => {
      if (activeKeySet.has(`${mdot.s}-${mdot.rel}`)) return;
      const cx = getColX(mdot.s);
      const cy = getRowY(mdot.rel);
      const fret = baseFret + mdot.rel;
      const pc = (STRINGS[mdot.s].pc + fret) % 12;

      const bgG = createSvgEl("g", {
        class: "note-group",
        "data-string": mdot.s,
        "data-fret": fret,
        "data-midi": STRINGS[mdot.s].midi + fret,
        opacity: "0.35",
      });
      bgG.appendChild(createSvgEl("circle", {
        cx, cy, r: dotRadius - 2,
        fill: "var(--diagram-ghost-dot)",
        class: "note-circle",
      }));
      const bgTxt = createSvgEl("text", {
        x: cx, y: cy + (isMini ? 3.5 : 4),
        fill: "var(--diagram-ghost-text)",
        "font-size": isMini ? "9.5" : "10.5",
        "font-weight": "700",
        "text-anchor": "middle",
      });
      bgTxt.textContent = wsState.dotLabel === "note" ? NOTES[pc] : mdot.finger;
      bgG.appendChild(bgTxt);
      svgEl.appendChild(bgG);
    });
  }

  wData.notes.forEach((pt) => {
    const rel = pt.fret - baseFret;
    const cx = getColX(pt.stringIdx);
    const cy = getRowY(rel);
    const posKey = `${pt.stringIdx}-${pt.fret}`;
    const cmpKind = transitionStatusMap ? transitionStatusMap.get(posKey) : null;

    let fillColor = "#0284c7";
    if (cmpKind === "stay") fillColor = "#16a34a";
    else if (cmpKind === "move") fillColor = "#d97706";
    else {
      if (pt.isRoot) fillColor = "#ef4444";
      else if (pt.isColor) fillColor = "#f59e0b";
    }

    const g = createSvgEl("g", {
      class: "note-group",
      "data-string": pt.stringIdx,
      "data-fret": pt.fret,
      "data-midi": pt.midi,
    });

    if (cmpKind === "stay" || (wsState.showPivots && pt.isPivot)) {
      g.appendChild(createSvgEl("circle", {
        cx, cy, r: dotRadius + 4.5, fill: "none",
        stroke: "#a78bfa", "stroke-width": "2.5",
      }));
    }
    if (pt.isTopNote) {
      g.appendChild(createSvgEl("circle", {
        cx, cy, r: dotRadius + 2.5, fill: "none",
        stroke: "#16a34a", "stroke-width": "1.8",
      }));
    }

    g.appendChild(createSvgEl("circle", {
      cx, cy, r: dotRadius,
      fill: fillColor,
      stroke: "var(--diagram-dot-stroke)",
      "stroke-width": "1.5",
      class: "note-circle",
    }));

    let lblText = pt.degLabel;
    if (wsState.dotLabel === "finger") lblText = pt.finger;
    else if (wsState.dotLabel === "note") lblText = NOTES[pt.pc];

    const txt = createSvgEl("text", {
      x: cx,
      y: cy + (isMini ? 4 : 5),
      fill: "#ffffff",
      "font-size": isMini ? "10.5" : "12",
      "font-weight": "800",
      "text-anchor": "middle",
    });
    txt.textContent = lblText;
    g.appendChild(txt);

    if (!isMini) {
      const updateReadout = (): void => {
        const topTag = pt.isTopNote ? " • <strong style='color:var(--accent-secondary);'>Topo</strong>" : "";
        const pivTag =
          wsState.showPivots && pt.isPivot
            ? ` • <strong style='color:var(--accent-anchor);'>Pivô (${pt.sharedWith.slice(0, 3).join(", ")})</strong>`
            : "";
        const readout = document.getElementById("wsHoverReadout");
        if (readout) {
          readout.innerHTML =
            `<strong>${NOTES[pt.pc]} (${NOTE_NAMES_PT[NOTES[pt.pc]]})</strong> • Grau: <strong>${pt.degLabel}</strong> • ${STRINGS[pt.stringIdx].num}ª corda (${STRINGS[pt.stringIdx].name}), casa ${pt.fret}${topTag}${pivTag}`;
        }
      };
      g.addEventListener("mouseenter", updateReadout);
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        updateReadout();
        playMidiNote(pt.midi, 0.85);
        g.classList.add("playing");
        setTimeout(() => g.classList.remove("playing"), 450);
      });
    }

    svgEl.appendChild(g);
  });
}
