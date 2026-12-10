#!/usr/bin/env node
/**
 * Automated verification suite for sistema-estudo-guitarra-v31.html
 * Feature: 001-correcoes-specs-v30 (RF-01, RF-02, RF-03, RF-04, RF-05)
 * Zero external dependencies — runs locally offline in Node.js 18+.
 */

import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import vm from "node:vm";

const V30_PATH = "sistema-estudo-guitarra-v30.html";
const V31_PATH = "sistema-estudo-guitarra-v31.html";
const EXPECTED_V30_SHA256_PREFIX = "622e6054c381";

const v30Buf = fs.readFileSync(V30_PATH);
const v30Hash = crypto.createHash("sha256").update(v30Buf).digest("hex");
assert.ok(
  v30Hash.startsWith(EXPECTED_V30_SHA256_PREFIX),
  `v30 SHA-256 altered! Expected prefix ${EXPECTED_V30_SHA256_PREFIX}, got ${v30Hash}`
);

const v31Html = fs.readFileSync(V31_PATH, "utf8");

// 1. Offline / zero external runtime dependencies check
assert.equal(
  /<script[^>]+src=["']https?:\/\//i.test(v31Html),
  false,
  "v31 must not include external CDN <script src>"
);
assert.equal(
  /<link[^>]+href=["']https?:\/\//i.test(v31Html),
  false,
  "v31 must not include external CDN <link href>"
);
assert.equal(/\bfetch\s*\(/.test(v31Html), false, "v31 must not call fetch()");

const scriptMatch = v31Html.match(/<script>([\s\S]*?)<\/script>/);
assert.ok(scriptMatch, "Inline <script> block not found in v31");
const jsCode = scriptMatch[1];

// 2. Syntax check
new vm.Script(jsCode, { filename: V31_PATH });

// 3. Build deterministic mock DOM / SVG / Web Audio / Timer harness
function makeClassList(initial = []) {
  const set = new Set(initial);
  return {
    add: (...cls) => cls.forEach(c => set.add(c)),
    remove: (...cls) => cls.forEach(c => set.delete(c)),
    toggle: (c, force) => {
      if (force === undefined) {
        if (set.has(c)) { set.delete(c); return false; }
        set.add(c); return true;
      }
      if (force) set.add(c); else set.delete(c);
      return Boolean(force);
    },
    contains: (c) => set.has(c),
    toArray: () => [...set]
  };
}

function makeEl(tag, id = "") {
  const attrs = {};
  const children = [];
  return {
    tagName: tag.toUpperCase(),
    id,
    attrs,
    children,
    style: {},
    className: "",
    classList: makeClassList(),
    value: "",
    textContent: "",
    _innerHTML: "",
    get innerHTML() { return this._innerHTML; },
    set innerHTML(v) {
      this._innerHTML = String(v);
      if (v === "") children.length = 0;
    },
    setAttribute(k, v) { attrs[k] = String(v); },
    getAttribute(k) { return attrs[k] ?? null; },
    removeAttribute(k) { delete attrs[k]; },
    appendChild(child) { children.push(child); return child; },
    addEventListener() {},
    scrollIntoView() {},
    focus() {},
    querySelectorAll() { return []; },
    querySelector() { return null; }
  };
}

function createHarness() {
  const elements = new Map();
  const getEl = (id) => {
    if (!elements.has(id)) elements.set(id, makeEl("div", id));
    return elements.get(id);
  };

  // Fake controllable clock & timers
  let nowMs = 0;
  let nextTimerId = 1;
  const timers = new Map();
  const fakeSetTimeout = (fn, delay = 0) => {
    const id = nextTimerId++;
    timers.set(id, { id, fn, runAt: nowMs + delay });
    return id;
  };
  const fakeClearTimeout = (id) => { timers.delete(id); };
  const advanceTime = (ms) => {
    const target = nowMs + ms;
    while (true) {
      const due = [...timers.values()]
        .filter(t => t.runAt <= target)
        .sort((a, b) => a.runAt - b.runAt || a.id - b.id);
      if (due.length === 0) break;
      const next = due[0];
      timers.delete(next.id);
      nowMs = next.runAt;
      next.fn();
    }
    nowMs = target;
  };

  // Fake Web Audio API tracking every oscillator instance
  const allOscs = [];
  class FakeAudioContext {
    constructor() {
      this.state = "running";
      this.destination = {};
    }
    get currentTime() { return nowMs / 1000; }
    resume() { this.state = "running"; }
    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          linearRampToValueAtTime() {},
          exponentialRampToValueAtTime() {},
          setTargetAtTime() {}
        },
        connect() {},
        disconnect() {}
      };
    }
    createBiquadFilter() {
      return {
        type: "lowpass",
        frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        Q: { setValueAtTime() {} },
        connect() {}
      };
    }
    createOscillator() {
      const osc = {
        type: "sine",
        freqVal: 0,
        started: false,
        stopped: false,
        frequency: {
          setValueAtTime(v) { osc.freqVal = v; }
        },
        connect() {},
        disconnect() {},
        start() { this.started = true; },
        stop() { this.stopped = true; }
      };
      allOscs.push(osc);
      return osc;
    }
  }

  const storage = new Map();
  const ctx = {
    console,
    Math,
    Date,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    JSON,
    parseInt,
    parseFloat,
    isNaN,
    setTimeout: fakeSetTimeout,
    clearTimeout: fakeClearTimeout,
    localStorage: {
      getItem: (k) => storage.has(k) ? storage.get(k) : null,
      setItem: (k, v) => storage.set(k, String(v))
    },
    document: {
      documentElement: makeEl("html"),
      getElementById: (id) => getEl(id),
      createElement: (tag) => makeEl(tag),
      createElementNS: (_ns, tag) => makeEl(tag),
      querySelectorAll: () => [],
      querySelector: () => null
    }
  };
  ctx.window = {
    AudioContext: FakeAudioContext,
    webkitAudioContext: FakeAudioContext
  };

  vm.createContext(ctx);
  vm.runInContext(jsCode, ctx, { filename: V31_PATH });
  const lexical = vm.runInContext("({ state, mcState, wsState, cfState })", ctx);
  Object.assign(ctx, lexical);
  return { ctx, elements, getEl, allOscs, advanceTime };
}

function collectSvgNodes(root, acc = []) {
  for (const ch of root.children || []) {
    acc.push(ch);
    collectSvgNodes(ch, acc);
  }
  return acc;
}

function countMuteXMarks(svgEl) {
  // Each muted string X is drawn as 2 crossed <line> elements above topPad (y1 < 35, y2 < 35)
  const lines = collectSvgNodes(svgEl).filter(el => el.tagName === "LINE");
  const diagLines = lines.filter(l => {
    const x1 = parseFloat(l.attrs.x1), x2 = parseFloat(l.attrs.x2);
    const y1 = parseFloat(l.attrs.y1), y2 = parseFloat(l.attrs.y2);
    return x1 !== x2 && y1 !== y2;
  });
  return diagLines.length / 2;
}

const results = [];
function test(name, fn) {
  try {
    fn();
    results.push({ name, ok: true });
    console.log(`PASS: ${name}`);
  } catch (err) {
    results.push({ name, ok: false, err });
    console.error(`FAIL: ${name}\n  ${err.message}`);
  }
}

// --- RF-01: Troca de tonalidade com Ambient Pad sem corrida ---
test("RF-01a: Trocar tom com Ambient Pad ligado mantém novo pad ativo após 600ms", () => {
  const { ctx, allOscs, advanceTime } = createHarness();
  ctx.startWorshipPad();
  const firstPadOscs = [...allOscs];
  assert.equal(firstPadOscs.length, 6, "Primeiro pad deve criar 6 osciladores");
  assert.equal(firstPadOscs.every(o => o.started && !o.stopped), true);

  // Trocar tom de G (7) para C (0)
  ctx.setWsKey(0);
  const secondPadOscs = allOscs.slice(6);
  assert.equal(secondPadOscs.length, 6, "Novo pad deve criar 6 novos osciladores");

  // Avançar 600ms (> 400ms do fade-out do pad antigo)
  advanceTime(600);
  assert.equal(firstPadOscs.every(o => o.stopped), true, "Osciladores antigos devem ter sido parados");
  assert.equal(secondPadOscs.every(o => o.started && !o.stopped), true, "Novos osciladores devem continuar ativos");
  assert.equal(ctx.wsState.padOn, true, "wsState.padOn deve permanecer true");
});

test("RF-01b: Trocas rápidas sucessivas (<200ms) deixam apenas o último pad tocando", () => {
  const { ctx, allOscs, advanceTime } = createHarness();
  ctx.startWorshipPad();
  advanceTime(100);
  ctx.setWsKey(2); // D
  advanceTime(100);
  ctx.setWsKey(9); // A
  advanceTime(100);
  ctx.setWsKey(4); // E
  advanceTime(600);

  const olderOscs = allOscs.slice(0, allOscs.length - 6);
  const latestOscs = allOscs.slice(-6);
  assert.equal(olderOscs.every(o => o.stopped), true, "Todos os pads anteriores devem estar parados");
  assert.equal(latestOscs.every(o => o.started && !o.stopped), true, "Apenas o último pad (E) deve permanecer ativo");
  assert.equal(ctx.wsState.padOn, true);
});

// --- RF-02: Desligar Ambient Pad ao sair da Aba 3 ---
test("RF-02a: Trocar da Aba 3 para Aba 1 desliga Ambient Pad automaticamente", () => {
  const { ctx, allOscs, getEl, advanceTime } = createHarness();
  ctx.switchMainTab("worship");
  ctx.startWorshipPad();
  assert.equal(ctx.wsState.padOn, true);

  ctx.switchMainTab("penta");
  advanceTime(500);
  assert.equal(ctx.wsState.padOn, false, "wsState.padOn deve ficar false ao sair da Aba 3");
  assert.equal(allOscs.every(o => o.stopped), true, "Todos os osciladores do pad devem parar");
  assert.ok(getEl("btnWsPad").innerHTML.includes("OFF"), "Botão do pad deve indicar OFF");
});

test("RF-02b: Clicar em grau dentro da Aba 3 NÃO desliga o Ambient Pad", () => {
  const { ctx, allOscs, advanceTime } = createHarness();
  ctx.switchMainTab("worship");
  ctx.startWorshipPad();
  const padOscs = allOscs.slice(-6);

  ctx.selectWorshipDegree(3); // dispara refreshWorshipTab -> stopAudio() + playActiveWorshipChord()
  advanceTime(500);
  assert.equal(ctx.wsState.padOn, true, "Pad deve permanecer ligado dentro da Aba 3");
  assert.equal(padOscs.every(o => !o.stopped), true, "Osciladores do pad não podem parar ao tocar acordes da Aba 3");
});

// --- RF-03: Marcadores X sempre visíveis nas Abas 2 e 3 ---
test("RF-03a: Aba 2 Matriz Base (am_c) exibe X na 6ª corda mesmo com áudio ativo (muteEnabled=false)", () => {
  const { ctx, getEl } = createHarness();
  ctx.mcState.muteEnabled = false;
  ctx.mcState.subMode = "matrix";
  ctx.mcState.matrixType = "am_c"; // mutedStrings: [5] -> 1 corda mutada
  ctx.mcState.selectedCard = "base";
  ctx.renderMatrixDisplay();

  const xCount = countMuteXMarks(getEl("mcMainVerticalSvg"));
  assert.equal(xCount, 1, `Matriz Base am_c deve exibir 1 X com áudio ativo, encontrado ${xCount}`);
});

test("RF-03b: Aba 2 Acorde de 4 cordas exibe 2 X com áudio ativo e mantém 2 X ao ligar mudo", () => {
  const { ctx, getEl } = createHarness();
  ctx.mcState.muteEnabled = false;
  ctx.mcState.subMode = "matrix";
  ctx.mcState.matrixType = "am_c";
  ctx.mcState.selectedCard = 0; // I (4 cordas)
  ctx.renderMatrixDisplay();
  assert.equal(countMuteXMarks(getEl("mcMainVerticalSvg")), 2);

  ctx.toggleMcMute();
  assert.equal(ctx.mcState.muteEnabled, true);
  assert.equal(countMuteXMarks(getEl("mcMainVerticalSvg")), 2, "Ligar mudo não deve alterar os X");
});

test("RF-03c: Aba 2 Tríades (3 cordas) exibe 3 X com áudio ativo", () => {
  const { ctx, getEl } = createHarness();
  ctx.mcState.muteEnabled = false;
  ctx.mcState.subMode = "triads";
  ctx.mcState.triadSet = "high";
  const invs = ctx.getTriadInversionsForDegree(0);
  const svg = makeEl("svg");
  ctx.buildVerticalTriadSvg(svg, invs[0]);
  assert.equal(countMuteXMarks(svg), 3, "Tríade de 3 cordas deve exibir 3 X com áudio ativo");
});

test("RF-03d: Aba 3 Worship (acorde de 3 ou 4 cordas) exibe X nas cordas não tocadas com áudio ativo", () => {
  const { ctx, getEl } = createHarness();
  ctx.wsState.muteEnabled = false;
  ctx.wsState.category = "upper";
  ctx.wsState.selectedDegIdx = 0; // add9 Agudo (3 cordas: G-B-e -> 3 cordas mutadas)
  ctx.renderWorshipDisplay();
  const wData = ctx.getWorshipChordData(0);
  const expectedMuted = 6 - new Set(wData.notes.map(n => n.stringIdx)).size;
  assert.equal(countMuteXMarks(getEl("wsMainVerticalSvg")), expectedMuted);
});

// --- RF-04: Margem superior na Aba 4 sem corte ---
test("RF-04: Aba 4 (normal e mini) mantém círculo O, anel verde de topo e X com y >= 1", () => {
  const { ctx } = createHarness();
  ctx.cfState.style = "caged_classic";
  ctx.cfState.shapeFilter = "E";
  const chord = ctx.parseCifraText("Em7")[0];
  const voicing = ctx.buildAccurateChordVoicing(chord, "E", "caged_classic", 0);
  assert.equal(voicing.hasOpen, true, "Em7 em shape E deve ter cordas soltas");

  for (const isMini of [false, true]) {
    const svg = makeEl("svg");
    ctx.buildCfVerticalSvg(svg, voicing, isMini);
    const nodes = collectSvgNodes(svg);
    const circles = nodes.filter(n => n.tagName === "CIRCLE");
    const lines = nodes.filter(n => n.tagName === "LINE");
    assert.ok(circles.length > 0, "Diagrama deve conter círculos");
    for (const c of circles) {
      const cy = parseFloat(c.attrs.cy);
      const r = parseFloat(c.attrs.r);
      const sw = parseFloat(c.attrs["stroke-width"] || "0");
      const topEdge = cy - r - sw / 2;
      assert.ok(
        topEdge >= 1,
        `Corte detectado (isMini=${isMini}): cy=${cy}, r=${r}, sw=${sw} => topEdge=${topEdge}`
      );
    }
    for (const l of lines) {
      const minY = Math.min(parseFloat(l.attrs.y1), parseFloat(l.attrs.y2));
      assert.ok(minY >= 1, `Linha acima do topo (isMini=${isMini}): minY=${minY}`);
    }
  }
});

const failed = results.filter(r => !r.ok);
console.log(`\nResumo: ${results.length - failed.length}/${results.length} testes aprovados.`);
if (failed.length > 0) process.exit(1);
