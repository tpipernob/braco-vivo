export type CifraSampleId = "worship" | "mpb" | "rock";
export type CfStyleId = "worship" | "caged_classic" | "neosoul" | "rock" | "bass_slash";
export type CagedShapeId = "C" | "A" | "G" | "E" | "D";
export type CfShapeFilter = "auto" | CagedShapeId;
export type CfRegionId = "open" | "mid" | "high";
export type CfSelectionReason =
  | "auto_initial"
  | "auto_voice_leading"
  | "fixed_shape"
  | "manual_override";
export type CfViewMode = "single" | "grid";
export type CfDotLabel = "degree" | "note" | "finger";

export interface CfRegionDef {
  id: CfRegionId;
  shortLabel: string;
  label: string;
  rangeLabel: string;
  targetFret: number;
  openBonus: number;
  desc: string;
}

export interface CfShapeCandidateSummary {
  shapeName: CagedShapeId;
  minFret: number;
  maxFret: number;
  hasOpen: boolean;
  rangeLabel: string;
  avgFret: number;
}

export type ChordQuality =
  | "maj"
  | "min"
  | "sus4"
  | "sus2"
  | "dom7"
  | "maj7"
  | "m7"
  | "add9"
  | "m9"
  | "dim"
  | "m7b5"
  | "power";

export interface CifraStyleDef {
  name: string;
  desc: string;
  tip: string;
}

export interface ChordQualityDef {
  intervals: number[];
  names: Record<number, string>;
}

export interface CagedTemplateDef {
  anchorStr: number;
  qualities: Record<ChordQuality, [number, number][]>;
}

export interface ParsedChord {
  symbol: string;
  rootPc: number;
  bassPc: number | null;
  suffix: string;
  quality: ChordQuality;
}

export interface CfState {
  rawText: string;
  parsedChords: ParsedChord[];
  uniqueOnly: boolean;
  selectedIdx: number;
  style: CfStyleId;
  shapeFilter: CfShapeFilter;
  region: CfRegionId;
  shapeOverrides: Partial<Record<number, CagedShapeId>>;
  viewMode: CfViewMode;
  dotLabel: CfDotLabel;
  muteEnabled: boolean;
  bpm: number;
}

export const CIFRA_REGIONS: Record<CfRegionId, CfRegionDef> = {
  open: {
    id: "open",
    shortLabel: "Início (c.1–4)",
    label: "Início / Aberto",
    rangeLabel: "casas 1–4",
    targetFret: 2.5,
    openBonus: -0.6,
    desc: "Combina os shapes CAGED mais próximos nas casas 1–4 (com cordas soltas) para evitar saltos de mão.",
  },
  mid: {
    id: "mid",
    shortLabel: "Meio (c.5–8)",
    label: "Meio do braço",
    rangeLabel: "casas 5–8",
    targetFret: 6.5,
    openBonus: 1.5,
    desc: "Combina os shapes CAGED mais próximos no meio do braço (casas 5–8) mantendo a mão na mesma região.",
  },
  high: {
    id: "high",
    shortLabel: "Agudo (c.9–12)",
    label: "Região aguda",
    rangeLabel: "casas 9–12",
    targetFret: 10.5,
    openBonus: 2.5,
    desc: "Combina os shapes CAGED mais próximos na região aguda (casas 9–12) sem saltos bruscos de mão.",
  },
};

export const CHORD_QUALITY_LABELS_PT: Record<ChordQuality, string> = {
  maj: "maior",
  min: "menor",
  sus4: "suspenso com 4ª",
  sus2: "suspenso com 2ª/9ª",
  dom7: "com 7ª menor",
  maj7: "com 7ª maior",
  m7: "menor com 7ª",
  add9: "maior com 9ª adicionada",
  m9: "menor com 7ª e 9ª",
  dim: "diminuto",
  m7b5: "meio-diminuto",
  power: "power chord (1ª e 5ª)",
};

export const CIFRA_SAMPLES: Record<CifraSampleId, string> = {
  worship: "G            D/F#          Em7           C\nLugar de segurança, onde posso descansar\nG            D/F#          Em7           C\nEu quero estar contigo e te adorar em todo tempo",
  mpb:     "Cmaj9 | A7(13) | Dm9 | G13 | Em7 | A7(b9) | Dm7 | G7",
  rock:    "E5 | G5 | A5 | C5 | E5 | D5 | A5 | B5"
};

export const CIFRA_STYLES: Record<CfStyleId, CifraStyleDef> = {
  "worship": {
    name: "Worship Moderno (add9 / maj9 / m11)",
    desc: "Prioriza aberturas leves, nonas, quartas/sétimas e notas de extensão sem embolar com o baixo.",
    tip: "Use palhetada leve ou dedilhado com delay pontuado e reverb hall."
  },
  "caged_classic": {
    name: "CAGED Clássico (Shapes C–A–G–E–D)",
    desc: "Monta cada acorde da cifra nos 5 shapes tradicionais CAGED (C, A, G, E, D) com intervalos exatos do acorde.",
    tip: "Use Menor salto para tocar na mesma região do braço ou escolha Só Shape C/A/G/E/D para treinar um formato fixo."
  },
  "neosoul": {
    name: "Pop / MPB / Neo-Soul (7ª/9ª/6/9)",
    desc: "Enriquece os acordes da cifra com sétimas, nonas e cores harmônicas sobre a tônica e terça corretas.",
    tip: "Ideal para bases expressivas com groove suave e dinâmica vocal."
  },
  "rock": {
    name: "Rock / Drive (5ª / 7ª / Sus4)",
    desc: "Voicings firmes e diretos (tônica, quinta e oitava) para bases com overdrive ou distorção.",
    tip: "Mantém o ataque definido mesmo com saturação."
  },
  "bass_slash": {
    name: "Baixo em Evidência (Inversões)",
    desc: "Destaca o baixo da cifra (ou a tônica/inversão) na corda mais grave disponível do voicing.",
    tip: "Ótimo para condução harmônica em duo ou trio sem baixista."
  }
};

export const CHORD_QUALITY_INTERVALS: Record<ChordQuality, ChordQualityDef> = {
  maj:   { intervals: [0, 4, 7],         names: { 0: "1", 4: "3", 7: "5" } },
  min:   { intervals: [0, 3, 7],         names: { 0: "1", 3: "b3", 7: "5" } },
  sus4:  { intervals: [0, 5, 7],         names: { 0: "1", 5: "4", 7: "5" } },
  sus2:  { intervals: [0, 2, 7],         names: { 0: "1", 2: "9", 7: "5" } },
  dom7:  { intervals: [0, 4, 7, 10],     names: { 0: "1", 4: "3", 7: "5", 10: "b7" } },
  maj7:  { intervals: [0, 4, 7, 11],     names: { 0: "1", 4: "3", 7: "5", 11: "7M" } },
  m7:    { intervals: [0, 3, 7, 10],     names: { 0: "1", 3: "b3", 7: "5", 10: "b7" } },
  add9:  { intervals: [0, 4, 7, 2],      names: { 0: "1", 4: "3", 7: "5", 2: "9" } },
  m9:    { intervals: [0, 3, 7, 10, 2],  names: { 0: "1", 3: "b3", 7: "5", 10: "b7", 2: "9" } },
  dim:   { intervals: [0, 3, 6],         names: { 0: "1", 3: "b3", 6: "b5" } },
  m7b5:  { intervals: [0, 3, 6, 10],     names: { 0: "1", 3: "b3", 6: "b5", 10: "b7" } },
  power: { intervals: [0, 7],            names: { 0: "1", 7: "5" } }
};

// 60 mathematically verified, 100% playable CAGED templates (all stretches <= 4 frets)
export const CAGED_TEMPLATES: Record<CagedShapeId, CagedTemplateDef> = {
  "C": {
    anchorStr: 4,
    qualities: {
      maj:   [[4, 0], [3, -1], [2, -3], [1, -2], [0, -3]],
      add9:  [[4, 0], [3, -1], [2, -3], [1, 0],  [0, -3]],
      maj7:  [[4, 0], [3, -1], [2, -3], [1, -3], [0, -3]],
      dom7:  [[4, 0], [3, -1], [2, 0],  [1, -2]],
      sus4:  [[4, 0], [3, 0],  [2, -3], [1, -2]],
      sus2:  [[4, 0], [3, -3], [2, -3], [1, 0]],
      min:   [[4, 0], [3, -2], [2, -3], [1, -2]],
      m7:    [[4, 0], [3, -2], [2, 0],  [1, -2]],
      m9:    [[4, 0], [3, -2], [2, 0],  [1, 0]],
      dim:   [[4, 0], [3, -2], [2, -4], [1, -2]],
      m7b5:  [[4, 0], [3, 1],  [2, 0],  [1, 1]],
      power: [[4, 0], [3, 2],  [2, 2]]
    }
  },
  "A": {
    anchorStr: 4,
    qualities: {
      maj:   [[4, 0], [3, 2], [2, 2], [1, 2], [0, 0]],
      add9:  [[4, 0], [3, 2], [2, 4], [1, 2], [0, 0]],
      maj7:  [[4, 0], [3, 2], [2, 1], [1, 2], [0, 0]],
      dom7:  [[4, 0], [3, 2], [2, 0], [1, 2], [0, 0]],
      sus4:  [[4, 0], [3, 2], [2, 2], [1, 3], [0, 0]],
      sus2:  [[4, 0], [3, 2], [2, 2], [1, 0], [0, 0]],
      min:   [[4, 0], [3, 2], [2, 2], [1, 1], [0, 0]],
      m7:    [[4, 0], [3, 2], [2, 0], [1, 1], [0, 0]],
      m9:    [[4, 0], [3, 2], [2, 4], [1, 1], [0, 0]],
      dim:   [[4, 0], [3, 1], [2, 2], [1, 1]],
      m7b5:  [[4, 0], [3, 1], [2, 0], [1, 1]],
      power: [[4, 0], [3, 2], [2, 2]]
    }
  },
  "G": {
    anchorStr: 5,
    qualities: {
      maj:   [[5, 0], [4, -1], [3, -3], [2, -3], [1, -3], [0, 0]],
      add9:  [[5, 0], [4, -1], [3, -3], [2, -1], [1, 0],  [0, 0]],
      maj7:  [[5, 0], [4, -1], [3, -3], [2, -3], [1, -3], [0, -1]],
      dom7:  [[5, 0], [4, -1], [3, -3], [2, -3], [1, -3], [0, -2]],
      sus4:  [[5, 0], [3, -3], [2, -3], [1, -2], [0, 0]],
      sus2:  [[5, 0], [3, -3], [2, -1], [1, 0],  [0, 0]],
      min:   [[5, 0], [4, -2], [3, -3], [2, -3], [1, 0],  [0, 0]],
      m7:    [[5, 0], [4, -2], [3, -3], [2, 0],  [1, 0],  [0, 0]],
      m9:    [[5, 0], [4, -2], [3, -3], [2, -1], [1, 0]],
      dim:   [[5, 0], [4, 1],  [3, 2],  [2, 0]],
      m7b5:  [[5, 0], [3, 0],  [2, 0],  [1, -1]],
      power: [[5, 0], [4, 2],  [3, 2]]
    }
  },
  "E": {
    anchorStr: 5,
    qualities: {
      maj:   [[5, 0], [4, 2], [3, 2], [2, 1], [1, 0], [0, 0]],
      add9:  [[5, 0], [4, 2], [3, 4], [2, 1], [1, 0]],
      maj7:  [[5, 0], [3, 1], [2, 1], [1, 0]],
      dom7:  [[5, 0], [4, 2], [3, 0], [2, 1], [1, 0], [0, 0]],
      sus4:  [[5, 0], [4, 2], [3, 2], [2, 2], [1, 0], [0, 0]],
      sus2:  [[5, 0], [4, 2], [3, 4], [2, 4]],
      min:   [[5, 0], [4, 2], [3, 2], [2, 0], [1, 0], [0, 0]],
      m7:    [[5, 0], [4, 2], [3, 0], [2, 0], [1, 0], [0, 0]],
      m9:    [[5, 0], [4, 2], [3, 0], [2, 0], [1, 0], [0, 2]],
      dim:   [[5, 0], [4, 1], [3, 2], [2, 0]],
      m7b5:  [[5, 0], [3, 0], [2, 0], [1, -1]],
      power: [[5, 0], [4, 2], [3, 2]]
    }
  },
  "D": {
    anchorStr: 3,
    qualities: {
      maj:   [[3, 0], [2, 2], [1, 3], [0, 2]],
      add9:  [[3, 0], [2, 2], [1, 3], [0, 0]],
      maj7:  [[3, 0], [2, 2], [1, 2], [0, 2]],
      dom7:  [[3, 0], [2, 2], [1, 1], [0, 2]],
      sus4:  [[3, 0], [2, 2], [1, 3], [0, 3]],
      sus2:  [[3, 0], [2, 2], [1, 3], [0, 0]],
      min:   [[3, 0], [2, 2], [1, 3], [0, 1]],
      m7:    [[3, 0], [2, 2], [1, 1], [0, 1]],
      m9:    [[3, 0], [2, 2], [1, 1], [0, 0]],
      dim:   [[3, 0], [2, 1], [1, 3], [0, 1]],
      m7b5:  [[3, 0], [2, 1], [1, 1], [0, 1]],
      power: [[3, 0], [2, 2], [1, 3]]
    }
  }
};

export const CAGED_SHAPE_ORDER: readonly CagedShapeId[] = ["C", "A", "G", "E", "D"];

export const PT_STOPWORDS: ReadonlySet<string> = new Set([
  "a", "as", "o", "os", "e", "é", "em", "no", "na", "nos", "nas", "de", "do", "da", "dos", "das",
  "ao", "aos", "com", "por", "para", "sem", "sob", "sobre", "um", "uma", "uns", "umas",
  "que", "quem", "qual", "quais", "onde", "como", "quando", "porque", "porquê",
  "eu", "tu", "ele", "ela", "nós", "vós", "eles", "elas", "me", "te", "se", "nos", "lhe", "lhes",
  "meu", "minha", "meus", "minhas", "teu", "tua", "teus", "tuas", "seu", "sua", "seus", "suas",
  "nosso", "nossa", "nossos", "nossas", "este", "esta", "esse", "essa", "aquele", "aquela", "isso", "isto", "aquilo",
  "pai", "rei", "luz", "paz", "fé", "céu", "céus", "mar", "sol", "lua", "voz", "som", "cor", "dor", "mal", "bem", "bom", "boa",
  "deus", "jesus", "senhor", "glória", "amor", "vida", "alma", "terra", "mundo", "graça", "santo",
  "todo", "toda", "todos", "todas", "cada", "mais", "menos", "muito", "muita", "só", "já", "não", "sim", "mas", "ou",
  "vai", "vem", "ver", "ser", "ter", "estar", "fazer", "dizer", "dar", "ir", "vir", "ouvir", "cantar", "adorar", "louvar",
  "entre", "até", "após", "desde", "ante", "contra", "dentro", "fora", "hoje", "sempre", "nunca", "aqui", "ali",
  "intro", "introdução", "verso", "estrofe", "refrão", "refrao", "ponte", "solo", "final", "coro", "parte", "primeira", "segunda", "terceira"
]);

export const STRICT_CHORD_RE: RegExp = /^([A-Ga-g])([#b]?)(?:m(?:aj)?7?|maj7?|M7?|7M|7\+|add(?:9|11|13)|sus(?:2|4)?|dim|°|ø|aug|\+|6(?:\/9)?|4(?:\/[79])?|7(?:\/(?:4|9|11|13))?|9|11|13|\((?:b|#)?\d+(?:,\s*(?:b|#)?\d+)*\)|(?:b|#)?\d+)*(?:\/([A-Ga-g])([#b]?))?$/;
