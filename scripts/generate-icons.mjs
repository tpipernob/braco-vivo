import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

/**
 * Gerador determinístico zero-dependências das variantes PNG do ícone oficial
 * do Braço Vivo (32×32 fallback de favicon e 180×180 apple-touch-icon),
 * espelhando 1:1 a geometria e paleta de src/assets/favicon.svg com
 * supersampling 4×4 (anti-aliasing por subpixels).
 */

const ROOT = process.cwd();
const ASSETS_DIR = path.resolve(ROOT, "src", "assets");

function parseHex(hex) {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

const C_BG_START = parseHex("#251e19");
const C_BG_MID = parseHex("#1b1817");
const C_BG_END = parseHex("#131519");
const C_BORDER = parseHex("#4c4138");
const C_FRET = parseHex("#8f867c");
const C_STRING = parseHex("#f4f1ea");
const C_HALO = parseHex("#171514");
const C_ROOT = parseHex("#e05246");

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpColor(c1, c2, t) {
  return [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];
}

function blendOver(dst, srcRgb, srcAlpha) {
  const a = Math.max(0, Math.min(1, srcAlpha));
  const outA = a + dst[3] * (1 - a);
  if (outA <= 0) return [0, 0, 0, 0];
  return [
    (srcRgb[0] * a + dst[0] * dst[3] * (1 - a)) / outA,
    (srcRgb[1] * a + dst[1] * dst[3] * (1 - a)) / outA,
    (srcRgb[2] * a + dst[2] * dst[3] * (1 - a)) / outA,
    outA,
  ];
}

function sdRoundedBox(px, py, cx, cy, hx, hy, r) {
  const qx = Math.abs(px - cx) - (hx - r);
  const qy = Math.abs(py - cy) - (hy - r);
  const mx = Math.max(qx, 0);
  const my = Math.max(qy, 0);
  return Math.hypot(mx, my) + Math.min(Math.max(qx, qy), 0) - r;
}

function sdSegment(px, py, ax, ay, bx, by) {
  const pax = px - ax;
  const pay = py - ay;
  const bax = bx - ax;
  const bay = by - ay;
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay) / (bax * bax + bay * bay)));
  return Math.hypot(pax - bax * h, pay - bay * h);
}

function sampleIcon(u, v, fullBleed = false) {
  // u, v em espaço lógico [0, 64]
  let color = [0, 0, 0, 0];

  // Diagonal gradient matching linearGradient (0,0) -> (1,1)
  const t = Math.max(0, Math.min(1, ((u - 2) + (v - 2)) / 120));
  const bgRgb =
    t <= 0.55
      ? lerpColor(C_BG_START, C_BG_MID, t / 0.55)
      : lerpColor(C_BG_MID, C_BG_END, (t - 0.55) / 0.45);

  if (fullBleed) {
    // Atalho móvel (180x180): fundo contínuo sem cantos transparentes para evitar borda preta sob a máscara do SO
    color = [bgRgb[0], bgRgb[1], bgRgb[2], 1];
    const dInner = sdRoundedBox(u, v, 32, 32, 30, 30, 14);
    if (Math.abs(dInner) <= 0.9) {
      color = blendOver(color, C_BORDER, 0.75);
    }
  } else {
    // Medallion rounded rect: x=2..62, y=2..62, rx=14, stroke-width=2
    const dOuter = sdRoundedBox(u, v, 32, 32, 30, 30, 14);
    if (dOuter <= 1.0) {
      if (dOuter <= 0) {
        color = [bgRgb[0], bgRgb[1], bgRgb[2], 1];
      }
      // Stroke centered on dOuter = 0 with half-width 1.0
      if (Math.abs(dOuter) <= 1.0) {
        color = blendOver(color, C_BORDER, 1);
      }
    } else {
      return color;
    }
  }

  // 2 vertical frets (x=23 and x=41, y=12..52, width=2.8, opacity=0.7)
  const dFret1 = sdSegment(u, v, 23, 12, 23, 52);
  const dFret2 = sdSegment(u, v, 41, 12, 41, 52);
  if (Math.min(dFret1, dFret2) <= 1.4) {
    color = blendOver(color, C_FRET, 0.7);
  }

  // 3 horizontal strings (y=18, 32, 46, x=12..52, widths 3.0, 3.5, 4.0, opacity=0.92)
  const dStr1 = sdSegment(u, v, 12, 18, 52, 18);
  const dStr2 = sdSegment(u, v, 12, 32, 52, 32);
  const dStr3 = sdSegment(u, v, 12, 46, 52, 46);
  if (dStr1 <= 1.5 || dStr2 <= 1.75 || dStr3 <= 2.0) {
    color = blendOver(color, C_STRING, 0.92);
  }

  // Top note marker (cx=32, cy=18)
  const dTop = Math.hypot(u - 32, v - 18);
  if (dTop <= 7.2) {
    color = blendOver(color, C_HALO, 1);
  }
  if (dTop <= 5.5) {
    color = blendOver(color, C_STRING, 1);
  }

  // Bottom root note marker (cx=32, cy=46)
  const dRoot = Math.hypot(u - 32, v - 46);
  if (dRoot <= 8.4) {
    color = blendOver(color, C_HALO, 1);
  }
  if (dRoot <= 6.8) {
    color = blendOver(color, C_ROOT, 1);
  }
  if (dRoot <= 2.2) {
    color = blendOver(color, C_STRING, 1);
  }

  return color;
}

function renderRgba(size, samplesPerAxis = 4, fullBleed = false) {
  const rgba = Buffer.alloc(size * size * 4);
  const totalSamples = samplesPerAxis * samplesPerAxis;
  const scale = 64 / size;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let rAcc = 0;
      let gAcc = 0;
      let bAcc = 0;
      let aAcc = 0;

      for (let sy = 0; sy < samplesPerAxis; sy++) {
        for (let sx = 0; sx < samplesPerAxis; sx++) {
          const u = (x + (sx + 0.5) / samplesPerAxis) * scale;
          const v = (y + (sy + 0.5) / samplesPerAxis) * scale;
          const [r, g, b, a] = sampleIcon(u, v, fullBleed);
          rAcc += r * a;
          gAcc += g * a;
          bAcc += b * a;
          aAcc += a;
        }
      }

      const idx = (y * size + x) * 4;
      const avgA = aAcc / totalSamples;
      if (aAcc > 0) {
        rgba[idx] = Math.round(rAcc / aAcc);
        rgba[idx + 1] = Math.round(gAcc / aAcc);
        rgba[idx + 2] = Math.round(bAcc / aAcc);
        rgba[idx + 3] = Math.round(avgA * 255);
      } else {
        rgba[idx] = 0;
        rgba[idx + 1] = 0;
        rgba[idx + 2] = 0;
        rgba[idx + 3] = 0;
      }
    }
  }
  return rgba;
}

// CRC32 para chunks PNG
const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter type None
    rgba.copy(raw, rowStart + 1, y * stride, (y + 1) * stride);
  }

  const compressed = zlib.deflateSync(raw, { level: 9 });

  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function generateIcon(filename, size, fullBleed = false) {
  const rgba = renderRgba(size, 4, fullBleed);
  const png = encodePng(size, size, rgba);
  const outPath = path.join(ASSETS_DIR, filename);
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.writeFileSync(outPath, png);
  console.log(`Generated ${path.relative(ROOT, outPath)} (${size}x${size}, ${png.length} bytes)`);
}

generateIcon("favicon-32x32.png", 32, false);
generateIcon("apple-touch-icon.png", 180, true);
