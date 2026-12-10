import type { TabEvent } from "./types";

export function formatTabLine(stringName: string, events: readonly TabEvent[], totalCols = 38): string {
  const arr = new Array<string>(totalCols).fill("-");
  events.forEach(({ col, text }) => {
    for (let i = 0; i < text.length && col + i < totalCols; i++) {
      arr[col + i] = text[i];
    }
  });
  return `${stringName} |${arr.join("")}|`;
}
