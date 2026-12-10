import { MAX_FRET, NOTES, STRINGS } from "../../core/music-theory";
import {
  ANCHOR_MAP,
  GEOMETRIC_CELLS,
  SHAPE_OFFSETS,
  type AnchorMapEntry,
  type AnchorMode,
  type GeometricCellDef,
  type PentaState,
  type ShapeId,
} from "./data";

export interface RootsInfo {
  minorRoot: number;
  majorRoot: number;
  activeRoot: number;
}

export interface IntervalInfo {
  inScale: boolean;
  isBlue: boolean;
  isRoot: boolean;
  interval: string;
  degree: string;
}

export interface FretPoint {
  stringIdx: number;
  fret: number;
}

export interface GeometricInstance {
  baseString: number;
  label: string;
  minFret: number;
  maxFret: number;
  vertices: FretPoint[];
  passBoxes: FretPoint[];
  chromaticDots: FretPoint[];
}

export interface ResolvedGeometricCell {
  geomId: string;
  cellDef: GeometricCellDef;
  allInstances: GeometricInstance[];
  activeInstances: GeometricInstance[];
  currentIdx: number;
}

export interface ShapePlacement {
  shift: number;
  minF: number;
  maxF: number;
  fretsPerString: number[][];
}

export interface ConnectedAnchorPlacement {
  pivotFret: number;
  anchorStringIdx: number;
  backwardShapeId: ShapeId;
  forwardShapeId: ShapeId;
  backwardBox: ShapePlacement;
  forwardBox: ShapePlacement;
  minF: number;
  maxF: number;
}

export interface PentaNote extends IntervalInfo {
  stringIdx: number;
  fret: number;
  pc: number;
  midi: number;
  shapeTag: string;
  boxRole: "primary" | "forward" | "backward";
  isPivot?: boolean;
}

export function isShapeId(value: string): value is ShapeId {
  return value === "1" || value === "2" || value === "3" || value === "4" || value === "5";
}

export function getAnchorConfig(anchor: AnchorMode): AnchorMapEntry | null {
  return anchor === "A" ? ANCHOR_MAP.A : null;
}

export function getRootsForState(state: PentaState): RootsInfo {
  if (state.mode === "minor") {
    return { minorRoot: state.key, majorRoot: (state.key + 3) % 12, activeRoot: state.key };
  }
  return { majorRoot: state.key, minorRoot: (state.key + 9) % 12, activeRoot: state.key };
}

export function getAnchorRootFretsForState(state: PentaState, anchorKey: AnchorMode): number[] {
  const cfg = getAnchorConfig(anchorKey);
  if (!cfg) return [];
  const { activeRoot } = getRootsForState(state);
  const sIdx = cfg.stringIdx;
  const frets: number[] = [];
  for (let f = 0; f <= MAX_FRET; f++) {
    if ((STRINGS[sIdx].pc + f) % 12 === activeRoot) frets.push(f);
  }
  return frets;
}

export function getIntervalInfoForState(
  state: PentaState,
  pc: number,
  includeBlueRegardless = false
): IntervalInfo {
  const { minorRoot, activeRoot } = getRootsForState(state);
  const relMinor = (pc - minorRoot + 12) % 12;
  const isBlue = relMinor === 6;

  if (state.mode === "minor") {
    const map: Record<number, string> = { 0: "T", 3: "3m", 5: "4J", 7: "5J", 10: "7m", 6: "b5" };
    const degMap: Record<number, string> = { 0: "1", 3: "b3", 5: "4", 7: "5", 10: "b7", 6: "b5" };
    return {
      inScale: map[relMinor] !== undefined && (!isBlue || state.blueNote || includeBlueRegardless),
      isBlue,
      isRoot: pc === activeRoot,
      interval: map[relMinor] || "",
      degree: degMap[relMinor] || "",
    };
  } else {
    const relMajor = (pc - activeRoot + 12) % 12;
    const map: Record<number, string> = { 0: "T", 2: "2M", 4: "3M", 7: "5J", 9: "6M", 3: "b3" };
    const degMap: Record<number, string> = { 0: "1", 2: "2", 4: "3", 7: "5", 9: "6", 3: "b3" };
    return {
      inScale: map[relMajor] !== undefined && (!isBlue || state.blueNote || includeBlueRegardless),
      isBlue,
      isRoot: pc === activeRoot,
      interval: map[relMajor] || "",
      degree: degMap[relMajor] || "",
    };
  }
}

export function formatNoteLabelForState(
  state: PentaState,
  n: { interval: string; degree: string; pc: number }
): string {
  if (state.labelMode === "intervals") return n.interval;
  if (state.labelMode === "degrees") return n.degree;
  return NOTES[n.pc];
}

export function findAllGeometricInstancesForState(state: PentaState, geomId: string): GeometricInstance[] {
  const cellDef = GEOMETRIC_CELLS[geomId];
  const { minorRoot } = getRootsForState(state);
  const tpl = cellDef.template;
  const minDelta = Math.min(...tpl.map((t) => t[0]));
  const instances: GeometricInstance[] = [];

  for (let baseS = 5; baseS >= -minDelta; baseS--) {
    const firstS = baseS + tpl[0][0];
    const firstDeg = tpl[0][1];
    const targetPc0 = (minorRoot + firstDeg) % 12;

    for (let f0 = 0; f0 <= MAX_FRET; f0++) {
      if ((STRINGS[firstS].pc + f0) % 12 !== targetPc0) continue;

      const pts: FretPoint[] = [{ stringIdx: firstS, fret: f0 }];
      let ok = true;

      for (let i = 1; i < tpl.length; i++) {
        const [dS, deg] = tpl[i];
        const s = baseS + dS;
        const tPc = (minorRoot + deg) % 12;
        const candidates: number[] = [];
        for (let f = Math.max(0, f0 - 3); f <= Math.min(MAX_FRET, f0 + 4); f++) {
          if ((STRINGS[s].pc + f) % 12 === tPc) candidates.push(f);
        }
        if (candidates.length === 0) {
          ok = false;
          break;
        }
        candidates.sort((a, b) => Math.abs(a - f0) - Math.abs(b - f0));
        pts.push({ stringIdx: s, fret: candidates[0] });
      }

      if (!ok) continue;
      const frets = pts.map((p) => p.fret);
      const minF = Math.min(...frets);
      const maxF = Math.max(...frets);
      if (maxF - minF > cellDef.maxSpan) continue;

      const passes: FretPoint[] = [];
      const chromDots: FretPoint[] = [];
      (cellDef.passTemplate || []).forEach(([dS, deg]) => {
        const s = baseS + dS;
        const tPc = (minorRoot + deg) % 12;
        for (let f = minF; f <= maxF; f++) {
          if ((STRINGS[s].pc + f) % 12 === tPc) {
            passes.push({ stringIdx: s, fret: f });
            if (cellDef.showChromaticDot && deg === 6) {
              chromDots.push({ stringIdx: s, fret: f });
            }
            break;
          }
        }
      });

      const topStr = STRINGS[Math.min(...pts.map((p) => p.stringIdx))].name;
      const botStr = STRINGS[Math.max(...pts.map((p) => p.stringIdx))].name;
      instances.push({
        baseString: baseS,
        label: `Cordas ${botStr}–${topStr} (casas ${minF}–${maxF})`,
        minFret: minF,
        maxFret: maxF,
        vertices: pts,
        passBoxes: passes,
        chromaticDots: chromDots,
      });
    }
  }

  instances.sort((a, b) => {
    const aIsDefaultStr = a.baseString === cellDef.defaultString ? 0 : 1;
    const bIsDefaultStr = b.baseString === cellDef.defaultString ? 0 : 1;
    if (aIsDefaultStr !== bIsDefaultStr) return aIsDefaultStr - bIsDefaultStr;
    const aScore = a.minFret >= 3 && a.minFret <= 10 ? a.minFret : a.minFret + 20;
    const bScore = b.minFret >= 3 && b.minFret <= 10 ? b.minFret : b.minFret + 20;
    return aScore - bScore;
  });

  return instances;
}

export function getActiveGeomIdsForState(state: PentaState): string[] {
  if (!Array.isArray(state.geomIds) || state.geomIds.length === 0) {
    state.geomIds = [state.geomId || "trapezoid"];
  }
  return state.geomIds;
}

export function getResolvedGeometricCellForState(
  state: PentaState,
  geomIdOverride: string | null = null
): ResolvedGeometricCell {
  const targetId = geomIdOverride || state.geomId || getActiveGeomIdsForState(state)[0];
  const cellDef = GEOMETRIC_CELLS[targetId];
  const allInstances = findAllGeometricInstancesForState(state, targetId);

  if (allInstances.length === 0) {
    return { geomId: targetId, cellDef, allInstances: [], activeInstances: [], currentIdx: 0 };
  }

  if (state.wholeNeck) {
    return { geomId: targetId, cellDef, allInstances, activeInstances: allInstances, currentIdx: 0 };
  }

  const idx = Math.min(state.octaveIndex, allInstances.length - 1);
  return { geomId: targetId, cellDef, allInstances, activeInstances: [allInstances[idx]], currentIdx: idx };
}

export function getResolvedGeometricCellsForState(state: PentaState): ResolvedGeometricCell[] {
  const ids = getActiveGeomIdsForState(state);
  const primaryId = ids.includes(state.geomId) ? state.geomId : ids[ids.length - 1];
  const primaryResolved = getResolvedGeometricCellForState(state, primaryId);
  const primaryInst = primaryResolved.activeInstances[0];
  const primaryCenter = primaryInst ? (primaryInst.minFret + primaryInst.maxFret) / 2 : 6;

  return ids.map((id) => {
    if (id === primaryId) return primaryResolved;
    const cellDef = GEOMETRIC_CELLS[id];
    const allInstances = findAllGeometricInstancesForState(state, id);
    if (allInstances.length === 0) {
      return { geomId: id, cellDef, allInstances: [], activeInstances: [], currentIdx: 0 };
    }
    if (state.wholeNeck) {
      return { geomId: id, cellDef, allInstances, activeInstances: allInstances, currentIdx: 0 };
    }
    let bestIdx = 0;
    let bestDist = Infinity;
    allInstances.forEach((inst, i) => {
      const center = (inst.minFret + inst.maxFret) / 2;
      const dist = Math.abs(center - primaryCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    });
    return { geomId: id, cellDef, allInstances, activeInstances: [allInstances[bestIdx]], currentIdx: bestIdx };
  });
}

export function getCompleteShapePlacementsForState(state: PentaState, shapeId: ShapeId): ShapePlacement[] {
  const { minorRoot } = getRootsForState(state);
  const baseR6 = (minorRoot - 4 + 12) % 12;
  const shapeDef = SHAPE_OFFSETS[shapeId];
  const valid: ShapePlacement[] = [];

  [-12, 0, 12].forEach((shift) => {
    const fretsPerString = shapeDef.offsets.map((pair) => pair.map((off) => baseR6 + off + shift));
    const minF = Math.min(...fretsPerString.flat());
    const maxF = Math.max(...fretsPerString.flat());
    if (minF >= 0 && maxF <= MAX_FRET) {
      valid.push({ shift, minF, maxF, fretsPerString });
    }
  });

  valid.sort((a, b) => a.minF - b.minF);
  return valid;
}

export function getConnectedAnchorPlacementsForState(state: PentaState): ConnectedAnchorPlacement[] {
  const cfg = getAnchorConfig(state.anchor);
  if (!cfg) return [];
  const modeCfg = cfg[state.mode];
  const sIdx = cfg.stringIdx;

  const backPlacements = getCompleteShapePlacementsForState(state, modeCfg.backward);
  const fwdPlacements = getCompleteShapePlacementsForState(state, modeCfg.forward);
  const connected: ConnectedAnchorPlacement[] = [];

  backPlacements.forEach((pb) => {
    fwdPlacements.forEach((pf) => {
      if (pb.fretsPerString[sIdx][1] === pf.fretsPerString[sIdx][0]) {
        connected.push({
          pivotFret: pb.fretsPerString[sIdx][1],
          anchorStringIdx: sIdx,
          backwardShapeId: modeCfg.backward,
          forwardShapeId: modeCfg.forward,
          backwardBox: pb,
          forwardBox: pf,
          minF: pb.minF,
          maxF: pf.maxF,
        });
      }
    });
  });

  connected.sort((a, b) => a.minF - b.minF);
  return connected;
}

export function getSelectedShapePlacementForState(state: PentaState, shapeId: ShapeId): ShapePlacement | null {
  const placements = getCompleteShapePlacementsForState(state, shapeId);
  if (placements.length === 0) return null;
  const idx = Math.min(state.octaveIndex, placements.length - 1);
  return placements[idx];
}

export function getSelectedConnectedPlacementForState(state: PentaState): ConnectedAnchorPlacement | null {
  const placements = getConnectedAnchorPlacementsForState(state);
  if (placements.length === 0) return null;
  const idx = Math.min(state.octaveIndex, placements.length - 1);
  return placements[idx];
}

export function getShapeNotesForState(state: PentaState, shapeId: string): PentaNote[] {
  const { minorRoot } = getRootsForState(state);
  const baseR6 = (minorRoot - 4 + 12) % 12;
  const result: PentaNote[] = [];

  if (state.anchor === "geom") {
    const resolvedList = getResolvedGeometricCellsForState(state);
    const seen = new Set<string>();
    resolvedList.forEach((resolved) => {
      resolved.activeInstances.forEach((inst, instIdx) => {
        inst.vertices.forEach((pt) => {
          const key = `${pt.stringIdx}-${pt.fret}`;
          if (seen.has(key)) return;
          seen.add(key);
          const pc = (STRINGS[pt.stringIdx].pc + pt.fret) % 12;
          const info = getIntervalInfoForState(state, pc, true);
          result.push({
            stringIdx: pt.stringIdx,
            fret: pt.fret,
            pc,
            midi: STRINGS[pt.stringIdx].midi + pt.fret,
            ...info,
            shapeTag: "geom",
            boxRole: instIdx % 2 === 0 ? "primary" : "backward",
          });
        });
        if (state.blueNote) {
          inst.passBoxes.forEach((pb) => {
            const key = `${pb.stringIdx}-${pb.fret}`;
            if (seen.has(key)) return;
            seen.add(key);
            const pc = (STRINGS[pb.stringIdx].pc + pb.fret) % 12;
            const info = getIntervalInfoForState(state, pc, true);
            result.push({
              stringIdx: pb.stringIdx,
              fret: pb.fret,
              pc,
              midi: STRINGS[pb.stringIdx].midi + pb.fret,
              ...info,
              shapeTag: "geom",
              boxRole: "primary",
            });
          });
        }
      });
    });
    return result;
  }

  if (shapeId === "all") {
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= MAX_FRET; f++) {
        const pc = (STRINGS[s].pc + f) % 12;
        const info = getIntervalInfoForState(state, pc);
        if (info.inScale) {
          result.push({
            stringIdx: s,
            fret: f,
            pc,
            midi: STRINGS[s].midi + f,
            ...info,
            shapeTag: "all",
            boxRole: "primary",
          });
        }
      }
    }
    return result;
  }

  if (shapeId === "diag") {
    const startFret = baseR6 >= 2 ? baseR6 - 2 : baseR6;
    const diagOffsets = [
      [startFret + 7, startFret + 9],
      [startFret + 5, startFret + 7, startFret + 10],
      [startFret + 4, startFret + 6],
      [startFret + 2, startFret + 4, startFret + 7],
      [startFret + 2, startFret + 4],
      [startFret, startFret + 2],
    ];
    for (let s = 0; s < 6; s++) {
      const validFrets = diagOffsets[s].filter((f) => f >= 0 && f <= MAX_FRET);
      if (validFrets.length === 0) continue;
      const minF = Math.min(...validFrets);
      const maxF = Math.max(...validFrets);
      for (let f = minF; f <= maxF; f++) {
        const pc = (STRINGS[s].pc + f) % 12;
        const info = getIntervalInfoForState(state, pc);
        if (info.inScale) {
          result.push({
            stringIdx: s,
            fret: f,
            pc,
            midi: STRINGS[s].midi + f,
            ...info,
            shapeTag: "diag",
            boxRole: "primary",
          });
        }
      }
    }
    return result;
  }

  if (shapeId === "anchor_both") {
    const conn = getSelectedConnectedPlacementForState(state);
    if (!conn) return result;
    const seen = new Set<string>();

    for (let s = 0; s < 6; s++) {
      const [bLow, bHigh] = conn.backwardBox.fretsPerString[s];
      const [fLow, fHigh] = conn.forwardBox.fretsPerString[s];
      for (let f = conn.minF; f <= conn.maxF; f++) {
        const key = `${s}-${f}`;
        if (seen.has(key)) continue;
        const pc = (STRINGS[s].pc + f) % 12;
        const info = getIntervalInfoForState(state, pc);
        if (!info.inScale) continue;

        const inForward = f >= fLow && f <= fHigh;
        const inBackward = f >= bLow && f <= bHigh;
        if (inForward || inBackward || info.isBlue) {
          seen.add(key);
          const isPivot = s === conn.anchorStringIdx && f === conn.pivotFret;
          const boxRole = inForward ? "forward" : inBackward ? "backward" : "forward";
          result.push({
            stringIdx: s,
            fret: f,
            pc,
            midi: STRINGS[s].midi + f,
            ...info,
            shapeTag: "anchor_both",
            boxRole,
            isPivot,
          });
        }
      }
    }
    return result;
  }

  if (!isShapeId(shapeId)) return result;
  const placement = getSelectedShapePlacementForState(state, shapeId);
  if (!placement) return result;
  const anchorCfg = getAnchorConfig(state.anchor);
  const anchorStringIdx = anchorCfg ? anchorCfg.stringIdx : -1;

  for (let s = 0; s < 6; s++) {
    const [fLow, fHigh] = placement.fretsPerString[s];
    for (let f = placement.minF; f <= placement.maxF; f++) {
      const pc = (STRINGS[s].pc + f) % 12;
      const info = getIntervalInfoForState(state, pc);
      if (!info.inScale) continue;
      const isInsideStringPair = f >= fLow && f <= fHigh;
      if (isInsideStringPair || info.isBlue) {
        const isPivot = s === anchorStringIdx && info.isRoot;
        result.push({
          stringIdx: s,
          fret: f,
          pc,
          midi: STRINGS[s].midi + f,
          ...info,
          shapeTag: shapeId,
          boxRole: "primary",
          isPivot,
        });
      }
    }
  }

  return result;
}
