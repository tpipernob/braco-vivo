import { addPlaybackTimer, playMidiNote, stopAudio } from "../../core/audio";
import { buildFretboardBase } from "../../core/fretboard-svg";
import { HARMONIC_FIELDS, MAX_FRET, NOTES, NOTE_NAMES_PT, STRINGS } from "../../core/music-theory";
import { formatTabLine } from "../../core/tab-format";
import type { ScaleMode, TabEvent } from "../../core/types";
import { focusFretboardRegion, syncMobileAudioDock } from "../../ui/mobile-studio";
import {
  WORSHIP_CAGED_MATRICES,
  WORSHIP_PRESETS,
  WORSHIP_TEMPLATES,
  type WsCagedBoxId,
  type WsCategoryId,
  type WsDotLabel,
  type WsState,
  type WsViewMode,
} from "./data";
import {
  buildVerticalWorshipSvg,
  getWorshipChordDataForState,
  getWsCagedBaseFret,
  type WorshipChordData,
} from "./engine";
import { setPadStateListener, startWorshipPad as startPadEngine, stopWorshipPad } from "./pad";

const wsState: WsState = {
  key: 7,
  mode: "major",
  category: "upper",
  cagedBox: "am_c",
  showPivots: true,
  viewMode: "single",
  selectedDegIdx: 0,
  compareDegA: 0,
  compareDegB: 3,
  variantByDeg: [0, 0, 0, 0, 0, 0, 0],
  dotLabel: "degree",
  muteEnabled: false,
  padOn: false,
  bpm: 72,
  songSeq: [0, 6, 5, 3],
  activePresetIdx: 0,
};

setPadStateListener((on) => {
  wsState.padOn = on;
  syncMobileAudioDock();
});

export function getWsState(): WsState {
  return wsState;
}

export function isWsMuted(): boolean {
  return Boolean(wsState.muteEnabled);
}

export function startWorshipPad(): void {
  startPadEngine(wsState.key);
}

export { stopWorshipPad };

export function toggleWorshipPad(): void {
  if (wsState.padOn) stopWorshipPad();
  else startWorshipPad();
}

export function stopAllWorshipAudio(): void {
  stopAudio();
  stopWorshipPad();
}

export function getWorshipChordData(degIdx: number): WorshipChordData {
  return getWorshipChordDataForState(wsState, degIdx);
}

export function setWsCagedBox(boxId: WsCagedBoxId): void {
  wsState.cagedBox = boxId;
  wsState.variantByDeg = [0, 0, 0, 0, 0, 0, 0];
  refreshWorshipTab();
}

export function toggleWsPivot(): void {
  wsState.showPivots = !wsState.showPivots;
  refreshWorshipTab();
}

export function renderWorshipControls(): void {
  const fieldName = `${NOTE_NAMES_PT[NOTES[wsState.key]]} ${wsState.mode === "major" ? "Maior" : "Menor"} (${NOTES[wsState.key]}${wsState.mode === "minor" ? "m" : ""})`;
  const cagedRow = document.getElementById("wsCagedBoxButtons");
  const fieldPill = document.getElementById("wsFieldPill");
  const stylePill = document.getElementById("wsStylePill");
  const keyHint = document.getElementById("wsKeyHint");
  const styleHint = document.getElementById("wsStyleHint");

  if (wsState.category === "caged") {
    const boxDef = WORSHIP_CAGED_MATRICES[wsState.cagedBox];
    const baseFret = getWsCagedBaseFret(wsState);
    cagedRow?.classList.remove("hidden");
    document.querySelectorAll("#wsCagedBoxButtons button").forEach((btn) => {
      btn.classList.toggle("active-worship", btn.getAttribute("data-wcbox") === wsState.cagedBox);
    });
    if (fieldPill) fieldPill.innerHTML = `Tom: <strong>${fieldName}</strong>`;
    if (stylePill) stylePill.innerHTML = `CAGED: <strong>${boxDef.shortName} (c.${baseFret}–${baseFret + 3})</strong>`;
    if (keyHint) keyHint.textContent = `Tom = ${NOTES[wsState.key]}`;
    if (styleHint) styleHint.textContent = `Todos os 7 acordes worship dentro da ${boxDef.name} (casas ${baseFret} a ${baseFret + 3}).`;
  } else {
    cagedRow?.classList.add("hidden");
    const catDef = WORSHIP_TEMPLATES[wsState.category];
    if (fieldPill) fieldPill.innerHTML = `Tom: <strong>${fieldName}</strong>`;
    if (stylePill) stylePill.innerHTML = `Estilo: <strong>${catDef.name.split(".")[1].trim()}</strong>`;
    if (keyHint) keyHint.textContent = `Tom = ${NOTES[wsState.key]}`;
    if (styleHint) styleHint.textContent = catDef.desc;
  }

  const btnPiv = document.getElementById("btnWsPivot");
  if (btnPiv) {
    btnPiv.textContent = wsState.showPivots ? "Dedos Pivô: ON" : "Dedos Pivô: OFF";
    btnPiv.classList.toggle("active-pivot", wsState.showPivots);
  }

  document.querySelectorAll("#wsCategoryButtons button").forEach((btn) => {
    btn.classList.toggle("active-worship", btn.getAttribute("data-wcat") === wsState.category);
  });
  document.querySelectorAll("#wsViewButtons button").forEach((btn) => {
    btn.classList.toggle("active-worship", btn.getAttribute("data-wview") === wsState.viewMode);
  });

  const btnMute = document.getElementById("btnWsMute");
  if (btnMute) {
    btnMute.textContent = wsState.muteEnabled ? "Mudo: ON (Sem Som)" : "Mudo: OFF";
    btnMute.classList.toggle("active-mute", wsState.muteEnabled);
  }

  const wData = getWorshipChordData(wsState.selectedDegIdx);
  const topNoteBadge = document.getElementById("wsTopNoteBadge");
  if (topNoteBadge) topNoteBadge.textContent = `Nota Melódica do Topo: ${wData.topNoteName}`;
  const btnVar = document.getElementById("btnWsVariant");
  if (btnVar) btnVar.textContent = `Variação ${wData.vIdx + 1}/${wData.totalVariants}`;
}

export function renderWorshipDegreeGrid(): void {
  const grid = document.getElementById("wsDegreeGrid");
  if (!grid) return;
  const field = HARMONIC_FIELDS[wsState.mode];

  grid.innerHTML = field
    .map((deg, idx) => {
      const wData = getWorshipChordData(idx);
      const activeCls = idx === wsState.selectedDegIdx ? "active-worship-deg" : "";
      return `
        <div class="degree-card ${activeCls}" onclick="selectWorshipDegree(${idx})">
          <span class="deg-roman">${deg.roman}</span>
          <span class="deg-chord">${wData.chordName}</span>
          <span class="deg-sub">${wData.tpl.label}</span>
          <button type="button" class="w-add-btn" onclick="event.stopPropagation(); addWsDegToSong(${idx})">+ Música</button>
        </div>
      `;
    })
    .join("");
}

export function renderCompareView(): void {
  const field = HARMONIC_FIELDS[wsState.mode];
  const wA = getWorshipChordData(wsState.compareDegA);
  const wB = getWorshipChordData(wsState.compareDegB);

  const selA = document.getElementById("wsCompareSelectA");
  const selB = document.getElementById("wsCompareSelectB");
  if (selA) {
    selA.innerHTML =
      `<span class="anchor-tag">Acorde A:</span>` +
      field
        .map(
          (d, i) =>
            `<button class="${i === wsState.compareDegA ? "active-worship" : ""}" style="padding:4px 8px;font-size:0.76rem;" onclick="setCompareA(${i})">${d.roman}</button>`
        )
        .join("");
  }
  if (selB) {
    selB.innerHTML =
      `<span class="anchor-tag">→ Acorde B:</span>` +
      field
        .map(
          (d, i) =>
            `<button class="${i === wsState.compareDegB ? "active-pivot" : ""}" style="padding:4px 8px;font-size:0.76rem;" onclick="setCompareB(${i})">${d.roman}</button>`
        )
        .join("");
  }

  const setA = new Set(wA.notes.map((n) => `${n.stringIdx}-${n.fret}`));
  const setB = new Set(wB.notes.map((n) => `${n.stringIdx}-${n.fret}`));

  const mapA = new Map<string, "stay" | "move">();
  const mapB = new Map<string, "stay" | "move">();
  let stayCount = 0;

  wA.notes.forEach((n) => {
    const k = `${n.stringIdx}-${n.fret}`;
    if (setB.has(k)) {
      mapA.set(k, "stay");
      stayCount++;
    } else {
      mapA.set(k, "move");
    }
  });

  wB.notes.forEach((n) => {
    const k = `${n.stringIdx}-${n.fret}`;
    mapB.set(k, setA.has(k) ? "stay" : "move");
  });

  const titleA = document.getElementById("wsCmpTitleA");
  const subA = document.getElementById("wsCmpSubA");
  const titleB = document.getElementById("wsCmpTitleB");
  const subB = document.getElementById("wsCmpSubB");
  const summaryBadge = document.getElementById("wsCmpSummaryBadge");

  if (titleA) titleA.textContent = `A (${wA.deg.roman}): ${wA.chordName}`;
  if (subA) subA.textContent = `${wA.tpl.label} • Casas ${wA.minFret}–${wA.maxFret}`;
  if (titleB) titleB.textContent = `B (${wB.deg.roman}): ${wB.chordName}`;
  if (subB) subB.textContent = `${wB.tpl.label} • Casas ${wB.minFret}–${wB.maxFret}`;
  if (summaryBadge) summaryBadge.textContent = `${stayCount} dedo(s) parado(s)`;

  const svgA = document.getElementById("wsCmpSvgA") as unknown as SVGSVGElement | null;
  const svgB = document.getElementById("wsCmpSvgB") as unknown as SVGSVGElement | null;
  if (svgA) buildVerticalWorshipSvg(svgA, wA, wsState, true, mapA);
  if (svgB) buildVerticalWorshipSvg(svgB, wB, wsState, true, mapB);

  const stayedNotes = wA.notes.filter((n) => setB.has(`${n.stringIdx}-${n.fret}`));
  const leftNotes = wA.notes.filter((n) => !setB.has(`${n.stringIdx}-${n.fret}`));
  const enteredNotes = wB.notes.filter((n) => !setA.has(`${n.stringIdx}-${n.fret}`));

  const stayInfo = document.getElementById("wsCmpStayInfo");
  const leaveInfo = document.getElementById("wsCmpLeaveInfo");
  const enterInfo = document.getElementById("wsCmpEnterInfo");

  if (stayInfo) {
    stayInfo.innerHTML =
      stayedNotes.length > 0
        ? stayedNotes
            .map((n) => `<strong>${STRINGS[n.stringIdx].name}${n.fret}</strong> (${NOTES[n.pc]} · Dedo ${n.finger})`)
            .join(" • ")
        : "Nenhum dedo exatamente na mesma casa/corda — deslocamento completo da mão.";
  }
  if (leaveInfo) {
    leaveInfo.innerHTML =
      leftNotes.length > 0
        ? leftNotes.map((n) => `${STRINGS[n.stringIdx].name}${n.fret} (${NOTES[n.pc]})`).join(" • ")
        : "Nenhuma nota sai.";
  }
  if (enterInfo) {
    enterInfo.innerHTML =
      enteredNotes.length > 0
        ? enteredNotes
            .map((n) => `<strong>${STRINGS[n.stringIdx].name}${n.fret}</strong> (${NOTES[n.pc]} · Dedo ${n.finger})`)
            .join(" • ")
        : "Nenhuma nota nova entra.";
  }
}

export function setCompareA(idx: number): void {
  wsState.compareDegA = idx;
  wsState.selectedDegIdx = idx;
  renderWorshipControls();
  renderWorshipDegreeGrid();
  renderCompareView();
  playActiveWorshipChord();
}

export function setCompareB(idx: number): void {
  wsState.compareDegB = idx;
  renderCompareView();
  stopAudio();
  playWorshipVoicing(getWorshipChordData(idx), 0);
}

export function swapCompareChords(): void {
  const tmp = wsState.compareDegA;
  wsState.compareDegA = wsState.compareDegB;
  wsState.compareDegB = tmp;
  renderCompareView();
  playWorshipTransition();
}

export function playWorshipTransition(): void {
  stopAudio();
  const wA = getWorshipChordData(wsState.compareDegA);
  const wB = getWorshipChordData(wsState.compareDegB);

  const sortedA = [...wA.notes].sort((a, b) => b.stringIdx - a.stringIdx);
  const sortedB = [...wB.notes].sort((a, b) => b.stringIdx - a.stringIdx);
  const stepSec = (60 / wsState.bpm) * 0.35;

  sortedA.forEach((pt, idx) => {
    const t = setTimeout(() => playMidiNote(pt.midi, stepSec * 1.6), idx * stepSec * 1000);
    addPlaybackTimer(t);
  });

  const pauseAfterA = sortedA.length * stepSec + 0.35;
  sortedB.forEach((pt, idx) => {
    const t = setTimeout(() => playMidiNote(pt.midi, stepSec * 2.0), (pauseAfterA + idx * stepSec) * 1000);
    addPlaybackTimer(t);
  });
}

export function renderWorshipDisplay(): void {
  const singleBox = document.getElementById("wsSingleShowcase");
  const cmpBox = document.getElementById("wsCompareShowcase");
  const all7Box = document.getElementById("wsAll7Showcase");
  const field = HARMONIC_FIELDS[wsState.mode];
  const fieldName = `${NOTE_NAMES_PT[NOTES[wsState.key]]} ${wsState.mode === "major" ? "Maior" : "Menor"}`;

  singleBox?.classList.add("hidden");
  cmpBox?.classList.add("hidden");
  all7Box?.classList.add("hidden");

  if (wsState.viewMode === "compare") {
    cmpBox?.classList.remove("hidden");
    renderCompareView();
    return;
  }

  if (wsState.viewMode === "grid") {
    all7Box?.classList.remove("hidden");
    const hdr = document.getElementById("wsAll7Header");
    if (hdr) {
      hdr.textContent = `Todos os 7 Acordes Worship (${fieldName}) — ${
        wsState.category === "caged"
          ? WORSHIP_CAGED_MATRICES[wsState.cagedBox].name
          : WORSHIP_TEMPLATES[wsState.category].name
      }`;
    }

    const allGrid = document.getElementById("wsAll7Grid");
    if (allGrid) {
      allGrid.innerHTML = field
        .map((deg, idx) => {
          const wData = getWorshipChordData(idx);
          const selCls = idx === wsState.selectedDegIdx ? "selected-mini" : "";
          const fretsTxt = [...wData.notes]
            .sort((a, b) => a.stringIdx - b.stringIdx)
            .map((n) => `${STRINGS[n.stringIdx].name}${n.fret}`)
            .join(" · ");
          return `
            <div class="mini-box-card ${selCls}" onclick="selectAndPlayWsMini(${idx})">
              <div class="mini-box-header">
                <span style="color: #f59e0b;">${deg.roman} — ${wData.chordName}</span>
                <span style="font-size: 0.72rem; color: var(--text-muted);">${fretsTxt}</span>
              </div>
              <div class="vertical-box-frame" style="padding: 6px 8px;">
                <svg id="wsMiniSvg_${idx}" width="215" height="255" viewBox="0 0 215 255"></svg>
              </div>
              <div style="font-size: 0.74rem; color: var(--text-muted); text-align: center;">${wData.tpl.label}</div>
            </div>
          `;
        })
        .join("");

      field.forEach((_, idx) => {
        const svgEl = document.getElementById(`wsMiniSvg_${idx}`) as unknown as SVGSVGElement | null;
        if (svgEl) buildVerticalWorshipSvg(svgEl, getWorshipChordData(idx), wsState, true);
      });
    }
    return;
  }

  singleBox?.classList.remove("hidden");
  const wData = getWorshipChordData(wsState.selectedDegIdx);
  const svgEl = document.getElementById("wsMainVerticalSvg") as unknown as SVGSVGElement | null;
  if (svgEl) buildVerticalWorshipSvg(svgEl, wData, wsState, false);

  const stageTitle = document.getElementById("wsStageTitle");
  const stageSub = document.getElementById("wsStageSub");
  if (stageTitle) stageTitle.textContent = `${wData.deg.roman} — ${wData.chordName}`;
  if (stageSub) stageSub.textContent = `${wData.tpl.label} • Casas ${wData.minFret} a ${wData.maxFret}`;

  const sortedNotes = [...wData.notes].sort((a, b) => b.stringIdx - a.stringIdx);
  const notesRow = document.getElementById("wsNotesRow");
  if (notesRow) {
    notesRow.innerHTML = sortedNotes
      .map(
        (n) =>
          `<div class="note-chip ${n.isRoot ? "is-root" : n.isTopNote ? "is-green" : ""}">${NOTES[n.pc]} <span>(${n.degLabel} · ${STRINGS[n.stringIdx].name}${n.fret})</span></div>`
      )
      .join("");
  }

  const bandRole = document.getElementById("wsBandRole");
  const toneTip = document.getElementById("wsToneTip");
  if (bandRole) bandRole.textContent = wData.tpl.role;
  if (toneTip) toneTip.textContent = wData.tpl.tip;

  const pivotNotes = sortedNotes.filter((n) => n.isPivot);
  const pivotEl = document.getElementById("wsPivotInfo");
  if (pivotEl) {
    if (pivotNotes.length === 0) {
      pivotEl.textContent = "Nenhuma nota fixa em comum com os demais acordes nesta variação.";
    } else {
      pivotEl.innerHTML = pivotNotes
        .map(
          (pn) =>
            `<strong>${STRINGS[pn.stringIdx].name}${pn.fret} (${NOTES[pn.pc]} · Dedo ${pn.finger})</strong> em comum com: ${pn.sharedWith.join(", ")}`
        )
        .join("<br/>");
    }
  }

  const fbSvg = document.getElementById("wsFretboardSvg") as unknown as SVGSVGElement | null;
  if (!fbSvg) return;
  const { createSvgEl, getCx, getCy, leftMargin, topMargin, fretWidth, boardHeight } = buildFretboardBase(fbSvg, -1);

  const bx = leftMargin + wData.minFret * fretWidth + 3;
  const bw = (wData.maxFret - wData.minFret + 1) * fretWidth - 6;
  fbSvg.appendChild(createSvgEl("rect", {
    x: bx, y: topMargin - 15, width: bw, height: boardHeight + 30, rx: 8,
    fill: "rgba(245, 158, 11, 0.10)", stroke: "rgba(245, 158, 11, 0.6)",
    "stroke-width": "2", "stroke-dasharray": "5 3",
  }));

  const activeSet = new Set(wData.notes.map((n) => `${n.stringIdx}-${n.fret}`));
  const scaleIntervals = wsState.mode === "major" ? [0, 2, 4, 5, 7, 9, 11] : [0, 2, 3, 5, 7, 8, 10];
  const scalePcs = new Set(scaleIntervals.map((iv) => (wsState.key + iv) % 12));

  for (let s = 0; s < 6; s++) {
    for (let f = 0; f <= MAX_FRET; f++) {
      if (activeSet.has(`${s}-${f}`)) continue;
      const pc = (STRINGS[s].pc + f) % 12;
      if (!scalePcs.has(pc)) continue;

      const ghostTxt = createSvgEl("text", {
        x: getCx(f), y: getCy(s) + 4,
        fill: "var(--ghost-text)",
        "font-size": "11", "font-weight": "700", "text-anchor": "middle",
      });
      ghostTxt.textContent = NOTES[pc];
      fbSvg.appendChild(ghostTxt);
    }
  }

  if (sortedNotes.length >= 2) {
    const ptsAttr = sortedNotes.map((p) => `${getCx(p.fret)},${getCy(p.stringIdx)}`).join(" ");
    fbSvg.appendChild(createSvgEl("polyline", {
      points: ptsAttr, fill: "none", stroke: "#f59e0b",
      "stroke-width": "2.8", "stroke-linecap": "round", "stroke-linejoin": "round", opacity: "0.8",
    }));
  }

  sortedNotes.forEach((pt) => {
    const cx = getCx(pt.fret);
    const cy = getCy(pt.stringIdx);
    let fill = "#38bdf8";
    if (pt.isRoot) fill = "#ef4444";
    else if (pt.isColor) fill = "#f59e0b";

    const g = createSvgEl("g", {
      class: "note-group",
      "data-string": pt.stringIdx,
      "data-fret": pt.fret,
      "data-midi": pt.midi,
    });

    if (wsState.showPivots && pt.isPivot) {
      g.appendChild(createSvgEl("circle", {
        cx, cy, r: 19, fill: "none", stroke: "#a78bfa", "stroke-width": "2.2",
        "stroke-dasharray": "4 2",
      }));
    }
    if (pt.isTopNote) {
      g.appendChild(createSvgEl("circle", {
        cx, cy, r: 16, fill: "none", stroke: "#22c55e", "stroke-width": "2",
      }));
    }

    g.appendChild(createSvgEl("circle", {
      cx, cy, r: pt.isRoot ? 13 : 12,
      fill, stroke: "var(--note-stroke)", "stroke-width": "1.5", class: "note-circle",
    }));

    const txt = createSvgEl("text", {
      x: cx, y: cy + 4,
      fill: pt.isRoot ? "#ffffff" : "#09111e",
      "font-size": "11", "font-weight": "800", "text-anchor": "middle",
    });
    txt.textContent = wsState.dotLabel === "note" ? NOTES[pt.pc] : pt.degLabel;
    g.appendChild(txt);

    g.addEventListener("click", () => {
      playMidiNote(pt.midi, 0.85);
      g.classList.add("playing");
      setTimeout(() => g.classList.remove("playing"), 450);
    });

    fbSvg.appendChild(g);
  });

  focusFretboardRegion("wsFretboardSvg", wData.notes.map((pt) => pt.fret));
}

export function playWorshipVoicing(wData: WorshipChordData | null, delayOffsetSec = 0): void {
  if (!wData) return;
  const sorted = [...wData.notes].sort((a, b) => b.stringIdx - a.stringIdx);
  const pattern =
    sorted.length >= 4
      ? [sorted[0], sorted[1], sorted[2], sorted[3], sorted[2], sorted[1]]
      : sorted.length === 3
        ? [sorted[0], sorted[1], sorted[2], sorted[1]]
        : sorted;
  const stepSec = (60 / wsState.bpm) * 0.36;

  pattern.forEach((pt, idx) => {
    const t = setTimeout(() => {
      playMidiNote(pt.midi, stepSec * 1.9);
      const sel = wsState.viewMode === "grid" ? `#wsMiniSvg_${wData.degIdx}` : "#wsMainVerticalSvg";
      const el = document.querySelector(`${sel} .note-group[data-string="${pt.stringIdx}"][data-fret="${pt.fret}"]`);
      if (el) {
        el.classList.add("playing");
        setTimeout(() => el.classList.remove("playing"), stepSec * 850);
      }
    }, (delayOffsetSec + idx * stepSec) * 1000);
    addPlaybackTimer(t);
  });
}

export function playActiveWorshipChord(): void {
  stopAudio();
  playWorshipVoicing(getWorshipChordData(wsState.selectedDegIdx), 0);
}

export function selectAndPlayWsMini(degIdx: number): void {
  wsState.selectedDegIdx = degIdx;
  renderWorshipDegreeGrid();
  renderWorshipControls();
  document.querySelectorAll("#wsAll7Grid .mini-box-card").forEach((el, i) => {
    el.classList.toggle("selected-mini", i === degIdx);
  });
  playActiveWorshipChord();
}

export function renderWorshipSongSection(): void {
  const fieldName = `${NOTE_NAMES_PT[NOTES[wsState.key]]} ${wsState.mode === "major" ? "Maior" : "Menor"}`;
  const songTitle = document.getElementById("wsSongTitle");
  if (songTitle) {
    songTitle.textContent = `${fieldName} (${
      wsState.category === "caged"
        ? WORSHIP_CAGED_MATRICES[wsState.cagedBox].shortName
        : WORSHIP_TEMPLATES[wsState.category].name.split(".")[1].trim()
    })`;
  }

  const presets = WORSHIP_PRESETS[wsState.mode];
  const presetsEl = document.getElementById("wsProgPresets");
  if (presetsEl) {
    presetsEl.innerHTML = presets
      .map(
        (p, idx) =>
          `<button class="${idx === wsState.activePresetIdx ? "active-worship" : ""}" onclick="loadWsPreset(${idx})">${p.name}</button>`
      )
      .join("");
  }

  const cardsEl = document.getElementById("wsSongCards");
  if (!cardsEl) return;
  if (wsState.songSeq.length === 0) {
    cardsEl.innerHTML = `<div style="color: var(--text-muted); font-size: 0.85rem; padding: 8px;">Sequência vazia. Escolha uma progressão acima ou clique em <strong>"+ Música"</strong> nos cards.</div>`;
    const tabEl = document.getElementById("wsSongTab");
    if (tabEl) tabEl.textContent = "";
    return;
  }

  const resolved = wsState.songSeq.map((degIdx, stepIdx) => ({
    stepIdx,
    degIdx,
    wData: getWorshipChordData(degIdx),
  }));

  cardsEl.innerHTML = resolved
    .map((item) => {
      const wData = item.wData;
      const fretsLabel = [...wData.notes]
        .sort((a, b) => a.stringIdx - b.stringIdx)
        .map((n) => `${STRINGS[n.stringIdx].name}${n.fret}`)
        .join(" · ");
      return `
        <div class="prog-chord-card" id="wsSongStep_${item.stepIdx}" onclick="previewWsSongStep(${item.stepIdx})">
          <div class="prog-card-top">
            <span>${item.stepIdx + 1}. Grau ${wData.deg.roman}</span>
            <button type="button" class="prog-remove-btn" onclick="event.stopPropagation(); removeWsSongStep(${item.stepIdx})" title="Remover">&#10005;</button>
          </div>
          <div class="prog-card-chord">${wData.chordName}</div>
          <div style="font-size:0.7rem;color:#22c55e;font-weight:700;">Topo: ${wData.topNoteName}</div>
          <div class="prog-card-frets" style="color:#f59e0b;">${fretsLabel}</div>
        </div>
      `;
    })
    .join("");

  const tabLines: TabEvent[][] = [[], [], [], [], [], []];
  let col = 3;
  resolved.forEach((item, idx) => {
    item.wData.notes.forEach((n) => {
      tabLines[n.stringIdx].push({ col, text: String(n.fret) });
    });
    col += 6;
    if (idx < resolved.length - 1) {
      for (let s = 0; s < 6; s++) tabLines[s].push({ col: col - 2, text: "|" });
    }
  });

  const totalCols = Math.max(col + 2, 34);
  const tabTitle = document.getElementById("wsSongTabTitle");
  const tabEl = document.getElementById("wsSongTab");
  const descEl = document.getElementById("wsSongDesc");
  if (tabTitle) tabTitle.textContent = resolved.map((s) => s.wData.chordName).join("  →  ");
  if (tabEl) tabEl.textContent = STRINGS.map((st, idx) => formatTabLine(st.name, tabLines[idx], totalCols)).join("\n");

  const activePreset = wsState.activePresetIdx >= 0 ? presets[wsState.activePresetIdx] : null;
  if (descEl) descEl.textContent = activePreset ? activePreset.desc : "Sequência worship personalizada.";
}

export function previewWsSongStep(stepIdx: number): void {
  stopAudio();
  const degIdx = wsState.songSeq[stepIdx];
  if (degIdx === undefined) return;
  wsState.selectedDegIdx = degIdx;
  refreshWorshipTab();
  const card = document.getElementById(`wsSongStep_${stepIdx}`);
  if (card) card.classList.add("playing-chord");
  playActiveWorshipChord();
}

export function playWsSong(): void {
  stopAudio();
  if (wsState.songSeq.length === 0) return;
  const measureMs = (60 / wsState.bpm) * 1000 * 2.2;

  wsState.songSeq.forEach((degIdx, stepIdx) => {
    const timer = setTimeout(() => {
      document.querySelectorAll(".prog-chord-card.playing-chord").forEach((el) => el.classList.remove("playing-chord"));
      const card = document.getElementById(`wsSongStep_${stepIdx}`);
      if (card) card.classList.add("playing-chord");

      wsState.selectedDegIdx = degIdx;
      renderWorshipControls();
      renderWorshipDegreeGrid();
      renderWorshipDisplay();
      playWorshipVoicing(getWorshipChordData(degIdx), 0);
    }, stepIdx * measureMs);
    addPlaybackTimer(timer);
  });

  const endTimer = setTimeout(() => {
    document.querySelectorAll(".prog-chord-card.playing-chord").forEach((el) => el.classList.remove("playing-chord"));
  }, wsState.songSeq.length * measureMs + 200);
  addPlaybackTimer(endTimer);
}

export function loadWsPreset(idx: number): void {
  wsState.activePresetIdx = idx;
  wsState.songSeq = [...WORSHIP_PRESETS[wsState.mode][idx].indices];
  wsState.selectedDegIdx = wsState.songSeq[0] !== undefined ? wsState.songSeq[0] : 0;
  refreshWorshipTab();
}

export function addWsDegToSong(degIdx: number): void {
  if (wsState.songSeq.length >= 8) wsState.songSeq.shift();
  wsState.songSeq.push(degIdx);
  wsState.activePresetIdx = -1;
  renderWorshipSongSection();
}

export function removeWsSongStep(stepIdx: number): void {
  wsState.songSeq.splice(stepIdx, 1);
  wsState.activePresetIdx = -1;
  renderWorshipSongSection();
}

export function clearWsSong(): void {
  wsState.songSeq = [];
  wsState.activePresetIdx = -1;
  renderWorshipSongSection();
}

export function setWsKey(k: number): void {
  wsState.key = k;
  document.querySelectorAll("#wsKeyButtons .key-btn").forEach((btn, idx) => {
    btn.classList.toggle("active-worship", idx === k);
  });
  if (wsState.padOn) startWorshipPad();
  refreshWorshipTab();
}

export function setWsMode(m: ScaleMode): void {
  wsState.mode = m;
  wsState.selectedDegIdx = 0;
  wsState.compareDegA = 0;
  wsState.compareDegB = 3;
  wsState.variantByDeg = [0, 0, 0, 0, 0, 0, 0];
  wsState.activePresetIdx = 0;
  wsState.songSeq = [...WORSHIP_PRESETS[m][0].indices];
  document.getElementById("btnWsModeMajor")?.classList.toggle("active-mode", m === "major");
  document.getElementById("btnWsModeMinor")?.classList.toggle("active-mode", m === "minor");
  refreshWorshipTab();
}

export function setWsCategory(cat: WsCategoryId): void {
  wsState.category = cat;
  wsState.variantByDeg = [0, 0, 0, 0, 0, 0, 0];
  refreshWorshipTab();
}

export function setWsViewMode(vMode: WsViewMode): void {
  wsState.viewMode = vMode;
  refreshWorshipTab();
}

export function selectWorshipDegree(degIdx: number): void {
  wsState.selectedDegIdx = degIdx;
  if (wsState.viewMode === "compare") {
    wsState.compareDegA = degIdx;
  }
  refreshWorshipTab();
  playActiveWorshipChord();
}

export function cycleWsVariant(): void {
  const degIdx = wsState.selectedDegIdx;
  const wData = getWorshipChordData(degIdx);
  wsState.variantByDeg[degIdx] = (wsState.variantByDeg[degIdx] + 1) % wData.totalVariants;
  refreshWorshipTab();
  playActiveWorshipChord();
}

export function toggleWsDotLabel(): void {
  const order: WsDotLabel[] = ["degree", "finger", "note"];
  wsState.dotLabel = order[(order.indexOf(wsState.dotLabel) + 1) % order.length];
  const labels: Record<WsDotLabel, string> = {
    degree: "Bolinhas: Graus (1, 3, 9)",
    finger: "Bolinhas: Dedos (1–4)",
    note: "Bolinhas: Notas",
  };
  const btn = document.getElementById("btnWsDotLabel");
  if (btn) btn.textContent = labels[wsState.dotLabel];
  renderWorshipDisplay();
}

export function toggleWsMute(): void {
  wsState.muteEnabled = !wsState.muteEnabled;
  if (wsState.muteEnabled) stopAllWorshipAudio();
  refreshWorshipTab();
}

export function updateWsBpm(val: string | number): void {
  wsState.bpm = parseInt(String(val), 10);
  const el = document.getElementById("wsBpmVal");
  if (el) el.textContent = String(wsState.bpm);
  const slider = document.getElementById("wsBpmSlider") as HTMLInputElement | null;
  if (slider && slider.value !== String(wsState.bpm)) slider.value = String(wsState.bpm);
  syncMobileAudioDock();
}

export function refreshWorshipTab(): void {
  stopAudio();
  renderWorshipControls();
  renderWorshipDegreeGrid();
  renderWorshipDisplay();
  renderWorshipSongSection();
  syncMobileAudioDock();
}

export function initWsKeyButtons(): void {
  const wsKeyContainer = document.getElementById("wsKeyButtons");
  if (!wsKeyContainer) return;
  wsKeyContainer.innerHTML = "";
  NOTES.forEach((note, idx) => {
    const btn = document.createElement("button");
    btn.className = "key-btn" + (idx === wsState.key ? " active-worship" : "");
    btn.textContent = note;
    btn.onclick = () => setWsKey(idx);
    wsKeyContainer.appendChild(btn);
  });
}
