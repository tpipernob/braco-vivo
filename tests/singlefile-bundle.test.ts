import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { WINDOW_ACTIONS } from "../src/ui/window-actions";

describe("Integridade do Bundle Offline Single-File e Ponte UI", () => {
  const root = process.cwd();
  const distHtmlPath = path.resolve(root, "dist", "braco-vivo.html");
  const legacyDistHtmlPath = path.resolve(root, "dist", "pentatonica.html");

  it("todos os handlers inline de index.html e src/ estão registrados em WINDOW_ACTIONS", () => {
    const filesToScan = [
      path.resolve(root, "index.html"),
      path.resolve(root, "src/modules/pentatonica/index.ts"),
      path.resolve(root, "src/modules/matrizes-caged-triades/index.ts"),
      path.resolve(root, "src/modules/worship-studio/index.ts"),
      path.resolve(root, "src/modules/montador-cifra/index.ts"),
    ];

    const referencedFns = new Set<string>();
    const attrRe = /\bon(?:click|input|change)\s*=\s*"([^"]+)"/g;
    const callRe = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/g;

    for (const filePath of filesToScan) {
      const content = fs.readFileSync(filePath, "utf-8");
      let m: RegExpExecArray | null;
      while ((m = attrRe.exec(content)) !== null) {
        const expr = m[1];
        let cm: RegExpExecArray | null;
        while ((cm = callRe.exec(expr)) !== null) {
          const fnName = cm[1];
          if (fnName !== "stopPropagation") {
            referencedFns.add(fnName);
          }
        }
      }
    }

    const registeredKeys = new Set(Object.keys(WINDOW_ACTIONS));
    const missing = Array.from(referencedFns).filter((fn) => !registeredKeys.has(fn));
    expect(missing).toEqual([]);
    expect(referencedFns.size).toBeGreaterThanOrEqual(75);
  });

  it("dist/braco-vivo.html existe, é autocontido (0 CDNs externas, 0 fetch), exibe marca Braço Vivo e não gera dist/pentatonica.html", () => {
    expect(fs.existsSync(distHtmlPath)).toBe(true);
    expect(fs.existsSync(legacyDistHtmlPath)).toBe(false);
    const html = fs.readFileSync(distHtmlPath, "utf-8");

    expect(html.length).toBeGreaterThan(150_000);
    expect(html).toContain("<title>Braço Vivo — Estúdio Interativo de Guitarra</title>");
    expect(html).toContain("class=\"nav-brand-name\"");
    expect(html).toContain("Estúdio Interativo de Guitarra");
    expect(html).not.toContain("Estúdio de Guitarra — Pentatônica, Matrizes CAGED");
    expect(html).not.toContain("Arquivo autônomo HTML5 + Web Audio API");
    expect(html).not.toContain("Funciona offline em computadores, tablets e smartphones");
    expect(html).not.toContain('class="stage-desc"');
    expect(html).toContain("<style");
    expect(html).toContain("<script");
    expect(html).toContain("id=\"fretboardSvg\"");
    expect(html).toContain("id=\"mcMainVerticalSvg\"");
    expect(html).toContain("id=\"wsMainVerticalSvg\"");
    expect(html).toContain("id=\"cfVerticalSvg\"");

    // Zero referências externas em runtime (RF-02 / RN-05)
    expect(html).not.toMatch(/<script[^>]+src\s*=/i);
    expect(html).not.toMatch(/<link[^>]+href\s*=\s*["']https?:/i);
    expect(html).not.toMatch(/\bfetch\s*\(/);

    // Pacote completo de ícones embutido offline (005-icone-e-favicon)
    const distEntries = fs.readdirSync(path.resolve(root, "dist")).filter((name) => !name.startsWith("."));
    expect(distEntries).toEqual(["braco-vivo.html"]);

    const svgIconMatch = html.match(/<link[^>]+rel="icon"[^>]+type="image\/svg\+xml"[^>]+href="([^"]+)"/i);
    const pngIconMatch = html.match(/<link[^>]+rel="icon"[^>]+type="image\/png"[^>]+sizes="32x32"[^>]+href="([^"]+)"/i);
    const touchIconMatch = html.match(/<link[^>]+rel="apple-touch-icon"[^>]+sizes="180x180"[^>]+href="([^"]+)"/i);

    expect(svgIconMatch?.[1]).toMatch(/^data:image\/svg\+xml(;charset=utf-8,|;base64,)/);
    expect(pngIconMatch?.[1]).toMatch(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/);
    expect(touchIconMatch?.[1]).toMatch(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/);

    // Orçamento de peso dos 3 ícones embutidos <= 25 KB (RNF-01)
    const encoder = new TextEncoder();
    const embeddedIconsBytes =
      encoder.encode(svgIconMatch![1]).byteLength +
      encoder.encode(pngIconMatch![1]).byteLength +
      encoder.encode(touchIconMatch![1]).byteLength;
    expect(embeddedIconsBytes).toBeLessThanOrEqual(25 * 1024);
  });

  it("dist/braco-vivo.html inicializa as 4 abas e expõe a ponte UI no runtime", async () => {
    const html = fs.readFileSync(distHtmlPath, "utf-8");
    const scriptMatch = html.match(/<script[^>]*>([\s\S]*?)<\/script>/i);
    expect(scriptMatch).not.toBeNull();

    // Executa o HTML compilado em DOM limpo simulando abertura via file://
    const htmlWithoutModuleScript = html.replace(/<script[^>]*>[\s\S]*?<\/script>/i, "");
    const dom = new JSDOM(htmlWithoutModuleScript, { url: "file:///braco-vivo.html", runScripts: "dangerously" });
    const win = dom.window as unknown as Record<string, unknown>;

    dom.window.eval(scriptMatch![1]);

    if (dom.window.document.readyState === "loading") {
      await new Promise<void>((resolve) => {
        dom.window.document.addEventListener("DOMContentLoaded", () => resolve(), { once: true });
      });
    }

    // Verifica marca visível Braço Vivo e ponte global __BRACO_VIVO_API__
    expect(dom.window.document.title).toBe("Braço Vivo — Estúdio Interativo de Guitarra");
    expect(dom.window.document.querySelector(".nav-brand-name")?.textContent?.trim()).toBe("Braço Vivo");
    expect(dom.window.document.querySelector(".nav-brand-tagline")?.textContent?.trim()).toBe(
      "Estúdio Interativo de Guitarra"
    );
    expect(dom.window.document.querySelector("footer")?.textContent?.trim()).toBe(
      "Braço Vivo — Estúdio Interativo de Guitarra"
    );
    expect(dom.window.document.querySelectorAll(".stage-desc").length).toBe(0);
    expect(win.__BRACO_VIVO_API__).toBeDefined();
    expect(win.__PENTATONICA_API__).toBeUndefined();

    // Verifica que todas as funções da ponte UI (incluindo ações mobile-first) foram expostas em window
    for (const key of Object.keys(WINDOW_ACTIONS)) {
      expect(typeof win[key]).toBe("function");
    }
    expect(typeof win.toggleMobileSettings).toBe("function");
    expect(typeof win.toggleCifraEditor).toBe("function");
    expect(typeof win.mobileDockPlay).toBe("function");
    expect(typeof win.centerActiveFretboard).toBe("function");

    // Verifica bootstrap das 4 abas
    expect(dom.window.document.querySelectorAll("#keyButtons .key-btn").length).toBe(12);
    expect(dom.window.document.querySelectorAll("#mcKeyButtons .key-btn").length).toBe(12);
    expect(dom.window.document.querySelectorAll("#wsKeyButtons .key-btn").length).toBe(12);
    expect(dom.window.document.querySelectorAll("#fretboardSvg .note-group").length).toBeGreaterThan(10);
    expect(dom.window.document.querySelectorAll("#cfChordsCards .prog-chord-card").length).toBeGreaterThan(0);

    // Verifica navegação entre abas sem erros
    const switchFn = win.switchMainTab as (tab: string) => void;
    switchFn("chords");
    expect(dom.window.document.getElementById("viewChords")?.classList.contains("hidden")).toBe(false);
    switchFn("worship");
    expect(dom.window.document.getElementById("viewWorship")?.classList.contains("hidden")).toBe(false);
    switchFn("cifra");
    expect(dom.window.document.getElementById("viewCifra")?.classList.contains("hidden")).toBe(false);
    switchFn("penta");
    expect(dom.window.document.getElementById("viewPenta")?.classList.contains("hidden")).toBe(false);
  });
});
