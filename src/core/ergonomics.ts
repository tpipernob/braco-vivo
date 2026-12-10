import { MAX_FRET } from "./music-theory";

export interface FretPoint {
  stringIdx: number;
  fret: number;
}

export interface BarreSpan {
  finger: 1 | 2 | 3 | 4;
  fret: number;
  fromString: number; // corda mais grave (maior stringIdx, ex.: 5 = E grave)
  toString: number;   // corda mais aguda (menor stringIdx, ex.: 0 = e aguda)
  strings: number[];  // índices das cordas pressionadas por este dedo
}

export interface ErgonomicSolution {
  playable: true;
  fingersByString: Record<number, string>;
  barres: BarreSpan[];
  cost: number;
}

export interface RepairableNote extends FretPoint {
  pc: number;
  interval: number;
  isBass?: boolean;
}

export interface RepairedVoicingResult {
  points: RepairableNote[];
  solution: ErgonomicSolution;
  wasRepaired: boolean;
}

type FingerNum = 1 | 2 | 3 | 4;
const FINGERS: readonly FingerNum[] = [1, 2, 3, 4];

/**
 * Verifica se uma pestana na casa `barreFret` cobrindo as cordas entre
 * `minStr` (mais aguda) e `maxStr` (mais grave) é livre de obstruções:
 * nenhuma corda ativa no intervalo [minStr, maxStr] pode soar em casa < barreFret
 * (nem corda solta 0 nem casa pressionada anterior).
 */
function hasBarreObstruction(
  fretByString: Map<number, number>,
  minStr: number,
  maxStr: number,
  barreFret: number
): boolean {
  for (let s = minStr; s <= maxStr; s++) {
    const activeFret = fretByString.get(s);
    if (activeFret !== undefined && activeFret < barreFret) {
      return true;
    }
  }
  return false;
}

/**
 * Resolvedor CSP com backtracking para digitação real de mão esquerda (dedos 1–4 + 0 solta).
 * Garante:
 * - No máximo 4 dedos independentes (1–4)
 * - Pestana real apenas sem obstrução de corda solta ou casa menor intermediária
 * - Pestana principal com dedo 1 em minFret; meia-pestana auxiliar somente com dedo 3
 *   em 2–3 cordas estritamente adjacentes e abertura <= 2 casas
 * - Dedos 2 e 4 nunca fazem pestana
 * - Ordem monotônica de casas (f_a < f_b => fret_a <= fret_b) e estiramento realista
 */
export function solveChordFingering(points: readonly FretPoint[]): ErgonomicSolution | null {
  const dedup = new Map<number, number>();
  for (const pt of points) {
    if (pt.fret < 0 || pt.fret > MAX_FRET) return null;
    if (!dedup.has(pt.stringIdx)) {
      dedup.set(pt.stringIdx, pt.fret);
    }
  }

  const fingersByStringBase: Record<number, string> = {};
  const pressed: FretPoint[] = [];

  for (const [stringIdx, fret] of dedup.entries()) {
    if (fret === 0) {
      fingersByStringBase[stringIdx] = "0";
    } else {
      pressed.push({ stringIdx, fret });
    }
  }

  if (pressed.length === 0) {
    return {
      playable: true,
      fingersByString: fingersByStringBase,
      barres: [],
      cost: 0,
    };
  }

  const frets = pressed.map((p) => p.fret);
  const minF = Math.min(...frets);
  const maxF = Math.max(...frets);
  const span = maxF - minF;
  if (span > 4) return null;

  // Ordenação determinística: menor casa -> maior casa; corda mais grave (5) -> mais aguda (0)
  pressed.sort((a, b) => a.fret - b.fret || b.stringIdx - a.stringIdx);

  const maxAdjStretch = minF >= 7 ? 3 : 2;
  const groups: Record<FingerNum, FretPoint[]> = { 1: [], 2: [], 3: [], 4: [] };

  let bestSolution: ErgonomicSolution | null = null;

  const evaluateLeaf = (): void => {
    // Validações globais de pestanas no nó folha
    const barres: BarreSpan[] = [];
    const f1 = groups[1];
    const f3 = groups[3];
    const f4 = groups[4];

    // Se dedo 1 faz pestana em minF, nenhum outro dedo deve ocupar a mesma casa minF
    if (f1.length >= 2) {
      for (const otherF of [2, 3, 4] as const) {
        if (groups[otherF].length > 0 && groups[otherF][0].fret === f1[0].fret) {
          return;
        }
      }
    }

    // Se dedo 3 faz meia-pestana, verificar adjacência estrita e ausência de cruzamento com dedo 4
    if (f3.length >= 2) {
      const strs3 = f3.map((p) => p.stringIdx);
      const minStr3 = Math.min(...strs3);
      const maxStr3 = Math.max(...strs3);
      if (f3.length > 3 || maxStr3 - minStr3 !== f3.length - 1) return;
      if (f4.length > 0 && f4[0].fret === f3[0].fret && f4[0].stringIdx > maxStr3) {
        return;
      }
    }

    for (const f of FINGERS) {
      const grp = groups[f];
      if (grp.length >= 2) {
        const strs = grp.map((p) => p.stringIdx).sort((a, b) => b - a);
        const fromString = strs[0];
        const toString = strs[strs.length - 1];
        const barreFret = grp[0].fret;
        if (hasBarreObstruction(dedup, toString, fromString, barreFret)) {
          return;
        }
        barres.push({
          finger: f,
          fret: barreFret,
          fromString,
          toString,
          strings: strs,
        });
      }
    }

    // Cálculo de custo biomecânico (menor = mais confortável e natural)
    let cost = span * (minF <= 4 ? 0.55 : 0.35);

    for (const b of barres) {
      const width = b.fromString - b.toString;
      if (b.finger === 1) {
        cost += 1.4 + 0.25 * width;
      } else {
        cost += 2.2 + 0.3 * width;
      }
    }

    // Preferência natural 1 dedo por casa + empilhamento limpo de cordas na mesma casa
    for (const f of FINGERS) {
      const grp = groups[f];
      if (grp.length === 0) continue;
      const fret = grp[0].fret;
      cost += 0.15 * Math.abs(f - 1 - (fret - minF));
      if (f === 4) cost += 0.2;
    }

    for (let i = 0; i < FINGERS.length; i++) {
      const fa = FINGERS[i];
      const ga = groups[fa];
      if (ga.length === 0) continue;
      for (let j = i + 1; j < FINGERS.length; j++) {
        const fb = FINGERS[j];
        const gb = groups[fb];
        if (gb.length === 0) continue;
        const fretA = ga[0].fret;
        const fretB = gb[0].fret;
        const fDiff = fb - fa;
        const dist = fretB - fretA;
        if (fDiff === 1 && dist >= 2) {
          cost += dist === 2 ? 0.45 : 1.3;
        }
        // Na mesma casa, prefere dedo menor na corda mais grave (ex.: A2=1, D2=2, G2=3)
        if (fretA === fretB && ga[0].stringIdx < gb[0].stringIdx) {
          cost += 0.35;
        }
      }
    }

    if (bestSolution === null || cost < bestSolution.cost - 1e-9) {
      const fingersByString: Record<number, string> = { ...fingersByStringBase };
      for (const f of FINGERS) {
        for (const pt of groups[f]) {
          fingersByString[pt.stringIdx] = String(f);
        }
      }
      bestSolution = {
        playable: true,
        fingersByString,
        barres,
        cost: Number(cost.toFixed(3)),
      };
    }
  };

  const backtrack = (idx: number): void => {
    if (idx === pressed.length) {
      evaluateLeaf();
      return;
    }

    const pt = pressed[idx];

    for (const f of FINGERS) {
      const grp = groups[f];

      if (grp.length === 0) {
        // Monotonicidade de casas e estiramento entre dedos distintos
        let ok = true;
        for (const otherF of FINGERS) {
          const otherGrp = groups[otherF];
          if (otherGrp.length === 0) continue;
          const otherFret = otherGrp[0].fret;
          if (otherF < f && otherFret > pt.fret) {
            ok = false;
            break;
          }
          if (otherF > f && pt.fret > otherFret) {
            ok = false;
            break;
          }
          const fDiff = Math.abs(f - otherF);
          const fretDiff = Math.abs(pt.fret - otherFret);
          if (fDiff === 1 && fretDiff > maxAdjStretch) {
            ok = false;
            break;
          }
          if (fDiff === 2 && fretDiff > 3) {
            ok = false;
            break;
          }
          if (fDiff === 3 && fretDiff > 4) {
            ok = false;
            break;
          }
        }
        if (!ok) continue;

        grp.push(pt);
        backtrack(idx + 1);
        grp.pop();
      } else {
        // Reuso do mesmo dedo = pestana
        if (grp[0].fret !== pt.fret) continue;
        if (f === 2 || f === 4) continue;
        if (f === 1 && pt.fret !== minF) continue;
        if (f === 3) {
          if (span > 2 || grp.length >= 3) continue;
          const lastStr = grp[grp.length - 1].stringIdx;
          if (lastStr - pt.stringIdx !== 1) continue;
        }

        const minStr = Math.min(...grp.map((p) => p.stringIdx), pt.stringIdx);
        const maxStr = Math.max(...grp.map((p) => p.stringIdx), pt.stringIdx);
        if (hasBarreObstruction(dedup, minStr, maxStr, pt.fret)) continue;

        grp.push(pt);
        backtrack(idx + 1);
        grp.pop();
      }
    }
  };

  backtrack(0);
  return bestSolution;
}

function scoreSubsetHarmonicCompleteness(
  subset: readonly RepairableNote[],
  solution: ErgonomicSolution,
  lowestStringIdx: number,
  explicitBassStringIdx: number | null
): number {
  let score = 0;

  if (explicitBassStringIdx !== null && subset.some((n) => n.stringIdx === explicitBassStringIdx)) {
    score += 1000;
  } else if (subset.some((n) => n.stringIdx === lowestStringIdx)) {
    score += 120;
  }

  const intervals = new Set(subset.map((n) => n.interval));
  if (intervals.has(0)) score += 45; // tônica
  if (intervals.has(3) || intervals.has(4)) score += 50; // terça
  if (intervals.has(5)) score += 40; // quarta (sus4)
  if (intervals.has(2)) score += 35; // nona / sus2
  if (intervals.has(10) || intervals.has(11)) score += 38; // sétima
  if (intervals.has(6)) score += 38; // quinta diminuta
  if (intervals.has(7)) score += 16; // quinta justa

  score += subset.length * 6;
  score -= solution.cost * 1.5;

  return score;
}

/**
 * Repara determinísticamente um conjunto de notas inviável removendo notas dobradas/menos
 * essenciais (preservando baixo, terça e cor/extensão) até encontrar uma digitação 100%
 * aprovada pelo solver ergonômico.
 */
export function repairChordVoicing(
  notes: readonly RepairableNote[],
  minNotes = 3
): RepairedVoicingResult | null {
  const initialSol = solveChordFingering(notes);
  if (initialSol) {
    return {
      points: [...notes],
      solution: initialSol,
      wasRepaired: false,
    };
  }

  if (notes.length <= minNotes) return null;

  const lowestStringIdx = Math.max(...notes.map((n) => n.stringIdx));
  const explicitBassNote = notes.find((n) => n.isBass);
  const explicitBassStringIdx = explicitBassNote ? explicitBassNote.stringIdx : null;

  const n = notes.length;
  const maxMask = 1 << n;
  let bestResult: RepairedVoicingResult | null = null;
  let bestScore = -Infinity;

  for (let mask = maxMask - 1; mask >= 1; mask--) {
    const subset: RepairableNote[] = [];
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) subset.push(notes[i]);
    }
    if (subset.length < minNotes || subset.length === n) continue;

    // Quando há baixo explícito (slash chord), o baixo deve permanecer como nota mais grave
    if (explicitBassStringIdx !== null) {
      const hasBass = subset.some((pt) => pt.stringIdx === explicitBassStringIdx);
      if (!hasBass) continue;
    }

    const sol = solveChordFingering(subset);
    if (!sol) continue;

    const score = scoreSubsetHarmonicCompleteness(
      subset,
      sol,
      lowestStringIdx,
      explicitBassStringIdx
    );

    if (score > bestScore) {
      bestScore = score;
      bestResult = {
        points: subset,
        solution: sol,
        wasRepaired: true,
      };
    }
  }

  return bestResult;
}

export interface VerticalBarreRenderContext {
  svgEl: SVGSVGElement;
  barres: readonly BarreSpan[];
  baseFret: number;
  span: number;
  isMini: boolean;
  getColX: (stringIdx: number) => number;
  getRowY: (relFret: number) => number;
}

/**
 * Renderiza cápsula visual discreta de pestana real nos diagramas verticais SVG
 * (camada abaixo dos círculos de notas, sem cobrir rótulos nem cordas soltas).
 */
export function renderVerticalBarreSvg(ctx: VerticalBarreRenderContext): void {
  const { svgEl, barres, baseFret, span, isMini, getColX, getRowY } = ctx;
  if (!barres || barres.length === 0) return;

  const barH = isMini ? 11 : 14;
  const extraPad = isMini ? 9 : 11;

  for (const barre of barres) {
    const relFret = barre.fret - baseFret;
    if (relFret < 0 || relFret >= span) continue;

    const xLeft = getColX(barre.fromString);
    const xRight = getColX(barre.toString);
    const cy = getRowY(relFret);

    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("class", "barre-bar");
    rect.setAttribute("data-barre-finger", String(barre.finger));
    rect.setAttribute("data-barre-fret", String(barre.fret));
    rect.setAttribute("x", String(Math.min(xLeft, xRight) - extraPad));
    rect.setAttribute("y", String(cy - barH / 2));
    rect.setAttribute("width", String(Math.abs(xRight - xLeft) + extraPad * 2));
    rect.setAttribute("height", String(barH));
    rect.setAttribute("rx", String(barH / 2));
    rect.setAttribute("fill", "var(--diagram-barre-fill)");
    rect.setAttribute("stroke", "var(--diagram-barre-stroke)");
    rect.setAttribute("stroke-width", isMini ? "1.2" : "1.5");
    svgEl.appendChild(rect);
  }
}
