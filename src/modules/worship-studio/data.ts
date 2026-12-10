import type { ScaleMode } from "../../core/types";

export type WsCategoryId = "upper" | "open" | "spread" | "slash" | "caged";
export type WsCagedBoxId = "am_c" | "em_g" | "dm_f" | "cm_eb" | "gm_bb";
export type WsViewMode = "single" | "compare" | "grid";
export type WsDotLabel = "degree" | "note" | "finger";

export interface WorshipCagedDot {
  s: number;
  rel: number;
  finger: string;
  role: "minor_root" | "major_root" | "scale";
}

export interface WorshipCagedChordVariant {
  suffix: string;
  label: string;
  dots: [number, number][];
  role: string;
  tip: string;
}

export interface WorshipCagedMatrixDef {
  shortName: string;
  name: string;
  refStr: number;
  refOffset: number;
  mutedStrings: number[];
  dots: WorshipCagedDot[];
  majorChords: WorshipCagedChordVariant[][];
}

export interface WorshipFreeTemplate {
  suffix: string;
  label: string;
  refStr: number;
  rel: [number, number][];
  role: string;
  tip: string;
}

export interface WorshipTemplateCategory {
  name: string;
  desc: string;
  maj: WorshipFreeTemplate[];
  min: WorshipFreeTemplate[];
  dim: WorshipFreeTemplate[];
}

export interface WorshipPreset {
  name: string;
  indices: number[];
  desc: string;
}

export interface WsState {
  key: number;
  mode: ScaleMode;
  category: WsCategoryId;
  cagedBox: WsCagedBoxId;
  showPivots: boolean;
  viewMode: WsViewMode;
  selectedDegIdx: number;
  compareDegA: number;
  compareDegB: number;
  variantByDeg: number[];
  dotLabel: WsDotLabel;
  muteEnabled: boolean;
  padOn: boolean;
  bpm: number;
  songSeq: number[];
  activePresetIdx: number;
}

export const WORSHIP_CAGED_MATRICES: Record<WsCagedBoxId, WorshipCagedMatrixDef> = {
  "am_c": {
    shortName: "Caixa 1: Am / C",
    name: "Caixa CAGED 1 — Modelo Am / C (5 Cordas)",
    refStr: 4, refOffset: 0, mutedStrings: [5],
    dots: [{"s": 4, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 3, "rel": 0, "finger": "1", "role": "scale"}, {"s": 2, "rel": 0, "finger": "1", "role": "scale"}, {"s": 1, "rel": 0, "finger": "1", "role": "scale"}, {"s": 0, "rel": 0, "finger": "1", "role": "scale"}, {"s": 1, "rel": 1, "finger": "2", "role": "major_root"}, {"s": 0, "rel": 1, "finger": "2", "role": "scale"}, {"s": 4, "rel": 2, "finger": "3", "role": "scale"}, {"s": 3, "rel": 2, "finger": "3", "role": "scale"}, {"s": 2, "rel": 2, "finger": "3", "role": "minor_root"}, {"s": 4, "rel": 3, "finger": "4", "role": "major_root"}, {"s": 3, "rel": 3, "finger": "4", "role": "scale"}, {"s": 1, "rel": 3, "finger": "4", "role": "scale"}, {"s": 0, "rel": 3, "finger": "4", "role": "scale"}],
    majorChords: [
      [
        {"suffix": "add9", "label": "Iadd9 Worship (D3·G1·B4·e1)", "dots": [[3, 2], [2, 0], [1, 3], [0, 0]], "role": "Acorde I com nona brilhante no topo (dedo 4 na corda B), sem pesar no grave.", "tip": "Deixe soar limpo com delay pontuado e reverb hall."},
        {"suffix": "maj7", "label": "Imaj7 Aberto (A4·D3·G1·B1)", "dots": [[4, 3], [3, 2], [2, 0], [1, 0]], "role": "Shape Cmaj7 worship com tônica no dedo 4 (corda A) e 7ª maior aberta na corda B.", "tip": "Excelente para introduções e momentos de ministração."},
        {"suffix": "maj9", "label": "Imaj9 Completo (A4·D3·G1·B4)", "dots": [[4, 3], [3, 2], [2, 0], [1, 3]], "role": "Combina a 7ª maior do Shape C com a 9ª na 2ª corda.", "tip": "Use em dinâmicas leves com dedilhado."},
        {"suffix": "6/9", "label": "I6/9 Melódico (D3·G3·B2·e1)", "dots": [[3, 2], [2, 2], [1, 1], [0, 0]], "role": "Acorde doce com 6ª e 9ª nas 4 cordas agudas.", "tip": "Ótimo para acordes finais da música."}
      ],
      [
        {"suffix": "m7", "label": "iim7 Agudo (D1·G3·B2·e2)", "dots": [[3, 0], [2, 2], [1, 1], [0, 1]], "role": "Menor com sétima enxuto nas 4 cordas agudas para não embolar com o baixo.", "tip": "Mantenha a pestana curta com o indicador."},
        {"suffix": "m11", "label": "iim11 Aberto (D1·G3·B2·e1)", "dots": [[3, 0], [2, 2], [1, 1], [0, 0]], "role": "Libera a 1ª corda com dedo 1 para soar a 11ª.", "tip": "Perfeito para pré-refrões."},
        {"suffix": "sus2", "label": "ii Quartal (D1·G3·B4)", "dots": [[3, 0], [2, 2], [1, 3]], "role": "Voicing quartal moderno sem terça (dedos 1, 3 e 4).", "tip": "Funciona muito bem com overdrive leve."}
      ],
      [
        {"suffix": "m7", "label": "iiim7 Cristalino (D3·G1·B1·e1)", "dots": [[3, 2], [2, 0], [1, 0], [0, 0]], "role": "Pestana com dedo 1 nas 3 cordas agudas + dedo 3 na corda D.", "tip": "Troca instantânea a partir do Iadd9 mantendo o dedo 3 parado!"},
        {"suffix": "m7(11)", "label": "iiim7(11) (A3·D1·G1·B2)", "dots": [[4, 2], [3, 0], [2, 0], [1, 1]], "role": "Baixo na 5ª corda (dedo 3) com 11ª na corda B.", "tip": "Excelente ponte entre o IV e o vi."},
        {"suffix": "m9", "label": "iiim9 Melódico (D3·G3·B1·e4)", "dots": [[3, 2], [2, 2], [1, 0], [0, 3]], "role": "Adiciona nona no topo com o dedo mínimo.", "tip": "Destaque a 1ª corda no arpejo."}
      ],
      [
        {"suffix": "maj9", "label": "IVmaj9 Worship (D4·G1·B2·e1)", "dots": [[3, 3], [2, 0], [1, 1], [0, 0]], "role": "O acorde IV assinatura do worship: apenas troca o dedo 3 pelo 4 na corda D.", "tip": "Mantenha G1, B2 e e1 presos ao vir do acorde I!"},
        {"suffix": "add9", "label": "IVadd9 Agudo (D4·G1·B2·e4)", "dots": [[3, 3], [2, 0], [1, 1], [0, 3]], "role": "Adiciona a nona na 1ª corda com dedo 4.", "tip": "Brilha muito nos refrões."},
        {"suffix": "maj7", "label": "IVmaj7 Cheio (A4·D4·G3·B1)", "dots": [[4, 3], [3, 3], [2, 2], [1, 0]], "role": "Voicing encorpado com 7ª maior na 2ª corda.", "tip": "Use quando tocar sem outro instrumento harmônico."}
      ],
      [
        {"suffix": "sus4", "label": "Vsus4 Worship (D1·G1·B2·e4)", "dots": [[3, 0], [2, 0], [1, 1], [0, 3]], "role": "Prepara a volta ao I com tensão suave (quarta suspensa na corda B).", "tip": "Resolva soltando o dedo 2 para o dedo 1 (Vsus4 -> V)."},
        {"suffix": "sus2", "label": "Vsus2 Aberto (D1·G1·B4)", "dots": [[3, 0], [2, 0], [1, 3]], "role": "Voicing neutro e atmosférico nas cordas médias.", "tip": "Ideal para swells com pedal de volume."},
        {"suffix": "6", "label": "V6 / Pedal (D1·G1·B1·e1)", "dots": [[3, 0], [2, 0], [1, 0], [0, 0]], "role": "Pestana limpa com dedo 1 mantendo notas pedal agudas.", "tip": "Muito prático para conduções rítmicas em semicolcheias."}
      ],
      [
        {"suffix": "m11", "label": "vi11 Worship (A1·D1·G3·B2)", "dots": [[4, 0], [3, 0], [2, 2], [1, 1]], "role": "Acorde menor moderno com 11ª na 4ª corda: soa leve e envolvente.", "tip": "Mantém o dedo 2 na corda B em comum com Iadd9 e IVmaj9."},
        {"suffix": "m7", "label": "vim7 Clássico (A1·D3·G1·B2)", "dots": [[4, 0], [3, 2], [2, 0], [1, 1]], "role": "Shape Am7 tradicional dentro da caixa.", "tip": "Base sólida para estrofes e pontes."},
        {"suffix": "m9", "label": "vim9 Melódico (A1·D3·G3·B1)", "dots": [[4, 0], [3, 2], [2, 2], [1, 0]], "role": "Abre a 2ª corda para a nona/sétima.", "tip": "Use em arpejos lentos."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (A3·D1·G1·B1)", "dots": [[4, 2], [3, 0], [2, 0], [1, 0]], "role": "Acorde de passagem com terça no baixo (ex.: D/F# em Sol) ligando I -> V/3ª -> vi.", "tip": "Mantenha a pestana do dedo 1 nas cordas D, G e B."},
        {"suffix": " (V/3ªb)", "label": "V/3ª Agudo (D1·G1·B1·e2)", "dots": [[3, 0], [2, 0], [1, 0], [0, 1]], "role": "Versão aguda da passagem sem invadir o grave do baixo.", "tip": "Ideal em banda completa."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (A3·D4·G1·B4)", "dots": [[4, 2], [3, 3], [2, 0], [1, 3]], "role": "Preparação meio-diminuta dentro da mesma caixa.", "tip": "Use como passagem antes de acordes menores."}
      ]
    ]
  },
  "em_g": {
    shortName: "Caixa 2: Em / G",
    name: "Caixa CAGED 2 — Modelo Em / G (6 Cordas)",
    refStr: 5, refOffset: 0, mutedStrings: [],
    dots: [{"s": 5, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 4, "rel": 0, "finger": "1", "role": "scale"}, {"s": 3, "rel": 0, "finger": "1", "role": "scale"}, {"s": 2, "rel": 0, "finger": "1", "role": "major_root"}, {"s": 1, "rel": 0, "finger": "1", "role": "scale"}, {"s": 0, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 1, "rel": 1, "finger": "2", "role": "scale"}, {"s": 5, "rel": 2, "finger": "3", "role": "scale"}, {"s": 4, "rel": 2, "finger": "3", "role": "scale"}, {"s": 3, "rel": 2, "finger": "3", "role": "minor_root"}, {"s": 2, "rel": 2, "finger": "3", "role": "scale"}, {"s": 0, "rel": 2, "finger": "3", "role": "scale"}, {"s": 5, "rel": 3, "finger": "4", "role": "major_root"}, {"s": 4, "rel": 3, "finger": "4", "role": "scale"}, {"s": 1, "rel": 3, "finger": "4", "role": "scale"}, {"s": 0, "rel": 3, "finger": "4", "role": "major_root"}],
    majorChords: [
      [
        {"suffix": "add9", "label": "Iadd9 Shape G (D1·G3·B1·e4)", "dots": [[3, 0], [2, 2], [1, 0], [0, 3]], "role": "Acorde I com nona aberta na 3ª corda (dedo 3) e tônica aguda no dedo 4.", "tip": "Mantenha o dedo 4 na 1ª corda como nota pedal!"},
        {"suffix": "maj7", "label": "Imaj7 Agudo (G1·B1·e3)", "dots": [[2, 0], [1, 0], [0, 2]], "role": "Voicing cristalino nas 3 primeiras cordas com 7ª maior.", "tip": "Excelente para arpejos leves."},
        {"suffix": "6/9", "label": "I6/9 Aberto (D1·G3·B1·e1)", "dots": [[3, 0], [2, 2], [1, 0], [0, 0]], "role": "Pestana com dedo 1 + dedo 3 na 3ª corda.", "tip": "Sonoridade aberta e vocal."}
      ],
      [
        {"suffix": "m9", "label": "iim9 Worship (A1·D3·G1·B2)", "dots": [[4, 0], [3, 2], [2, 0], [1, 1]], "role": "Menor com 9ª dentro do Shape G.", "tip": "Ótimo para preparar o Vsus4."},
        {"suffix": "m11", "label": "iim11 Aberto (A1·D1·G3·B2)", "dots": [[4, 0], [3, 0], [2, 2], [1, 1]], "role": "Menor com 11ª na 4ª corda.", "tip": "Suave e moderno."},
        {"suffix": "sus2", "label": "ii Quartal (D1·G3·B4)", "dots": [[3, 0], [2, 2], [1, 3]], "role": "Voicing quartal sem terça.", "tip": "Combina com delay estéreo."}
      ],
      [
        {"suffix": "m7", "label": "iiim7 Aberto (A3·D1·G3·B1)", "dots": [[4, 2], [3, 0], [2, 2], [1, 0]], "role": "Dedo 3 nas cordas A e G com pestana no dedo 1.", "tip": "Mantém notas comuns com o Iadd9."},
        {"suffix": "m11", "label": "iiim11 (A3·D1·G1·B2)", "dots": [[4, 2], [3, 0], [2, 0], [1, 1]], "role": "Menor com 11ª na 2ª corda.", "tip": "Transição suave para o IVmaj7."}
      ],
      [
        {"suffix": "maj7", "label": "IVmaj7 Worship (A4·D3·G1·B1)", "dots": [[4, 3], [3, 2], [2, 0], [1, 0]], "role": "Shape Cmaj7 dentro da caixa Em/G.", "tip": "Deixe a 2ª corda soar aberta sob a pestana do dedo 1."},
        {"suffix": "add9", "label": "IVadd9 Cheio (A4·D3·G3·B2)", "dots": [[4, 3], [3, 2], [2, 2], [1, 1]], "role": "Acorde IV com nona na 3ª corda.", "tip": "Perfeito para refrões abertos."},
        {"suffix": "6", "label": "IV6 Agudo (D3·G1·B2·e1)", "dots": [[3, 2], [2, 0], [1, 1], [0, 0]], "role": "Voicing agudo sem baixo.", "tip": "Não disputa espaço com o contrabaixo."}
      ],
      [
        {"suffix": "add9", "label": "Vadd9 Worship (D1·G3·B4·e1)", "dots": [[3, 0], [2, 2], [1, 3], [0, 0]], "role": "Acorde V com nona no topo (dedo 1 na 1ª corda).", "tip": "Muito usado em pré-refrões."},
        {"suffix": "sus4", "label": "Vsus4 (D1·G3·B2·e3)", "dots": [[3, 0], [2, 2], [1, 1], [0, 2]], "role": "Quarta suspensa na 2ª corda.", "tip": "Resolve facilmente no Shape D."},
        {"suffix": "sus2", "label": "Vsus2 Aberto (D1·G1·B4)", "dots": [[3, 0], [2, 0], [1, 3]], "role": "Voicing suspenso leve.", "tip": "Ideal para dedilhados."}
      ],
      [
        {"suffix": "m7", "label": "vim7 Shape Em (E1·D1·G1·B1·e1)", "dots": [[5, 0], [3, 0], [2, 0], [1, 0], [0, 0]], "role": "Shape Em7 completo com pestana no dedo 1.", "tip": "Som cheio e ressonante."},
        {"suffix": "m11", "label": "vi11 (E1·A1·D1·G1)", "dots": [[5, 0], [4, 0], [3, 0], [2, 0]], "role": "Voicing quartal grave/médio.", "tip": "Ótimo para dinâmicas crescentes."},
        {"suffix": "m9", "label": "vim9 (E1·D3·G1·B1·e3)", "dots": [[5, 0], [3, 2], [2, 0], [1, 0], [0, 2]], "role": "Adiciona nona na 1ª corda.", "tip": "Toque com palhetada híbrida."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (E3·D1·G3·B4)", "dots": [[5, 2], [3, 0], [2, 2], [1, 3]], "role": "Baixo na terça (dedo 3 na 6ª corda) conectando ao vi.", "tip": "Abafe a 5ª corda com o dedo 3."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (E3·A4·D3·G3)", "dots": [[5, 2], [4, 3], [3, 2], [2, 2]], "role": "Meio-diminuto na região grave.", "tip": "Passagem sofisticada."}
      ]
    ]
  },
  "dm_f": {
    shortName: "Caixa 3: Dm / F",
    name: "Caixa CAGED 3 — Modelo Dm / F (Aguda — 4 Cordas)",
    refStr: 3, refOffset: 0, mutedStrings: [5, 4],
    dots: [{"s": 3, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 2, "rel": 0, "finger": "1", "role": "scale"}, {"s": 0, "rel": 0, "finger": "1", "role": "scale"}, {"s": 1, "rel": 1, "finger": "2", "role": "scale"}, {"s": 0, "rel": 1, "finger": "2", "role": "major_root"}, {"s": 3, "rel": 2, "finger": "3", "role": "scale"}, {"s": 2, "rel": 2, "finger": "3", "role": "scale"}, {"s": 3, "rel": 3, "finger": "4", "role": "major_root"}, {"s": 2, "rel": 3, "finger": "4", "role": "scale"}, {"s": 1, "rel": 3, "finger": "4", "role": "minor_root"}, {"s": 0, "rel": 3, "finger": "4", "role": "scale"}],
    majorChords: [
      [
        {"suffix": "add9", "label": "Iadd9 Shape F (D4·G3·B2·e4)", "dots": [[3, 3], [2, 2], [1, 1], [0, 3]], "role": "Shape Fadd9 nas 4 cordas agudas: brilha acima da banda.", "tip": "Dedo 4 na 1ª corda traz a nona no topo."},
        {"suffix": "maj7", "label": "Imaj7 Agudo (D4·G3·B2·e1)", "dots": [[3, 3], [2, 2], [1, 1], [0, 0]], "role": "Libera a 1ª corda com dedo 1 para a 7ª maior.", "tip": "Muito expressivo em arpejos."}
      ],
      [
        {"suffix": "m7", "label": "iim7 Agudo (G1·B2·e2)", "dots": [[2, 0], [1, 1], [0, 1]], "role": "Voicing enxuto nas 3 primeiras cordas.", "tip": "Corta perfeitamente na mix."},
        {"suffix": "m11", "label": "iim11 (D1·G1·B2·e2)", "dots": [[3, 0], [2, 0], [1, 1], [0, 1]], "role": "Adiciona a 11ª na 4ª corda.", "tip": "Ótimo para estrofes."}
      ],
      [
        {"suffix": "m7", "label": "iiim7 Agudo (D3·G1·B2·e1)", "dots": [[3, 2], [2, 0], [1, 1], [0, 0]], "role": "Menor com 7ª na região aguda.", "tip": "Super leve para conduções."},
        {"suffix": "m9", "label": "iiim9 (G3·B2·e4)", "dots": [[2, 2], [1, 1], [0, 3]], "role": "Tríade menor com nona no topo.", "tip": "Destaque a 1ª corda."}
      ],
      [
        {"suffix": "maj7", "label": "IVmaj7 Agudo (G4·B4·e1)", "dots": [[2, 3], [1, 3], [0, 0]], "role": "7ª maior brilhando na 1ª corda.", "tip": "Deixe soar no refrão."},
        {"suffix": "add9", "label": "IVadd9 (D4·G4·B2·e4)", "dots": [[3, 3], [2, 3], [1, 1], [0, 3]], "role": "Acorde IV com nona na 1ª corda.", "tip": "Muito usado em pontes."}
      ],
      [
        {"suffix": "sus2", "label": "Vsus2 Agudo (G1·B2·e4)", "dots": [[2, 0], [1, 1], [0, 3]], "role": "Suspensão aguda com dedo 4.", "tip": "Prepara o retorno ao I."},
        {"suffix": "sus4", "label": "Vsus4 (D1·G1·B2·e2)", "dots": [[3, 0], [2, 0], [1, 1], [0, 1]], "role": "Quarta suspensa nas 4 cordas agudas.", "tip": "Tensão melódica suave."}
      ],
      [
        {"suffix": "m9", "label": "vim9 Shape Dm (D1·G3·B2·e1)", "dots": [[3, 0], [2, 2], [1, 1], [0, 0]], "role": "Shape Dm9 clássico: tônica na 4ª e nona na 1ª corda.", "tip": "Um dos acordes mais bonitos do worship."},
        {"suffix": "m7", "label": "vim7 Shape Dm (D1·G3·B2·e2)", "dots": [[3, 0], [2, 2], [1, 1], [0, 1]], "role": "Shape Dm7 tradicional.", "tip": "Base limpa e definida."},
        {"suffix": "m11", "label": "vi11 Agudo (D1·G3·B4·e4)", "dots": [[3, 0], [2, 2], [1, 3], [0, 3]], "role": "Menor com 11ª no topo.", "tip": "Ideal para dedilhados."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (D3·G1·B2·e1)", "dots": [[3, 2], [2, 0], [1, 1], [0, 0]], "role": "Inversão com terça no baixo na 4ª corda.", "tip": "Conduz suavemente ao vim9."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (D3·G4·B4·e2)", "dots": [[3, 2], [2, 3], [1, 3], [0, 1]], "role": "Meio-diminuto agudo.", "tip": "Use em passagens."}
      ]
    ]
  },
  "cm_eb": {
    shortName: "Caixa 4: Cm / Eb",
    name: "Caixa CAGED 4 — Modelo Cm / Eb (5 Cordas)",
    refStr: 4, refOffset: 3, mutedStrings: [5],
    dots: [{"s": 3, "rel": 0, "finger": "1", "role": "scale"}, {"s": 2, "rel": 0, "finger": "1", "role": "scale"}, {"s": 4, "rel": 1, "finger": "2", "role": "scale"}, {"s": 3, "rel": 1, "finger": "2", "role": "major_root"}, {"s": 2, "rel": 1, "finger": "2", "role": "scale"}, {"s": 1, "rel": 1, "finger": "2", "role": "minor_root"}, {"s": 0, "rel": 1, "finger": "2", "role": "scale"}, {"s": 4, "rel": 3, "finger": "4", "role": "minor_root"}, {"s": 3, "rel": 3, "finger": "4", "role": "scale"}, {"s": 2, "rel": 3, "finger": "4", "role": "scale"}, {"s": 1, "rel": 3, "finger": "4", "role": "scale"}, {"s": 0, "rel": 3, "finger": "4", "role": "scale"}],
    majorChords: [
      [
        {"suffix": "6/9", "label": "I6/9 Cristalino (D2·G1·B2·e2)", "dots": [[3, 1], [2, 0], [1, 1], [0, 1]], "role": "Voicing aberto com 6ª e 9ª nas cordas agudas.", "tip": "Muito usado em reharmonizações worship."},
        {"suffix": "maj7", "label": "Imaj7 (D2·G1·B4·e4)", "dots": [[3, 1], [2, 0], [1, 3], [0, 3]], "role": "7ª maior nas duas primeiras cordas.", "tip": "Deixe soar com shimmer reverb."}
      ],
      [
        {"suffix": "m9", "label": "iim9 Worship (D4·G2·B2·e4)", "dots": [[3, 3], [2, 1], [1, 1], [0, 3]], "role": "Menor com nona na 1ª corda.", "tip": "Prepara o V com muita elegância."},
        {"suffix": "sus2", "label": "ii Suspenso (D4·G2·B4·e2)", "dots": [[3, 3], [2, 1], [1, 3], [0, 1]], "role": "Suspensão aberta.", "tip": "Ótimo para dedilhados."}
      ],
      [
        {"suffix": "m7", "label": "iiim7 Leve (A2·D1·G1·B4)", "dots": [[4, 1], [3, 0], [2, 0], [1, 3]], "role": "Menor com sétima leve nas cordas médias.", "tip": "Conecta bem com o IVadd9."},
        {"suffix": "m11", "label": "iiim11 (A2·D1·G1·B2·e4)", "dots": [[4, 1], [3, 0], [2, 0], [1, 1], [0, 3]], "role": "Voicing cheio de 5 cordas.", "tip": "Use em momentos de clímax."}
      ],
      [
        {"suffix": "add9", "label": "IVadd9 Pestana (D2·G2·B2·e2)", "dots": [[3, 1], [2, 1], [1, 1], [0, 1]], "role": "Pestana simples com dedo 2 formando IVadd9.", "tip": "Super prático para trocar rápido."},
        {"suffix": "maj7", "label": "IVmaj7 (A2·D2·G2·B4)", "dots": [[4, 1], [3, 1], [2, 1], [1, 3]], "role": "7ª maior na 2ª corda.", "tip": "Brilho intenso."}
      ],
      [
        {"suffix": "sus2", "label": "Vsus2 Shape C (A2·D4·G4·e2)", "dots": [[4, 1], [3, 3], [2, 3], [0, 1]], "role": "Shape Csus2 aberto.", "tip": "Ótimo para bases com overdrive."},
        {"suffix": "add9", "label": "Vadd9 (D4·G4·B2·e2)", "dots": [[3, 3], [2, 3], [1, 1], [0, 1]], "role": "Dominante com nona nas cordas agudas.", "tip": "Não pesa no grave."}
      ],
      [
        {"suffix": "m9", "label": "vim9 Shape Cm (A4·D2·G1·B4)", "dots": [[4, 3], [3, 1], [2, 0], [1, 3]], "role": "Shape Cm9: sonoridade moderna e profunda.", "tip": "Tônica no dedo 4 e nona na corda B."},
        {"suffix": "m11", "label": "vi11 Completo (A4·D2·G1·B2·e2)", "dots": [[4, 3], [3, 1], [2, 0], [1, 1], [0, 1]], "role": "Menor com 11ª na 1ª corda.", "tip": "Cheio e envolvente."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (D1·G4·B4·e2)", "dots": [[3, 0], [2, 3], [1, 3], [0, 1]], "role": "Terça no baixo na 4ª corda.", "tip": "Conduz ao vim9."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (A4·D1·G2·B2)", "dots": [[4, 3], [3, 0], [2, 1], [1, 1]], "role": "Meio-diminuto na região.", "tip": "Passagem de preparação."}
      ]
    ]
  },
  "gm_bb": {
    shortName: "Caixa 5: Gm / Bb",
    name: "Caixa CAGED 5 — Modelo Gm / Bb (6 Cordas)",
    refStr: 5, refOffset: 3, mutedStrings: [],
    dots: [{"s": 4, "rel": 0, "finger": "1", "role": "scale"}, {"s": 3, "rel": 0, "finger": "1", "role": "scale"}, {"s": 2, "rel": 0, "finger": "1", "role": "minor_root"}, {"s": 5, "rel": 1, "finger": "2", "role": "scale"}, {"s": 4, "rel": 1, "finger": "2", "role": "major_root"}, {"s": 3, "rel": 1, "finger": "2", "role": "scale"}, {"s": 1, "rel": 1, "finger": "2", "role": "scale"}, {"s": 0, "rel": 1, "finger": "2", "role": "scale"}, {"s": 2, "rel": 2, "finger": "3", "role": "scale"}, {"s": 5, "rel": 3, "finger": "4", "role": "minor_root"}, {"s": 4, "rel": 3, "finger": "4", "role": "scale"}, {"s": 3, "rel": 3, "finger": "4", "role": "scale"}, {"s": 2, "rel": 3, "finger": "4", "role": "major_root"}, {"s": 1, "rel": 3, "finger": "4", "role": "scale"}, {"s": 0, "rel": 3, "finger": "4", "role": "minor_root"}],
    majorChords: [
      [
        {"suffix": "add9", "label": "Iadd9 Shape C (A2·D1·G4·B2)", "dots": [[4, 1], [3, 0], [2, 3], [1, 1]], "role": "Shape Cadd9 worship com tônica na 5ª corda e nona na 2ª.", "tip": "Um dos acordes mais icônicos para estrofes e refrões."},
        {"suffix": "maj7", "label": "Imaj7 (A2·D1·G3·B2)", "dots": [[4, 1], [3, 0], [2, 2], [1, 1]], "role": "7ª maior na 3ª corda.", "tip": "Suave e cristalino."}
      ],
      [
        {"suffix": "m7", "label": "iim7 (A4·D2·G1·B2)", "dots": [[4, 3], [3, 1], [2, 0], [1, 1]], "role": "Menor com 7ª partindo da corda A.", "tip": "Base sólida."},
        {"suffix": "m9", "label": "iim9 (A4·D2·G1·B4)", "dots": [[4, 3], [3, 1], [2, 0], [1, 3]], "role": "Adiciona nona na 2ª corda.", "tip": "Ótimo para arpejos."}
      ],
      [
        {"suffix": "m7", "label": "iiim7 Agudo (D1·G3·B2·e2)", "dots": [[3, 0], [2, 2], [1, 1], [0, 1]], "role": "Menor com 7ª nas 4 cordas agudas.", "tip": "Limpo e definido."},
        {"suffix": "m9", "label": "iiim9 (D1·G3·B2·e4)", "dots": [[3, 0], [2, 2], [1, 1], [0, 3]], "role": "Nona brilhando na 1ª corda.", "tip": "Use no topo do arranjo."}
      ],
      [
        {"suffix": "maj9", "label": "IVmaj9 Worship (D2·G1·B4·e2)", "dots": [[3, 1], [2, 0], [1, 3], [0, 1]], "role": "Voicing aberto com 7ª maior e nona.", "tip": "Emocionante nos refrões."},
        {"suffix": "add9", "label": "IVadd9 (D2·G1·B2·e2)", "dots": [[3, 1], [2, 0], [1, 1], [0, 1]], "role": "Nona nas cordas agudas.", "tip": "Fácil de digitar."}
      ],
      [
        {"suffix": "add9", "label": "Vadd9 (E2·D4·G3·B2)", "dots": [[5, 1], [3, 3], [2, 2], [1, 1]], "role": "Dominante com tônica na 6ª corda e nona.", "tip": "Abafe a 5ª corda."},
        {"suffix": "sus2", "label": "Vsus2 Agudo (D4·G1·B2·e2)", "dots": [[3, 3], [2, 0], [1, 1], [0, 1]], "role": "Suspensão aberta nas cordas agudas.", "tip": "Prepara a resolução no Iadd9."}
      ],
      [
        {"suffix": "m7", "label": "vim7 Shape Gm (E4·D4·G4·B4)", "dots": [[5, 3], [3, 3], [2, 3], [1, 3]], "role": "Shape Gm7 com tônica na 6ª corda (dedo 4).", "tip": "Som encorpado."},
        {"suffix": "m11", "label": "vi11 (E4·A2·D4·G1)", "dots": [[5, 3], [4, 1], [3, 3], [2, 0]], "role": "Menor com 11ª na região grave/média.", "tip": "Excelente textura."}
      ],
      [
        {"suffix": " (V/3ª)", "label": "Passagem V/3ª (A1·D4·G3·B2)", "dots": [[4, 0], [3, 3], [2, 2], [1, 1]], "role": "Terça no baixo na 5ª corda (dedo 1).", "tip": "Conduz suavemente ao vim7."},
        {"suffix": "m7(b5)", "label": "Meio-Dim (A1·D2·G1·B4)", "dots": [[4, 0], [3, 1], [2, 0], [1, 3]], "role": "Meio-diminuto na região.", "tip": "Use em passagens."}
      ]
    ]
  }
};

export const WORSHIP_TEMPLATES: Record<Exclude<WsCategoryId, "caged">, WorshipTemplateCategory> = {
  "upper": {
    name: "1. Agudos Sem Baixo (D–G–B–e)",
    desc: "Voicings enxutos nas 4 cordas agudas (sem tônica grave) para não brigar com o contrabaixo e o piano.",
    maj: [
      { suffix: "add9",  label: "add9 Agudo (G–B–e)",        refStr: 2, rel: [[2, 2], [1, 1], [0, 0]],          role: "Substitui o acorde maior comum nas estrofes. A nona no centro cria brilho sem pesar na mix.", tip: "Use palhetada leve ou dedilhado com delay pontuado." },
      { suffix: "maj7",  label: "maj7 Cristalino (D–G–B–e)", refStr: 3, rel: [[3, 0], [2, 2], [1, 2], [0, 2]],  role: "Tônica na 4ª corda e pestana na 7ª maior/terça/quinta. Excelente para ministração.", tip: "Deixe soar com reverb hall longo e pouca saturação." },
      { suffix: "maj9",  label: "maj9 Aberto (D–G–B–e)",     refStr: 3, rel: [[3, 0], [2, -1], [1, 0], [0, 0]], role: "Voicing sofisticado com 7ª maior e 9ª juntas nas cordas agudas.", tip: "Perfeito para introduções e finais de música." },
      { suffix: "6/9",   label: "6/9 Melódico (D–G–B–e)",    refStr: 3, rel: [[3, 0], [2, -1], [1, -2], [0, 0]], role: "Sonoridade doce e vocal, muito usada em reharmonizações suaves.", tip: "Experimente fazer swell no pedal de volume." }
    ],
    min: [
      { suffix: "m7",    label: "m7 Agudo (D–G–B–e)",        refStr: 3, rel: [[3, 0], [2, 2], [1, 1], [0, 1]],  role: "Acorde menor padrão do worship moderno: leve, definido e sem sobras graves.", tip: "Mantenha a pestana curta com o indicador nas cordas B e e." },
      { suffix: "m9",    label: "m9 Melódico (D–G–B–e)",     refStr: 3, rel: [[3, 0], [2, 2], [1, 1], [0, 0]],  role: "Libera a 1ª corda para a nona: assinatura melódica moderna.", tip: "Ótimo para arpejos descendentes começando pela 1ª corda." },
      { suffix: "m11",   label: "m11 Atmosférico (D–G–B–e)", refStr: 3, rel: [[3, 0], [2, 0], [1, 1], [0, 1]],  role: "Troca a quinta pela 11ª na 3ª corda, criando acorde suspenso e envolvente.", tip: "Funciona muito bem no grau vi antes do refrão." },
      { suffix: "m7(b)", label: "m7 Invertido (G–B–e)",      refStr: 2, rel: [[2, 0], [1, -1], [0, 0]],         role: "Tríade com sétima nas 3 cordas mais agudas para condução no topo.", tip: "Use para criar linhas melódicas na 1ª corda." }
    ],
    dim: [
      { suffix: " (V/3ª)", label: "Passagem V/3ª (D–G–B–e)", refStr: 3, rel: [[3, 0], [2, -2], [1, -1], [0, -2]], role: "Acorde de passagem (ex.: D/F# em Sol maior) que conduz do I para o vi.", tip: "Destaque a nota mais grave na 4ª corda ao trocar de acorde." },
      { suffix: "m7(b5)",  label: "Meio-Diminuto (D–G–B–e)", refStr: 3, rel: [[3, 0], [2, 1], [1, 1], [0, 1]],    role: "Preparação meio-diminuta limpa nas cordas agudas.", tip: "Use antes de resolver em um acorde menor." }
    ]
  },
  "open": {
    name: "2. Cordas Soltas & Pedal Notes",
    desc: "Aproveita notas constantes e aberturas amplas para criar um tapete contínuo.",
    maj: [
      { suffix: "add9",  label: "Shape A + Pedal Agudo",     refStr: 4, rel: [[4, 0], [3, 2], [2, 4], [1, 2]],  role: "Forma clássica de worship: tônica na 5ª corda e nona brilhando na 3ª.", tip: "Toque em semicolcheias abafadas nas estrofes e abra no refrão." },
      { suffix: "maj7",  label: "Shape C Aberto",            refStr: 4, rel: [[4, 0], [3, -1], [2, -3], [1, -3]], role: "Voicing aberto com 7ª maior que preenche o espectro médio-agudo.", tip: "Ideal para tocar sozinho ou em duo com voz." },
      { suffix: "sus2",  label: "Power Chord + 9ª (sus2)",   refStr: 4, rel: [[4, 0], [3, 2], [2, 2], [1, 0]],  role: "Acorde sem terça (neutro e épico): funciona em momentos íntimos e no clímax.", tip: "Adicione um overdrive transparente." },
      { suffix: "add9",  label: "Shape E + Nona Aberta",     refStr: 5, rel: [[5, 0], [4, 2], [3, 4], [2, 1]],  role: "Acorde encorpado partindo da 6ª corda com nona na 3ª corda.", tip: "Use quando a música pedir peso harmônico." }
    ],
    min: [
      { suffix: "m11",   label: "Shape Am11 (Pedal)",        refStr: 4, rel: [[4, 0], [3, 0], [2, 0], [1, 1]],  role: "Mantém notas em comum com os acordes maiores do tom.", tip: "Observe como as cordas D e G permanecem paradas ao mudar para IV ou I." },
      { suffix: "m7",    label: "Shape Em7 Ressonante",      refStr: 5, rel: [[5, 0], [4, 2], [3, 0], [2, 0], [1, 0]], role: "Acorde menor aberto partindo da 6ª corda.", tip: "Deixe todas as cordas soarem juntas no refrão." },
      { suffix: "m9",    label: "Shape Am9 Melódico",        refStr: 4, rel: [[4, 0], [3, -2], [2, 0], [1, 0]], role: "Sonoridade moderna e emotiva com nona aberta.", tip: "Excelente para dedilhados lentos com shimmer reverb." },
      { suffix: "m7",    label: "Shape Am7 Clássico",        refStr: 4, rel: [[4, 0], [3, 2], [2, 0], [1, 1], [0, 0]], role: "Acorde menor completo de 5 cordas.", tip: "Funciona em qualquer dinâmica." }
    ],
    dim: [
      { suffix: " (V/3ª)", label: "V/3ª com Baixo na 6ª",    refStr: 5, rel: [[5, 0], [3, -2], [2, 0], [1, 1]], role: "Acorde de passagem clássico (ex.: D/F# em Sol) com baixo na 6ª corda.", tip: "Abafe a 5ª corda com o dedo da 6ª corda." },
      { suffix: "m7(b5)",  label: "Meio-Diminuto (Corda A)", refStr: 4, rel: [[4, 0], [3, 1], [2, 0], [1, 1]], role: "Passagem meio-diminuta com tônica na 5ª corda.", tip: "Use antes de resolver em um acorde menor." }
    ]
  },
  "spread": {
    name: "3. Spread & Quartal (Intervalos Abertos)",
    desc: "Pula cordas intermediárias para abrir os intervalos (décimas e quartas), criando amplitude.",
    maj: [
      { suffix: " (Spread)", label: "Spread Triad (1–5–3)",   refStr: 3, rel: [[3, 0], [2, 2], [0, 0]],          role: "Pula a 2ª corda e joga a terça uma oitava acima na 1ª corda.", tip: "Toque com palhetada híbrida." },
      { suffix: "maj7",      label: "Spread maj7 (1–5–7M)",   refStr: 4, rel: [[4, 0], [3, 2], [1, 0]],          role: "Pula a 3ª corda, destacando a sétima maior no topo.", tip: "Perfeito para contracantos durante a voz." },
      { suffix: "add9",      label: "Quartal Worship (1–5–9)",refStr: 3, rel: [[3, 0], [2, 2], [1, 3]],          role: "Empilhamento de quintas e quartas justas: moderno e aberto.", tip: "Muito usado em atmosferas com delay." },
      { suffix: " (1ª Inv.)",label: "Spread 1ª Inv. (3–1–5)", refStr: 3, rel: [[3, 4], [2, 5], [0, 3]],          role: "Terça no baixo na 4ª corda e quinta na 1ª corda.", tip: "Ótimo para condução melódica no topo." }
    ],
    min: [
      { suffix: "m (Spread)",label: "Spread Menor (1–5–b3)",  refStr: 3, rel: [[3, 0], [2, 2], [0, -1]],         role: "Tríade menor aberta pulando a 2ª corda: terça menor canta no topo.", tip: "Use vibrato suave na 1ª corda." },
      { suffix: "m7",        label: "Spread m7 (1–5–b7)",     refStr: 4, rel: [[4, 0], [3, 2], [1, -2]],         role: "Intervalo aberto de décima menor entre 5ª e 2ª cordas.", tip: "Ideal para dedilhados na introdução." },
      { suffix: "m11",       label: "Quartal Menor (1–4–b7)", refStr: 3, rel: [[3, 0], [2, 0], [1, 1]],          role: "Acorde quartal menor nas cordas D, G e B.", tip: "Combine com reverb e volume swell." },
      { suffix: "m9",        label: "Spread m9 (1–b7–9)",     refStr: 4, rel: [[4, 0], [2, 0], [0, 0]],          role: "Pula cordas D e B: tônica, sétima menor e nona.", tip: "Sonoridade etérea para oração." }
    ],
    dim: [
      { suffix: " (V/3ª)",   label: "Spread Passagem (3–1–5)",refStr: 3, rel: [[3, 0], [2, -2], [0, -2]],         role: "Passagem aberta pulando a 2ª corda.", tip: "Conecta suavemente o grau I ao vi." },
      { suffix: "m7(b5)",    label: "Spread Meio-Dim",        refStr: 3, rel: [[3, 0], [2, 1], [0, -1]],          role: "Meio-diminuto aberto nas cordas D, G e e.", tip: "Use como passagem de tensão." }
    ]
  },
  "slash": {
    name: "4. Inversões & Passagens (I/3ª, V/3ª)",
    desc: "Acordes invertidos que criam linhas melódicas contínuas entre os graus da música.",
    maj: [
      { suffix: "/3ª",    label: "Acorde I/3ª (Terça no Baixo)", refStr: 4, rel: [[4, 4], [3, 2], [2, 0], [1, 1]],  role: "Inversão fundamental no worship para ligar o I ao IV ou o vi ao IV.", tip: "A terça na 5ª corda cria escada melódica no grave." },
      { suffix: "maj9",   label: "IVmaj9 (Com 7M e 9ª)",         refStr: 3, rel: [[3, 0], [2, -1], [1, 0], [0, 0]], role: "O acorde IV mais icônico do worship: aberto e luminoso.", tip: "Deixe soar no refrão ou na ponte." },
      { suffix: "/5ª",    label: "Acorde I/5ª (Quinta no Baixo)",refStr: 4, rel: [[4, 2], [3, 0], [2, 0], [1, 0]],  role: "Inversão com quinta no baixo para manter nota pedal firme.", tip: "Ótimo para preparar a entrada do V." },
      { suffix: "add9",   label: "Fund. add9 (Repouso)",         refStr: 4, rel: [[4, 0], [3, 2], [2, 4], [1, 2]],  role: "Acorde de repouso com nona.", tip: "Use no final das frases." }
    ],
    min: [
      { suffix: "m11",    label: "vi11 (Menor com 11ª)",         refStr: 4, rel: [[4, 0], [3, 0], [2, 0], [1, 1]],  role: "Acorde menor moderno que evita peso excessivo.", tip: "Mantenha os dedos das cordas D e G fixos ao trocar para o IV." },
      { suffix: "m7/b3",  label: "Menor com Terça no Baixo",     refStr: 4, rel: [[4, 3], [3, 0], [2, 0], [1, 1]],  role: "Inversão menor que facilita a transição.", tip: "Toque com dinâmica controlada." },
      { suffix: "m9",     label: "Menor com 9ª (m9)",            refStr: 4, rel: [[4, 0], [3, -2], [2, 0], [1, 0]], role: "Voicing melódico para estrofes intimistas.", tip: "Destaque a nota da 2ª corda." },
      { suffix: "m7",     label: "Menor 7 Padrão",               refStr: 3, rel: [[3, 0], [2, 2], [1, 1], [0, 1]],  role: "Menor com sétima limpo nas 4 cordas agudas.", tip: "Corte as sobras graves." }
    ],
    dim: [
      { suffix: " (V/3ª)", label: "V/3ª Clássico (ex: D/F#)",    refStr: 5, rel: [[5, 0], [3, -2], [2, 0], [1, 1]],  role: "Linha descendente I -> V/3ª -> vi.", tip: "Passagem clássica da música congregacional." },
      { suffix: " (V/3ª)", label: "V/3ª Agudo (Cordas D–G–B–e)", refStr: 3, rel: [[3, 0], [2, -2], [1, -1], [0, -2]], role: "Passagem V/3ª na região média/aguda.", tip: "Ideal quando o baixo já faz a nota grave." }
    ]
  }
};

export const WORSHIP_PRESETS: Record<ScaleMode, WorshipPreset[]> = {
  "major": [
    { name: "I – V/3ª – vi – IV",   indices: [0, 6, 5, 3], desc: "Progressão assinatura do Worship moderno: o baixo desce suavemente do I para o V/3ª." },
    { name: "vi – IV – I – V",      indices: [5, 3, 0, 4], desc: "Começa na relativa menor (vi11) criando atmosfera introspectiva antes do refrão." },
    { name: "I – V – vi – IV",      indices: [0, 4, 5, 3], desc: "Clássico congregacional com voicings ricos (add9, sus4, m11, maj9)." },
    { name: "IV – I – V – vi",      indices: [3, 0, 4, 5], desc: "Progressão de ponte/refrão que começa no IVmaj9." },
    { name: "IV – I/3ª – ii – V",   indices: [3, 0, 1, 4], desc: "Condução melódica descendente muito usada em pré-refrões." }
  ],
  "minor": [
    { name: "i – bVI – bIII – bVII", indices: [0, 5, 2, 6], desc: "Progressão épica em tom menor com voicings abertos e nonas." },
    { name: "i – iv – bVI – bVII",   indices: [0, 3, 5, 6], desc: "Clímax crescente ideal para solos melódicos e swells." },
    { name: "bVI – bVII – i – i",    indices: [5, 6, 0, 0], desc: "Cadência de resolução com forte impacto emocional." }
  ]
};
