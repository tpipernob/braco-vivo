import fs from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { applyTheme, getCurrentTheme, loadSavedTheme, toggleTheme } from "../src/core/theme";

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe("Migração Retrocompatível da Preferência de Tema (RN-03 / RF-03)", () => {
  const originalLocalStorage = globalThis.localStorage;

  beforeEach(() => {
    document.documentElement.removeAttribute("data-theme");
    document.body.innerHTML = '<button id="btnThemeToggle"></button>';
    Object.defineProperty(globalThis, "localStorage", {
      value: createMemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(globalThis, "localStorage", {
      value: originalLocalStorage,
      configurable: true,
      writable: true,
    });
  });

  it("carrega tema padrão 'dark' quando localStorage está vazio e persiste em braco_vivo_theme", () => {
    loadSavedTheme();

    expect(getCurrentTheme()).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
    expect(globalThis.localStorage.getItem("braco_vivo_theme")).toBe("dark");
  });

  it("migra preferência salva na chave legada pentatonica_theme='light' quando braco_vivo_theme está ausente", () => {
    globalThis.localStorage.setItem("pentatonica_theme", "light");

    loadSavedTheme();

    expect(getCurrentTheme()).toBe("light");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(globalThis.localStorage.getItem("braco_vivo_theme")).toBe("light");
    expect(globalThis.localStorage.getItem("pentatonica_theme")).toBe("light");
  });

  it("prioriza braco_vivo_theme sobre pentatonica_theme quando ambas as chaves existem", () => {
    globalThis.localStorage.setItem("pentatonica_theme", "light");
    globalThis.localStorage.setItem("braco_vivo_theme", "dark");

    loadSavedTheme();

    expect(getCurrentTheme()).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
  });

  it("alterna tema via toggleTheme() atualizando DOM e gravando em braco_vivo_theme", () => {
    applyTheme("dark");
    expect(getCurrentTheme()).toBe("dark");

    toggleTheme();
    expect(getCurrentTheme()).toBe("light");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(globalThis.localStorage.getItem("braco_vivo_theme")).toBe("light");

    toggleTheme();
    expect(getCurrentTheme()).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
    expect(globalThis.localStorage.getItem("braco_vivo_theme")).toBe("dark");
  });

  it("degrada com segurança para 'dark' sem lançar exceção quando localStorage está bloqueado", () => {
    const blockedStorage: Storage = {
      length: 0,
      clear: () => {
        throw new Error("SecurityError");
      },
      getItem: () => {
        throw new Error("SecurityError");
      },
      key: () => {
        throw new Error("SecurityError");
      },
      removeItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {
        throw new Error("SecurityError");
      },
    };
    Object.defineProperty(globalThis, "localStorage", {
      value: blockedStorage,
      configurable: true,
      writable: true,
    });

    expect(() => loadSavedTheme()).not.toThrow();
    expect(getCurrentTheme()).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBeNull();
  });
});

describe("Auditoria de Identidade Pública, Metadados e Integridade Histórica (RF-01, RF-02, RF-05, RF-06, RNF-03)", () => {
  const root = process.cwd();

  it("index.html, package.json, package-lock.json e README.md refletem Braço Vivo sem resquícios do nome antigo", () => {
    const indexHtml = fs.readFileSync(path.resolve(root, "index.html"), "utf-8");
    expect(indexHtml).toContain("<title>Braço Vivo — Estúdio Interativo de Guitarra</title>");
    expect(indexHtml).toContain('<span class="nav-brand-name">Braço Vivo</span>');
    expect(indexHtml).toContain('<span class="nav-brand-tagline">Estúdio Interativo de Guitarra</span>');
    expect(indexHtml).not.toContain("Estúdio de Guitarra — Pentatônica, Matrizes CAGED");

    const pkg = JSON.parse(fs.readFileSync(path.resolve(root, "package.json"), "utf-8")) as {
      name: string;
      description: string;
    };
    expect(pkg.name).toBe("braco-vivo");
    expect(pkg.description).toContain("Braço Vivo — Estúdio Interativo de Guitarra");

    const pkgLock = JSON.parse(fs.readFileSync(path.resolve(root, "package-lock.json"), "utf-8")) as {
      name: string;
      packages: Record<string, { name?: string }>;
    };
    expect(pkgLock.name).toBe("braco-vivo");
    expect(pkgLock.packages[""]?.name).toBe("braco-vivo");

    const readme = fs.readFileSync(path.resolve(root, "README.md"), "utf-8");
    expect(readme).toContain("# Braço Vivo — Estúdio Interativo de Guitarra");
    expect(readme).toContain("braco-vivo/");
    expect(readme).toContain("dist/braco-vivo.html");
    expect(readme).not.toContain("dist/pentatonica.html");
    expect(readme).not.toContain("# Estúdio de Guitarra — Pentatonica");
    expect(readme).not.toContain("Pentatonica/");
  });

  it("metadados em .reversa/ exibem 'Braço Vivo' preservando os módulos pentatonica", () => {
    const configToml = fs.readFileSync(path.resolve(root, ".reversa/config.toml"), "utf-8");
    expect(configToml).toMatch(/\[project\][\s\S]*?name\s*=\s*"Braço Vivo"/);

    const stateJson = JSON.parse(fs.readFileSync(path.resolve(root, ".reversa/state.json"), "utf-8")) as {
      project: string;
      checkpoints: { archaeologist: { modules_analyzed: string[] } };
    };
    expect(stateJson.project).toBe("Braço Vivo");
    expect(stateJson.checkpoints.archaeologist.modules_analyzed).toContain("pentatonica");

    const setupJson = JSON.parse(fs.readFileSync(path.resolve(root, ".reversa/setup.json"), "utf-8")) as {
      "project-name": string;
    };
    expect(setupJson["project-name"]).toBe("Braço Vivo");
  });

  it("mini-site _reversa_docs/ exibe 'Braço Vivo' preservando links e páginas do módulo pentatonica", () => {
    const docsConfig = JSON.parse(
      fs.readFileSync(path.resolve(root, "_reversa_docs/.config.json"), "utf-8")
    ) as { projectName: string; pagesPlanned: string[] };
    expect(docsConfig.projectName).toBe("Braço Vivo");
    expect(docsConfig.pagesPlanned).toContain("features/pentatonica.html");

    const docsIndex = fs.readFileSync(path.resolve(root, "_reversa_docs/index.html"), "utf-8");
    expect(docsIndex).toContain("<title>Índice | Braço Vivo</title>");
    expect(docsIndex).toContain('<span class="project-name">Braço Vivo</span>');
    expect(docsIndex).toContain('href="features/pentatonica.html"');
    expect(docsIndex).not.toContain("| Pentatonica</title>");

    const docsPentaFeature = fs.readFileSync(
      path.resolve(root, "_reversa_docs/features/pentatonica.html"),
      "utf-8"
    );
    expect(docsPentaFeature).toContain("Aba 1: Pentatônica e Células Geométricas | Braço Vivo</title>");
    expect(docsPentaFeature).toContain('data-page="feature-pentatonica"');
  });

  it("preserva integralmente os 28 snapshots históricos em archive/ e o módulo src/modules/pentatonica/", () => {
    const archiveFiles = fs
      .readdirSync(path.resolve(root, "archive"))
      .filter((f) => f.endsWith(".html"));
    expect(archiveFiles.length).toBe(28);
    expect(fs.existsSync(path.resolve(root, "src/modules/pentatonica/index.ts"))).toBe(true);
  });
});
