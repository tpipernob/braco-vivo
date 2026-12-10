# Investigation: Modularização do Projeto e Versionamento com Git

> Identificador: `002-modularizacao-e-git`
> Data: `2026-12-10`
> Base analisada: `sistema-estudo-guitarra-v31.html` (7.877 linhas), `_reversa_sdd/architecture.md`, `_reversa_sdd/code-analysis.md`, `_reversa_sdd/dependencies.md`, `_reversa_sdd/addenda/001-correcoes-specs-v30.md`.

## 1. Diagnóstico Estrutural da Base Canônica (`v31`)

A inspeção direta de `sistema-estudo-guitarra-v31.html` confirmou as fronteiras exatas das camadas e dos 5 domínios:

| Camada / Bloco | Faixa de Linhas (`v31`) | Tamanho aprox. | Observação técnica |
|---|---:|---:|---|
| Estilos CSS3 (`<style>`) | `L10–L1240` | ~1.230 linhas | CSS Custom Properties para temas `dark`/`light`, grids responsivos, SVG styles. Sem dependências externas. |
| Markup HTML5 (`<body>`) | `L1242–L2095` | ~853 linhas | Navegação (`nav.main-nav`) + 4 views (`#viewPenta`, `#viewChords`, `#viewWorship`, `#viewCifra`). Contém **104 handlers inline** (`onclick`, `oninput`, `onchange`). |
| `core-audio-theme` | `L2097–L2370` + `L7831–L7875` | ~318 linhas | Constantes, tema, `switchMainTab`, Web Audio API, `buildFretboardBase`, `formatTabLine`, `init()`. |
| `pentatonica` | `L2371–L3930` | ~1.560 linhas | `SHAPE_OFFSETS`, `ANCHOR_MAP`, `GEOMETRIC_CELLS`, `state`, motor geométrico, prática e licks. |
| `matrizes-caged-triades` | `L3931–L5504` | ~1.574 linhas | `MATRIX_DEFS`, `HARMONIC_FIELDS`, `SONG_PRESETS`, `TRIAD_STRING_SETS`, `mcState`, matrizes, tríades, sequenciador. |
| `worship-studio` | `L5505–L6855` | ~1.351 linhas | `WORSHIP_CAGED_MATRICES`, `WORSHIP_INTERVAL_NAMES`, `WORSHIP_TEMPLATES`, `WORSHIP_PRESETS`, `wsState`, Ambient Pad (`nodesToStop`), pivôs, A/B. |
| `montador-cifra` | `L6856–L7830` | ~975 linhas | `CIFRA_SAMPLES`, `CIFRA_STYLES`, `CHORD_QUALITY_INTERVALS`, 60 `CAGED_TEMPLATES`, `cfState`, parser PT-BR, slash-bass, voice-leading. |

### Acoplamentos Implícitos Detectados (DT-05)

1. **Transversal entre abas:**
   - `worship-studio` lê `HARMONIC_FIELDS` declarado em `matrizes-caged-triades`.
   - `montador-cifra` lê `WORSHIP_INTERVAL_NAMES` declarado em `worship-studio`.
2. **Circular `core-audio-theme` ↔ Abas:**
   - `isAudioMuted()` (no core) lê `state.pentaMute`, `mcState.muteEnabled`, `wsState.muteEnabled` e `cfState.muteEnabled`.
   - `switchMainTab(tabName)` (no core) chama `stopWorshipPad()` (Aba 3) ao sair da aba `"worship"`, e chama `refreshAll()`, `refreshTab2()`, `refreshWorshipTab()`, `refreshCifraTab()`.
   - `init()` (no core) inicializa todas as 4 abas e popula botões de tom (`#keyButtons`, `#mcKeyButtons`, `#wsKeyButtons`).
3. **Handlers inline no DOM:**
   - 104 handlers no HTML estático (`switchMainTab`, `toggleTheme`, `setMode`, `setAnchor`, etc.) + handlers dinâmicos em template strings (`selectGeomCell`, `setShape`, `selectAnchorRole`, `selectAll7TriadCard`, `selectAndPlayTriadInv`, `selectMatrixCard`, `selectWorshipDegree`, `selectCfChord`, etc.).

## 2. Alternativas Avaliadas

### 2.1. Toolchain de Build (TypeScript → Single-File Offline HTML)

| Alternativa | Prós | Contras | Decisão |
|---|---|---|---|
| **Vite + `vite-plugin-singlefile` + TypeScript (`tsc --noEmit`)** | Padrão consolidado no ecossistema TS; dev server instantâneo com HMR (`npm run dev`); `vite-plugin-singlefile` injeta CSS e JS inline automaticamente no HTML; zero dependências de runtime; integra diretamente com Vitest. | Requer plugin leve para renomear `dist/index.html` → `dist/pentatonica.html` (5 linhas em `vite.config.ts`). | **Escolhida (D-01)** |
| **esbuild + script Node customizado de template HTML** | Muito rápido e mínimo. | Exige manter manualmente dev server, recarregamento de CSS, manipulação de HTML e integração de testes; menos ergonômico para evoluções futuras. | Descartada |
| **Webpack + `html-webpack-plugin` + `html-inline-script-webpack-plugin`** | Maduro e configurável. | Configuração pesada e lenta para um projeto client-side sem backend. | Descartada |
| **ES Modules nativos sem build (`<script type="module" src="./src/...">`)** | Zero dependências de build. | **Falha por CORS em `file://`** nos navegadores modernos e não executa TypeScript diretamente no navegador. | Descartada (viola `RN-05`) |

### 2.2. Estratégia para Handlers Inline (`onclick` / `oninput`)

| Alternativa | Prós | Contras | Decisão |
|---|---|---|---|
| **Ponte única tipada `src/ui/window-actions.ts`** | Preserva 100% dos 104 handlers estáticos + ~30 dinâmicos sem risco de omissão; centraliza e tipa cada função exposta; mantém todo estado (`state`, `mcState`, `wsState`, `cfState`) privado dentro dos módulos. | Mantém `onclick="..."` no HTML nesta iteração (pode ser migrado gradualmente para `addEventListener` depois). | **Escolhida (D-04)** |
| **Refatoração total para `addEventListener` / delegação de eventos** | Elimina completamente `onclick` do HTML. | Alto risco de regressão silenciosa em ~134 pontos de interação durante a extração inicial do monólito; escopo além da reorganização estrutural. | Descartada nesta entrega |

### 2.3. Escopo de Refatoração Interna (DT-02 — Renderizadores SVG)

- `_reversa_sdd/architecture.md` registra `DT-02` (4 renderizadores verticais SVG similares).
- **Decisão deliberada:** Nesta feature `002-modularizacao-e-git`, **não** unificaremos os 4 renderizadores SVG em um único componente genérico. Cada aba preserva sua própria função fiel à `v31` (garantindo paridade pixel-a-pixel e preservando `W002`, `W003` e `W004`). A unificação de `DT-02` fica desbloqueada e segura para uma feature futura (ou `/reversa-refactor`), agora sobre código modular e testado.

### 2.4. Framework de Testes

| Alternativa | Prós | Contras | Decisão |
|---|---|---|---|
| **Vitest (+ `jsdom`)** | Executa TypeScript direto sem config extra; compatível com `vite.config.ts`; rápido (< 5s); permite testar módulos TS diretamente e também validar o bundle `dist/pentatonica.html`. | Adiciona `vitest` e `jsdom` em `devDependencies` (nunca no runtime). | **Escolhida (D-05)** |
| **Apenas `node:test` + `vm`** | Zero dependências extras. | Não executa módulos TypeScript/DOM diretamente sem transpilar antes. | Descartada (substituída por Vitest mantendo cobertura equivalente e ampliada) |

## 3. Verificação de Ambiente Local

Validado na máquina local em 2026-12-10:
- **Node.js:** `v26.15.0`
- **npm:** `11.21.3`
- **Git:** `2.54.0 (Apple Git-157)`
- **Arquivos `.html` na raiz:** exatamente **28** (`sistema-estudo-pentatonica*.html` e `sistema-estudo-guitarra-v8..v31.html`).

## 4. Fontes e Referências

- `_reversa_sdd/architecture.md`
- `_reversa_sdd/code-analysis.md`
- `_reversa_sdd/dependencies.md`
- `_reversa_sdd/soul.md`
- `_reversa_sdd/addenda/001-correcoes-specs-v30.md`
- `_reversa_forward/001-correcoes-specs-v30/regression-watch.md`
- Documentação oficial Vite / `vite-plugin-singlefile` / Vitest / TypeScript (`strict: true`).
