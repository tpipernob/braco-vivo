import type { ScaleMode } from "../../core/types";

export type ShapeId = "1" | "2" | "3" | "4" | "5";
export type AnchorMode = "all" | "A" | "geom";
export type AnchorRole = "forward" | "backward" | "both";
export type LabelMode = "intervals" | "degrees" | "notes";
export type PatternType = "seq3" | "seq4" | "skip";

export interface ShapeDef {
  name: string;
  offsets: [number, number][];
  minorRoots: string;
  majorRoots: string;
  tip: string;
}

export interface AnchorModeConfig {
  forward: ShapeId;
  forwardLabel: string;
  backward: ShapeId;
  backwardLabel: string;
  bothLabel: string;
}

export interface AnchorMapEntry {
  stringIdx: number;
  stringLabel: string;
  minor: AnchorModeConfig;
  major: AnchorModeConfig;
}

export interface GeometricCellDef {
  shortLabel: string;
  miniLabel: string;
  name: string;
  artists: string;
  color: string;
  fillColor: string;
  closed: boolean;
  maxSpan: number;
  defaultString: number;
  template: [number, number][];
  passTemplate?: [number, number][];
  showChromaticDot?: boolean;
  tip: string;
}

export interface PentaState {
  key: number;
  mode: ScaleMode;
  anchor: AnchorMode;
  anchorRole: AnchorRole;
  shape: string;
  geomId: string;
  geomIds: string[];
  wholeNeck: boolean;
  labelMode: LabelMode;
  blueNote: boolean;
  ghostMap: boolean;
  octaveIndex: number;
  bpm: number;
  patternType: PatternType;
  pentaMute: boolean;
}

export const SHAPE_OFFSETS: Record<ShapeId, ShapeDef> = {
  "1": {
    name: "Shape 1 (Modelo Em / G)",
    offsets: [[0, 3], [0, 3], [0, 2], [0, 2], [0, 2], [0, 3]],
    minorRoots: "6ª corda (E), 4ª corda (D) e 1ª corda (e)",
    majorRoots: "6ª corda (E), 3ª corda (G) e 1ª corda (e)",
    tip: "Box principal para solos e bends de 1 tom na 3ª e 2ª cordas. No modo maior, repouse na 3ª corda (dedo 1)."
  },
  "2": {
    name: "Shape 2 (Modelo Dm / E)",
    offsets: [[3, 5], [3, 5], [2, 4], [2, 5], [2, 5], [3, 5]],
    minorRoots: "4ª corda (D) e 2ª corda (B)",
    majorRoots: "6ª corda (E), 4ª corda (D) e 1ª corda (e)",
    tip: "Conhecido como 'Box B.B. King'. Excelente para fraseados melódicos e pentatônica maior com tônica na 6ª corda."
  },
  "3": {
    name: "Shape 3 (Modelo Cm / D)",
    offsets: [[5, 7], [5, 8], [4, 7], [5, 7], [5, 7], [5, 7]],
    minorRoots: "5ª corda (A — ponta direita) e 2ª corda (B)",
    majorRoots: "4ª corda (D) e 2ª corda (B)",
    tip: "Com tônica na corda A (dedo 3 ou 4), expande o desenho para trás e conecta com a tônica na 2ª corda (B)."
  },
  "4": {
    name: "Shape 4 (Modelo Am / C)",
    offsets: [[7, 10], [8, 10], [7, 9], [7, 9], [7, 10], [7, 10]],
    minorRoots: "5ª corda (A — ponta esquerda) e 3ª corda (G)",
    majorRoots: "5ª corda (A — ponta direita) e 2ª corda (B)",
    tip: "Desenho principal quando a tônica menor está na corda A (dedo 1), expandindo para frente com oitava na 3ª corda."
  },
  "5": {
    name: "Shape 5 (Modelo Gm / A)",
    offsets: [[10, 12], [10, 13], [9, 12], [9, 12], [10, 12], [10, 12]],
    minorRoots: "6ª corda (E), 3ª corda (G) e 1ª corda (e)",
    majorRoots: "5ª corda (A — ponta esquerda) e 3ª corda (G)",
    tip: "Na pentatônica maior com tônica na corda A, inicia na 5ª corda (dedo 2) e avança para a 3ª corda."
  }
};

export const ANCHOR_MAP: Record<"A", AnchorMapEntry> = {
  "A": {
    stringIdx: 4,
    stringLabel: "Corda A (5ª corda)",
    minor: {
      forward: "4",
      forwardLabel: "Shape 4 (Modelo Am) • Tônica à Esquerda (Avança)",
      backward: "3",
      backwardLabel: "Shape 3 (Modelo Cm) • Tônica à Direita (Recua)",
      bothLabel: "Ambos Conectados (Pivô na Corda A)"
    },
    major: {
      forward: "5",
      forwardLabel: "Shape 5 (Modelo A) • Tônica à Esquerda (Avança)",
      backward: "4",
      backwardLabel: "Shape 4 (Modelo C) • Tônica à Direita (Recua)",
      bothLabel: "Ambos Conectados (Pivô na Corda A)"
    }
  }
};

export const GEOMETRIC_CELLS: Record<string, GeometricCellDef> = {
  "trapezoid": {
    shortLabel: "1. Trapézio de Riff (1–b3–4–5)",
    miniLabel: "Trapézio",
    name: "Trapézio de Riff (1 – b3 – 4 – 5)",
    artists: "Jimmy Page, Jimi Hendrix, Stevie Ray Vaughan, Dweezil Zappa",
    color: "#22c55e",
    fillColor: "rgba(34, 197, 94, 0.13)",
    closed: true,
    maxSpan: 4,
    defaultString: 5,
    template: [[0, 0], [0, 3], [-1, 7], [-1, 5]],
    passTemplate: [[-1, 6]],
    tip: "Polígono clássico de riffs (ex.: Black Dog / Heartbreaker). O bloco cinza marca a Blue Note (b5). Combine com outros padrões ou ative 'Aplicar em Todo o Braço' para visualizar as conexões."
  },
  "house": {
    shortLabel: '2. A "Casinha" (House Pattern)',
    miniLabel: 'Casinha',
    name: 'A "Casinha" (House Pattern — Pentágono de 5 Notas)',
    artists: "Albert King, B.B. King, Eric Clapton",
    color: "#38bdf8",
    fillColor: "rgba(56, 189, 248, 0.13)",
    closed: true,
    maxSpan: 4,
    defaultString: 2,
    template: [[0, 7], [-1, 10], [-2, 3], [-2, 5], [-1, 0]],
    passTemplate: [[0, 6]],
    tip: "Une o quadrado agudo ao vértice da 3ª corda (5), formando uma 'casinha' na fronteira entre os Shapes 1 e 2. Permite fraseados vocais sem deslocar a mão."
  },
  "albert_king": {
    shortLabel: "3. Quadrado de Albert King",
    miniLabel: "Albert King",
    name: "Quadrado de Albert King (Albert King Box)",
    artists: "Albert King, Stevie Ray Vaughan, David Gilmour, Gary Moore",
    color: "#f43f5e",
    fillColor: "rgba(244, 63, 94, 0.13)",
    closed: true,
    maxSpan: 4,
    defaultString: 1,
    template: [[0, 10], [-1, 3], [-1, 5], [0, 0]],
    passTemplate: [],
    tip: "Quadrado perfeito (b7, 1, b3, 4). Território favorito de Gilmour e SRV para bends de 1 tom e 1,5 tom resolvendo na tônica."
  },
  "triad_hybrid": {
    shortLabel: "4. Triângulo Híbrido (Tríade)",
    miniLabel: "Triângulo Híbrido",
    name: "Triângulo Híbrido (Tríade + Extensões da Penta)",
    artists: "David Gilmour, John Frusciante",
    color: "#a855f7",
    fillColor: "rgba(168, 85, 247, 0.13)",
    closed: true,
    maxSpan: 4,
    defaultString: 3,
    template: [[0, 0], [-1, 3], [-2, 7], [-2, 10], [-1, 5]],
    passTemplate: [[-1, 6]],
    tip: "Ancora o triângulo fechado da tríade menor (1, b3, 5) e usa os vértices externos (4 e b7) apenas como tensão melódica."
  },
  "zigzag_root": {
    shortLabel: "5. Zigue-Zague Tônica-Terça (5–b7–1–b3)",
    miniLabel: "Zigue-Zague",
    name: "Zigue-Zague Tônica-Terça (5 – b7 – 1 – b3)",
    artists: "Stevie Ray Vaughan, Jimi Hendrix, John Mayer",
    color: "#eab308",
    fillColor: "none",
    closed: false,
    maxSpan: 4,
    defaultString: 4,
    template: [[0, 7], [-1, 10], [-1, 0], [-2, 3]],
    passTemplate: [[-1, 0]],
    tip: "Conecta a 5ª justa na corda grave à 7ª menor, repousa na tônica (bloco destaque) e salta para a 3ª menor na corda seguinte."
  },
  "bluenote_ext": {
    shortLabel: "6. Extensão Blue Note (1–b3–4–b5–5)",
    miniLabel: "Ext. Blue Note",
    name: "Extensão Horizontal Blue Note (1 – b3 – 4 – b5 – 5)",
    artists: "Eric Clapton, Gary Moore, Joe Bonamassa",
    color: "#06b6d4",
    fillColor: "none",
    closed: false,
    maxSpan: 5,
    defaultString: 3,
    template: [[0, 0], [-1, 3], [-1, 5], [-1, 7]],
    passTemplate: [[0, 0], [-1, 6]],
    showChromaticDot: true,
    tip: "Parte da tônica, sobe pela 3ª menor e desliza horizontalmente pela Blue Note (#4/b5) até a 5ª justa, conectando o Shape 1 ao Shape 2."
  },
  "upper_box": {
    shortLabel: "7. Retângulo Agudo Shape 1 (b7–5–1–b3)",
    miniLabel: "Retângulo Agudo",
    name: "Retângulo Superior do Shape 1 (b7 – 5 – 1 – b3)",
    artists: "Jimmy Page, Angus Young, Slash",
    color: "#f97316",
    fillColor: "none",
    closed: false,
    maxSpan: 4,
    defaultString: 1,
    template: [[0, 10], [0, 7], [-1, 0], [-1, 3]],
    passTemplate: [[0, 10]],
    tip: "Isola as 4 notas superiores do Shape 1 (partindo do b7 em destaque até a 5ª, tônica e 3ª menor). Excelente para licks rápidos."
  }
};

export const SHAPE_COLORS: Record<string, string> = {
  "1": "#38bdf8",
  "2": "#34d399",
  "3": "#a78bfa",
  "4": "#fb923c",
  "5": "#f472b6"
};
