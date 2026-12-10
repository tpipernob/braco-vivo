import { INLAY_FRETS, MAX_FRET, STRINGS } from "./music-theory";
import type { FretboardBaseContext } from "./types";

export function buildFretboardBase(svg: SVGSVGElement, anchorStringIdx = -1): FretboardBaseContext {
  svg.innerHTML = "";
  svg.setAttribute("data-fret-count", String(MAX_FRET + 1));
  const width = 1240;
  const height = 270;
  const leftMargin = 56;
  const rightMargin = 24;
  const topMargin = 28;
  const bottomMargin = 34;

  const boardWidth = width - leftMargin - rightMargin;
  const boardHeight = height - topMargin - bottomMargin;
  const numFrets = MAX_FRET + 1;
  const fretWidth = boardWidth / numFrets;
  const stringSpacing = boardHeight / 5;

  const createSvgEl = (tag: string, attrs: Record<string, string | number> = {}): SVGElement => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  };

  const getCx = (fret: number): number => leftMargin + fret * fretWidth + fretWidth / 2;
  const getCy = (stringIdx: number): number => topMargin + stringIdx * stringSpacing;

  svg.appendChild(createSvgEl("rect", {
    x: leftMargin,
    y: topMargin - 10,
    width: fretWidth,
    height: boardHeight + 20,
    fill: "var(--open-col-bg)"
  }));

  for (let f = 0; f <= MAX_FRET; f++) {
    const xLeft = leftMargin + f * fretWidth;
    const xCenter = xLeft + fretWidth / 2;

    const numText = createSvgEl("text", {
      x: xCenter,
      y: height - 10,
      fill: INLAY_FRETS.includes(f) ? "var(--fret-num-inlay)" : "var(--fret-num)",
      "font-size": "12",
      "font-weight": INLAY_FRETS.includes(f) ? "700" : "500",
      "text-anchor": "middle"
    });
    numText.textContent = f === 0 ? "Solta" : String(f);
    svg.appendChild(numText);

    if (INLAY_FRETS.includes(f)) {
      if (f === 12) {
        svg.appendChild(createSvgEl("circle", {
          cx: xCenter, cy: topMargin + stringSpacing * 1.5, r: 6, fill: "var(--inlay-color)"
        }));
        svg.appendChild(createSvgEl("circle", {
          cx: xCenter, cy: topMargin + stringSpacing * 3.5, r: 6, fill: "var(--inlay-color)"
        }));
      } else {
        svg.appendChild(createSvgEl("circle", {
          cx: xCenter, cy: topMargin + stringSpacing * 2.5, r: 6, fill: "var(--inlay-color)"
        }));
      }
    }

    if (f < MAX_FRET) {
      const wireX = xLeft + fretWidth;
      svg.appendChild(createSvgEl("line", {
        x1: wireX,
        y1: topMargin - 10,
        x2: wireX,
        y2: topMargin + boardHeight + 10,
        stroke: f === 0 ? "var(--nut-color)" : "var(--fret-wire)",
        "stroke-width": f === 0 ? "5" : "2"
      }));
    }
  }

  STRINGS.forEach((st, idx) => {
    const y = topMargin + idx * stringSpacing;
    const isAnchorStr = idx === anchorStringIdx;
    const label = createSvgEl("text", {
      x: 26,
      y: y + 4,
      fill: isAnchorStr ? "var(--accent-anchor)" : "var(--string-label)",
      "font-size": "13",
      "font-weight": isAnchorStr ? "800" : "700",
      "text-anchor": "middle"
    });
    label.textContent = `${st.num}ª (${st.name})`;
    svg.appendChild(label);

    svg.appendChild(createSvgEl("line", {
      x1: leftMargin,
      y1: y,
      x2: width - rightMargin,
      y2: y,
      stroke: isAnchorStr ? "var(--accent-anchor)" : "var(--string-wire)",
      "stroke-width": isAnchorStr ? (1.6 + idx * 0.35).toFixed(2) : (1.1 + idx * 0.35).toFixed(2),
      opacity: isAnchorStr ? "0.95" : "0.8"
    }));
  });

  return { createSvgEl, getCx, getCy, leftMargin, topMargin, fretWidth, boardHeight };
}
