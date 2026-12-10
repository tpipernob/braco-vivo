import { addPlaybackTimer, playMidiNote, stopAudio } from "../../core/audio";
import { buildFretboardBase } from "../../core/fretboard-svg";
import { NOTES, STRINGS } from "../../core/music-theory";
import { formatTabLine } from "../../core/tab-format";
import type { TabEvent } from "../../core/types";
import { focusFretboardRegion, setCifraEditorOpen, syncMobileAudioDock } from "../../ui/mobile-studio";
import {
  CIFRA_SAMPLES,
  CIFRA_STYLES,
  type CfDotLabel,
  type CfShapeFilter,
  type CfState,
  type CfStyleId,
  type CfViewMode,
  type CifraSampleId,
} from "./data";
import {
  buildCfVerticalSvg,
  parseCifraText,
  resolveVoicingsForChords,
  type CfVoicing,
} from "./parser";

const cfState: CfState = {
  rawText: CIFRA_SAMPLES.worship,
  parsedChords: [],
  uniqueOnly: false,
  selectedIdx: 0,
  style: "worship",
  shapeFilter: "auto",
  viewMode: "single",
  dotLabel: "degree",
  muteEnabled: false,
  bpm: 78,
};

export function getCfState(): CfState {
  return cfState;
}

export function isCfMuted(): boolean {
  return Boolean(cfState.muteEnabled);
}

export function resolveAllCifraVoicings(): CfVoicing[] {
  return resolveVoicingsForChords(cfState.parsedChords, cfState.shapeFilter, cfState.style);
}

export function applyCifraInput(): void {
  const ta = document.getElementById("cfInput") as HTMLTextAreaElement | null;
  if (ta) cfState.rawText = ta.value;
  cfState.parsedChords = parseCifraText(cfState.rawText, cfState.uniqueOnly);
  if (cfState.selectedIdx >= cfState.parsedChords.length) {
    cfState.selectedIdx = 0;
  }
  const fb = document.getElementById("cfParseFeedback");
  if (fb) {
    if (cfState.parsedChords.length > 0) {
      const preview = cfState.parsedChords.slice(0, 10).map((c) => c.symbol).join(" · ");
      const extra = cfState.parsedChords.length > 10 ? ` (+${cfState.parsedChords.length - 10})` : "";
      fb.style.color = "#22c55e";
      fb.textContent = `✓ ${cfState.parsedChords.length} acorde(s) identificado(s): ${preview}${extra}`;
    } else {
      fb.style.color = "#f59e0b";
      fb.textContent = "Nenhum acorde identificado ainda. Digite cifras como G, D/F#, Em7, C ou A, E/G#, F#m7, D9.";
    }
  }
  refreshCifraTab();
}

export function handleMontarCifraClick(): void {
  applyCifraInput();
  if (cfState.parsedChords.length > 0) {
    setCifraEditorOpen(false);
  }
  const cardsSec = document.getElementById("cfChordsCards");
  if (cardsSec && typeof cardsSec.scrollIntoView === "function") {
    cardsSec.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

export function clearCifraInput(): void {
  const ta = document.getElementById("cfInput") as HTMLTextAreaElement | null;
  if (ta) {
    ta.value = "";
    ta.focus();
  }
  cfState.rawText = "";
  cfState.parsedChords = [];
  cfState.selectedIdx = 0;
  setCifraEditorOpen(true);
  applyCifraInput();
}

export function loadSampleCifra(key: CifraSampleId): void {
  const sample = CIFRA_SAMPLES[key] || CIFRA_SAMPLES.worship;
  cfState.rawText = sample;
  const ta = document.getElementById("cfInput") as HTMLTextAreaElement | null;
  if (ta) ta.value = sample;
  applyCifraInput();
}

export function setCfStyle(stKey: CfStyleId): void {
  cfState.style = stKey;
  applyCifraInput();
}

export function setCfShapeFilter(shKey: CfShapeFilter): void {
  cfState.shapeFilter = shKey;
  applyCifraInput();
}

export function setCfViewMode(vMode: CfViewMode): void {
  cfState.viewMode = vMode;
  applyCifraInput();
}

export function toggleCfUnique(): void {
  cfState.uniqueOnly = !cfState.uniqueOnly;
  const btn = document.getElementById("btnCfUnique");
  if (btn) {
    btn.textContent = cfState.uniqueOnly ? "Sem Repetição: ON" : "Sem Repetição: OFF";
    btn.classList.toggle("active-cifra", cfState.uniqueOnly);
  }
  cfState.selectedIdx = 0;
  applyCifraInput();
}

export function selectCfChord(idx: number): void {
  cfState.selectedIdx = idx;
  refreshCifraTab();
  playCfSelectedChord();
}

export function selectAndPlayCfGridCard(idx: number): void {
  cfState.selectedIdx = idx;
  const list = resolveAllCifraVoicings();
  renderCfCardsAndTab(list);
  document.querySelectorAll("#cfAllGrid .mini-box-card").forEach((el, i) => {
    el.classList.toggle("selected-mini", i === idx);
  });
  stopAudio();
  if (list[idx]) playCfVoicing(list[idx], 0, `#cfMiniSvg_${idx}`);
}

export function toggleCfDotLabel(): void {
  const order: CfDotLabel[] = ["degree", "finger", "note"];
  cfState.dotLabel = order[(order.indexOf(cfState.dotLabel) + 1) % order.length];
  const labels: Record<CfDotLabel, string> = {
    degree: "Bolinhas: Graus",
    finger: "Bolinhas: Dedos (1–4)",
    note: "Bolinhas: Notas",
  };
  const btn = document.getElementById("btnCfDotLabel");
  if (btn) btn.textContent = labels[cfState.dotLabel];
  refreshCifraTab();
}

export function toggleCfMute(): void {
  cfState.muteEnabled = !cfState.muteEnabled;
  const btn = document.getElementById("btnCfMute");
  if (btn) {
    btn.textContent = cfState.muteEnabled ? "Mudo: ON" : "Mudo: OFF";
    btn.classList.toggle("active-mute", cfState.muteEnabled);
  }
  if (cfState.muteEnabled) stopAudio();
  refreshCifraTab();
}

export function updateCfBpm(val: string | number): void {
  cfState.bpm = parseInt(String(val), 10);
  const el = document.getElementById("cfBpmVal");
  if (el) el.textContent = String(cfState.bpm);
  const slider = document.getElementById("cfBpmSlider") as HTMLInputElement | null;
  if (slider && slider.value !== String(cfState.bpm)) slider.value = String(cfState.bpm);
  syncMobileAudioDock();
}

export function playCfVoicing(vData: CfVoicing | null, delayOffsetSec = 0, svgSelector = "#cfVerticalSvg"): void {
  if (!vData) return;
  const sorted = [...vData.notes].sort((a, b) => b.stringIdx - a.stringIdx);
  const pattern =
    sorted.length >= 4
      ? [sorted[0], sorted[1], sorted[2], sorted[3], sorted[2], sorted[1]]
      : sorted.length === 3
        ? [sorted[0], sorted[1], sorted[2], sorted[1]]
        : sorted;
  const stepSec = (60 / cfState.bpm) * 0.36;

  pattern.forEach((pt, idx) => {
    const t = setTimeout(() => {
      playMidiNote(pt.midi, stepSec * 1.9);
      const vEl = document.querySelector(`${svgSelector} .note-group[data-string="${pt.stringIdx}"][data-fret="${pt.fret}"]`);
      const fbEl = document.querySelector(`#cfFretboardSvg .note-group[data-string="${pt.stringIdx}"][data-fret="${pt.fret}"]`);
      [vEl, fbEl].forEach((el) => {
        if (el) {
          el.classList.add("playing");
          setTimeout(() => el.classList.remove("playing"), stepSec * 850);
        }
      });
    }, (delayOffsetSec + idx * stepSec) * 1000);
    addPlaybackTimer(t);
  });
}

export function playCfSelectedChord(): void {
  stopAudio();
  const list = resolveAllCifraVoicings();
  const cur = list[cfState.selectedIdx];
  const sel = cfState.viewMode === "grid" ? `#cfMiniSvg_${cfState.selectedIdx}` : "#cfVerticalSvg";
  if (cur) playCfVoicing(cur, 0, sel);
}

export function playCfAllChords(): void {
  stopAudio();
  const list = resolveAllCifraVoicings();
  if (list.length === 0) return;
  const measureMs = (60 / cfState.bpm) * 1000 * 2.1;

  list.forEach((vData, idx) => {
    const t = setTimeout(() => {
      cfState.selectedIdx = idx;
      renderCfCardsAndTab(list);
      if (cfState.viewMode === "grid") {
        renderCfGrid(list);
        playCfVoicing(vData, 0, `#cfMiniSvg_${idx}`);
      } else {
        renderCfDetail(vData);
        playCfVoicing(vData, 0, "#cfVerticalSvg");
      }
    }, idx * measureMs);
    addPlaybackTimer(t);
  });

  const endTimer = setTimeout(() => {
    document.querySelectorAll("#cfChordsCards .prog-chord-card.playing-chord").forEach((el) => el.classList.remove("playing-chord"));
  }, list.length * measureMs + 200);
  addPlaybackTimer(endTimer);
}

export function renderCfDetail(vData: CfVoicing | null): void {
  const svgEl = document.getElementById("cfVerticalSvg") as unknown as SVGSVGElement | null;
  if (!svgEl) return;
  if (!vData) {
    svgEl.innerHTML = "";
    const titleEl = document.getElementById("cfStageTitle");
    const subEl = document.getElementById("cfStageSub");
    if (titleEl) titleEl.textContent = "Nenhum acorde";
    if (subEl) subEl.textContent = "Digite ou cole uma cifra acima";
    return;
  }

  buildCfVerticalSvg(svgEl, vData, cfState.dotLabel, false);
  const posRange = vData.hasOpen ? `Solta + casas ${vData.minFret}–${vData.maxFret}` : `Casas ${vData.minFret}–${vData.maxFret}`;
  const titleEl = document.getElementById("cfStageTitle");
  const subEl = document.getElementById("cfStageSub");
  if (titleEl) titleEl.textContent = `${vData.chordObj.symbol} (Shape ${vData.shapeName})`;
  if (subEl) subEl.textContent = `${CIFRA_STYLES[cfState.style].name} • ${posRange}`;

  const sortedNotes = [...vData.notes].sort((a, b) => b.stringIdx - a.stringIdx);
  const notesRow = document.getElementById("cfNotesRow");
  if (notesRow) {
    notesRow.innerHTML = sortedNotes
      .map(
        (n) =>
          `<div class="note-chip ${n.isRoot ? "is-root" : n.isTopNote ? "is-green" : ""}">${NOTES[n.pc]} <span>(${n.degLabel} · ${STRINGS[n.stringIdx].name}${n.fret})</span></div>`
      )
      .join("");
  }

  const fretsSummary = sortedNotes.map((n) => `${STRINGS[n.stringIdx].name}${n.fret} (${NOTES[n.pc]}·${n.degLabel})`).join(" · ");
  const bassNoteMsg = vData.chordObj.bassPc !== null ? ` • Baixo invertido em ${NOTES[vData.chordObj.bassPc]}` : "";
  const adaptEl = document.getElementById("cfStyleAdaptation");
  const tipEl = document.getElementById("cfPlayTip");
  if (adaptEl) {
    adaptEl.textContent = `Shape CAGED "${vData.shapeName}" (${vData.effQuality})${bassNoteMsg} • Notas: ${fretsSummary}.`;
  }
  if (tipEl) tipEl.textContent = CIFRA_STYLES[cfState.style].tip;

  const fbSvg = document.getElementById("cfFretboardSvg") as unknown as SVGSVGElement | null;
  if (!fbSvg) return;
  const { createSvgEl, getCx, getCy, leftMargin, topMargin, fretWidth, boardHeight } = buildFretboardBase(fbSvg, -1);

  const boxStart = vData.hasOpen ? 0 : vData.minFret;
  const bx = leftMargin + boxStart * fretWidth + 3;
  const bw = (vData.maxFret - boxStart + 1) * fretWidth - 6;
  fbSvg.appendChild(createSvgEl("rect", {
    x: bx, y: topMargin - 15, width: bw, height: boardHeight + 30, rx: 8,
    fill: "rgba(167, 139, 250, 0.12)", stroke: "rgba(167, 139, 250, 0.65)",
    "stroke-width": "2", "stroke-dasharray": "5 3",
  }));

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
    txt.textContent = cfState.dotLabel === "note" ? NOTES[pt.pc] : pt.degLabel;
    g.appendChild(txt);

    g.addEventListener("click", () => {
      playMidiNote(pt.midi, 0.85);
      g.classList.add("playing");
      setTimeout(() => g.classList.remove("playing"), 450);
    });

    fbSvg.appendChild(g);
  });

  focusFretboardRegion("cfFretboardSvg", vData.notes.map((pt) => pt.fret));
}

export function renderCfGrid(list: CfVoicing[]): void {
  const gridEl = document.getElementById("cfAllGrid");
  if (!gridEl) return;
  gridEl.innerHTML = list
    .map((item, idx) => {
      const notesStr = [...item.notes]
        .sort((a, b) => b.stringIdx - a.stringIdx)
        .map((n) => `${NOTES[n.pc]}(${STRINGS[n.stringIdx].name}${n.fret})`)
        .join(" · ");
      const selCls = idx === cfState.selectedIdx ? "selected-mini" : "";
      return `
        <div class="mini-box-card ${selCls}" onclick="selectAndPlayCfGridCard(${idx})">
          <div class="mini-box-header">
            <span style="color: #a78bfa;">${idx + 1}. ${item.chordObj.symbol}</span>
            <span style="font-size: 0.72rem; color: var(--text-muted);">Shape ${item.shapeName}</span>
          </div>
          <div class="vertical-box-frame" style="padding: 6px 8px;">
            <svg id="cfMiniSvg_${idx}" width="215" height="255" viewBox="0 0 215 255"></svg>
          </div>
          <div style="font-size: 0.74rem; color: var(--text-muted); text-align: center;">${notesStr}</div>
        </div>
      `;
    })
    .join("");

  list.forEach((item, idx) => {
    const svgEl = document.getElementById(`cfMiniSvg_${idx}`) as unknown as SVGSVGElement | null;
    if (svgEl) buildCfVerticalSvg(svgEl, item, cfState.dotLabel, true);
  });
}

export function renderCfCardsAndTab(list: CfVoicing[]): void {
  const cardsEl = document.getElementById("cfChordsCards");
  const countPill = document.getElementById("cfCountPill");
  if (countPill) countPill.innerHTML = `Acordes: <strong>${list.length}</strong>`;

  if (!cardsEl) return;
  if (list.length === 0) {
    cardsEl.innerHTML = `<div style="color:var(--text-muted);font-size:0.85rem;">Nenhum acorde reconhecido na cifra.</div>`;
    const tabPre = document.getElementById("cfTabPre");
    if (tabPre) tabPre.textContent = "";
    return;
  }

  const cur = list[cfState.selectedIdx] || list[0];
  const curPosRange = cur.hasOpen ? `Solta + c.${cur.minFret}–${cur.maxFret}` : `Casas ${cur.minFret}–${cur.maxFret}`;
  const shapeBadge = document.getElementById("cfActiveShapeBadge");
  if (shapeBadge) shapeBadge.textContent = `Shape: ${cur.shapeName} (${curPosRange})`;

  cardsEl.innerHTML = list
    .map((item, idx) => {
      const fretsLabel = [...item.notes]
        .sort((a, b) => b.stringIdx - a.stringIdx)
        .map((n) => `${STRINGS[n.stringIdx].name}${n.fret}`)
        .join(" · ");
      const activeCls = idx === cfState.selectedIdx ? "playing-chord" : "";
      const badgePos = item.hasOpen ? `Solta+${item.minFret}` : `c.${item.minFret}–${item.maxFret}`;
      return `
        <div class="prog-chord-card ${activeCls}" onclick="selectCfChord(${idx})">
          <div class="prog-card-top">
            <span>${idx + 1}. Shape ${item.shapeName}</span>
            <span>${badgePos}</span>
          </div>
          <div class="prog-card-chord">${item.chordObj.symbol}</div>
          <div class="prog-card-frets" style="color:#a78bfa;">${fretsLabel}</div>
        </div>
      `;
    })
    .join("");

  const tabLines: TabEvent[][] = [[], [], [], [], [], []];
  let col = 3;
  list.forEach((item, idx) => {
    item.notes.forEach((n) => {
      tabLines[n.stringIdx].push({ col, text: String(n.fret) });
    });
    col += 6;
    if (idx < list.length - 1) {
      for (let s = 0; s < 6; s++) tabLines[s].push({ col: col - 2, text: "|" });
    }
  });

  const totalCols = Math.max(col + 2, 36);
  const headerLine = document.getElementById("cfTabHeaderLine");
  const tabPre = document.getElementById("cfTabPre");
  const tabDesc = document.getElementById("cfTabDesc");
  if (headerLine) headerLine.textContent = list.map((i) => `${i.chordObj.symbol}[${i.shapeName}]`).join("  →  ");
  if (tabPre) tabPre.textContent = STRINGS.map((st, idx) => formatTabLine(st.name, tabLines[idx], totalCols)).join("\n");
  if (tabDesc) {
    tabDesc.textContent = `Filtro ativo: ${CIFRA_STYLES[cfState.style].name} • Shape: ${
      cfState.shapeFilter === "auto" ? "Condução automática (menor salto no braço)" : cfState.shapeFilter
    }.`;
  }
}

export function refreshCifraTab(): void {
  try {
    const ta = document.getElementById("cfInput") as HTMLTextAreaElement | null;
    if (ta && ta.value !== cfState.rawText) {
      cfState.rawText = ta.value;
      cfState.parsedChords = parseCifraText(cfState.rawText, cfState.uniqueOnly);
    } else if (!cfState.parsedChords || cfState.parsedChords.length === 0) {
      cfState.parsedChords = parseCifraText(cfState.rawText, cfState.uniqueOnly);
    }

    const stInfo = CIFRA_STYLES[cfState.style];
    const stylePill = document.getElementById("cfStylePill");
    const styleDesc = document.getElementById("cfStyleDesc");
    const tabStyleTitle = document.getElementById("cfTabStyleTitle");
    if (stylePill) stylePill.innerHTML = `Estilo: <strong>${stInfo.name.split("(")[0].trim()}</strong>`;
    if (styleDesc) styleDesc.textContent = stInfo.desc;
    if (tabStyleTitle) tabStyleTitle.textContent = stInfo.name;

    document.querySelectorAll("#cfStyleButtons button").forEach((btn) => {
      btn.classList.toggle("active-cifra", btn.getAttribute("data-cfstyle") === cfState.style);
    });
    document.querySelectorAll("#cfShapeFilterButtons button").forEach((btn) => {
      btn.classList.toggle("active-cifra", btn.getAttribute("data-cfshape") === cfState.shapeFilter);
    });
    document.querySelectorAll("#cfViewButtons button").forEach((btn) => {
      btn.classList.toggle("active-cifra", btn.getAttribute("data-cfview") === cfState.viewMode);
    });

    const list = resolveAllCifraVoicings();
    if (cfState.selectedIdx >= list.length) cfState.selectedIdx = 0;

    renderCfCardsAndTab(list);

    const singleSec = document.getElementById("cfSingleSection");
    const gridSec = document.getElementById("cfAllGridSection");
    if (cfState.viewMode === "grid") {
      singleSec?.classList.add("hidden");
      gridSec?.classList.remove("hidden");
      renderCfGrid(list);
    } else {
      singleSec?.classList.remove("hidden");
      gridSec?.classList.add("hidden");
      renderCfDetail(list[cfState.selectedIdx] || null);
    }
    syncMobileAudioDock();
  } catch (err) {
    const fb = document.getElementById("cfParseFeedback");
    if (fb) {
      fb.style.color = "#ef4444";
      fb.textContent = `Erro ao montar cifra: ${err instanceof Error ? err.message : String(err)}`;
    }
    console.error(err);
  }
}
