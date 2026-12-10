import { playMidiNote } from "../../core/audio";
import {
  renderVerticalBarreSvg,
  repairChordVoicing,
  type BarreSpan,
  type RepairableNote,
} from "../../core/ergonomics";
import { MAX_FRET, NOTES, NOTE_NAMES_PT, STRINGS, WORSHIP_INTERVAL_NAMES } from "../../core/music-theory";
import {
  CAGED_SHAPE_ORDER,
  CAGED_TEMPLATES,
  CHORD_QUALITY_INTERVALS,
  CIFRA_REGIONS,
  PT_STOPWORDS,
  STRICT_CHORD_RE,
  type CagedShapeId,
  type CfDotLabel,
  type CfRegionId,
  type CfSelectionReason,
  type CfShapeCandidateSummary,
  type CfShapeFilter,
  type CfStyleId,
  type ChordQuality,
  type ParsedChord,
} from "./data";

export interface CfNote {
  stringIdx: number;
  fret: number;
  pc: number;
  midi: number;
  interval: number;
  degLabel: string;
  finger: string;
  isRoot: boolean;
  isColor: boolean;
  isTopNote: boolean;
}

export interface CfVoicing {
  chordIdx: number;
  chordObj: ParsedChord;
  shapeName: CagedShapeId;
  styleKey: CfStyleId;
  effQuality: ChordQuality;
  minFret: number;
  maxFret: number;
  hasOpen: boolean;
  avgFret: number;
  notes: CfNote[];
  barres: BarreSpan[];
  ergonomicCost: number;
  selectionReason: CfSelectionReason;
  fretDeltaFromPrev: number | null;
  autoSuggestedShape: CagedShapeId;
  isManualOverride: boolean;
}

export function formatCompactFretRange(minFret: number, maxFret: number, hasOpen: boolean): string {
  if (hasOpen) {
    return minFret === maxFret ? `Solta+${minFret}` : `Solta–${maxFret}`;
  }
  return minFret === maxFret ? `c.${minFret}` : `c.${minFret}–${maxFret}`;
}

export function parseNoteToken(tok: string): number | null {
  if (!tok) return null;
  const m = tok.match(/^([A-Ga-g])([#b]?)/);
  if (!m) return null;
  const baseMap: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  let pc = baseMap[m[1].toUpperCase()];
  if (m[2] === "#") pc = (pc + 1) % 12;
  else if (m[2] === "b") pc = (pc + 11) % 12;
  return pc;
}

export function detectChordQuality(suffix: string): ChordQuality {
  const s = (suffix || "").trim();
  if (/^5$/i.test(s)) return "power";
  if (/m7\(b5\)|ø|m7b5/i.test(s)) return "m7b5";
  if (/dim|°/i.test(s)) return "dim";
  if (/sus4|^4(?:\/|$)/i.test(s)) return "sus4";
  if (/sus2/i.test(s)) return "sus2";
  if (/maj7|7M|M7|7\+/i.test(s)) return "maj7";
  if (/add9|4\/9|6\/9|^9$/i.test(s)) return "add9";
  if (/^m9/i.test(s)) return "m9";
  if (/^m(?!aj)/i.test(s)) {
    if (/7/i.test(s)) return "m7";
    return "min";
  }
  if (/7/i.test(s) && !/maj7/i.test(s)) return "dom7";
  return "maj";
}

export function cleanRawChordToken(tok: string): string {
  let c = tok.replace(/^[\x5b{]+|[\x5d},.;:!?]+$/g, "").trim();
  if (c.startsWith("(") && c.endsWith(")")) {
    c = c.slice(1, -1).trim();
  }
  return c;
}

export function isLikelyChordToken(tok: string, isChordLine: boolean): ParsedChord | null {
  const cleaned = cleanRawChordToken(tok);
  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();
  if (PT_STOPWORDS.has(lower)) {
    if (!(isChordLine && /^[AE]$/.test(cleaned))) {
      return null;
    }
  }

  if (!isChordLine) {
    const hasChordModifier = /[mM7#b0-9/+°øaug]|maj|sus|add|dim/i.test(cleaned.slice(1));
    if (!hasChordModifier) return null;
  }

  const m = cleaned.match(STRICT_CHORD_RE);
  if (!m) return null;

  const rootPc = parseNoteToken(m[1] + (m[2] || ""));
  if (rootPc === null) return null;

  const bassPc = m[3] ? parseNoteToken(m[3] + (m[4] || "")) : null;
  const suffix = cleaned.replace(/^[A-Ga-g][#b]?/, "").replace(/\/[A-Ga-g][#b]?$/, "");
  const quality = detectChordQuality(suffix);

  return { symbol: cleaned, rootPc, bassPc, suffix, quality };
}

export function lineLooksLikeChordLine(line: string): boolean {
  const withoutSections = line.replace(/\x5b[^\x5d]+\x5d/g, " ").trim();
  if (!withoutSections) return false;
  if (/^\s*(tom|afina[cç][aã]o|capotraste|capo)\s*:/i.test(withoutSections)) return false;
  if (withoutSections.includes("|")) return true;

  const rawTokens = withoutSections.split(/\s+/).filter(Boolean);
  if (rawTokens.length === 0) return false;

  let chordMatches = 0;
  let nonChordWords = 0;
  for (const rt of rawTokens) {
    const c = cleanRawChordToken(rt);
    if (!c) continue;
    if (PT_STOPWORDS.has(c.toLowerCase()) && !/^[AE]$/.test(c)) {
      nonChordWords++;
      continue;
    }
    if (STRICT_CHORD_RE.test(c) && c.length <= 15) {
      chordMatches++;
    } else if (c.length >= 2) {
      nonChordWords++;
    }
  }
  return chordMatches > 0 && (nonChordWords === 0 || chordMatches > nonChordWords);
}

export function parseCifraText(text: string, uniqueOnly = false): ParsedChord[] {
  const lines = text.split(/\r?\n/);
  const rawList: ParsedChord[] = [];

  for (const line of lines) {
    const cleanLine = line.replace(/\x5b[^\x5d]+\x5d/g, " ");
    if (/^\s*(tom|afina[cç][aã]o|capotraste|capo)\s*:/i.test(cleanLine)) continue;
    const isChordLine = lineLooksLikeChordLine(cleanLine);
    const tokens = cleanLine
      .replace(/\|/g, " | ")
      .split(/[\s–—]+/)
      .map((t) => t.trim())
      .filter((t) => t && t !== "|");

    for (const tok of tokens) {
      const parsed = isLikelyChordToken(tok, isChordLine);
      if (parsed) rawList.push(parsed);
    }
  }

  if (!uniqueOnly) return rawList;

  const seen = new Set<string>();
  return rawList.filter((ch) => {
    if (seen.has(ch.symbol)) return false;
    seen.add(ch.symbol);
    return true;
  });
}

export function findFretNear(stringIdx: number, targetPc: number, nearFret: number): number {
  const basePc = STRINGS[stringIdx].pc;
  const modF = (targetPc - basePc + 12) % 12;
  const cands: number[] = [];
  for (let k = -1; k <= 2; k++) {
    const f = modF + k * 12;
    if (f >= 0 && f <= 17) cands.push(f);
  }
  if (cands.length === 0) return modF;
  cands.sort((a, b) => Math.abs(a - nearFret) - Math.abs(b - nearFret));
  return cands[0];
}

export function getEffectiveStyleQuality(quality: ChordQuality, styleKey: CfStyleId): ChordQuality {
  if (styleKey === "rock" && (quality === "maj" || quality === "add9")) return "power";
  if (styleKey === "neosoul" && quality === "maj") return "maj7";
  if (styleKey === "neosoul" && quality === "min") return "m7";
  if (styleKey === "worship" && quality === "maj") return "add9";
  return quality;
}

function buildSingleShapeCandidate(
  chordObj: ParsedChord,
  shapeName: CagedShapeId,
  styleKey: CfStyleId
): {
  effQuality: ChordQuality;
  points: RepairableNote[];
  fingersByString: Record<number, string>;
  barres: BarreSpan[];
  cost: number;
} | null {
  const shapeDef = CAGED_TEMPLATES[shapeName] || CAGED_TEMPLATES.A;
  const effQuality = getEffectiveStyleQuality(chordObj.quality, styleKey);
  const tplOffsets = shapeDef.qualities[effQuality] || shapeDef.qualities.maj;

  const minOff = Math.min(...tplOffsets.map((pair) => pair[1]));
  let anchorFret = (chordObj.rootPc - STRINGS[shapeDef.anchorStr].pc + 12) % 12;
  if (anchorFret + minOff < 0) {
    anchorFret += 12;
  }

  let pts = tplOffsets.map(([s, off]) => ({
    stringIdx: s,
    fret: anchorFret + off,
  }));

  if (styleKey === "worship" && pts.length > 4 && Math.min(...pts.map((p) => p.fret)) >= 2) {
    pts = pts.filter((p) => p.stringIdx <= 3);
    if (pts.length < 3) {
      pts = tplOffsets.map(([s, off]) => ({ stringIdx: s, fret: anchorFret + off }));
    }
  }

  let explicitBassStringIdx: number | null = null;
  if (chordObj.bassPc !== null && chordObj.bassPc !== chordObj.rootPc) {
    const bassPc = chordObj.bassPc;
    const curPressed = pts.map((p) => p.fret).filter((f) => f > 0);
    const refCenter = curPressed.length > 0 ? Math.min(...curPressed) : 2;
    const bassCandidates = [5, 4].map((sIdx) => {
      const f = findFretNear(sIdx, bassPc, refCenter);
      return { stringIdx: sIdx, fret: f, dist: Math.abs(f - refCenter) };
    });
    bassCandidates.sort((a, b) => a.dist - b.dist || b.stringIdx - a.stringIdx);
    const chosenBass = bassCandidates[0];
    if (chosenBass && chosenBass.dist <= 4) {
      pts = pts.filter((p) => p.stringIdx < chosenBass.stringIdx);
      pts.unshift({ stringIdx: chosenBass.stringIdx, fret: chosenBass.fret });
      explicitBassStringIdx = chosenBass.stringIdx;
    }
  }

  const dedup = new Map<number, number>();
  pts.forEach((p) => {
    if (!dedup.has(p.stringIdx)) dedup.set(p.stringIdx, p.fret);
  });
  const dedupPts: RepairableNote[] = Array.from(dedup.entries())
    .map(([stringIdx, fret]) => {
      const pc = (STRINGS[stringIdx].pc + fret) % 12;
      const interval = (pc - chordObj.rootPc + 12) % 12;
      return {
        stringIdx,
        fret,
        pc,
        interval,
        isBass: explicitBassStringIdx !== null && stringIdx === explicitBassStringIdx,
      };
    })
    .sort((a, b) => b.stringIdx - a.stringIdx);

  const minNotes = effQuality === "power" ? 2 : 3;
  const repaired = repairChordVoicing(dedupPts, minNotes);
  if (!repaired) return null;

  return {
    effQuality,
    points: [...repaired.points].sort((a, b) => b.stringIdx - a.stringIdx),
    fingersByString: repaired.solution.fingersByString,
    barres: repaired.solution.barres,
    cost: repaired.solution.cost,
  };
}

export function buildAccurateChordVoicing(
  chordObj: ParsedChord,
  shapeName: CagedShapeId,
  styleKey: CfStyleId,
  chordIdx = 0
): CfVoicing {
  let resolvedShape = shapeName;
  let candidate = buildSingleShapeCandidate(chordObj, shapeName, styleKey);

  // Último recurso (Decisão 2a): se nenhuma simplificação válida existir no shape pedido,
  // recorre ao shape CAGED executável mais próximo.
  if (!candidate) {
    for (const fallbackShape of CAGED_SHAPE_ORDER) {
      if (fallbackShape === shapeName) continue;
      const alt = buildSingleShapeCandidate(chordObj, fallbackShape, styleKey);
      if (alt) {
        candidate = alt;
        resolvedShape = fallbackShape;
        break;
      }
    }
  }

  const effQuality = candidate ? candidate.effQuality : getEffectiveStyleQuality(chordObj.quality, styleKey);
  const qDef = CHORD_QUALITY_INTERVALS[effQuality] || CHORD_QUALITY_INTERVALS.maj;
  const finalPts = candidate ? candidate.points : [];
  const fingersByString = candidate ? candidate.fingersByString : {};
  const barres = candidate ? candidate.barres : [];
  const ergonomicCost = candidate ? candidate.cost : 0;

  const frets = finalPts.map((p) => p.fret);
  const pressedFrets = frets.filter((f) => f > 0);
  const minFret = pressedFrets.length > 0 ? Math.min(...pressedFrets) : 1;
  const maxFret = Math.max(...frets, minFret);
  const topStrIdx = finalPts.length > 0 ? Math.min(...finalPts.map((p) => p.stringIdx)) : 0;

  const notes: CfNote[] = finalPts.map((p) => {
    const degLbl = qDef.names[p.interval] || WORSHIP_INTERVAL_NAMES[p.interval] || "1";
    const solvedFinger = fingersByString[p.stringIdx] ?? (p.fret === 0 ? "0" : "1");
    return {
      stringIdx: p.stringIdx,
      fret: p.fret,
      pc: p.pc,
      midi: STRINGS[p.stringIdx].midi + p.fret,
      interval: p.interval,
      degLabel: degLbl,
      finger: solvedFinger,
      isRoot: p.interval === 0,
      isColor: [2, 3, 4, 5, 9, 10, 11].includes(p.interval),
      isTopNote: p.stringIdx === topStrIdx,
    };
  });

  const avgFret =
    pressedFrets.length > 0
      ? pressedFrets.reduce((a, b) => a + b, 0) / pressedFrets.length
      : 0;
  const hasOpen = frets.includes(0);

  return {
    chordIdx,
    chordObj,
    shapeName: resolvedShape,
    styleKey,
    effQuality,
    minFret,
    maxFret,
    hasOpen,
    avgFret,
    notes,
    barres,
    ergonomicCost,
    selectionReason: "fixed_shape",
    fretDeltaFromPrev: null,
    autoSuggestedShape: resolvedShape,
    isManualOverride: false,
  };
}

export function getChordShapeCandidates(
  chordObj: ParsedChord,
  styleKey: CfStyleId
): CfShapeCandidateSummary[] {
  return CAGED_SHAPE_ORDER.map((shapeName) => {
    const v = buildAccurateChordVoicing(chordObj, shapeName, styleKey, 0);
    return {
      shapeName: v.shapeName,
      minFret: v.minFret,
      maxFret: v.maxFret,
      hasOpen: v.hasOpen,
      rangeLabel: formatCompactFretRange(v.minFret, v.maxFret, v.hasOpen),
      avgFret: v.avgFret,
    };
  });
}

export function resolveVoicingsForChords(
  parsedChords: readonly ParsedChord[],
  shapeFilter: CfShapeFilter,
  style: CfStyleId,
  region: CfRegionId = "open",
  shapeOverrides: Partial<Record<number, CagedShapeId>> = {}
): CfVoicing[] {
  const regionDef = CIFRA_REGIONS[region] || CIFRA_REGIONS.open;
  let prevAutoCenter: number | null = null;
  let prevActualCenter: number | null = null;

  return parsedChords.map((ch, idx) => {
    const manualShape = shapeOverrides[idx];
    let autoBest: CfVoicing;

    if (shapeFilter !== "auto") {
      autoBest = buildAccurateChordVoicing(ch, shapeFilter, style, idx);
    } else {
      const candidates = CAGED_SHAPE_ORDER.map((sh) => buildAccurateChordVoicing(ch, sh, style, idx));
      candidates.sort((a, b) => {
        const costOf = (v: CfVoicing): number => {
          const span = v.maxFret - v.minFret;
          const spanPenalty = (span > 4 ? 8 : 0) + (v.maxFret > MAX_FRET ? 20 : 0);
          const openAdj = v.hasOpen ? regionDef.openBonus : 0;
          const baseDist =
            prevAutoCenter === null
              ? Math.abs(v.avgFret - regionDef.targetFret)
              : 0.55 * Math.abs(v.avgFret - prevAutoCenter) +
                0.45 * Math.abs(v.avgFret - regionDef.targetFret);
          const ergonomicAdj = 0.12 * v.ergonomicCost;
          return baseDist + spanPenalty + openAdj + ergonomicAdj;
        };
        return costOf(a) - costOf(b);
      });
      autoBest = candidates[0];
    }

    const isManualOverride = Boolean(manualShape && manualShape !== autoBest.shapeName);
    const chosen = isManualOverride && manualShape
      ? buildAccurateChordVoicing(ch, manualShape, style, idx)
      : autoBest;

    const selectionReason: CfSelectionReason = isManualOverride
      ? "manual_override"
      : shapeFilter !== "auto"
        ? "fixed_shape"
        : idx === 0
          ? "auto_initial"
          : "auto_voice_leading";

    const fretDeltaFromPrev =
      prevActualCenter === null ? null : Math.round(chosen.avgFret - prevActualCenter);

    prevAutoCenter = autoBest.avgFret;
    prevActualCenter = chosen.avgFret;

    return {
      ...chosen,
      selectionReason,
      fretDeltaFromPrev,
      autoSuggestedShape: autoBest.shapeName,
      isManualOverride,
    };
  });
}

/**
 * W004: topPad = isMini ? 34 : 42 e bottomPad = isMini ? 26 : 30 garantem
 * margem segura (y >= 1) para cordas soltas e anéis no topo do diagrama da Aba 4.
 */
export function buildCfVerticalSvg(
  svgEl: SVGSVGElement,
  vData: CfVoicing | null,
  dotLabel: CfDotLabel,
  isMini = false
): void {
  svgEl.innerHTML = "";
  if (!vData || vData.notes.length === 0) return;

  const baseFret = vData.minFret;
  const span = Math.max(4, vData.maxFret - vData.minFret + 1);

  const width = isMini ? 215 : 250;
  const height = isMini ? 255 : 295;
  const leftPad = isMini ? 36 : 44;
  const rightPad = isMini ? 18 : 22;
  const topPad = isMini ? 34 : 42;
  const bottomPad = isMini ? 26 : 30;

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
    stroke: "var(--diagram-nut)", "stroke-width": baseFret === 1 ? (isMini ? "5" : "6.5") : (isMini ? "3.5" : "4.5"),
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
      fill: r === 0 ? "var(--accent-cifra)" : "var(--diagram-label-muted)",
      "font-size": isMini ? "10" : "11",
      "font-weight": r === 0 ? "800" : "600",
      "text-anchor": "middle",
    });
    fretNumTxt.textContent = `${baseFret + r}ª`;
    svgEl.appendChild(fretNumTxt);
  }

  const activeStrings = new Set(vData.notes.map((n) => n.stringIdx));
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
      const xSize = isMini ? 5 : 6.5;
      const xY = topPad - (isMini ? 17 : 21);
      svgEl.appendChild(createSvgEl("line", {
        x1: x - xSize, y1: xY - xSize, x2: x + xSize, y2: xY + xSize,
        stroke: "var(--diagram-mute-x)", "stroke-width": "2",
      }));
      svgEl.appendChild(createSvgEl("line", {
        x1: x + xSize, y1: xY - xSize, x2: x - xSize, y2: xY + xSize,
        stroke: "var(--diagram-mute-x)", "stroke-width": "2",
      }));
    }
  });

  renderVerticalBarreSvg({
    svgEl,
    barres: vData.barres,
    baseFret,
    span,
    isMini,
    getColX,
    getRowY,
  });

  const dotRadius = isMini ? 11.5 : 14;
  vData.notes.forEach((pt) => {
    const isOpen = pt.fret === 0;
    const rel = isOpen ? 0 : Math.max(0, Math.min(span - 1, pt.fret - baseFret));
    const cx = getColX(pt.stringIdx);
    const cy = isOpen ? topPad - (isMini ? 17 : 21) : getRowY(rel);

    let fillColor = "#0284c7";
    if (pt.isRoot) fillColor = "#ef4444";
    else if (pt.isColor) fillColor = "#f59e0b";

    const g = createSvgEl("g", {
      class: "note-group",
      "data-string": pt.stringIdx,
      "data-fret": pt.fret,
      "data-midi": pt.midi,
    });

    if (pt.isTopNote) {
      g.appendChild(createSvgEl("circle", {
        cx, cy, r: (isOpen ? dotRadius - 2 : dotRadius) + 3.5, fill: "none",
        stroke: "#16a34a", "stroke-width": "2",
      }));
    }

    g.appendChild(createSvgEl("circle", {
      cx, cy, r: isOpen ? dotRadius - 2 : dotRadius,
      fill: isOpen ? "var(--diagram-open-fill)" : fillColor,
      stroke: isOpen ? fillColor : "var(--diagram-dot-stroke)",
      "stroke-width": isOpen ? "2.4" : "1.5",
      class: "note-circle",
    }));

    let lblText = pt.degLabel;
    if (dotLabel === "finger") lblText = isOpen ? "O" : pt.finger;
    else if (dotLabel === "note") lblText = NOTES[pt.pc];

    const txt = createSvgEl("text", {
      x: cx, y: cy + (isMini ? 3.5 : 4.5),
      fill: isOpen ? "var(--diagram-label)" : "#ffffff",
      "font-size": isMini ? "10" : "11.5",
      "font-weight": "800",
      "text-anchor": "middle",
    });
    txt.textContent = lblText;
    g.appendChild(txt);

    if (!isMini) {
      const updateReadout = (): void => {
        const fretStr = pt.fret === 0 ? "corda solta (0)" : `casa ${pt.fret}`;
        const readout = document.getElementById("cfHoverReadout");
        if (readout) {
          readout.innerHTML =
            `<strong>${NOTES[pt.pc]} (${NOTE_NAMES_PT[NOTES[pt.pc]]})</strong> • Grau: <strong>${pt.degLabel}</strong> • ${STRINGS[pt.stringIdx].num}ª corda (${STRINGS[pt.stringIdx].name}), ${fretStr}`;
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
