import { addPlaybackTimer, playMidiNote, stopAudio } from "../../core/audio";
import { buildFretboardBase } from "../../core/fretboard-svg";
import { HARMONIC_FIELDS, NOTES, NOTE_NAMES_PT, STRINGS } from "../../core/music-theory";
import { formatTabLine } from "../../core/tab-format";
import type { ScaleMode, TabEvent } from "../../core/types";
import { focusFretboardRegion, syncMobileAudioDock } from "../../ui/mobile-studio";
import {
  MATRIX_DEFS,
  SONG_PRESETS,
  TRIAD_STRING_SETS,
  type MatrixTypeId,
  type McDotLabel,
  type McState,
  type McSubMode,
  type McViewMode,
  type TriadSetId,
} from "./data";
import {
  buildVerticalMatrixSvg,
  buildVerticalTriadSvg,
  getMatrixBaseFret,
  getMatrixChordDataForState,
  getResolvedSongStepsForState,
  getTriadInversionsForState,
  type MatrixChordData,
  type TriadInversionData,
  type TriadOccurrence,
} from "./engine";

const mcState: McState = {
  key: 5,
  mode: "major",
  subMode: "matrix",
  matrixType: "am_c",
  viewMode: "single",
  selectedCard: "base",
  variantByDeg: [0, 0, 0, 0, 0, 0, 0],
  dotLabel: "finger",
  muteEnabled: false,
  triadSet: "high",
  triadDegIdx: 0,
  triadInvIdx: 0,
  playFeel: "arp",
  bpm: 74,
  songSeq: [0, 4, 5, 3],
  activePresetIdx: 0,
};

export function getMcState(): McState {
  return mcState;
}

export function isMcMuted(): boolean {
  return Boolean(mcState.muteEnabled);
}

export function getMatrixChordData(degIdx: number): MatrixChordData {
  return getMatrixChordDataForState(mcState, degIdx);
}

export function getTriadInversionsForDegree(degIdx: number): TriadInversionData[] {
  return getTriadInversionsForState(mcState, degIdx);
}

export function renderTriadsExplorer(): void {
  const singleSec = document.getElementById("triadSingleSection");
  const all7Sec = document.getElementById("triadAll7Section");
  const field = HARMONIC_FIELDS[mcState.mode];
  const setCfg = TRIAD_STRING_SETS[mcState.triadSet];
  const fieldName = `${NOTE_NAMES_PT[NOTES[mcState.key]]} ${mcState.mode === "major" ? "Maior" : "Menor"}`;

  if (mcState.viewMode === "grid") {
    singleSec?.classList.add("hidden");
    all7Sec?.classList.remove("hidden");

    const all7Header = document.getElementById("triadAll7Header");
    if (all7Header) all7Header.textContent = `Todos os 7 Acordes em Tríades (${fieldName}) — ${setCfg.name}`;

    const allGrid = document.getElementById("triadAll7Grid");
    if (allGrid) {
      allGrid.innerHTML = field
        .map((deg, idx) => {
          const invs = getTriadInversionsForDegree(idx);
          const chosenInv = invs[mcState.triadInvIdx] || invs[0];
          const occ = chosenInv.primary;
          const fretsTxt = occ
            ? [...occ.points]
                .sort((a, b) => a.stringIdx - b.stringIdx)
                .map((p) => `${STRINGS[p.stringIdx].name}${p.fret}`)
                .join(" · ")
            : "";
          const selCls = idx === mcState.triadDegIdx ? "selected-mini" : "";

          return `
            <div class="mini-box-card ${selCls}" onclick="selectAll7TriadCard(${idx})">
              <div class="mini-box-header">
                <span style="color: #22c55e;">${deg.roman} — ${chosenInv.chordName}</span>
                <span style="font-size: 0.72rem; color: var(--text-muted);">${fretsTxt}</span>
              </div>
              <div class="vertical-box-frame" style="padding: 6px 8px;">
                <svg id="all7TriadSvg_${idx}" width="220" height="260" viewBox="0 0 220 260"></svg>
              </div>
              <div style="font-size: 0.74rem; color: var(--text-muted); text-align: center;">${chosenInv.invName}</div>
            </div>
          `;
        })
        .join("");

      field.forEach((_, idx) => {
        const invs = getTriadInversionsForDegree(idx);
        const chosenInv = invs[mcState.triadInvIdx] || invs[0];
        const svgEl = document.getElementById(`all7TriadSvg_${idx}`) as unknown as SVGSVGElement | null;
        if (svgEl) buildVerticalTriadSvg(svgEl, chosenInv, mcState);
      });
    }
    return;
  }

  singleSec?.classList.remove("hidden");
  all7Sec?.classList.add("hidden");

  const inversions = getTriadInversionsForDegree(mcState.triadDegIdx);
  const deg = field[mcState.triadDegIdx];
  const activeInv = inversions[mcState.triadInvIdx] || inversions[0];

  const header = document.getElementById("triadShowcaseHeader");
  if (header) header.textContent = `${deg.roman} — ${activeInv.chordName} • ${setCfg.name}`;

  const grid = document.getElementById("triads3Grid");
  if (grid) {
    grid.innerHTML = inversions
      .map((inv, idx) => {
        const occ = inv.primary;
        const selCls = idx === mcState.triadInvIdx ? "selected-mini" : "";
        const fretsTxt = occ
          ? [...occ.points]
              .sort((a, b) => a.stringIdx - b.stringIdx)
              .map((p) => `${STRINGS[p.stringIdx].name}${p.fret}`)
              .join(" · ")
          : "";
        return `
          <div class="mini-box-card ${selCls}" onclick="selectAndPlayTriadInv(${idx})">
            <div class="mini-box-header">
              <span style="color: #22c55e;">${inv.invName}</span>
              <span style="font-size: 0.72rem; color: var(--text-muted);">${fretsTxt}</span>
            </div>
            <div class="vertical-box-frame" style="padding: 8px 10px;">
              <svg id="triadInvSvg_${idx}" width="220" height="260" viewBox="0 0 220 260"></svg>
            </div>
            <div style="font-size: 0.76rem; color: var(--text-muted);">Clique para ouvir esta inversão</div>
          </div>
        `;
      })
      .join("");

    inversions.forEach((inv, idx) => {
      const svgEl = document.getElementById(`triadInvSvg_${idx}`) as unknown as SVGSVGElement | null;
      if (svgEl) buildVerticalTriadSvg(svgEl, inv, mcState);
    });
  }

  const fbSvg = document.getElementById("triadFretboardSvg") as unknown as SVGSVGElement | null;
  if (!fbSvg) return;
  const { createSvgEl, getCx, getCy, leftMargin, topMargin, fretWidth, boardHeight } = buildFretboardBase(fbSvg, -1);

  if (activeInv && activeInv.allOccurrences) {
    activeInv.allOccurrences.forEach((occ) => {
      const isPrimary = occ === activeInv.primary;
      if (isPrimary) {
        const bx = leftMargin + occ.minFret * fretWidth + 3;
        const bw = (occ.maxFret - occ.minFret + 1) * fretWidth - 6;
        fbSvg.appendChild(createSvgEl("rect", {
          x: bx, y: topMargin - 15, width: bw, height: boardHeight + 30, rx: 8,
          fill: "rgba(34, 197, 94, 0.10)", stroke: "rgba(34, 197, 94, 0.55)",
          "stroke-width": "1.8", "stroke-dasharray": "4 3",
        }));
      }

      const sorted = [...occ.points].sort((a, b) => b.stringIdx - a.stringIdx);
      const ptsAttr = sorted.map((p) => `${getCx(p.fret)},${getCy(p.stringIdx)}`).join(" ");
      fbSvg.appendChild(createSvgEl("polygon", {
        points: ptsAttr,
        fill: "rgba(34, 197, 94, 0.12)",
        stroke: isPrimary ? "#22c55e" : "rgba(34, 197, 94, 0.45)",
        "stroke-width": isPrimary ? "2.8" : "1.8",
        "stroke-linejoin": "round",
      }));

      sorted.forEach((pt) => {
        const cx = getCx(pt.fret);
        const cy = getCy(pt.stringIdx);
        let fill = "#00b4d8";
        if (pt.isRoot) fill = "#ef4444";
        else if (pt.isThird) fill = "#16a34a";

        const g = createSvgEl("g", {
          class: "note-group",
          "data-string": pt.stringIdx,
          "data-fret": pt.fret,
          "data-midi": pt.midi,
        });

        g.appendChild(createSvgEl("circle", {
          cx, cy, r: isPrimary ? 12.5 : 10.5,
          fill, stroke: "var(--note-stroke)", "stroke-width": "1.5", class: "note-circle",
        }));

        const txt = createSvgEl("text", {
          x: cx, y: cy + 4,
          fill: "#ffffff",
          "font-size": isPrimary ? "11" : "9.5",
          "font-weight": "800",
          "text-anchor": "middle",
        });
        txt.textContent = mcState.dotLabel === "note" ? NOTES[pt.pc] : pt.degLabel;
        g.appendChild(txt);

        g.addEventListener("click", () => {
          playMidiNote(pt.midi, 0.85);
          g.classList.add("playing");
          setTimeout(() => g.classList.remove("playing"), 450);
        });

        fbSvg.appendChild(g);
      });
    });

    if (activeInv.primary) {
      focusFretboardRegion("triadFretboardSvg", activeInv.primary.points.map((p) => p.fret));
    }
  }
}

export function playTriadOccurrence(
  occ: TriadOccurrence | null | undefined,
  delayOffsetSec = 0,
  svgSelector = "#triadFretboardSvg"
): void {
  if (!occ) return;
  const sorted = [...occ.points].sort((a, b) => b.stringIdx - a.stringIdx);
  if (mcState.playFeel === "arp") {
    const pattern = [sorted[0], sorted[1], sorted[2], sorted[1]];
    const stepSec = (60 / mcState.bpm) * 0.38;
    pattern.forEach((pt, idx) => {
      const t = setTimeout(() => {
        playMidiNote(pt.midi, stepSec * 1.8);
        const el = document.querySelector(`${svgSelector} .note-group[data-string="${pt.stringIdx}"][data-fret="${pt.fret}"]`);
        if (el) {
          el.classList.add("playing");
          setTimeout(() => el.classList.remove("playing"), stepSec * 800);
        }
      }, (delayOffsetSec + idx * stepSec) * 1000);
      addPlaybackTimer(t);
    });
  } else {
    sorted.forEach((pt, idx) => {
      const t = setTimeout(() => {
        playMidiNote(pt.midi, 1.35);
        const el = document.querySelector(`${svgSelector} .note-group[data-string="${pt.stringIdx}"][data-fret="${pt.fret}"]`);
        if (el) {
          el.classList.add("playing");
          setTimeout(() => el.classList.remove("playing"), 700);
        }
      }, (delayOffsetSec + idx * 0.045) * 1000);
      addPlaybackTimer(t);
    });
  }
}

export function selectAndPlayTriadInv(invIdx: number): void {
  mcState.triadInvIdx = invIdx;
  renderTriadsExplorer();
  stopAudio();
  const invs = getTriadInversionsForDegree(mcState.triadDegIdx);
  if (invs[invIdx] && invs[invIdx].primary) {
    playTriadOccurrence(invs[invIdx].primary, 0, "#triadFretboardSvg");
  }
}

export function selectAll7TriadCard(degIdx: number): void {
  mcState.triadDegIdx = degIdx;
  renderTab2DegreeGrid();
  document.querySelectorAll("#triadAll7Grid .mini-box-card").forEach((el, i) => {
    el.classList.toggle("selected-mini", i === degIdx);
  });
  stopAudio();
  const invs = getTriadInversionsForDegree(degIdx);
  const chosen = invs[mcState.triadInvIdx] || invs[0];
  if (chosen && chosen.primary) {
    playTriadOccurrence(chosen.primary, 0, `#all7TriadSvg_${degIdx}`);
  }
}

export function renderTab2Controls(): void {
  const baseFret = getMatrixBaseFret(mcState);
  const fieldName = `${NOTE_NAMES_PT[NOTES[mcState.key]]} ${mcState.mode === "major" ? "Maior" : "Menor"} (${NOTES[mcState.key]}${mcState.mode === "minor" ? "m" : ""})`;
  const fieldPill = document.getElementById("mcFieldPill");
  const keyHint = document.getElementById("mcKeyHint");
  if (fieldPill) fieldPill.innerHTML = `Tom: <strong>${fieldName}</strong>`;
  if (keyHint) keyHint.textContent = `Tom = ${NOTES[mcState.key]}`;

  const btnMute = document.getElementById("btnMcMuteToggle");
  if (btnMute) {
    btnMute.textContent = mcState.muteEnabled ? "Mudo: ON (Sem Som)" : "Som: ATIVO";
    btnMute.classList.toggle("active-mute", mcState.muteEnabled);
  }
  const muteHint = document.getElementById("mcMuteHint");
  if (muteHint) {
    muteHint.textContent = mcState.muteEnabled
      ? "Áudio silenciado — clique ou altere os acordes sem disparar som"
      : "Áudio ativo ao clicar ou alterar acordes";
  }

  document.querySelectorAll("#mcSubModeButtons button").forEach((btn) => {
    btn.classList.toggle("active-green", btn.getAttribute("data-sub") === mcState.subMode);
  });

  document.querySelectorAll("#mcSharedViewButtons button").forEach((btn) => {
    btn.classList.toggle("active-green", btn.getAttribute("data-viewmode") === mcState.viewMode);
  });

  const matWrap = document.getElementById("mcMatrixControlsWrap");
  const triadWrap = document.getElementById("mcTriadControlsWrap");
  const subMatrix = document.getElementById("subViewMatrix");
  const subTriads = document.getElementById("subViewTriads");
  const btnVar = document.getElementById("btnMcAltVariant") as HTMLButtonElement | null;

  const boxFretPill = document.getElementById("mcBoxFretPill");
  const locHint = document.getElementById("mcMatrixLocationHint");
  const degBarTitle = document.getElementById("mcDegreeBarTitle");

  if (mcState.subMode === "matrix") {
    matWrap?.classList.remove("hidden");
    triadWrap?.classList.add("hidden");
    subMatrix?.classList.remove("hidden");
    subTriads?.classList.add("hidden");

    if (boxFretPill) boxFretPill.innerHTML = `Caixa: <strong>Casas ${baseFret} a ${baseFret + 3}</strong>`;
    if (locHint) locHint.textContent = `Dedo 1 na ${baseFret}ª casa (casas ${baseFret}–${baseFret + 3})`;
    if (degBarTitle) degBarTitle.textContent = "5. Selecione a Matriz Base (Tônicas) ou Qualquer Acorde do Campo Harmônico";

    document.querySelectorAll("#mcMatrixTypeButtons button").forEach((btn) => {
      btn.classList.toggle("active-green", btn.getAttribute("data-mtype") === mcState.matrixType);
    });

    if (btnVar) {
      if (mcState.selectedCard === "base") {
        btnVar.disabled = true;
        btnVar.textContent = "Matriz Base";
      } else {
        const cData = getMatrixChordData(mcState.selectedCard);
        if (cData.totalVariants <= 1) {
          btnVar.disabled = true;
          btnVar.textContent = "Forma Única";
        } else {
          btnVar.disabled = false;
          btnVar.textContent = `Variação ${cData.vIdx + 1}/${cData.totalVariants}`;
        }
      }
    }
  } else {
    matWrap?.classList.add("hidden");
    triadWrap?.classList.remove("hidden");
    subMatrix?.classList.add("hidden");
    subTriads?.classList.remove("hidden");

    const setCfg = TRIAD_STRING_SETS[mcState.triadSet];
    if (boxFretPill) boxFretPill.innerHTML = `Conjunto: <strong>${setCfg.name.split("(")[0].trim()}</strong>`;
    if (locHint) locHint.textContent = setCfg.tip;
    if (degBarTitle) degBarTitle.textContent = "5. Escolha o Acorde do Campo Harmônico para Estudar as Tríades";

    document.querySelectorAll("#mcTriadSetButtons button").forEach((btn) => {
      btn.classList.toggle("active-green", btn.getAttribute("data-tset") === mcState.triadSet);
    });

    if (btnVar) {
      btnVar.disabled = false;
      btnVar.textContent = `Inversão ${mcState.triadInvIdx + 1}/3`;
    }
  }
}

export function renderTab2DegreeGrid(): void {
  const grid = document.getElementById("mcDegreeGrid");
  if (!grid) return;
  const field = HARMONIC_FIELDS[mcState.mode];

  if (mcState.subMode === "matrix") {
    grid.classList.remove("degree-grid-7");
    const baseActive = mcState.selectedCard === "base" ? "active-base" : "";
    let html = `
      <div class="degree-card ${baseActive}" onclick="selectMatrixCard('base')">
        <span class="deg-roman">MATRIZ</span>
        <span class="deg-chord">Tônicas</span>
        <span class="deg-sub">Azul: Menor<br/>Amarelo: Maior</span>
      </div>
    `;
    html += field
      .map((deg, idx) => {
        const cData = getMatrixChordData(idx);
        const activeCls = mcState.selectedCard === idx ? "active-degree" : "";
        return `
          <div class="degree-card ${activeCls}" onclick="selectMatrixCard(${idx})">
            <span class="deg-roman">${deg.roman}</span>
            <span class="deg-chord">${cData.chordName}</span>
            <span class="deg-sub">${cData.variant.label}</span>
            <button type="button" class="deg-add-btn" onclick="event.stopPropagation(); addDegToSong(${idx})">+ Música</button>
          </div>
        `;
      })
      .join("");
    grid.innerHTML = html;
  } else {
    grid.classList.add("degree-grid-7");
    grid.innerHTML = field
      .map((deg, idx) => {
        const chordRoot = (mcState.key + deg.offset) % 12;
        const suffix = deg.quality === "min" ? "m" : deg.quality === "dim" ? "dim" : "";
        const activeCls = mcState.triadDegIdx === idx ? "active-degree" : "";
        return `
          <div class="degree-card ${activeCls}" onclick="selectTriadDegree(${idx})">
            <span class="deg-roman">${deg.roman}</span>
            <span class="deg-chord">${NOTES[chordRoot]}${suffix}</span>
            <span class="deg-sub">${deg.func}</span>
            <button type="button" class="deg-add-btn" onclick="event.stopPropagation(); addDegToSong(${idx})">+ Música</button>
          </div>
        `;
      })
      .join("");
  }
}

export function renderMatrixDisplay(): void {
  const singleBox = document.getElementById("mcSingleShowcase");
  const gridBox = document.getElementById("mcAllGridShowcase");
  const baseFret = getMatrixBaseFret(mcState);

  if (mcState.viewMode === "grid") {
    singleBox?.classList.add("hidden");
    gridBox?.classList.remove("hidden");

    const allGrid = document.getElementById("mcAllBoxesGrid");
    const field = HARMONIC_FIELDS[mcState.mode];

    if (allGrid) {
      allGrid.innerHTML = field
        .map((deg, idx) => {
          const cData = getMatrixChordData(idx);
          const selCls = mcState.selectedCard === idx ? "selected-mini" : "";
          return `
            <div class="mini-box-card ${selCls}" onclick="selectAndPlayMini(${idx})">
              <div class="mini-box-header">
                <span style="color: #22c55e;">${deg.roman} — ${cData.chordName}</span>
                <span style="font-size: 0.72rem; color: var(--text-muted);">c.${baseFret}–${baseFret + 3}</span>
              </div>
              <div class="vertical-box-frame" style="padding: 6px 8px;">
                <svg id="miniSvg_${idx}" width="210" height="255" viewBox="0 0 210 255"></svg>
              </div>
              <div style="font-size: 0.75rem; color: var(--text-muted); text-align: center;">${cData.variant.label}</div>
            </div>
          `;
        })
        .join("");

      field.forEach((_, idx) => {
        const svgEl = document.getElementById(`miniSvg_${idx}`) as unknown as SVGSVGElement | null;
        if (svgEl) {
          buildVerticalMatrixSvg(svgEl, mcState, getMatrixChordData(idx), true);
        }
      });
    }
    return;
  }

  singleBox?.classList.remove("hidden");
  gridBox?.classList.add("hidden");

  const svgEl = document.getElementById("mcMainVerticalSvg") as unknown as SVGSVGElement | null;
  const notesRow = document.getElementById("mcNotesRow");
  const stageTitle = document.getElementById("mcStageTitle");
  const stageSub = document.getElementById("mcStageSub");
  const howTo = document.getElementById("mcHowToForm");
  const worshipTip = document.getElementById("mcWorshipTip");

  if (mcState.selectedCard === "base") {
    if (svgEl) buildVerticalMatrixSvg(svgEl, mcState, null, false);
    if (stageTitle) stageTitle.textContent = `Matriz Base — ${MATRIX_DEFS[mcState.matrixType].name}`;
    if (stageSub) stageSub.textContent = `Casas ${baseFret} a ${baseFret + 3} • Pestana de referência com Dedo 1 na casa ${baseFret}`;

    const minorRoot = mcState.mode === "minor" ? mcState.key : (mcState.key + 9) % 12;
    const majorRoot = mcState.mode === "major" ? mcState.key : (mcState.key + 3) % 12;
    if (notesRow) {
      notesRow.innerHTML = `
        <div class="note-chip" style="border-color: #00b4d8; color: #00b4d8;">${NOTES[minorRoot]}m <span>(Tônica Menor — Azul)</span></div>
        <div class="note-chip" style="border-color: #f59e0b; color: #f59e0b;">${NOTES[majorRoot]} <span>(Tônica Maior — Amarelo)</span></div>
      `;
    }
    if (howTo) {
      howTo.textContent =
        "Posicione o dedo 1 na casa inicial da caixa (pestana de apoio). Todas as bolinhas pretas, azuis e amarelas representam as notas disponíveis sob os seus 4 dedos.";
    }
    if (worshipTip) {
      worshipTip.textContent =
        "Clique em qualquer grau (I, ii, iii, IV, V, vi, vii°) acima para ver exatamente quais bolinhas da matriz acendem em verde para formar o acorde sem tirar a mão do lugar.";
    }
  } else {
    const cData = getMatrixChordData(mcState.selectedCard);
    if (svgEl) buildVerticalMatrixSvg(svgEl, mcState, cData, false);
    if (stageTitle) stageTitle.textContent = `Grau ${cData.deg.roman} — ${cData.chordName}`;
    if (stageSub) stageSub.textContent = `${cData.variant.label} • Casas ${baseFret} a ${baseFret + 3}`;

    const sortedNotes = [...cData.activeNotes].sort((a, b) => b.stringIdx - a.stringIdx);
    if (notesRow) {
      notesRow.innerHTML = sortedNotes
        .map((n) => `<div class="note-chip is-green">${NOTES[n.pc]} <span>(${STRINGS[n.stringIdx].name}${n.fret} · Dedo ${n.finger})</span></div>`)
        .join("");
    }

    const fingerSteps = sortedNotes
      .map((n) => `Corda ${STRINGS[n.stringIdx].name}: casa ${n.fret} (dedo ${n.finger})`)
      .join(" • ");
    if (howTo) howTo.textContent = fingerSteps;
    if (worshipTip) worshipTip.textContent = cData.variant.tip;
  }
}

export function playChordData(cData: MatrixChordData | null, delayOffsetSec = 0): void {
  if (!cData) return;
  const sorted = [...cData.activeNotes].sort((a, b) => b.stringIdx - a.stringIdx);
  const svgSelector = mcState.viewMode === "grid" ? `#miniSvg_${cData.degIdx}` : "#mcMainVerticalSvg";

  if (mcState.playFeel === "arp") {
    const pattern =
      sorted.length >= 4
        ? [sorted[0], sorted[1], sorted[2], sorted[3], sorted[2], sorted[1]]
        : sorted.length === 3
          ? [sorted[0], sorted[1], sorted[2], sorted[1]]
          : sorted;
    const stepSec = (60 / mcState.bpm) * 0.38;

    pattern.forEach((pt, idx) => {
      const t = setTimeout(() => {
        playMidiNote(pt.midi, stepSec * 1.8);
        const el = document.querySelector(`${svgSelector} .note-group[data-string="${pt.stringIdx}"][data-fret="${pt.fret}"]`);
        if (el) {
          el.classList.add("playing");
          setTimeout(() => el.classList.remove("playing"), stepSec * 900);
        }
      }, (delayOffsetSec + idx * stepSec) * 1000);
      addPlaybackTimer(t);
    });
  } else {
    sorted.forEach((pt, idx) => {
      const t = setTimeout(() => {
        playMidiNote(pt.midi, 1.4);
        const el = document.querySelector(`${svgSelector} .note-group[data-string="${pt.stringIdx}"][data-fret="${pt.fret}"]`);
        if (el) {
          el.classList.add("playing");
          setTimeout(() => el.classList.remove("playing"), 700);
        }
      }, (delayOffsetSec + idx * 0.045) * 1000);
      addPlaybackTimer(t);
    });
  }
}

export function playActiveTab2Chord(): void {
  stopAudio();
  if (mcState.subMode === "triads") {
    const invs = getTriadInversionsForDegree(mcState.triadDegIdx);
    const activeInv = invs[mcState.triadInvIdx] || invs[0];
    const sel = mcState.viewMode === "grid" ? `#all7TriadSvg_${mcState.triadDegIdx}` : "#triadFretboardSvg";
    if (activeInv && activeInv.primary) {
      playTriadOccurrence(activeInv.primary, 0, sel);
    }
    return;
  }

  if (mcState.selectedCard === "base") {
    const baseFret = getMatrixBaseFret(mcState);
    const refStr = MATRIX_DEFS[mcState.matrixType].refStr;
    const mMidi = STRINGS[refStr].midi + baseFret;
    const Mmidi = STRINGS[refStr].midi + baseFret + 3;
    playMidiNote(mMidi, 0.9, 0);
    playMidiNote(Mmidi, 1.1, 0.45);
    return;
  }
  playChordData(getMatrixChordData(mcState.selectedCard), 0);
}

export function selectAndPlayMini(degIdx: number): void {
  mcState.selectedCard = degIdx;
  renderTab2DegreeGrid();
  renderTab2Controls();
  document.querySelectorAll(".mini-box-card").forEach((el, i) => {
    el.classList.toggle("selected-mini", i === degIdx);
  });
  stopAudio();
  playChordData(getMatrixChordData(degIdx), 0);
}

export function renderMatrixSongSection(): void {
  const baseFret = getMatrixBaseFret(mcState);
  const fieldName = `${NOTE_NAMES_PT[NOTES[mcState.key]]} ${mcState.mode === "major" ? "Maior" : "Menor"}`;
  const contextLabel =
    mcState.subMode === "matrix"
      ? `${fieldName} (Caixa Casas ${baseFret}–${baseFret + 3})`
      : `${fieldName} (${TRIAD_STRING_SETS[mcState.triadSet].name})`;
  const zoneTitle = document.getElementById("mcSongZoneTitle");
  if (zoneTitle) zoneTitle.textContent = contextLabel;

  const presets = SONG_PRESETS[mcState.mode];
  const presetsEl = document.getElementById("mcProgPresets");
  if (presetsEl) {
    presetsEl.innerHTML = presets
      .map(
        (p, idx) =>
          `<button class="${idx === mcState.activePresetIdx ? "active-green" : ""}" onclick="loadSongPreset(${idx})">${p.name}</button>`
      )
      .join("");
  }

  const cardsEl = document.getElementById("mcSongCards");
  if (!cardsEl) return;
  if (mcState.songSeq.length === 0) {
    cardsEl.innerHTML = `<div style="color: var(--text-muted); font-size: 0.85rem; padding: 8px;">Sequência vazia. Escolha uma progressão acima ou clique em <strong>"+ Música"</strong> nos cards.</div>`;
    const tabEl = document.getElementById("mcSongTab");
    if (tabEl) tabEl.textContent = "";
    return;
  }

  const resolvedSong = getResolvedSongStepsForState(mcState);

  cardsEl.innerHTML = resolvedSong
    .map((item) => {
      const fretsLabel = [...item.notes]
        .sort((a, b) => a.stringIdx - b.stringIdx)
        .map((n) => `${STRINGS[n.stringIdx].name}${n.fret}`)
        .join(" · ");
      const subTag = item.invName
        ? `<div style="font-size:0.7rem;color:var(--accent-primary);font-weight:700;">${item.invName.split("(")[0].trim()}</div>`
        : "";

      return `
        <div class="prog-chord-card" id="songStep_${item.stepIdx}" onclick="previewSongStep(${item.stepIdx})">
          <div class="prog-card-top">
            <span>${item.stepIdx + 1}. Grau ${item.roman}</span>
            <button type="button" class="prog-remove-btn" onclick="event.stopPropagation(); removeSongStep(${item.stepIdx})" title="Remover acorde">&#10005;</button>
          </div>
          <div class="prog-card-chord">${item.chordName}</div>
          ${subTag}
          <div class="prog-card-frets">${fretsLabel}</div>
        </div>
      `;
    })
    .join("");

  const tabLines: TabEvent[][] = [[], [], [], [], [], []];
  let col = 3;
  resolvedSong.forEach((item, idx) => {
    item.notes.forEach((n) => {
      tabLines[n.stringIdx].push({ col, text: String(n.fret) });
    });
    col += 6;
    if (idx < resolvedSong.length - 1) {
      for (let s = 0; s < 6; s++) {
        tabLines[s].push({ col: col - 2, text: "|" });
      }
    }
  });

  const totalCols = Math.max(col + 2, 34);
  const chordNamesStr = resolvedSong.map((s) => s.chordName).join("  →  ");
  const tabTitle = document.getElementById("mcSongTabTitle");
  const tabEl = document.getElementById("mcSongTab");
  const descEl = document.getElementById("mcSongDesc");
  if (tabTitle) tabTitle.textContent = chordNamesStr;
  if (tabEl) tabEl.textContent = STRINGS.map((st, idx) => formatTabLine(st.name, tabLines[idx], totalCols)).join("\n");

  const activePreset = mcState.activePresetIdx >= 0 ? presets[mcState.activePresetIdx] : null;
  if (descEl) {
    descEl.textContent = activePreset
      ? activePreset.desc
      : "Sequência personalizada montada na mesma região do braço.";
  }
}

export function previewSongStep(stepIdx: number): void {
  stopAudio();
  const resolvedSong = getResolvedSongStepsForState(mcState);
  const step = resolvedSong[stepIdx];
  if (!step) return;

  if (mcState.subMode === "matrix") {
    mcState.selectedCard = step.degIdx;
    refreshTab2();
    const card = document.getElementById(`songStep_${stepIdx}`);
    if (card) card.classList.add("playing-chord");
    playChordData(step.matrixChordData, 0);
  } else {
    mcState.triadDegIdx = step.degIdx;
    mcState.triadInvIdx = step.invIdx || 0;
    refreshTab2();
    const card = document.getElementById(`songStep_${stepIdx}`);
    if (card) card.classList.add("playing-chord");
    playTriadOccurrence(step.triadOcc, 0, "#triadFretboardSvg");
  }
}

export function playMcSong(): void {
  stopAudio();
  const resolvedSong = getResolvedSongStepsForState(mcState);
  if (resolvedSong.length === 0) return;

  const measureMs = (60 / mcState.bpm) * 1000 * 2.2;
  resolvedSong.forEach((step, stepIdx) => {
    const timer = setTimeout(() => {
      document.querySelectorAll(".prog-chord-card.playing-chord").forEach((el) => el.classList.remove("playing-chord"));
      const card = document.getElementById(`songStep_${stepIdx}`);
      if (card) card.classList.add("playing-chord");

      if (mcState.subMode === "matrix") {
        mcState.selectedCard = step.degIdx;
        renderTab2Controls();
        renderTab2DegreeGrid();
        renderMatrixDisplay();
        playChordData(step.matrixChordData, 0);
      } else {
        mcState.triadDegIdx = step.degIdx;
        mcState.triadInvIdx = step.invIdx || 0;
        renderTab2Controls();
        renderTab2DegreeGrid();
        renderTriadsExplorer();
        const sel = mcState.viewMode === "grid" ? `#all7TriadSvg_${step.degIdx}` : "#triadFretboardSvg";
        playTriadOccurrence(step.triadOcc, 0, sel);
      }
    }, stepIdx * measureMs);
    addPlaybackTimer(timer);
  });

  const endTimer = setTimeout(() => {
    document.querySelectorAll(".prog-chord-card.playing-chord").forEach((el) => el.classList.remove("playing-chord"));
  }, resolvedSong.length * measureMs + 200);
  addPlaybackTimer(endTimer);
}

export function loadSongPreset(presetIdx: number): void {
  mcState.activePresetIdx = presetIdx;
  mcState.songSeq = [...SONG_PRESETS[mcState.mode][presetIdx].indices];
  if (mcState.songSeq.length > 0) {
    mcState.selectedCard = mcState.songSeq[0];
    mcState.triadDegIdx = mcState.songSeq[0];
  }
  refreshTab2();
}

export function addDegToSong(degIdx: number): void {
  if (mcState.songSeq.length >= 8) {
    mcState.songSeq.shift();
  }
  mcState.songSeq.push(degIdx);
  mcState.activePresetIdx = -1;
  renderMatrixSongSection();
}

export function removeSongStep(stepIdx: number): void {
  mcState.songSeq.splice(stepIdx, 1);
  mcState.activePresetIdx = -1;
  renderMatrixSongSection();
}

export function clearMcSong(): void {
  mcState.songSeq = [];
  mcState.activePresetIdx = -1;
  renderMatrixSongSection();
}

export function setMcKey(k: number): void {
  mcState.key = k;
  document.querySelectorAll("#mcKeyButtons .key-btn").forEach((btn, idx) => {
    btn.classList.toggle("active-green", idx === k);
  });
  refreshTab2();
}

export function setMcMode(m: ScaleMode): void {
  mcState.mode = m;
  mcState.selectedCard = "base";
  mcState.triadDegIdx = 0;
  mcState.variantByDeg = [0, 0, 0, 0, 0, 0, 0];
  mcState.activePresetIdx = 0;
  mcState.songSeq = [...SONG_PRESETS[m][0].indices];
  document.getElementById("btnMcModeMajor")?.classList.toggle("active-mode", m === "major");
  document.getElementById("btnMcModeMinor")?.classList.toggle("active-mode", m === "minor");
  refreshTab2();
}

export function setMcSubMode(sub: McSubMode): void {
  mcState.subMode = sub;
  refreshTab2();
}

export function setMcMatrixType(mType: MatrixTypeId): void {
  mcState.matrixType = mType;
  mcState.variantByDeg = [0, 0, 0, 0, 0, 0, 0];
  refreshTab2();
}

export function setMcViewMode(vMode: McViewMode): void {
  mcState.viewMode = vMode;
  refreshTab2();
}

export function setTriadSet(tSet: TriadSetId): void {
  mcState.triadSet = tSet;
  refreshTab2();
}

export function selectMatrixCard(cardId: "base" | number): void {
  mcState.selectedCard = cardId;
  refreshTab2();
  playActiveTab2Chord();
}

export function selectTriadDegree(degIdx: number): void {
  mcState.triadDegIdx = degIdx;
  refreshTab2();
  playActiveTab2Chord();
}

export function cycleMcVariant(): void {
  if (mcState.subMode === "triads") {
    mcState.triadInvIdx = (mcState.triadInvIdx + 1) % 3;
    refreshTab2();
    playActiveTab2Chord();
    return;
  }
  if (mcState.selectedCard === "base") return;
  const degIdx = mcState.selectedCard;
  const cData = getMatrixChordData(degIdx);
  if (cData.totalVariants > 1) {
    mcState.variantByDeg[degIdx] = (mcState.variantByDeg[degIdx] + 1) % cData.totalVariants;
    refreshTab2();
    playActiveTab2Chord();
  }
}

export function toggleMcDotLabel(): void {
  const order: McDotLabel[] = ["finger", "degree", "note"];
  mcState.dotLabel = order[(order.indexOf(mcState.dotLabel) + 1) % order.length];
  const labels: Record<McDotLabel, string> = {
    finger: "Bolinhas: Dedos (1–4)",
    degree: "Bolinhas: Graus (1, 3, 5)",
    note: "Bolinhas: Notas",
  };
  const btn = document.getElementById("btnMcDotLabel");
  if (btn) btn.textContent = labels[mcState.dotLabel];
  if (mcState.subMode === "matrix") renderMatrixDisplay();
  else renderTriadsExplorer();
}

export function toggleMcMute(): void {
  mcState.muteEnabled = !mcState.muteEnabled;
  if (mcState.muteEnabled) stopAudio();
  refreshTab2();
}

export function toggleMcPlayFeel(): void {
  mcState.playFeel = mcState.playFeel === "arp" ? "strum" : "arp";
  const btn = document.getElementById("btnMcPlayFeel");
  if (btn) btn.textContent = mcState.playFeel === "arp" ? "Som: Dedilhado" : "Som: Batida";
  playActiveTab2Chord();
}

export function updateMcBpm(val: string | number): void {
  mcState.bpm = parseInt(String(val), 10);
  const el = document.getElementById("mcBpmVal");
  if (el) el.textContent = String(mcState.bpm);
  const slider = document.getElementById("mcBpmSlider") as HTMLInputElement | null;
  if (slider && slider.value !== String(mcState.bpm)) slider.value = String(mcState.bpm);
  syncMobileAudioDock();
}

export function refreshTab2(): void {
  stopAudio();
  renderTab2Controls();
  renderTab2DegreeGrid();
  if (mcState.subMode === "matrix") {
    renderMatrixDisplay();
  } else {
    renderTriadsExplorer();
  }
  renderMatrixSongSection();
  syncMobileAudioDock();
}

export function initMcKeyButtons(): void {
  const mcKeyContainer = document.getElementById("mcKeyButtons");
  if (!mcKeyContainer) return;
  mcKeyContainer.innerHTML = "";
  NOTES.forEach((note, idx) => {
    const btn = document.createElement("button");
    btn.className = "key-btn" + (idx === mcState.key ? " active-green" : "");
    btn.textContent = note;
    btn.onclick = () => setMcKey(idx);
    mcKeyContainer.appendChild(btn);
  });
}
