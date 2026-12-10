import { stopAudio } from "../core/audio";
import { switchMainTab } from "../core/navigation";
import { toggleTheme } from "../core/theme";
import * as mc from "../modules/matrizes-caged-triades";
import * as cf from "../modules/montador-cifra";
import * as penta from "../modules/pentatonica";
import * as ws from "../modules/worship-studio";
import {
  centerActiveFretboard,
  mobileDockPlay,
  mobileDockStop,
  mobileDockToggleBpm,
  mobileDockToggleMute,
  mobileDockTogglePad,
  mobileDockUpdateBpm,
  toggleCifraEditor,
  toggleMobileSettings,
} from "./mobile-studio";

export const WINDOW_ACTIONS = {
  // Core navigation, theme, mobile studio ergonomics & global audio
  switchMainTab,
  toggleTheme,
  stopAudio,
  toggleMobileSettings,
  toggleCifraEditor,
  mobileDockPlay,
  mobileDockStop,
  mobileDockToggleMute,
  mobileDockTogglePad,
  mobileDockToggleBpm,
  mobileDockUpdateBpm,
  centerActiveFretboard,

  // Aba 1: Pentatônica
  setKey: penta.setKey,
  setMode: penta.setMode,
  setAnchor: penta.setAnchor,
  selectGeomCell: penta.selectGeomCell,
  selectAllGeomCells: penta.selectAllGeomCells,
  resetGeomCellsToSingle: penta.resetGeomCellsToSingle,
  selectAnchorRole: penta.selectAnchorRole,
  setShape: penta.setShape,
  toggleWholeNeck: penta.toggleWholeNeck,
  toggleLabelMode: penta.toggleLabelMode,
  togglePentaMute: penta.togglePentaMute,
  toggleBlueNote: penta.toggleBlueNote,
  toggleGhostMap: penta.toggleGhostMap,
  toggleOctaveBox: penta.toggleOctaveBox,
  playCurrentShape: penta.playCurrentShape,
  updateBpm: penta.updateBpm,
  setPattern: penta.setPattern,
  playPracticeSequence: penta.playPracticeSequence,

  // Aba 2: Matrizes CAGED & Tríades
  setMcKey: mc.setMcKey,
  setMcMode: mc.setMcMode,
  setMcSubMode: mc.setMcSubMode,
  setMcMatrixType: mc.setMcMatrixType,
  setMcViewMode: mc.setMcViewMode,
  setTriadSet: mc.setTriadSet,
  selectMatrixCard: mc.selectMatrixCard,
  selectTriadDegree: mc.selectTriadDegree,
  selectAndPlayMini: mc.selectAndPlayMini,
  selectAndPlayTriadInv: mc.selectAndPlayTriadInv,
  selectAll7TriadCard: mc.selectAll7TriadCard,
  cycleMcVariant: mc.cycleMcVariant,
  toggleMcDotLabel: mc.toggleMcDotLabel,
  toggleMcMute: mc.toggleMcMute,
  toggleMcPlayFeel: mc.toggleMcPlayFeel,
  updateMcBpm: mc.updateMcBpm,
  playActiveTab2Chord: mc.playActiveTab2Chord,
  loadSongPreset: mc.loadSongPreset,
  addDegToSong: mc.addDegToSong,
  removeSongStep: mc.removeSongStep,
  clearMcSong: mc.clearMcSong,
  previewSongStep: mc.previewSongStep,
  playMcSong: mc.playMcSong,

  // Aba 3: Worship Studio
  setWsKey: ws.setWsKey,
  setWsMode: ws.setWsMode,
  setWsCategory: ws.setWsCategory,
  setWsCagedBox: ws.setWsCagedBox,
  setWsViewMode: ws.setWsViewMode,
  selectWorshipDegree: ws.selectWorshipDegree,
  selectAndPlayWsMini: ws.selectAndPlayWsMini,
  cycleWsVariant: ws.cycleWsVariant,
  toggleWsPivot: ws.toggleWsPivot,
  toggleWsDotLabel: ws.toggleWsDotLabel,
  toggleWsMute: ws.toggleWsMute,
  toggleWorshipPad: ws.toggleWorshipPad,
  stopAllWorshipAudio: ws.stopAllWorshipAudio,
  updateWsBpm: ws.updateWsBpm,
  setCompareA: ws.setCompareA,
  setCompareB: ws.setCompareB,
  swapCompareChords: ws.swapCompareChords,
  playWorshipTransition: ws.playWorshipTransition,
  playActiveWorshipChord: ws.playActiveWorshipChord,
  loadWsPreset: ws.loadWsPreset,
  addWsDegToSong: ws.addWsDegToSong,
  removeWsSongStep: ws.removeWsSongStep,
  clearWsSong: ws.clearWsSong,
  previewWsSongStep: ws.previewWsSongStep,
  playWsSong: ws.playWsSong,

  // Aba 4: Montador de Cifra
  applyCifraInput: cf.applyCifraInput,
  handleMontarCifraClick: cf.handleMontarCifraClick,
  clearCifraInput: cf.clearCifraInput,
  loadSampleCifra: cf.loadSampleCifra,
  setCfStyle: cf.setCfStyle,
  setCfShapeFilter: cf.setCfShapeFilter,
  setCfRegion: cf.setCfRegion,
  setCfChordShapeOverride: cf.setCfChordShapeOverride,
  resetCfChordShapeOverride: cf.resetCfChordShapeOverride,
  setCfViewMode: cf.setCfViewMode,
  toggleCfUnique: cf.toggleCfUnique,
  selectCfChord: cf.selectCfChord,
  selectAndPlayCfGridCard: cf.selectAndPlayCfGridCard,
  toggleCfDotLabel: cf.toggleCfDotLabel,
  toggleCfMute: cf.toggleCfMute,
  updateCfBpm: cf.updateCfBpm,
  playCfSelectedChord: cf.playCfSelectedChord,
  playCfAllChords: cf.playCfAllChords,
} as const;

export type BracoVivoWindowApi = typeof WINDOW_ACTIONS;

declare global {
  interface Window {
    __BRACO_VIVO_API__?: BracoVivoWindowApi;
  }
}

export function bindWindowActions(target: Window = window): void {
  Object.assign(target, WINDOW_ACTIONS);
  target.__BRACO_VIVO_API__ = WINDOW_ACTIONS;
}
