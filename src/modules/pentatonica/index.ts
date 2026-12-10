import { addPlaybackTimer, playMidiNote, stopAudio } from "../../core/audio";
import { buildFretboardBase } from "../../core/fretboard-svg";
import { MAX_FRET, NOTES, NOTE_NAMES_PT, STRINGS } from "../../core/music-theory";
import { formatTabLine } from "../../core/tab-format";
import type { ScaleMode, TabEvent } from "../../core/types";
import { focusFretboardRegion, syncMobileAudioDock } from "../../ui/mobile-studio";
import {
  ANCHOR_MAP,
  GEOMETRIC_CELLS,
  SHAPE_COLORS,
  SHAPE_OFFSETS,
  type AnchorMode,
  type AnchorRole,
  type LabelMode,
  type PatternType,
  type PentaState,
  type ShapeId,
} from "./data";
import {
  formatNoteLabelForState,
  getActiveGeomIdsForState,
  getAnchorConfig,
  getAnchorRootFretsForState,
  getCompleteShapePlacementsForState,
  getConnectedAnchorPlacementsForState,
  getIntervalInfoForState,
  getResolvedGeometricCellForState,
  getResolvedGeometricCellsForState,
  getRootsForState,
  getSelectedConnectedPlacementForState,
  getSelectedShapePlacementForState,
  getShapeNotesForState,
  isShapeId,
  type PentaNote,
} from "./engine";

interface PracticeAudioNote {
  stringIdx: number;
  fret: number;
  midi: number;
}

const state: PentaState = {
  pentaMute: false,
  key: 9,
  mode: "minor",
  anchor: "all",
  anchorRole: "forward",
  shape: "all",
  geomId: "trapezoid",
  geomIds: ["trapezoid"],
  wholeNeck: false,
  labelMode: "intervals",
  blueNote: false,
  ghostMap: false,
  octaveIndex: 0,
  bpm: 95,
  patternType: "seq3",
};

const currentPracticeAudio: { pattern: PracticeAudioNote[]; lick: PracticeAudioNote[] } = {
  pattern: [],
  lick: [],
};

export function getPentaState(): PentaState {
  return state;
}

export function isPentaMuted(): boolean {
  return Boolean(state.pentaMute);
}

export function togglePentaMute(): void {
  state.pentaMute = !state.pentaMute;
  const btn = document.getElementById("btnPentaMute");
  if (btn) {
    btn.textContent = state.pentaMute ? "Mudo: ON (Sem Som)" : "Mudo: OFF";
    btn.classList.toggle("active-mute", state.pentaMute);
  }
  if (state.pentaMute) stopAudio();
  syncMobileAudioDock();
}

export function updateOctaveButton(): void {
  const btn = document.getElementById("btnOctaveToggle") as HTMLButtonElement | null;
  if (!btn) return;

  if (state.anchor === "geom") {
    const resolved = getResolvedGeometricCellForState(state);
    if (state.wholeNeck || resolved.allInstances.length <= 1) {
      btn.disabled = true;
      btn.textContent = state.wholeNeck ? `Todo o Braço (${resolved.allInstances.length})` : "Posição Única";
      btn.classList.remove("active");
    } else {
      btn.disabled = false;
      btn.textContent = `Região ${resolved.currentIdx + 1}/${resolved.allInstances.length}`;
      btn.classList.toggle("active", resolved.currentIdx > 0);
    }
    return;
  }

  if (state.shape === "anchor_both") {
    const placements = getConnectedAnchorPlacementsForState(state);
    if (placements.length <= 1) {
      state.octaveIndex = 0;
      btn.disabled = true;
      const p = placements[0];
      btn.textContent = p ? `Casas ${p.minF}–${p.maxF}` : "Oitava Única";
      btn.classList.remove("active");
    } else {
      btn.disabled = false;
      const currentIdx = Math.min(state.octaveIndex, placements.length - 1);
      const p = placements[currentIdx];
      btn.textContent = `Posição ${currentIdx + 1}/${placements.length} (c.${p.minF}–${p.maxF})`;
      btn.classList.toggle("active", currentIdx > 0);
    }
    return;
  }

  if (!isShapeId(state.shape)) {
    btn.disabled = true;
    btn.textContent = "Oitava: Padrão";
    btn.classList.remove("active");
    return;
  }

  const placements = getCompleteShapePlacementsForState(state, state.shape);
  if (placements.length <= 1) {
    state.octaveIndex = 0;
    btn.disabled = true;
    const p = placements[0];
    btn.textContent = p ? `Casas ${p.minF}–${p.maxF}` : "Oitava Única";
    btn.classList.remove("active");
  } else {
    btn.disabled = false;
    const currentIdx = Math.min(state.octaveIndex, placements.length - 1);
    const p = placements[currentIdx];
    btn.textContent = `Posição ${currentIdx + 1}/${placements.length} (c.${p.minF}–${p.maxF})`;
    btn.classList.toggle("active", currentIdx > 0);
  }
}

export function toggleOctaveBox(): void {
  if (state.anchor === "geom") {
    const resolved = getResolvedGeometricCellForState(state);
    if (!state.wholeNeck && resolved.allInstances.length > 1) {
      state.octaveIndex = (state.octaveIndex + 1) % resolved.allInstances.length;
      refreshAll();
    }
    return;
  }
  if (state.shape === "anchor_both") {
    const placements = getConnectedAnchorPlacementsForState(state);
    if (placements.length > 1) {
      state.octaveIndex = (state.octaveIndex + 1) % placements.length;
      refreshAll();
    }
    return;
  }
  if (!isShapeId(state.shape)) return;
  const placements = getCompleteShapePlacementsForState(state, state.shape);
  if (placements.length > 1) {
    state.octaveIndex = (state.octaveIndex + 1) % placements.length;
    refreshAll();
  }
}

export function toggleWholeNeck(): void {
  state.wholeNeck = !state.wholeNeck;
  refreshAll();
}

export function handleNoteHover(n: PentaNote): void {
  const readout = document.getElementById("hoverReadout");
  if (!readout) return;
  const noteName = `${NOTES[n.pc]} (${NOTE_NAMES_PT[NOTES[n.pc]]})`;
  const stringLabel = `${STRINGS[n.stringIdx].num}ª corda (${STRINGS[n.stringIdx].name})`;
  const fretLabel = n.fret === 0 ? "corda solta" : `casa ${n.fret}`;
  const pivotTag = n.isPivot ? " • <strong>Pivô na Corda Referência</strong>" : "";
  readout.innerHTML = `<strong>${noteName}</strong> • Grau: <strong>${n.degree}</strong> (${n.interval}) • ${stringLabel}, ${fretLabel}${pivotTag}`;
}

export function handleNoteClick(n: PentaNote, groupEl: Element): void {
  playMidiNote(n.midi, 0.75);
  handleNoteHover(n);

  document.querySelectorAll("#fretboardSvg .note-group").forEach((el) => {
    el.classList.remove("unison-highlight", "playing");
    const pcAttr = el.getAttribute("data-pc");
    if (pcAttr !== null && parseInt(pcAttr, 10) === n.pc) {
      el.classList.add("unison-highlight");
    }
  });
  groupEl.classList.add("playing");
  setTimeout(() => groupEl.classList.remove("playing"), 450);
}

export function renderFretboard(): void {
  const svg = document.getElementById("fretboardSvg") as unknown as SVGSVGElement | null;
  if (!svg) return;
  const anchorCfg = getAnchorConfig(state.anchor);
  const activeAnchorStringIdx = anchorCfg ? anchorCfg.stringIdx : -1;
  const { createSvgEl, getCx, getCy, leftMargin, topMargin, fretWidth, boardHeight } = buildFretboardBase(svg, activeAnchorStringIdx);

  if (state.anchor !== "geom") {
    if (state.shape === "anchor_both") {
      const conn = getSelectedConnectedPlacementForState(state);
      if (conn) {
        const bX = leftMargin + conn.backwardBox.minF * fretWidth + 3;
        const bW = (conn.backwardBox.maxF - conn.backwardBox.minF + 1) * fretWidth - 6;
        svg.appendChild(createSvgEl("rect", {
          x: bX, y: topMargin - 16, width: bW, height: boardHeight + 32, rx: 8,
          fill: "var(--box-alt-fill)", stroke: "var(--box-alt-stroke)",
          "stroke-width": "1.5", "stroke-dasharray": "4 3",
        }));

        const fX = leftMargin + conn.forwardBox.minF * fretWidth + 3;
        const fW = (conn.forwardBox.maxF - conn.forwardBox.minF + 1) * fretWidth - 6;
        svg.appendChild(createSvgEl("rect", {
          x: fX, y: topMargin - 13, width: fW, height: boardHeight + 26, rx: 8,
          fill: "var(--box-highlight-fill)", stroke: "var(--box-highlight-stroke)",
          "stroke-width": "1.5", "stroke-dasharray": "4 3",
        }));
      }
    } else if (isShapeId(state.shape)) {
      const placement = getSelectedShapePlacementForState(state, state.shape);
      if (placement) {
        const boxX = leftMargin + placement.minF * fretWidth + 3;
        const boxW = (placement.maxF - placement.minF + 1) * fretWidth - 6;
        svg.appendChild(createSvgEl("rect", {
          x: boxX, y: topMargin - 16, width: boxW, height: boardHeight + 32, rx: 8,
          fill: "var(--box-highlight-fill)", stroke: "var(--box-highlight-stroke)",
          "stroke-width": "1.5", "stroke-dasharray": "4 3",
        }));
      }
    }
  }

  const activeNotes = getShapeNotesForState(state, state.shape);
  const activeSet = new Set(activeNotes.map((n) => `${n.stringIdx}-${n.fret}`));

  if (state.ghostMap) {
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= MAX_FRET; f++) {
        if (activeSet.has(`${s}-${f}`)) continue;
        const pc = (STRINGS[s].pc + f) % 12;
        const info = getIntervalInfoForState(state, pc, false);
        if (!info.inScale) continue;

        const ghostTxt = createSvgEl("text", {
          x: getCx(f),
          y: getCy(s) + 4,
          fill: "var(--ghost-text)",
          "font-size": "11",
          "font-weight": "700",
          "text-anchor": "middle",
        });
        ghostTxt.textContent = formatNoteLabelForState(state, { ...info, pc });
        svg.appendChild(ghostTxt);
      }
    }
  }

  if (state.anchor === "geom") {
    const resolvedList = getResolvedGeometricCellsForState(state);
    const drawnPass = new Set<string>();
    const drawnChrom = new Set<string>();

    resolvedList.forEach((resolved) => {
      const lineColor = resolved.cellDef.color || "#22c55e";
      const polyFill = resolved.cellDef.fillColor || "rgba(34, 197, 94, 0.11)";

      resolved.activeInstances.forEach((inst) => {
        inst.passBoxes.forEach((pb) => {
          const pk = `${pb.stringIdx}-${pb.fret}`;
          if (drawnPass.has(pk)) return;
          drawnPass.add(pk);
          const bx = leftMargin + pb.fret * fretWidth + 4;
          const by = getCy(pb.stringIdx) - 13;
          svg.appendChild(createSvgEl("rect", {
            x: bx, y: by, width: fretWidth - 8, height: 26, rx: 4,
            fill: "var(--pass-block-fill)", stroke: "var(--pass-block-stroke)", "stroke-width": "1",
          }));
        });

        if (inst.vertices.length >= 2) {
          const pointsAttr = inst.vertices.map((pt) => `${getCx(pt.fret)},${getCy(pt.stringIdx)}`).join(" ");
          const strokeWidth = resolvedList.length > 1 ? "3.0" : "3.2";
          if (resolved.cellDef.closed) {
            svg.appendChild(createSvgEl("polygon", {
              points: pointsAttr, fill: polyFill, stroke: lineColor,
              "stroke-width": strokeWidth, "stroke-linejoin": "round", opacity: "0.92",
            }));
          } else {
            svg.appendChild(createSvgEl("polyline", {
              points: pointsAttr, fill: "none", stroke: lineColor,
              "stroke-width": strokeWidth, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: "0.95",
            }));
          }
        }

        if (!state.blueNote && inst.chromaticDots && inst.chromaticDots.length > 0) {
          inst.chromaticDots.forEach((cd) => {
            const ck = `${cd.stringIdx}-${cd.fret}`;
            if (drawnChrom.has(ck)) return;
            drawnChrom.add(ck);
            const cx = getCx(cd.fret);
            const cy = getCy(cd.stringIdx);
            svg.appendChild(createSvgEl("polygon", {
              points: `${cx},${cy - 7} ${cx + 7},${cy + 5} ${cx - 7},${cy + 5}`,
              fill: "#d946ef", stroke: "var(--note-stroke)", "stroke-width": "1.2",
            }));
          });
        }
      });
    });
  }

  activeNotes.forEach((n) => {
    const cx = getCx(n.fret);
    const cy = getCy(n.stringIdx);

    const g = createSvgEl("g", {
      class: "note-group",
      "data-string": n.stringIdx,
      "data-fret": n.fret,
      "data-midi": n.midi,
      "data-pc": n.pc,
    });

    let fillColor = SHAPE_COLORS[state.shape] || "#38bdf8";
    if (state.anchor === "geom") {
      fillColor = "#ef4444";
    } else if (state.shape === "all") {
      fillColor = "#38bdf8";
    } else if (state.shape === "diag") {
      fillColor = "#10b981";
    } else if (state.shape === "anchor_both") {
      fillColor = n.boxRole === "backward" ? "#a78bfa" : "#38bdf8";
    }

    if (n.isRoot) {
      fillColor = state.anchor === "geom" ? "#38bdf8" : "#ef4444";
    }
    if (n.isBlue) {
      fillColor = "#f59e0b";
    }

    if (n.isRoot) {
      g.appendChild(createSvgEl("circle", {
        cx, cy, r: 16.5, fill: "none",
        stroke: n.isPivot ? "#f59e0b" : fillColor,
        "stroke-width": n.isPivot ? "2.4" : "1.8", opacity: "0.9",
      }));
      if (n.isPivot) {
        g.appendChild(createSvgEl("circle", {
          cx, cy, r: 20, fill: "none", stroke: "#f59e0b",
          "stroke-width": "1.2", "stroke-dasharray": "3 2", opacity: "0.85",
        }));
      }
    }

    if (n.isBlue) {
      g.appendChild(createSvgEl("rect", {
        x: cx - 11.5, y: cy - 11.5, width: 23, height: 23, rx: 4,
        transform: `rotate(45 ${cx} ${cy})`,
        fill: fillColor, stroke: "var(--note-stroke)", "stroke-width": "1.5", class: "note-circle",
      }));
    } else {
      g.appendChild(createSvgEl("circle", {
        cx, cy, r: n.isRoot ? 13 : 12,
        fill: fillColor, stroke: "var(--note-stroke)", "stroke-width": "1.5", class: "note-circle",
      }));
    }

    const txt = createSvgEl("text", {
      x: cx, y: cy + 4,
      fill:
        (n.isRoot && state.anchor !== "geom") || (state.anchor === "geom" && !n.isRoot && !n.isBlue)
          ? "#ffffff"
          : "#09111e",
      "font-size": "11", "font-weight": "800", "text-anchor": "middle",
    });
    txt.textContent = formatNoteLabelForState(state, n);
    g.appendChild(txt);

    g.addEventListener("mouseenter", () => handleNoteHover(n));
    g.addEventListener("click", () => handleNoteClick(n, g));

    svg.appendChild(g);
  });

  if (state.shape === "all" && state.anchor !== "geom") {
    const firstBox = getCompleteShapePlacementsForState(state, "1")[0];
    focusFretboardRegion(
      "fretboardSvg",
      firstBox ? [firstBox.minF, firstBox.maxF] : activeNotes.map((n) => n.fret)
    );
  } else {
    focusFretboardRegion("fretboardSvg", activeNotes.map((n) => n.fret));
  }
}

export function playCurrentShape(): void {
  stopAudio();
  if (state.anchor === "geom") {
    playPracticeSequence("lick");
    return;
  }

  let notes = getShapeNotesForState(state, state.shape);
  if (state.shape === "all") notes = getShapeNotesForState(state, "1");

  notes.sort((a, b) => a.midi - b.midi || b.stringIdx - a.stringIdx);
  const uniqueAsc: PentaNote[] = [];
  const usedMidi = new Set<number>();
  notes.forEach((n) => {
    if (!usedMidi.has(n.midi)) {
      usedMidi.add(n.midi);
      uniqueAsc.push(n);
    }
  });

  const sequence = [...uniqueAsc, ...uniqueAsc.slice(0, -1).reverse()];
  const stepMs = (60 / state.bpm) * 1000 * 0.5;

  sequence.forEach((n, idx) => {
    const timer = setTimeout(() => {
      playMidiNote(n.midi, (stepMs / 1000) * 1.25);
      document.querySelectorAll("#fretboardSvg .note-group.playing").forEach((el) => el.classList.remove("playing"));
      const target = document.querySelector(`#fretboardSvg .note-group[data-string="${n.stringIdx}"][data-fret="${n.fret}"]`);
      if (target) target.classList.add("playing");
      handleNoteHover(n);
    }, idx * stepMs);
    addPlaybackTimer(timer);
  });

  const endTimer = setTimeout(() => {
    document.querySelectorAll("#fretboardSvg .note-group.playing").forEach((el) => el.classList.remove("playing"));
  }, sequence.length * stepMs + 100);
  addPlaybackTimer(endTimer);
}

function getActiveShapeForPractice(): ShapeId {
  if (isShapeId(state.shape)) return state.shape;
  const anchorCfg = getAnchorConfig(state.anchor);
  if (anchorCfg) return anchorCfg[state.mode].forward;
  return "1";
}

function getPrimaryBoxFrets(shapeId: ShapeId): number[][] {
  if (state.shape === "anchor_both") {
    const conn = getSelectedConnectedPlacementForState(state);
    if (conn) return conn.forwardBox.fretsPerString;
  }
  const placement = getSelectedShapePlacementForState(state, shapeId);
  if (placement) return placement.fretsPerString;
  const { minorRoot } = getRootsForState(state);
  const baseR6 = (minorRoot - 4 + 12) % 12;
  return SHAPE_OFFSETS[shapeId].offsets.map((pair) => pair.map((o) => baseR6 + o));
}

export function renderPracticeModule(): void {
  const shapeId = getActiveShapeForPractice();
  const box = getPrimaryBoxFrets(shapeId);
  const { activeRoot } = getRootsForState(state);
  const keyLabel = `${NOTE_NAMES_PT[NOTES[activeRoot]]} ${state.mode === "minor" ? "Menor" : "Maior"} (${NOTES[activeRoot]}${state.mode === "minor" ? "m" : ""})`;
  const practiceKeyTitle = document.getElementById("practiceKeyTitle");
  if (practiceKeyTitle) practiceKeyTitle.textContent = keyLabel;

  const scaleSeq: PracticeAudioNote[] = [];
  for (let s = 5; s >= 0; s--) {
    box[s].forEach((fret) => {
      scaleSeq.push({ stringIdx: s, fret, midi: STRINGS[s].midi + fret });
    });
  }

  const patLines: TabEvent[][] = [[], [], [], [], [], []];
  const patAudio: PracticeAudioNote[] = [];
  let col = 2;

  const patternTitle = document.getElementById("patternTitle");
  const patternDesc = document.getElementById("patternDesc");

  if (state.patternType === "seq3") {
    if (patternTitle) patternTitle.textContent = `Sequência de 3 Notas (Descendente) — Shape ${shapeId}`;
    if (patternDesc) {
      patternDesc.textContent =
        "Toque grupos de 3 notas descendentes (1-2-3, 2-3-4) com palhetada alternada estrita para ganhar fluência e quebrar o hábito de subir/descer em linha reta.";
    }
    const desc = [...scaleSeq].reverse();
    for (let i = 0; i <= desc.length - 3; i++) {
      [desc[i], desc[i + 1], desc[i + 2]].forEach((n) => {
        const txt = String(n.fret);
        patLines[n.stringIdx].push({ col, text: txt });
        patAudio.push(n);
        col += txt.length + 1;
      });
    }
  } else if (state.patternType === "seq4") {
    if (patternTitle) patternTitle.textContent = `Sequência de 4 Notas (Ascendente) — Shape ${shapeId}`;
    if (patternDesc) {
      patternDesc.textContent =
        "Agrupamento em semicolcheias (1-2-3-4, 2-3-4-5). Excelente para sincronizar mão esquerda e palhetada em compasso 4/4.";
    }
    for (let i = 0; i <= scaleSeq.length - 4; i++) {
      [scaleSeq[i], scaleSeq[i + 1], scaleSeq[i + 2], scaleSeq[i + 3]].forEach((n) => {
        const txt = String(n.fret);
        patLines[n.stringIdx].push({ col, text: txt });
        patAudio.push(n);
        col += txt.length + 1;
      });
    }
  } else {
    if (patternTitle) patternTitle.textContent = `Salto de Cordas (String Skipping) — Shape ${shapeId}`;
    if (patternDesc) {
      patternDesc.textContent =
        "Pula uma corda intermediária a cada par de notas, criando intervalos modernos e abertos dentro do mesmo desenho.";
    }
    const pairs: [number, number][] = [
      [5, 3],
      [4, 2],
      [3, 1],
      [2, 0],
    ];
    pairs.forEach(([sLow, sHigh]) => {
      [sLow, sHigh].forEach((s) => {
        box[s].forEach((fret) => {
          const txt = String(fret);
          patLines[s].push({ col, text: txt });
          patAudio.push({ stringIdx: s, fret, midi: STRINGS[s].midi + fret });
          col += txt.length + 2;
        });
      });
    });
  }

  const patTotalCols = Math.max(col + 2, 36);
  const patternTab = document.getElementById("patternTab");
  if (patternTab) {
    patternTab.textContent = STRINGS.map((st, idx) => formatTabLine(st.name, patLines[idx], patTotalCols)).join("\n");
  }
  currentPracticeAudio.pattern = patAudio;

  const lickLines: TabEvent[][] = [[], [], [], [], [], []];
  const lickAudio: PracticeAudioNote[] = [];
  let lickTitle = "";
  let lickDesc = "";

  const lickTitleEl = document.getElementById("lickTitle");
  const lickDescEl = document.getElementById("lickDesc");
  const lickTabEl = document.getElementById("lickTab");

  if (state.anchor === "geom") {
    const resolved = getResolvedGeometricCellForState(state);
    const inst = resolved.activeInstances[0];
    const poly = inst ? inst.vertices : [];
    lickTitle = `Motivo / Riff — ${resolved.cellDef.name}`;
    lickDesc = `Fraseado construído sobre os vértices destacados (${inst ? inst.label : ""}) — ${resolved.cellDef.artists}.`;

    let lCol = 2;
    poly.forEach((pt, idx) => {
      if (state.geomId === "bluenote_ext" && idx === 3 && inst && inst.chromaticDots && inst.chromaticDots.length > 0) {
        const cd = inst.chromaticDots[0];
        const cTxt = String(cd.fret);
        lickLines[cd.stringIdx].push({ col: lCol, text: cTxt });
        lickAudio.push({ stringIdx: cd.stringIdx, fret: cd.fret, midi: STRINGS[cd.stringIdx].midi + cd.fret });
        lCol += cTxt.length + 2;
      }
      const txt = String(pt.fret);
      lickLines[pt.stringIdx].push({ col: lCol, text: txt });
      lickAudio.push({ stringIdx: pt.stringIdx, fret: pt.fret, midi: STRINGS[pt.stringIdx].midi + pt.fret });
      lCol += txt.length + 2;
    });

    if (resolved.cellDef.closed && poly.length > 0) {
      const first = poly[0];
      const fTxt = String(first.fret);
      lickLines[first.stringIdx].push({ col: lCol, text: fTxt });
      lickAudio.push({ stringIdx: first.stringIdx, fret: first.fret, midi: STRINGS[first.stringIdx].midi + first.fret });
      lCol += fTxt.length + 2;
    }

    if (lickTitleEl) lickTitleEl.textContent = lickTitle;
    if (lickDescEl) lickDescEl.textContent = lickDesc;
    if (lickTabEl) {
      lickTabEl.textContent = STRINGS.map((st, idx) => formatTabLine(st.name, lickLines[idx], Math.max(lCol + 2, 34))).join("\n");
    }
    currentPracticeAudio.lick = lickAudio;
    return;
  }

  if (shapeId === "1") {
    const [e1, e2] = box[0];
    const [b1, b2] = box[1];
    const [g1, g2] = box[2];
    const [d1, d2] = box[3];
    if (state.mode === "minor") {
      lickTitle = "Lick Blues/Rock Clássico — Shape 1 (Menor)";
      lickDesc = `Bend de 1 tom na 3ª corda (${g2}b${g2 + 2}), pestana rápida nas duas primeiras cordas e repouso na tônica menor (${d2} da 4ª corda).`;
      lickLines[2].push({ col: 2, text: `${g2}b${g2 + 2}` }, { col: 16, text: `${g2}` }, { col: 19, text: `${g1}` });
      lickLines[1].push({ col: 8, text: `${b1}` }, { col: 12, text: `${b2}p${b1}` });
      lickLines[0].push({ col: 10, text: `${e1}` });
      lickLines[3].push({ col: 22, text: `${d2}` });
      lickAudio.push(
        { stringIdx: 2, fret: g2, midi: STRINGS[2].midi + g2 + 2 },
        { stringIdx: 1, fret: b1, midi: STRINGS[1].midi + b1 },
        { stringIdx: 0, fret: e1, midi: STRINGS[0].midi + e1 },
        { stringIdx: 1, fret: b2, midi: STRINGS[1].midi + b2 },
        { stringIdx: 1, fret: b1, midi: STRINGS[1].midi + b1 },
        { stringIdx: 2, fret: g2, midi: STRINGS[2].midi + g2 },
        { stringIdx: 2, fret: g1, midi: STRINGS[2].midi + g1 },
        { stringIdx: 3, fret: d2, midi: STRINGS[3].midi + d2 }
      );
    } else {
      lickTitle = "Lick Melódico Country/Pop — Shape 1 (Maior)";
      lickDesc = `Resolve diretamente na tônica maior (${g1} da 3ª corda e ${e2} da 1ª corda), destacando a terça maior (${d1}).`;
      lickLines[3].push({ col: 2, text: `${d1}h${d2}` });
      lickLines[2].push({ col: 7, text: `${g1}` }, { col: 10, text: `${g2}` }, { col: 21, text: `${g1}` });
      lickLines[1].push({ col: 13, text: `${b1}` });
      lickLines[0].push({ col: 16, text: `${e2}` });
      lickAudio.push(
        { stringIdx: 3, fret: d1, midi: STRINGS[3].midi + d1 },
        { stringIdx: 3, fret: d2, midi: STRINGS[3].midi + d2 },
        { stringIdx: 2, fret: g1, midi: STRINGS[2].midi + g1 },
        { stringIdx: 2, fret: g2, midi: STRINGS[2].midi + g2 },
        { stringIdx: 1, fret: b1, midi: STRINGS[1].midi + b1 },
        { stringIdx: 0, fret: e2, midi: STRINGS[0].midi + e2 },
        { stringIdx: 2, fret: g1, midi: STRINGS[2].midi + g1 }
      );
    }
  } else if (shapeId === "2") {
    const [e1] = box[0];
    const [b1, b2] = box[1];
    const [g1, g2] = box[2];
    const [, d2] = box[3];
    lickTitle = "Lick 'Box B.B. King' — Shape 2";
    lickDesc = `Slide expressivo na 3ª corda (${g1}/${g2}) abrindo para a 1ª corda (${e1}) e resolvendo na 4ª corda (${d2}).`;
    lickLines[2].push({ col: 2, text: `${g1}/${g2}` });
    lickLines[1].push({ col: 7, text: `${b1}` }, { col: 14, text: `${b2}` }, { col: 18, text: `${b1}` });
    lickLines[0].push({ col: 10, text: `${e1}` });
    lickLines[3].push({ col: 22, text: `${d2}` });
    lickAudio.push(
      { stringIdx: 2, fret: g1, midi: STRINGS[2].midi + g1 },
      { stringIdx: 2, fret: g2, midi: STRINGS[2].midi + g2 },
      { stringIdx: 1, fret: b1, midi: STRINGS[1].midi + b1 },
      { stringIdx: 0, fret: e1, midi: STRINGS[0].midi + e1 },
      { stringIdx: 1, fret: b2, midi: STRINGS[1].midi + b2 },
      { stringIdx: 1, fret: b1, midi: STRINGS[1].midi + b1 },
      { stringIdx: 3, fret: d2, midi: STRINGS[3].midi + d2 }
    );
  } else if (shapeId === "3") {
    const [b1] = box[1];
    const [g1, g2] = box[2];
    const [d1, d2] = box[3];
    const [, a2] = box[4];
    lickTitle = "Lick Double-Stop (R&B / Neo-Soul) — Shape 3";
    lickDesc = `Intervalos simultâneos nas cordas D e G deslizando dentro do Shape 3 e resolvendo na tônica da 5ª corda (${a2}).`;
    lickLines[2].push({ col: 2, text: `${g1}/${g2}\\${g1}` });
    lickLines[3].push({ col: 2, text: `${d1}/${d2}\\${d1}` }, { col: 13, text: `${d1}` });
    lickLines[1].push({ col: 17, text: `${b1}` });
    lickLines[4].push({ col: 21, text: `${a2}` });
    lickAudio.push(
      { stringIdx: 2, fret: g1, midi: STRINGS[2].midi + g1 },
      { stringIdx: 2, fret: g2, midi: STRINGS[2].midi + g2 },
      { stringIdx: 2, fret: g1, midi: STRINGS[2].midi + g1 },
      { stringIdx: 3, fret: d1, midi: STRINGS[3].midi + d1 },
      { stringIdx: 1, fret: b1, midi: STRINGS[1].midi + b1 },
      { stringIdx: 4, fret: a2, midi: STRINGS[4].midi + a2 }
    );
  } else if (shapeId === "4") {
    const [b1] = box[1];
    const [g1, g2] = box[2];
    const [d1, d2] = box[3];
    const [a1] = box[4];
    lickTitle = "Lick com Ligados & Tônica na Corda A — Shape 4";
    lickDesc = `Parte da 5ª corda (${a1}) com hammer-ons até a 3ª corda (${g2}) e 2ª corda (${b1}).`;
    lickLines[4].push({ col: 2, text: `${a1}` });
    lickLines[3].push({ col: 6, text: `${d1}h${d2}` }, { col: 22, text: `${d2}` });
    lickLines[2].push({ col: 12, text: `${g1}h${g2}` }, { col: 18, text: `${g2}p${g1}` });
    lickLines[1].push({ col: 15, text: `${b1}` });
    lickAudio.push(
      { stringIdx: 4, fret: a1, midi: STRINGS[4].midi + a1 },
      { stringIdx: 3, fret: d1, midi: STRINGS[3].midi + d1 },
      { stringIdx: 3, fret: d2, midi: STRINGS[3].midi + d2 },
      { stringIdx: 2, fret: g1, midi: STRINGS[2].midi + g1 },
      { stringIdx: 2, fret: g2, midi: STRINGS[2].midi + g2 },
      { stringIdx: 1, fret: b1, midi: STRINGS[1].midi + b1 },
      { stringIdx: 2, fret: g2, midi: STRINGS[2].midi + g2 },
      { stringIdx: 2, fret: g1, midi: STRINGS[2].midi + g1 },
      { stringIdx: 3, fret: d2, midi: STRINGS[3].midi + d2 }
    );
  } else {
    const [e1, e2] = box[0];
    const [b1, b2] = box[1];
    const [g1, g2] = box[2];
    lickTitle = "Lick Agudo / Tônica na Corda A (Maior) — Shape 5";
    lickDesc = `Explora o topo do desenho conectando com a 3ª corda (${g1}) e 1ª corda (${e2}).`;
    lickLines[1].push({ col: 2, text: `${b1}b${b1 + 2}` }, { col: 16, text: `${b2}` }, { col: 20, text: `${b1}` });
    lickLines[0].push({ col: 9, text: `${e1}` }, { col: 12, text: `${e2}` });
    lickLines[2].push({ col: 24, text: `${g2}` }, { col: 28, text: `${g1}` });
    lickAudio.push(
      { stringIdx: 1, fret: b1, midi: STRINGS[1].midi + b1 + 2 },
      { stringIdx: 0, fret: e1, midi: STRINGS[0].midi + e1 },
      { stringIdx: 0, fret: e2, midi: STRINGS[0].midi + e2 },
      { stringIdx: 1, fret: b2, midi: STRINGS[1].midi + b2 },
      { stringIdx: 1, fret: b1, midi: STRINGS[1].midi + b1 },
      { stringIdx: 2, fret: g2, midi: STRINGS[2].midi + g2 },
      { stringIdx: 2, fret: g1, midi: STRINGS[2].midi + g1 }
    );
  }

  if (lickTitleEl) lickTitleEl.textContent = lickTitle;
  if (lickDescEl) lickDescEl.textContent = lickDesc;
  if (lickTabEl) {
    lickTabEl.textContent = STRINGS.map((st, idx) => formatTabLine(st.name, lickLines[idx], 34)).join("\n");
  }
  currentPracticeAudio.lick = lickAudio;
}

export function playPracticeSequence(type: "pattern" | "lick"): void {
  stopAudio();
  const seq = currentPracticeAudio[type] || [];
  const stepMs = (60 / state.bpm) * 1000 * (type === "pattern" ? 0.45 : 0.65);

  seq.forEach((n, idx) => {
    const timer = setTimeout(() => {
      playMidiNote(n.midi, (stepMs / 1000) * 1.3);
      document.querySelectorAll("#fretboardSvg .note-group.playing").forEach((el) => el.classList.remove("playing"));
      const target = document.querySelector(`#fretboardSvg .note-group[data-string="${n.stringIdx}"][data-fret="${n.fret}"]`);
      if (target) target.classList.add("playing");
    }, idx * stepMs);
    addPlaybackTimer(timer);
  });

  const endTimer = setTimeout(() => {
    document.querySelectorAll("#fretboardSvg .note-group.playing").forEach((el) => el.classList.remove("playing"));
  }, seq.length * stepMs + 120);
  addPlaybackTimer(endTimer);
}

export function renderShapeControls(): void {
  const container = document.getElementById("shapeButtons");
  const geomToolbar = document.getElementById("geomToolbar");
  const legendAlt = document.getElementById("legendAltBox");
  const legendGeom = document.getElementById("legendGeomLine");
  const legendPass = document.getElementById("legendPassBlock");
  const btnPlay = document.getElementById("btnPlayMain");

  if (legendAlt) legendAlt.style.display = state.shape === "anchor_both" ? "flex" : "none";
  if (legendGeom) legendGeom.style.display = state.anchor === "geom" ? "flex" : "none";
  if (legendPass) legendPass.style.display = state.anchor === "geom" ? "flex" : "none";
  if (geomToolbar) geomToolbar.style.display = state.anchor === "geom" ? "flex" : "none";
  if (btnPlay) btnPlay.innerHTML = state.anchor === "geom" ? "&#9654; Ouvir Célula" : "&#9654; Ouvir Shape";

  if (!container) return;

  if (state.anchor === "geom") {
    const activeIds = getActiveGeomIdsForState(state);
    const resolvedList = getResolvedGeometricCellsForState(state);
    const primary = getResolvedGeometricCellForState(state);
    const totalAllInstances = resolvedList.reduce((sum, r) => sum + r.allInstances.length, 0);

    if (legendGeom) {
      legendGeom.innerHTML = resolvedList
        .map(
          (r) =>
            `<span style="display:inline-flex;align-items:center;gap:5px;"><span class="dot-geom-line" style="background:${r.cellDef.color};"></span>${r.cellDef.miniLabel || r.cellDef.shortLabel}</span>`
        )
        .join("");
    }

    const btnWhole = document.getElementById("btnWholeNeck");
    if (btnWhole) {
      btnWhole.textContent = state.wholeNeck
        ? `Aplicar em Todo o Braço: ON (${totalAllInstances} ocorrências)`
        : "Aplicar em Todo o Braço: OFF";
      btnWhole.classList.toggle("active-geom", state.wholeNeck);
    }

    const btnSelAll = document.getElementById("btnGeomSelectAll");
    if (btnSelAll) {
      btnSelAll.classList.toggle("active-geom", activeIds.length === Object.keys(GEOMETRIC_CELLS).length);
    }

    const infoEl = document.getElementById("geomInstanceInfo");
    if (infoEl) {
      if (activeIds.length > 1) {
        const regionNote = state.wholeNeck
          ? `em <strong>todo o braço</strong> (${totalAllInstances} formas no total)`
          : `conectados próximos à <strong>Região ${primary.currentIdx + 1}/${primary.allInstances.length}</strong> (clique para ativar/desativar padrões)`;
        infoEl.innerHTML = `<strong>${activeIds.length} padrões ativos</strong> simultaneamente ${regionNote}.`;
      } else if (state.wholeNeck) {
        infoEl.innerHTML = `Exibindo <strong>todas as ${primary.allInstances.length} aplicações</strong> deste padrão ao longo das 19 casas. Clique em outros padrões para somar no braço.`;
      } else {
        const inst = primary.activeInstances[0];
        infoEl.innerHTML = `Região <strong>${primary.currentIdx + 1}/${primary.allInstances.length}</strong>: <strong>${inst ? inst.label : ""}</strong> • Clique em mais padrões para sobrepor no braço.`;
      }
    }

    container.innerHTML = Object.entries(GEOMETRIC_CELLS)
      .map(([id, def]) => {
        const isSelected = activeIds.includes(id);
        const styleAttr = isSelected
          ? `style="border-color:${def.color};box-shadow:0 0 12px ${def.color}44;background:${def.color}22;"`
          : "";
        const checkMark = isSelected ? "&#10003; " : "";
        return `<button type="button" data-geom="${id}" class="geom-pill-btn ${isSelected ? "active-geom-multi" : ""}" ${styleAttr} onclick="selectGeomCell('${id}')"><span class="geom-swatch" style="background:${def.color};"></span>${checkMark}${def.shortLabel}</button>`;
      })
      .join("");
  } else if (state.anchor === "all") {
    const items = [
      { id: "all", label: "Braço Completo (5 Shapes)" },
      { id: "1", label: "Shape 1 (Em / G)" },
      { id: "2", label: "Shape 2 (Dm / E)" },
      { id: "3", label: "Shape 3 (Cm / D)" },
      { id: "4", label: "Shape 4 (Am / C)" },
      { id: "5", label: "Shape 5 (Gm / A)" },
      { id: "diag", label: "Conexão Diagonal" },
    ];
    container.innerHTML = items
      .map(
        (it) =>
          `<button data-shape="${it.id}" class="${state.shape === it.id ? "active" : ""}" onclick="setShape('${it.id}')">${it.label}</button>`
      )
      .join("");
  } else {
    const modeCfg = ANCHOR_MAP[state.anchor][state.mode];
    const items = [
      { role: "forward", shapeId: modeCfg.forward, label: modeCfg.forwardLabel },
      { role: "backward", shapeId: modeCfg.backward, label: modeCfg.backwardLabel },
      { role: "both", shapeId: "anchor_both", label: modeCfg.bothLabel },
    ];
    container.innerHTML = items
      .map(
        (it) =>
          `<button data-shape="${it.shapeId}" class="${state.anchorRole === it.role ? "active" : ""}" onclick="selectAnchorRole('${it.role}')">${it.label}</button>`
      )
      .join("");
  }
}

export function updateDiagnostics(): void {
  const { minorRoot, majorRoot, activeRoot } = getRootsForState(state);
  const activeName = `${NOTE_NAMES_PT[NOTES[activeRoot]]} ${state.mode === "minor" ? "Menor" : "Maior"} (${NOTES[activeRoot]}${state.mode === "minor" ? "m" : ""})`;
  const relName =
    state.mode === "minor"
      ? `${NOTE_NAMES_PT[NOTES[majorRoot]]} Maior (${NOTES[majorRoot]})`
      : `${NOTE_NAMES_PT[NOTES[minorRoot]]} Menor (${NOTES[minorRoot]}m)`;

  const activePill = document.getElementById("activeScalePill");
  const relativePill = document.getElementById("relativeScalePill");
  const keyHint = document.getElementById("keyHint");
  if (activePill) activePill.innerHTML = `Escala: <strong>${activeName}</strong>`;
  if (relativePill) relativePill.innerHTML = `Relativa: <strong>${relName}</strong>`;
  if (keyHint) keyHint.textContent = `Tônica = ${NOTES[activeRoot]}`;

  const anchorHintEl = document.getElementById("anchorFretHint");
  const anchorCfg = getAnchorConfig(state.anchor);
  if (anchorHintEl) {
    if (state.anchor === "geom") {
      const activeIds = getActiveGeomIdsForState(state);
      const resolved = getResolvedGeometricCellForState(state);
      if (activeIds.length > 1) {
        anchorHintEl.textContent = state.wholeNeck
          ? `${activeIds.length} padrões ativos • Todo o Braço`
          : `${activeIds.length} padrões combinados • ${resolved.activeInstances[0] ? resolved.activeInstances[0].label : ""}`;
      } else {
        anchorHintEl.textContent = state.wholeNeck
          ? `Todo o Braço (${resolved.allInstances.length} repetições)`
          : resolved.activeInstances[0]
            ? resolved.activeInstances[0].label
            : "";
      }
    } else if (anchorCfg) {
      const frets = getAnchorRootFretsForState(state, state.anchor);
      const fretText = frets.map((f) => (f === 0 ? "Solta (0)" : `Casa ${f}`)).join(" / ");
      anchorHintEl.textContent = `${anchorCfg.stringLabel}: ${fretText}`;
    } else {
      anchorHintEl.textContent = "";
    }
  }

  const intervals =
    state.mode === "minor"
      ? [
          { off: 0, lbl: "T / 1" },
          { off: 3, lbl: "3m / b3" },
          { off: 5, lbl: "4J / 4" },
          { off: 7, lbl: "5J / 5" },
          { off: 10, lbl: "7m / b7" },
        ]
      : [
          { off: 0, lbl: "T / 1" },
          { off: 2, lbl: "2M / 2" },
          { off: 4, lbl: "3M / 3" },
          { off: 7, lbl: "5J / 5" },
          { off: 9, lbl: "6M / 6" },
        ];

  const row = document.getElementById("scaleNotesRow");
  if (row) {
    row.innerHTML = intervals
      .map((item) => {
        const note = NOTES[(activeRoot + item.off) % 12];
        return `<div class="note-chip ${item.off === 0 ? "is-root" : ""}">${note} <span>(${item.lbl})</span></div>`;
      })
      .join("");

    if (state.blueNote) {
      const bluePc = (minorRoot + 6) % 12;
      const blueLbl = state.mode === "minor" ? "b5" : "b3";
      row.innerHTML += `<div class="note-chip" style="border-color: var(--accent-blue-note); color: var(--accent-blue-note);">${NOTES[bluePc]} <span>(${blueLbl})</span></div>`;
    }
  }

  const box2Title = document.getElementById("diagBox2Title");
  const box3Title = document.getElementById("diagBox3Title");
  const rootStringsInfo = document.getElementById("rootStringsInfo");
  const shapeTipInfo = document.getElementById("shapeTipInfo");

  if (state.anchor === "geom") {
    const resolvedList = getResolvedGeometricCellsForState(state);
    const primary = getResolvedGeometricCellForState(state);
    if (resolvedList.length > 1) {
      if (box2Title) box2Title.textContent = `Padrões Combinados (${resolvedList.length} ativos)`;
      if (box3Title) box3Title.textContent = `Dica do Último Padrão (${primary.cellDef.miniLabel})`;
      if (rootStringsInfo) {
        rootStringsInfo.innerHTML = resolvedList
          .map(
            (r) =>
              `<span style="display:inline-flex;align-items:center;gap:5px;margin-right:10px;margin-bottom:4px;"><span class="geom-swatch" style="background:${r.cellDef.color};"></span><strong>${r.cellDef.miniLabel}</strong></span>`
          )
          .join("");
      }
      if (shapeTipInfo) shapeTipInfo.textContent = primary.cellDef.tip;
    } else {
      if (box2Title) box2Title.textContent = "Guitarristas que Popularizaram";
      if (box3Title) box3Title.textContent = "Aplicação no Improviso";
      if (rootStringsInfo) {
        rootStringsInfo.innerHTML = `<strong>${primary.cellDef.name}</strong><br/><span style="color: var(--text-muted); font-size: 0.84rem;">Referências: ${primary.cellDef.artists}</span>`;
      }
      if (shapeTipInfo) shapeTipInfo.textContent = primary.cellDef.tip;
    }
  } else if (state.shape === "anchor_both" && anchorCfg) {
    if (box2Title) box2Title.textContent = "Localização das Tônicas no Desenho";
    if (box3Title) box3Title.textContent = "Dica Prática de Aplicação";
    const conn = getSelectedConnectedPlacementForState(state);
    const strName = anchorCfg.stringLabel;
    const pivotTxt = conn ? (conn.pivotFret === 0 ? "corda solta" : `casa ${conn.pivotFret}`) : "";
    if (rootStringsInfo) {
      rootStringsInfo.textContent = `Pivô compartilhado na ${strName} (${pivotTxt}) unindo o Shape ${conn ? conn.backwardShapeId : ""} à esquerda e o Shape ${conn ? conn.forwardShapeId : ""} à direita.`;
    }
    if (shapeTipInfo) {
      shapeTipInfo.textContent = `Use a tônica destacada com anel dourado na ${strName} como eixo para deslizar entre a extensão para trás e para frente sem perder a referência do tom.`;
    }
  } else if (isShapeId(state.shape)) {
    if (box2Title) box2Title.textContent = "Localização das Tônicas no Desenho";
    if (box3Title) box3Title.textContent = "Dica Prática de Aplicação";
    const def = SHAPE_OFFSETS[state.shape];
    if (rootStringsInfo) rootStringsInfo.textContent = state.mode === "minor" ? def.minorRoots : def.majorRoots;
    if (shapeTipInfo) shapeTipInfo.textContent = def.tip;
  } else if (state.shape === "diag") {
    if (box2Title) box2Title.textContent = "Localização das Tônicas no Desenho";
    if (box3Title) box3Title.textContent = "Dica Prática de Aplicação";
    if (rootStringsInfo) rootStringsInfo.textContent = "Atravessa 6ª, 4ª, 3ª e 1ª cordas ao longo de duas oitavas.";
    if (shapeTipInfo) {
      shapeTipInfo.textContent = "Use slides com o dedo 3 nas cordas D e B para conectar os shapes horizontalmente sem saltos bruscos.";
    }
  } else {
    if (box2Title) box2Title.textContent = "Localização das Tônicas no Desenho";
    if (box3Title) box3Title.textContent = "Dica Prática de Aplicação";
    if (rootStringsInfo) {
      rootStringsInfo.textContent = `Todas as ocorrências da nota ${NOTES[activeRoot]} destacadas em vermelho ao longo das 19 casas.`;
    }
    if (shapeTipInfo) {
      shapeTipInfo.textContent = "Use 'Tônica na Corda A (5ª)' ou 'Células Geométricas (7 Padrões)' para isolar desenhos móveis pelo braço.";
    }
  }
}

export function setKey(k: number): void {
  state.key = k;
  document.querySelectorAll("#keyButtons .key-btn").forEach((btn, idx) => {
    btn.classList.toggle("active", idx === k);
  });
  refreshAll();
}

export function setMode(m: ScaleMode): void {
  state.mode = m;
  document.getElementById("btnModeMinor")?.classList.toggle("active-mode", m === "minor");
  document.getElementById("btnModeMajor")?.classList.toggle("active-mode", m === "major");

  const anchorCfg = getAnchorConfig(state.anchor);
  if (anchorCfg) {
    const modeCfg = anchorCfg[state.mode];
    if (state.anchorRole === "forward") state.shape = modeCfg.forward;
    else if (state.anchorRole === "backward") state.shape = modeCfg.backward;
    else state.shape = "anchor_both";
    state.octaveIndex = 0;
  }
  refreshAll();
}

export function setAnchor(anchorVal: AnchorMode): void {
  state.anchor = anchorVal;
  state.octaveIndex = 0;
  document.querySelectorAll("#anchorButtons button").forEach((btn) => {
    btn.classList.toggle("active-anchor", btn.getAttribute("data-anchor") === anchorVal);
  });

  if (anchorVal === "geom") {
    state.ghostMap = true;
    updateGhostMapButton();
    if (state.labelMode === "intervals") {
      state.labelMode = "degrees";
      updateLabelButton();
    }
  } else if (anchorVal === "all") {
    if (state.shape === "anchor_both") state.shape = "all";
  } else {
    state.anchorRole = "forward";
    state.shape = ANCHOR_MAP[anchorVal][state.mode].forward;
  }
  refreshAll();
}

export function selectGeomCell(geomId: string): void {
  const activeIds = getActiveGeomIdsForState(state);
  const existingIdx = activeIds.indexOf(geomId);
  if (existingIdx >= 0) {
    if (activeIds.length > 1) {
      activeIds.splice(existingIdx, 1);
      state.geomIds = [...activeIds];
      if (state.geomId === geomId) {
        state.geomId = state.geomIds[state.geomIds.length - 1];
        state.octaveIndex = 0;
      }
    } else {
      state.geomId = geomId;
    }
  } else {
    state.geomIds = [...activeIds, geomId];
    state.geomId = geomId;
    if (state.geomIds.length === 1) {
      state.octaveIndex = 0;
    }
  }
  refreshAll();
}

export function selectAllGeomCells(): void {
  state.geomIds = Object.keys(GEOMETRIC_CELLS);
  if (!state.geomIds.includes(state.geomId)) {
    state.geomId = state.geomIds[0];
  }
  refreshAll();
}

export function resetGeomCellsToSingle(): void {
  const keepId = state.geomId || getActiveGeomIdsForState(state)[0] || "trapezoid";
  state.geomId = keepId;
  state.geomIds = [keepId];
  state.octaveIndex = 0;
  refreshAll();
}

export function selectAnchorRole(role: AnchorRole): void {
  const anchorCfg = getAnchorConfig(state.anchor);
  if (!anchorCfg) return;
  state.anchorRole = role;
  state.octaveIndex = 0;
  const modeCfg = anchorCfg[state.mode];
  if (role === "forward") state.shape = modeCfg.forward;
  else if (role === "backward") state.shape = modeCfg.backward;
  else state.shape = "anchor_both";
  refreshAll();
}

export function setShape(s: string): void {
  state.shape = s;
  state.octaveIndex = 0;
  refreshAll();
}

export function updateLabelButton(): void {
  const labels: Record<LabelMode, string> = {
    intervals: "Rótulo: Intervalos",
    degrees: "Rótulo: Graus (1, b3)",
    notes: "Rótulo: Notas",
  };
  const btn = document.getElementById("btnLabelToggle");
  if (btn) btn.textContent = labels[state.labelMode];
}

export function toggleLabelMode(): void {
  const order: LabelMode[] = ["intervals", "degrees", "notes"];
  state.labelMode = order[(order.indexOf(state.labelMode) + 1) % order.length];
  updateLabelButton();
  renderFretboard();
}

export function updateGhostMapButton(): void {
  const btn = document.getElementById("btnGhostMap");
  if (!btn) return;
  btn.textContent = state.ghostMap ? "Mapa Fantasma: ON" : "Mapa Fantasma: OFF";
  btn.classList.toggle("active", state.ghostMap);
}

export function toggleGhostMap(): void {
  state.ghostMap = !state.ghostMap;
  updateGhostMapButton();
  renderFretboard();
}

export function toggleBlueNote(): void {
  state.blueNote = !state.blueNote;
  const btn = document.getElementById("btnBlueNote");
  if (btn) {
    btn.textContent = state.blueNote ? "Blue Note: ON" : "Blue Note: OFF";
    btn.classList.toggle("active-blue", state.blueNote);
  }
  refreshAll();
}

export function updateBpm(val: string | number): void {
  state.bpm = parseInt(String(val), 10);
  const el = document.getElementById("bpmVal");
  if (el) el.textContent = String(state.bpm);
  const slider = document.getElementById("bpmSlider") as HTMLInputElement | null;
  if (slider && slider.value !== String(state.bpm)) slider.value = String(state.bpm);
  syncMobileAudioDock();
}

export function setPattern(pat: PatternType): void {
  state.patternType = pat;
  document.querySelectorAll("#patternButtons button").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-pat") === pat);
  });
  renderPracticeModule();
}

export function refreshAll(): void {
  stopAudio();
  renderShapeControls();
  updateOctaveButton();
  updateDiagnostics();
  renderFretboard();
  renderPracticeModule();
  syncMobileAudioDock();
}

export function initPentaKeyButtons(): void {
  const keyContainer = document.getElementById("keyButtons");
  if (!keyContainer) return;
  keyContainer.innerHTML = "";
  NOTES.forEach((note, idx) => {
    const btn = document.createElement("button");
    btn.className = "key-btn" + (idx === state.key ? " active" : "");
    btn.textContent = note;
    btn.onclick = () => setKey(idx);
    keyContainer.appendChild(btn);
  });
}
