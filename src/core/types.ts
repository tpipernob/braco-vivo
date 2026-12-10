export type MainTabId = "penta" | "chords" | "worship" | "cifra";
export type ThemeMode = "dark" | "light";
export type ScaleMode = "minor" | "major";

export interface StringDef {
  readonly num: number;
  readonly name: string;
  readonly midi: number;
  readonly pc: number;
}

export interface HarmonicDegree {
  readonly roman: string;
  readonly offset: number;
  readonly majorIdx: number;
  readonly quality: "maj" | "min" | "dim";
  readonly func: string;
}

export interface TabEvent {
  col: number;
  text: string;
}

export interface FretboardBaseContext {
  createSvgEl: (tag: string, attrs?: Record<string, string | number>) => SVGElement;
  getCx: (fret: number) => number;
  getCy: (stringIdx: number) => number;
  leftMargin: number;
  topMargin: number;
  fretWidth: number;
  boardHeight: number;
}

export interface TabRegistration {
  onEnter: () => void;
  onLeave?: () => void;
  isMuted: () => boolean;
}
