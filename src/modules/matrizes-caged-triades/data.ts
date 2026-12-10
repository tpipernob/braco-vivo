import type { ScaleMode } from "../../core/types";

export type MatrixTypeId = "am_c" | "em_g" | "dm_f" | "cm_eb" | "gm_bb";
export type TriadSetId = "high" | "mid" | "low" | "spread";
export type McSubMode = "matrix" | "triads";
export type McViewMode = "single" | "grid";
export type McDotLabel = "finger" | "degree" | "note";
export type McPlayFeel = "arp" | "strum";

export interface MatrixBaseDot {
  s: number;
  rel: number;
  finger: string;
  role: "minor_root" | "major_root" | "scale";
}

export interface MatrixChordVariant {
  suffix: string;
  label: string;
  dots: [number, number][];
  tip: string;
}

export interface MatrixDef {
  name: string;
  refStr: number;
  refOffset: number;
  mutedStrings: number[];
  dots: MatrixBaseDot[];
  majorChords: MatrixChordVariant[][];
}

export interface SongPreset {
  name: string;
  indices: number[];
  desc: string;
}

export interface TriadStringSetDef {
  name: string;
  strings: [number, number, number];
  defaultMuted: number[];
  spread: boolean;
  tip: string;
}

export interface McState {
  key: number;
  mode: ScaleMode;
  subMode: McSubMode;
  matrixType: MatrixTypeId;
  viewMode: McViewMode;
  selectedCard: "base" | number;
  variantByDeg: number[];
  dotLabel: McDotLabel;
  muteEnabled: boolean;
  triadSet: TriadSetId;
  triadDegIdx: number;
  triadInvIdx: number;
  playFeel: McPlayFeel;
  bpm: number;
  songSeq: number[];
  activePresetIdx: number;
}

export const MATRIX_DEFS: Record<MatrixTypeId, MatrixDef> = {
  "am_c": {
    name: "Matriz 1: Modelo Am / C (5 Cordas)",
    refStr: 4, refOffset: 0, mutedStrings: [5],
    dots: [{"s": 4, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 3, "rel": 0, "finger": "1", "role": "scale"}, {"s": 2, "rel": 0, "finger": "1", "role": "scale"}, {"s": 1, "rel": 0, "finger": "1", "role": "scale"}, {"s": 0, "rel": 0, "finger": "1", "role": "scale"}, {"s": 1, "rel": 1, "finger": "2", "role": "major_root"}, {"s": 0, "rel": 1, "finger": "2", "role": "scale"}, {"s": 4, "rel": 2, "finger": "3", "role": "scale"}, {"s": 3, "rel": 2, "finger": "3", "role": "scale"}, {"s": 2, "rel": 2, "finger": "3", "role": "minor_root"}, {"s": 4, "rel": 3, "finger": "4", "role": "major_root"}, {"s": 3, "rel": 3, "finger": "4", "role": "scale"}, {"s": 1, "rel": 3, "finger": "4", "role": "scale"}, {"s": 0, "rel": 3, "finger": "4", "role": "scale"}],
    majorChords: [
      [
        {"suffix": "", "label": "Tríade Maior (D3·G1·B2·e1)", "dots": [[3, 2], [2, 0], [1, 1], [0, 0]], "tip": "Voicing limpo nas 4 cordas agudas (dedos 3, 1, 2 e 1)."},
        {"suffix": "add9", "label": "Maior add9 (D3·G1·B4·e1)", "dots": [[3, 2], [2, 0], [1, 3], [0, 0]], "tip": "Adiciona a nona com o dedo 4 na corda B."},
        {"suffix": "maj7", "label": "Maior 7M (A4·D3·G1·B1)", "dots": [[4, 3], [3, 2], [2, 0], [1, 0]], "tip": "Shape Cmaj7 com tônica no dedo 4 (corda A) e 7ª maior na corda B."},
        {"suffix": "maj9", "label": "Maior 7M/9 (A4·D3·G1·B4)", "dots": [[4, 3], [3, 2], [2, 0], [1, 3]], "tip": "Combina 7ª maior na corda A/B com 9ª no topo."},
        {"suffix": "6/9", "label": "Maior 6/9 (D3·G3·B2·e1)", "dots": [[3, 2], [2, 2], [1, 1], [0, 0]], "tip": "Dobra a sexta na 3ª corda mantendo o brilho melódico."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (D1·G3·B2·e2)", "dots": [[3, 0], [2, 2], [1, 1], [0, 1]], "tip": "Menor com 7ª nas 4 cordas agudas."},
        {"suffix": "m11", "label": "Menor 11 (D1·G3·B2·e1)", "dots": [[3, 0], [2, 2], [1, 1], [0, 0]], "tip": "Abre a 1ª corda para a 11ª/9ª melódica."},
        {"suffix": "sus2", "label": "Suspenso / Quartal (D1·G3·B4)", "dots": [[3, 0], [2, 2], [1, 3]], "tip": "Voicing quartal aberto sem terça."},
        {"suffix": "m", "label": "Tríade Menor (D1·G3·B4·e2)", "dots": [[3, 0], [2, 2], [1, 3], [0, 1]], "tip": "Tríade menor completa na região."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (D3·G1·B1·e1)", "dots": [[3, 2], [2, 0], [1, 0], [0, 0]], "tip": "Pestana com dedo 1 + dedo 3 na corda D."},
        {"suffix": "m", "label": "Tríade Menor (D3·G1·B1·e4)", "dots": [[3, 2], [2, 0], [1, 0], [0, 3]], "tip": "Fecha a 1ª corda com dedo 4."},
        {"suffix": "m7(11)", "label": "Menor 7(11) (A3·D1·G1·B2)", "dots": [[4, 2], [3, 0], [2, 0], [1, 1]], "tip": "Desce para a 5ª corda (dedo 3) com 11ª na corda B."},
        {"suffix": "m9", "label": "Menor 9 (D3·G3·B1·e4)", "dots": [[3, 2], [2, 2], [1, 0], [0, 3]], "tip": "Colorido menor com nona."}
      ],
      [
        {"suffix": "maj9", "label": "Maior 7M/9 (D4·G1·B2·e1)", "dots": [[3, 3], [2, 0], [1, 1], [0, 0]], "tip": "Dedo 4 na corda D mantendo G1, B2 e e1."},
        {"suffix": "", "label": "Tríade Maior (D4·G3·B2·e2)", "dots": [[3, 3], [2, 2], [1, 1], [0, 1]], "tip": "Tríade maior clássica na caixa."},
        {"suffix": "add9", "label": "Maior add9 (D4·G1·B2·e4)", "dots": [[3, 3], [2, 0], [1, 1], [0, 3]], "tip": "Adiciona a nona na 1ª corda com dedo 4."},
        {"suffix": "maj7", "label": "Maior 7M (A4·D4·G3·B1)", "dots": [[4, 3], [3, 3], [2, 2], [1, 0]], "tip": "Acorde com 7ª maior na 2ª corda."}
      ],
      [
        {"suffix": "", "label": "Tríade 2ª Inv. (D1·G1·B1·e4)", "dots": [[3, 0], [2, 0], [1, 0], [0, 3]], "tip": "Pestana no dedo 1 + dedo 4 na 1ª corda."},
        {"suffix": "sus4", "label": "Dominante Sus4 (D1·G1·B2·e4)", "dots": [[3, 0], [2, 0], [1, 1], [0, 3]], "tip": "Suspensão na 2ª corda (dedo 2) + dedo 4 na 1ª."},
        {"suffix": "sus2", "label": "Dominante Sus2 (D1·G1·B4)", "dots": [[3, 0], [2, 0], [1, 3]], "tip": "Voicing aberto nas cordas D, G e B."},
        {"suffix": "6", "label": "Dominante 6 (D1·G1·B1·e1)", "dots": [[3, 0], [2, 0], [1, 0], [0, 0]], "tip": "Pestana limpa com dedo 1."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (A1·D3·G1·B2)", "dots": [[4, 0], [3, 2], [2, 0], [1, 1]], "tip": "Tônica menor na corda A (dedo 1) com 7ª."},
        {"suffix": "m11", "label": "Menor 11 (A1·D1·G3·B2)", "dots": [[4, 0], [3, 0], [2, 2], [1, 1]], "tip": "Menor 11 com pestana no dedo 1."},
        {"suffix": "m", "label": "Tríade Menor (A1·D3·G3·B2)", "dots": [[4, 0], [3, 2], [2, 2], [1, 1]], "tip": "Shape Am tradicional com pestana."},
        {"suffix": "m9", "label": "Menor 9 (A1·D3·G3·B1)", "dots": [[4, 0], [3, 2], [2, 2], [1, 0]], "tip": "Variação menor com 7ª/9ª na corda B."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (A3·D1·G1·B1)", "dots": [[4, 2], [3, 0], [2, 0], [1, 0]], "tip": "Terça no baixo (dedo 3 na corda A) ligando ao vi."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (A3·D4·G1·B4)", "dots": [[4, 2], [3, 3], [2, 0], [1, 3]], "tip": "Meio-diminuto dentro da matriz."},
        {"suffix": "dim", "label": "Diminuto (A3·D4·G1·B2)", "dots": [[4, 2], [3, 3], [2, 0], [1, 1]], "tip": "Voicing diminuto de passagem."},
        {"suffix": " (V/3ªb)", "label": "Passagem 2 (D1·G1·B1·e2)", "dots": [[3, 0], [2, 0], [1, 0], [0, 1]], "tip": "Inversão na região média/aguda."}
      ]
    ]
  },
  "em_g": {
    name: "Matriz 2: Modelo Em / G (6 Cordas)",
    refStr: 5, refOffset: 0, mutedStrings: [],
    dots: [{"s": 5, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 4, "rel": 0, "finger": "1", "role": "scale"}, {"s": 3, "rel": 0, "finger": "1", "role": "scale"}, {"s": 2, "rel": 0, "finger": "1", "role": "major_root"}, {"s": 1, "rel": 0, "finger": "1", "role": "scale"}, {"s": 0, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 1, "rel": 1, "finger": "2", "role": "scale"}, {"s": 5, "rel": 2, "finger": "3", "role": "scale"}, {"s": 4, "rel": 2, "finger": "3", "role": "scale"}, {"s": 3, "rel": 2, "finger": "3", "role": "minor_root"}, {"s": 2, "rel": 2, "finger": "3", "role": "scale"}, {"s": 0, "rel": 2, "finger": "3", "role": "scale"}, {"s": 5, "rel": 3, "finger": "4", "role": "major_root"}, {"s": 4, "rel": 3, "finger": "4", "role": "scale"}, {"s": 1, "rel": 3, "finger": "4", "role": "scale"}, {"s": 0, "rel": 3, "finger": "4", "role": "major_root"}],
    majorChords: [
      [
        {"suffix": "add9", "label": "Maior add9 (D1·G3·B1·e4)", "dots": [[3, 0], [2, 2], [1, 0], [0, 3]], "tip": "Nona na 3ª corda e tônica no topo."},
        {"suffix": "", "label": "Tríade Shape G (D1·G1·B1·e4)", "dots": [[3, 0], [2, 0], [1, 0], [0, 3]], "tip": "Pestana com dedo 1 + dedo 4 na 1ª corda."},
        {"suffix": "maj7", "label": "Maior 7M (G1·B1·e3)", "dots": [[2, 0], [1, 0], [0, 2]], "tip": "7ª maior na 1ª corda (dedo 3)."},
        {"suffix": "6/9", "label": "Maior 6/9 (D1·G3·B1·e1)", "dots": [[3, 0], [2, 2], [1, 0], [0, 0]], "tip": "Voicing aberto com pestana no dedo 1."}
      ],
      [
        {"suffix": "m9", "label": "Menor 9 (A1·D3·G1·B2)", "dots": [[4, 0], [3, 2], [2, 0], [1, 1]], "tip": "Shape Am7 com nona dentro da caixa."},
        {"suffix": "m", "label": "Tríade Menor (G3·B2·e1)", "dots": [[2, 2], [1, 1], [0, 0]], "tip": "Tríade menor nas 3 primeiras cordas."},
        {"suffix": "m7", "label": "Menor 7 (A1·D1·G3·B2)", "dots": [[4, 0], [3, 0], [2, 2], [1, 1]], "tip": "Menor com 7ª e 11ª."},
        {"suffix": "sus2", "label": "Suspenso (D1·G3·B4)", "dots": [[3, 0], [2, 2], [1, 3]], "tip": "Voicing suspenso aberto."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (A3·D1·G3·B1)", "dots": [[4, 2], [3, 0], [2, 2], [1, 0]], "tip": "Dedo 3 na corda A e G + pestana no dedo 1."},
        {"suffix": "m", "label": "Tríade Menor (A3·D1·B1·e3)", "dots": [[4, 2], [3, 0], [1, 0], [0, 2]], "tip": "Tríade menor aberta."},
        {"suffix": "m11", "label": "Menor 11 (A3·D1·G1·B2)", "dots": [[4, 2], [3, 0], [2, 0], [1, 1]], "tip": "Menor com 11ª na 2ª corda."},
        {"suffix": "m7(b)", "label": "Menor 7 Agudo (G3·B4·e3)", "dots": [[2, 2], [1, 3], [0, 2]], "tip": "Agrupamento agudo com dedos 3, 4 e 3."}
      ],
      [
        {"suffix": "maj7", "label": "Maior 7M (A4·D3·G1·B1)", "dots": [[4, 3], [3, 2], [2, 0], [1, 0]], "tip": "7ª maior aberta na corda B."},
        {"suffix": "", "label": "Tríade Maior (A4·D3·G1·B2)", "dots": [[4, 3], [3, 2], [2, 0], [1, 1]], "tip": "Shape C tradicional dentro da caixa."},
        {"suffix": "add9", "label": "Maior add9 (A4·D3·G3·B2)", "dots": [[4, 3], [3, 2], [2, 2], [1, 1]], "tip": "Maior com nona na 3ª corda."},
        {"suffix": "6", "label": "Maior 6 (D3·G1·B2·e1)", "dots": [[3, 2], [2, 0], [1, 1], [0, 0]], "tip": "1ª inversão nas 4 cordas agudas."}
      ],
      [
        {"suffix": "add9", "label": "Dominante add9 (D1·G3·B4·e1)", "dots": [[3, 0], [2, 2], [1, 3], [0, 0]], "tip": "Dominante com nona no topo."},
        {"suffix": "", "label": "Tríade Maior (D1·G3·B4·e3)", "dots": [[3, 0], [2, 2], [1, 3], [0, 2]], "tip": "Shape D dentro da caixa."},
        {"suffix": "sus4", "label": "Dominante Sus4 (D1·G3·B2·e3)", "dots": [[3, 0], [2, 2], [1, 1], [0, 2]], "tip": "Suspensão melódica na 2ª corda."},
        {"suffix": "sus2", "label": "Dominante Sus2 (D1·G1·B4)", "dots": [[3, 0], [2, 0], [1, 3]], "tip": "Voicing suspenso nas cordas médias."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (E1·D1·G1·B1·e1)", "dots": [[5, 0], [3, 0], [2, 0], [1, 0], [0, 0]], "tip": "Pestana com dedo 1 formando vi menor com 7ª."},
        {"suffix": "m11", "label": "Menor 11 (E1·A1·D1·G1)", "dots": [[5, 0], [4, 0], [3, 0], [2, 0]], "tip": "Voicing grave/médio com 11ª."},
        {"suffix": "m9", "label": "Menor 9 (E1·D3·G1·B1·e3)", "dots": [[5, 0], [3, 2], [2, 0], [1, 0], [0, 2]], "tip": "Menor com nona na 1ª corda."},
        {"suffix": "m", "label": "Tríade Menor (E1·A3·D3)", "dots": [[5, 0], [4, 2], [3, 2]], "tip": "Shape Em tradicional nas 3 cordas graves."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (E3·D1·G3·B4)", "dots": [[5, 2], [3, 0], [2, 2], [1, 3]], "tip": "Terça no baixo (dedo 3 na 6ª corda) indo para o vi."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (E3·A4·D3·G3)", "dots": [[5, 2], [4, 3], [3, 2], [2, 2]], "tip": "Meio-diminuto grave."},
        {"suffix": "dim", "label": "Diminuto (E3·D1·G3·B2)", "dots": [[5, 2], [3, 0], [2, 2], [1, 1]], "tip": "Diminuto de passagem."},
        {"suffix": " (V/3ªb)", "label": "Passagem 2 (E3·D1·G1·B1)", "dots": [[5, 2], [3, 0], [2, 0], [1, 0]], "tip": "Inversão alternativa com baixo na terça."}
      ]
    ]
  },
  "dm_f": {
    name: "Matriz 3: Modelo Dm / F (Aguda — 4 Cordas)",
    refStr: 3, refOffset: 0, mutedStrings: [5, 4],
    dots: [{"s": 3, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 2, "rel": 0, "finger": "1", "role": "scale"}, {"s": 0, "rel": 0, "finger": "1", "role": "scale"}, {"s": 1, "rel": 1, "finger": "2", "role": "scale"}, {"s": 0, "rel": 1, "finger": "2", "role": "major_root"}, {"s": 3, "rel": 2, "finger": "3", "role": "scale"}, {"s": 2, "rel": 2, "finger": "3", "role": "scale"}, {"s": 3, "rel": 3, "finger": "4", "role": "major_root"}, {"s": 2, "rel": 3, "finger": "4", "role": "scale"}, {"s": 1, "rel": 3, "finger": "4", "role": "minor_root"}, {"s": 0, "rel": 3, "finger": "4", "role": "scale"}],
    majorChords: [
      [
        {"suffix": "add9", "label": "Maior add9 (D4·G3·B2·e4)", "dots": [[3, 3], [2, 2], [1, 1], [0, 3]], "tip": "Shape Fadd9 com nona na 1ª corda (dedo 4)."},
        {"suffix": "", "label": "Tríade Shape F (D4·G3·B2·e2)", "dots": [[3, 3], [2, 2], [1, 1], [0, 1]], "tip": "Shape F clássico nas 4 cordas."},
        {"suffix": "maj7", "label": "Maior 7M (D4·G3·B2·e1)", "dots": [[3, 3], [2, 2], [1, 1], [0, 0]], "tip": "7ª maior na 1ª corda (dedo 1)."},
        {"suffix": "", "label": "Tríade Aguda (G3·B2·e2)", "dots": [[2, 2], [1, 1], [0, 1]], "tip": "Tríade maior nas 3 cordas agudas."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (G1·B2·e2)", "dots": [[2, 0], [1, 1], [0, 1]], "tip": "Voicing agudo com 7ª e 11ª."},
        {"suffix": "m", "label": "Tríade Menor (D1·G1·B4·e4)", "dots": [[3, 0], [2, 0], [1, 3], [0, 3]], "tip": "Tríade menor aberta nas 4 cordas."},
        {"suffix": "m11", "label": "Menor 11 (D1·G1·B2·e2)", "dots": [[3, 0], [2, 0], [1, 1], [0, 1]], "tip": "Menor com 11ª e 7ª."},
        {"suffix": "sus2", "label": "Suspenso (G1·B2·e4)", "dots": [[2, 0], [1, 1], [0, 3]], "tip": "Suspensão nas cordas agudas."}
      ],
      [
        {"suffix": "m", "label": "Tríade Menor (G3·B2·e1)", "dots": [[2, 2], [1, 1], [0, 0]], "tip": "Tríade menor fechada nas 3 cordas agudas."},
        {"suffix": "m7", "label": "Menor 7 (D3·G1·B2·e1)", "dots": [[3, 2], [2, 0], [1, 1], [0, 0]], "tip": "Menor com 7ª na região aguda."},
        {"suffix": "m11", "label": "Menor 11 (D3·G1·B4·e1)", "dots": [[3, 2], [2, 0], [1, 3], [0, 0]], "tip": "Menor com 11ª na 2ª corda."},
        {"suffix": "m9", "label": "Menor 9 (G3·B2·e4)", "dots": [[2, 2], [1, 1], [0, 3]], "tip": "Menor com nona na 1ª corda."}
      ],
      [
        {"suffix": "", "label": "Tríade Maior (G4·B4·e2)", "dots": [[2, 3], [1, 3], [0, 1]], "tip": "Tríade maior nas 3 cordas agudas."},
        {"suffix": "maj7", "label": "Maior 7M (G4·B4·e1)", "dots": [[2, 3], [1, 3], [0, 0]], "tip": "7ª maior na 1ª corda (dedo 1)."},
        {"suffix": "add9", "label": "Maior add9 (D4·G4·B2·e4)", "dots": [[3, 3], [2, 3], [1, 1], [0, 3]], "tip": "Maior com nona na 1ª corda."},
        {"suffix": "6", "label": "Maior 6 (D4·G4·B2·e2)", "dots": [[3, 3], [2, 3], [1, 1], [0, 1]], "tip": "Dobra a tônica na 1ª corda."}
      ],
      [
        {"suffix": "", "label": "Tríade Maior (G1·B2·e1)", "dots": [[2, 0], [1, 1], [0, 0]], "tip": "Tríade maior leve nas 3 cordas agudas."},
        {"suffix": "sus2", "label": "Dominante Sus2 (G1·B2·e4)", "dots": [[2, 0], [1, 1], [0, 3]], "tip": "Suspensão aguda com dedo 4."},
        {"suffix": "sus4", "label": "Dominante Sus4 (D1·G1·B2·e2)", "dots": [[3, 0], [2, 0], [1, 1], [0, 1]], "tip": "Quarta suspensa na região aguda."},
        {"suffix": "6", "label": "Dominante 6 (D1·G3·B2·e1)", "dots": [[3, 0], [2, 2], [1, 1], [0, 0]], "tip": "Inversão melódica nas 4 cordas."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (D1·G3·B2·e2)", "dots": [[3, 0], [2, 2], [1, 1], [0, 1]], "tip": "Shape Dm7 clássico."},
        {"suffix": "m9", "label": "Menor 9 (D1·G3·B2·e1)", "dots": [[3, 0], [2, 2], [1, 1], [0, 0]], "tip": "Shape Dm9 com nona na 1ª corda."},
        {"suffix": "m", "label": "Tríade Dm (D1·G3·B4·e2)", "dots": [[3, 0], [2, 2], [1, 3], [0, 1]], "tip": "Shape Dm tradicional."},
        {"suffix": "m11", "label": "Menor 11 (D1·G3·B4·e4)", "dots": [[3, 0], [2, 2], [1, 3], [0, 3]], "tip": "Menor com 11ª na 1ª corda."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (D3·G1·B2·e1)", "dots": [[3, 2], [2, 0], [1, 1], [0, 0]], "tip": "Terça no baixo na 4ª corda (dedo 3)."},
        {"suffix": "dim", "label": "Tríade Dim (D3·G4·B4·e1)", "dots": [[3, 2], [2, 3], [1, 3], [0, 0]], "tip": "Tríade diminuta na região aguda."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (D3·G4·B4·e2)", "dots": [[3, 2], [2, 3], [1, 3], [0, 1]], "tip": "Meio-diminuto na região aguda."},
        {"suffix": " (V/3ªb)", "label": "Passagem 2 (D3·G1·B2·e4)", "dots": [[3, 2], [2, 0], [1, 1], [0, 3]], "tip": "Variação com dedo 4 na 1ª corda."}
      ]
    ]
  },
  "cm_eb": {
    name: "Matriz 4: Modelo Cm / Eb (5 Cordas)",
    refStr: 4, refOffset: 3, mutedStrings: [5],
    dots: [{"s": 3, "rel": 0, "finger": "1", "role": "scale"}, {"s": 2, "rel": 0, "finger": "1", "role": "scale"}, {"s": 4, "rel": 1, "finger": "2", "role": "scale"}, {"s": 3, "rel": 1, "finger": "2", "role": "major_root"}, {"s": 2, "rel": 1, "finger": "2", "role": "scale"}, {"s": 1, "rel": 1, "finger": "2", "role": "minor_root"}, {"s": 0, "rel": 1, "finger": "2", "role": "scale"}, {"s": 4, "rel": 3, "finger": "4", "role": "minor_root"}, {"s": 3, "rel": 3, "finger": "4", "role": "scale"}, {"s": 2, "rel": 3, "finger": "4", "role": "scale"}, {"s": 1, "rel": 3, "finger": "4", "role": "scale"}, {"s": 0, "rel": 3, "finger": "4", "role": "scale"}],
    majorChords: [
      [
        {"suffix": "6/9", "label": "Maior 6/9 (D2·G1·B2·e2)", "dots": [[3, 1], [2, 0], [1, 1], [0, 1]], "tip": "Voicing melódico com 6ª e 9ª."},
        {"suffix": "maj7", "label": "Maior 7M (D2·G1·B4·e4)", "dots": [[3, 1], [2, 0], [1, 3], [0, 3]], "tip": "7ª maior com dedo 4 nas cordas B e e."},
        {"suffix": "", "label": "Tríade 2ª Inv. (A2·D2·G1·e4)", "dots": [[4, 1], [3, 1], [2, 0], [0, 3]], "tip": "Quinta no baixo (dedo 2 na corda A)."},
        {"suffix": "add9", "label": "Maior add9 (A2·D2·G1·B2·e2)", "dots": [[4, 1], [3, 1], [2, 0], [1, 1], [0, 1]], "tip": "Acorde cheio de 5 cordas na região."}
      ],
      [
        {"suffix": "m9", "label": "Menor 9 (D4·G2·B2·e4)", "dots": [[3, 3], [2, 1], [1, 1], [0, 3]], "tip": "Menor com 9ª na 1ª corda (dedo 4)."},
        {"suffix": "m", "label": "Tríade Menor (D4·G2·B2·e2)", "dots": [[3, 3], [2, 1], [1, 1], [0, 1]], "tip": "Tríade menor com dedo 4 na corda D."},
        {"suffix": "m7", "label": "Menor 7 (A4·D2·G2·B2)", "dots": [[4, 3], [3, 1], [2, 1], [1, 1]], "tip": "Menor com 7ª partindo da corda A."},
        {"suffix": "sus2", "label": "Suspenso (D4·G2·B4·e2)", "dots": [[3, 3], [2, 1], [1, 3], [0, 1]], "tip": "Suspensão aberta na região."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (A2·D1·G1·B4)", "dots": [[4, 1], [3, 0], [2, 0], [1, 3]], "tip": "Menor com 7ª leve nas cordas médias."},
        {"suffix": "m", "label": "Tríade Menor (D1·G1·B4·e4)", "dots": [[3, 0], [2, 0], [1, 3], [0, 3]], "tip": "Tríade menor com terça no baixo."},
        {"suffix": "m11", "label": "Menor 11 (A2·D1·G1·B2·e4)", "dots": [[4, 1], [3, 0], [2, 0], [1, 1], [0, 3]], "tip": "Voicing com 11ª na corda B."},
        {"suffix": "m9", "label": "Menor 9 (D1·G2·B2·e4)", "dots": [[3, 0], [2, 1], [1, 1], [0, 3]], "tip": "Colorido menor com nona."}
      ],
      [
        {"suffix": "add9", "label": "Maior add9 (D2·G2·B2·e2)", "dots": [[3, 1], [2, 1], [1, 1], [0, 1]], "tip": "Pestana com dedo 2 formando IVadd9."},
        {"suffix": "", "label": "Tríade Maior (D2·G2·B2)", "dots": [[3, 1], [2, 1], [1, 1]], "tip": "Tríade maior limpa nas cordas D, G e B."},
        {"suffix": "maj7", "label": "Maior 7M (A2·D2·G2·B4)", "dots": [[4, 1], [3, 1], [2, 1], [1, 3]], "tip": "7ª maior na corda B (dedo 4)."},
        {"suffix": "6", "label": "Maior 6 (D2·G2·B4·e4)", "dots": [[3, 1], [2, 1], [1, 3], [0, 3]], "tip": "Extensão aguda com dedos 4."}
      ],
      [
        {"suffix": "", "label": "Tríade Maior (A2·D1·G4·e2)", "dots": [[4, 1], [3, 0], [2, 3], [0, 1]], "tip": "Shape C tradicional na região."},
        {"suffix": "sus2", "label": "Dominante Sus2 (A2·D4·G4·e2)", "dots": [[4, 1], [3, 3], [2, 3], [0, 1]], "tip": "Shape Csus2 aberto."},
        {"suffix": "add9", "label": "Dominante add9 (D4·G4·B2·e2)", "dots": [[3, 3], [2, 3], [1, 1], [0, 1]], "tip": "Dominante com nona."},
        {"suffix": "sus4", "label": "Dominante Sus4 (A2·D2·G4·B2)", "dots": [[4, 1], [3, 1], [2, 3], [1, 1]], "tip": "Quarta suspensa na corda D."}
      ],
      [
        {"suffix": "m9", "label": "Menor 9 (A4·D2·G1·B4)", "dots": [[4, 3], [3, 1], [2, 0], [1, 3]], "tip": "Shape Cm9 com nona na corda B."},
        {"suffix": "m7", "label": "Menor 7 (A2·D2·G1·B2)", "dots": [[4, 1], [3, 1], [2, 0], [1, 1]], "tip": "Menor com 7ª no baixo."},
        {"suffix": "m", "label": "Tríade Menor (A4·D2·G1·B2)", "dots": [[4, 3], [3, 1], [2, 0], [1, 1]], "tip": "Shape Cm tradicional."},
        {"suffix": "m11", "label": "Menor 11 (A4·D2·G1·B2·e2)", "dots": [[4, 3], [3, 1], [2, 0], [1, 1], [0, 1]], "tip": "Voicing completo de 5 cordas."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (D1·G4·B4·e2)", "dots": [[3, 0], [2, 3], [1, 3], [0, 1]], "tip": "Terça no baixo na 4ª corda (dedo 1)."},
        {"suffix": "dim", "label": "Tríade Dim (D1·G2·B2·e2)", "dots": [[3, 0], [2, 1], [1, 1], [0, 1]], "tip": "Diminuto com dedo 1 na 4ª corda."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (A4·D1·G2·B2)", "dots": [[4, 3], [3, 0], [2, 1], [1, 1]], "tip": "Meio-diminuto na região."},
        {"suffix": " (V/3ªb)", "label": "Passagem 2 (A2·D1·G4·B4)", "dots": [[4, 1], [3, 0], [2, 3], [1, 3]], "tip": "Passagem alternativa na caixa."}
      ]
    ]
  },
  "gm_bb": {
    name: "Matriz 5: Modelo Gm / Bb (6 Cordas)",
    refStr: 5, refOffset: 3, mutedStrings: [],
    dots: [{"s": 4, "rel": 0, "finger": "1", "role": "scale"}, {"s": 3, "rel": 0, "finger": "1", "role": "scale"}, {"s": 2, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 5, "rel": 1, "finger": "2", "role": "scale"}, {"s": 4, "rel": 1, "finger": "2", "role": "major_root"}, {"s": 3, "rel": 1, "finger": "2", "role": "scale"}, {"s": 1, "rel": 1, "finger": "2", "role": "scale"}, {"s": 0, "rel": 1, "finger": "2", "role": "scale"}, {"s": 2, "rel": 2, "finger": "3", "role": "scale"}, {"s": 5, "rel": 3, "finger": "4", "role": "minor_root"}, {"s": 4, "rel": 3, "finger": "4", "role": "scale"}, {"s": 3, "rel": 3, "finger": "4", "role": "scale"}, {"s": 2, "rel": 3, "finger": "4", "role": "major_root"}, {"s": 1, "rel": 3, "finger": "4", "role": "scale"}, {"s": 0, "rel": 3, "finger": "4", "role": "minor_root"}],
    majorChords: [
      [
        {"suffix": "add9", "label": "Maior add9 (A2·D1·G4·B2)", "dots": [[4, 1], [3, 0], [2, 3], [1, 1]], "tip": "Shape Cadd9 com tônica na 5ª corda (dedo 2)."},
        {"suffix": "", "label": "Tríade Shape C (A2·D1·G4·B4)", "dots": [[4, 1], [3, 0], [2, 3], [1, 3]], "tip": "Tríade maior encorpada na região."},
        {"suffix": "", "label": "Tríade Aguda (D4·G4·B4·e2)", "dots": [[3, 3], [2, 3], [1, 3], [0, 1]], "tip": "Shape A agudo com pestana."},
        {"suffix": "maj7", "label": "Maior 7M (A2·D1·G3·B2)", "dots": [[4, 1], [3, 0], [2, 2], [1, 1]], "tip": "7ª maior na 3ª corda (dedo 3)."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (A4·D2·G1·B2)", "dots": [[4, 3], [3, 1], [2, 0], [1, 1]], "tip": "Menor com 7ª partindo da corda A."},
        {"suffix": "m9", "label": "Menor 9 (A4·D2·G1·B4)", "dots": [[4, 3], [3, 1], [2, 0], [1, 3]], "tip": "Menor com 9ª na 2ª corda."},
        {"suffix": "m11", "label": "Menor 11 (A4·D2·G1·B2·e4)", "dots": [[4, 3], [3, 1], [2, 0], [1, 1], [0, 3]], "tip": "Voicing cheio de 5 cordas."},
        {"suffix": "m", "label": "Tríade Menor (D2·G1·B2·e4)", "dots": [[3, 1], [2, 0], [1, 1], [0, 3]], "tip": "Tríade menor na região média/aguda."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (D1·G3·B2·e2)", "dots": [[3, 0], [2, 2], [1, 1], [0, 1]], "tip": "Menor com 7ª nas 4 cordas agudas."},
        {"suffix": "m", "label": "Tríade Menor (D1·G3·B4·e2)", "dots": [[3, 0], [2, 2], [1, 3], [0, 1]], "tip": "Tríade menor na região aguda."},
        {"suffix": "m9", "label": "Menor 9 (D1·G3·B2·e4)", "dots": [[3, 0], [2, 2], [1, 1], [0, 3]], "tip": "Menor com nona na 1ª corda."},
        {"suffix": "m11", "label": "Menor 11 (A1·D1·G3·B2)", "dots": [[4, 0], [3, 0], [2, 2], [1, 1]], "tip": "Menor com 11ª na região."}
      ],
      [
        {"suffix": "maj9", "label": "Maior 7M/9 (D2·G1·B4·e2)", "dots": [[3, 1], [2, 0], [1, 3], [0, 1]], "tip": "Voicing aberto com 7ª maior e nona."},
        {"suffix": "", "label": "Tríade Maior (A2·D2·G1)", "dots": [[4, 1], [3, 1], [2, 0]], "tip": "Tríade maior nas cordas A, D e G."},
        {"suffix": "add9", "label": "Maior add9 (D2·G1·B2·e2)", "dots": [[3, 1], [2, 0], [1, 1], [0, 1]], "tip": "Maior com nona na região."},
        {"suffix": "maj7", "label": "Maior 7M (A2·D2·G1·B4·e2)", "dots": [[4, 1], [3, 1], [2, 0], [1, 3], [0, 1]], "tip": "Acorde cheio de 5 cordas."}
      ],
      [
        {"suffix": "", "label": "Tríade Maior (D4·G3·B2·e2)", "dots": [[3, 3], [2, 2], [1, 1], [0, 1]], "tip": "Shape F dentro da caixa."},
        {"suffix": "add9", "label": "Dominante add9 (E2·D4·G3·B2)", "dots": [[5, 1], [3, 3], [2, 2], [1, 1]], "tip": "Tônica na 6ª corda (dedo 2) com nona."},
        {"suffix": "sus4", "label": "Dominante Sus4 (E2·D4·G4·B2)", "dots": [[5, 1], [3, 3], [2, 3], [1, 1]], "tip": "Quarta suspensa com baixo na 6ª corda."},
        {"suffix": "sus2", "label": "Dominante Sus2 (D4·G1·B2·e2)", "dots": [[3, 3], [2, 0], [1, 1], [0, 1]], "tip": "Suspensão aberta nas cordas agudas."}
      ],
      [
        {"suffix": "m7", "label": "Menor 7 (E4·D4·G4·B4)", "dots": [[5, 3], [3, 3], [2, 3], [1, 3]], "tip": "Shape Gm7 com tônica na 6ª corda (dedo 4)."},
        {"suffix": "m", "label": "Tríade Menor (A2·G1·B4·e4)", "dots": [[4, 1], [2, 0], [1, 3], [0, 3]], "tip": "Inversão melódica com terça no baixo."},
        {"suffix": "m9", "label": "Menor 9 (E4·D4·G4·B4·e4)", "dots": [[5, 3], [3, 3], [2, 3], [1, 3], [0, 3]], "tip": "Pestana com dedo 4 nas cordas agudas."},
        {"suffix": "m11", "label": "Menor 11 (E4·A2·D4·G1)", "dots": [[5, 3], [4, 1], [3, 3], [2, 0]], "tip": "Menor com 11ª na região grave/média."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (A1·D4·G3·B2)", "dots": [[4, 0], [3, 3], [2, 2], [1, 1]], "tip": "Terça no baixo na 5ª corda (dedo 1) + tríade maior."},
        {"suffix": "dim", "label": "Tríade Dim (A1·D2·G1·B2)", "dots": [[4, 0], [3, 1], [2, 0], [1, 1]], "tip": "Diminuto com dedo 1 na 5ª corda."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (A1·D2·G1·B4)", "dots": [[4, 0], [3, 1], [2, 0], [1, 3]], "tip": "Meio-diminuto na região."},
        {"suffix": " (V/3ªb)", "label": "Passagem 2 (A1·D4·G3·B2·e2)", "dots": [[4, 0], [3, 3], [2, 2], [1, 1], [0, 1]], "tip": "Passagem cheia de 5 cordas."}
      ]
    ]
  }
};

export const SONG_PRESETS: Record<ScaleMode, SongPreset[]> = {
  "major": [
    { name: "I – V – vi – IV",    indices: [0, 4, 5, 3], desc: "Progressão clássica de adoração. Observe como os acordes se encaixam sem deslocar a mão." },
    { name: "vi – IV – I – V",    indices: [5, 3, 0, 4], desc: "Inicia na relativa menor (vi) e abre para o IV e I na mesma região." },
    { name: "IV – I – V – vi",    indices: [3, 0, 4, 5], desc: "Sequência de refrão com mínima movimentação entre as casas." },
    { name: "I – V/3ª – vi – IV", indices: [0, 6, 5, 3], desc: "Usa o acorde de passagem (V/3ª) para criar uma transição suave entre o I e o vi." }
  ],
  "minor": [
    { name: "i – bVI – bIII – bVII", indices: [0, 5, 2, 6], desc: "Progressão épica em tom menor inteiramente dentro da mesma região." },
    { name: "i – iv – bVI – v",      indices: [0, 3, 5, 4], desc: "Condução menor tradicional." },
    { name: "bVI – bVII – i – i",    indices: [5, 6, 0, 0], desc: "Cadência de clímax resolvendo na tônica menor." }
  ]
};

export const TRIAD_STRING_SETS: Record<TriadSetId, TriadStringSetDef> = {
  "high":   { name: "Tríades Agudas (e – B – G)", strings: [2, 1, 0], defaultMuted: [5, 4, 3], spread: false, tip: "As 3 cordas agudas formam tríades brilhantes e enxutas que cortam perfeitamente na mix da igreja sem embolar com o baixo." },
  "mid":    { name: "Tríades Médias (B – G – D)", strings: [3, 2, 1], defaultMuted: [5, 4, 0], spread: false, tip: "Região média encorpada e quente, ideal para bases limpas ou com overdrive leve nas estrofes." },
  "low":    { name: "Tríades Graves (G – D – A)", strings: [4, 3, 2], defaultMuted: [5, 1, 0], spread: false, tip: "Tríades na região grave/média, ótimas quando você toca sem contrabaixo ou quer preencher o arranjo." },
  "spread": { name: "Spread Triads / Abertas (e – G – D)", strings: [3, 2, 0], defaultMuted: [5, 4, 1], spread: true, tip: "Pula a corda B, jogando a terça uma oitava acima! Cria o timbre aberto e cristalino assinatura do Worship moderno (Mateus Asato / Hillsong)." }
};
