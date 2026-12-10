import type { HarmonicDegree, ScaleMode, StringDef } from "./types";

export const NOTES: readonly string[] = [
  "C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"
];

export const NOTE_NAMES_PT: Readonly<Record<string, string>> = {
  "C": "Dó", "C#": "Dó#", "D": "Ré", "Eb": "Mib", "E": "Mi", "F": "Fá",
  "F#": "Fá#", "G": "Sol", "Ab": "Láb", "A": "Lá", "Bb": "Sib", "B": "Si"
};

// Standard tuning: index 0 = 1st string (e), index 5 = 6th string (E)
export const STRINGS: readonly StringDef[] = [
  { num: 1, name: "e", midi: 64, pc: 4 },
  { num: 2, name: "B", midi: 59, pc: 11 },
  { num: 3, name: "G", midi: 55, pc: 7 },
  { num: 4, name: "D", midi: 50, pc: 2 },
  { num: 5, name: "A", midi: 45, pc: 9 },
  { num: 6, name: "E", midi: 40, pc: 4 }
];

export const MAX_FRET = 19;
export const INLAY_FRETS: readonly number[] = [3, 5, 7, 9, 12, 15, 17, 19];

export const HARMONIC_FIELDS: Readonly<Record<ScaleMode, readonly HarmonicDegree[]>> = {
  major: [
    { roman: "I",    offset: 0,  majorIdx: 0, quality: "maj", func: "Tônica (Repouso)" },
    { roman: "ii",   offset: 2,  majorIdx: 1, quality: "min", func: "Subdominante" },
    { roman: "iii",  offset: 4,  majorIdx: 2, quality: "min", func: "Tônica Relativa" },
    { roman: "IV",   offset: 5,  majorIdx: 3, quality: "maj", func: "Subdominante (Abertura)" },
    { roman: "V",    offset: 7,  majorIdx: 4, quality: "maj", func: "Dominante (Tensão)" },
    { roman: "vi",   offset: 9,  majorIdx: 5, quality: "min", func: "Relativa Menor" },
    { roman: "vii°", offset: 11, majorIdx: 6, quality: "dim", func: "Passagem (V/3ª)" }
  ],
  minor: [
    { roman: "i",    offset: 0,  majorIdx: 5, quality: "min", func: "Tônica Menor" },
    { roman: "ii°",  offset: 2,  majorIdx: 6, quality: "dim", func: "Meio-Diminuto" },
    { roman: "bIII", offset: 3,  majorIdx: 0, quality: "maj", func: "Relativa Maior" },
    { roman: "iv",   offset: 5,  majorIdx: 1, quality: "min", func: "Subdominante Menor" },
    { roman: "v",    offset: 7,  majorIdx: 2, quality: "min", func: "Dominante Menor" },
    { roman: "bVI",  offset: 8,  majorIdx: 3, quality: "maj", func: "Subdominante (Épico)" },
    { roman: "bVII", offset: 10, majorIdx: 4, quality: "maj", func: "Subtônica (Resolução)" }
  ]
};

export const WORSHIP_INTERVAL_NAMES: Readonly<Record<number, string>> = {
  0: "1", 1: "b2", 2: "9", 3: "b3", 4: "3", 5: "4",
  6: "b5", 7: "5", 8: "#5", 9: "6", 10: "b7", 11: "7M"
};
