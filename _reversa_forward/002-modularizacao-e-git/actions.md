# Actions: Modularização do Projeto e Versionamento com Git

> Identificador: `002-modularizacao-e-git`
> Data: `2026-12-10`
> Roadmap: `_reversa_forward/002-modularizacao-e-git/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 20 |
| Paralelizáveis (`[//]`) | 12 |
| Maior cadeia de dependência | 10 (`T002 → T008 → T010 → T013 → T014 → T016 → T017 → T018 → T019 → T020`) |

## Fase 1, Preparação

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T001 | Criar `package.json` com scripts (`dev`, `build`, `typecheck`, `test`, `check`) e `devDependencies` (`vite`, `typescript`, `vite-plugin-singlefile`, `vitest`, `jsdom`) | - | `[//]` | `package.json` | 🟢 | [X] |
| `[//]` T002 | Criar `tsconfig.json` (`strict: true`, `noEmit: true`, `ES2020`, `DOM`) e `vite.config.ts` com `vite-plugin-singlefile` gerando `dist/pentatonica.html` | - | `[//]` | `tsconfig.json`, `vite.config.ts` | 🟢 | [X] |
| `[//]` T003 | Extrair estilos CSS3 (`L10–L1240`) de `sistema-estudo-guitarra-v31.html` para `src/styles/main.css` e markup HTML5 (`L1242–L2095`) para `index.html` | - | `[//]` | `src/styles/main.css`, `index.html` | 🟢 | [X] |
| T004 | Instalar dependências de desenvolvimento (`npm install`) e validar inicialização do toolchain | T001, T002 | - | `package-lock.json` | 🟢 | [X] |

## Fase 2, Testes

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T005 | Criar suíte `tests/regression-v31.test.ts` cobrindo `W001`–`W004` e `O001` sobre os módulos TypeScript | T004 | `[//]` | `tests/regression-v31.test.ts` | 🟢 | [X] |
| `[//]` T006 | Criar suíte `tests/theory-and-parser.test.ts` cobrindo relativas, células geométricas, inversões de tríades, pivôs worship e parser PT-BR de cifras | T004 | `[//]` | `tests/theory-and-parser.test.ts` | 🟢 | [X] |
| `[//]` T007 | Criar suíte `tests/singlefile-bundle.test.ts` verificando `dist/pentatonica.html` (offline, `0` CDNs, `0` `fetch()`, ponte UI completa no runtime) | T004 | `[//]` | `tests/singlefile-bundle.test.ts` | 🟢 | [X] |

## Fase 3, Núcleo

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T008 | Criar contratos compartilhados `src/core/types.ts` e constantes musicais `src/core/music-theory.ts` (`NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `MAX_FRET`, `INLAY_FRETS`, `HARMONIC_FIELDS`, `WORSHIP_INTERVAL_NAMES`) | T002 | - | `src/core/types.ts`, `src/core/music-theory.ts` | 🟢 | [X] |
| `[//]` T009 | Implementar `src/core/theme.ts` (`localStorage["pentatonica_theme"]`), `src/core/fretboard-svg.ts` (`buildFretboardBase`) e `src/core/tab-format.ts` (`formatTabLine`) | T008 | `[//]` | `src/core/theme.ts`, `src/core/fretboard-svg.ts`, `src/core/tab-format.ts` | 🟢 | [X] |
| `[//]` T010 | Implementar `src/core/audio.ts` (Web Audio API com registro de mute por aba) e `src/core/navigation.ts` (`switchMainTab` com hooks `onEnter`/`onLeave`) | T008 | `[//]` | `src/core/audio.ts`, `src/core/navigation.ts` | 🟢 | [X] |
| `[//]` T011 | Extrair e tipar o módulo `pentatonica` em `src/modules/pentatonica/` (`data.ts`, `engine.ts`, `index.ts`) com estado encapsulado | T009, T010 | `[//]` | `src/modules/pentatonica/index.ts` | 🟢 | [X] |
| `[//]` T012 | Extrair e tipar o módulo `matrizes-caged-triades` em `src/modules/matrizes-caged-triades/` (`data.ts`, `engine.ts`, `index.ts`) preservando `W002` e `W003` | T009, T010 | `[//]` | `src/modules/matrizes-caged-triades/index.ts` | 🟢 | [X] |
| `[//]` T013 | Extrair e tipar `src/modules/worship-studio/pad.ts` (Ambient Pad com captura local `nodesToStop` — `W001`) e `src/modules/worship-studio/data.ts` | T009, T010 | `[//]` | `src/modules/worship-studio/pad.ts`, `src/modules/worship-studio/data.ts` | 🟢 | [X] |
| T014 | Extrair e tipar motor de pivôs/A-B e UI de `worship-studio` em `src/modules/worship-studio/engine.ts` e `src/modules/worship-studio/index.ts` preservando `W003` e `O001` | T013 | - | `src/modules/worship-studio/engine.ts`, `src/modules/worship-studio/index.ts` | 🟢 | [X] |
| `[//]` T015 | Extrair e tipar o módulo `montador-cifra` em `src/modules/montador-cifra/` (`data.ts`, `parser.ts`, `index.ts`) preservando `W004` (`topPad = 42/34`, `bottomPad = 30/26`) | T009, T010 | `[//]` | `src/modules/montador-cifra/index.ts` | 🟢 | [X] |

## Fase 4, Integração

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T016 | Criar ponte tipada `src/ui/window-actions.ts` e ponto de entrada `src/main.ts` registrando callbacks das 4 abas (inclusive `onLeave` do Worship para `O001`) e inicializando o app | T003, T011, T012, T014, T015 | - | `src/ui/window-actions.ts`, `src/main.ts` | 🟢 | [X] |
| T017 | Executar `npm run typecheck`, `npm run build` (`dist/pentatonica.html`) e `npm test` validando 100% de aprovação (exit code `0`) | T005, T006, T007, T016 | - | `dist/pentatonica.html` | 🟢 | [X] |
| T018 | Mover os 28 arquivos `sistema-estudo-*.html` da raiz para `archive/` validando hash SHA-256 bit-a-bit antes e depois | T017 | - | `archive/` | 🟢 | [X] |

## Fase 5, Polimento

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T019 | Criar `.gitignore` (ignorando `.DS_Store`, `node_modules/`, `dist/`, `.reversa/config.user.toml` e temporários) e `README.md` documentando arquitetura, comandos e fluxo Git | T018 | - | `.gitignore`, `README.md` | 🟡 | [X] |
| T020 | Inicializar repositório Git local na branch `main` (`git init -b main`), validar `git status` limpo de arquivos ignorados e registrar o commit inicial | T019 | - | `.git/` | 🟢 | [X] |

## Notas de execução

- Política verificada em `.reversa/reversa-config.json`: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário).
- `npm run typecheck` (`tsc --noEmit`): 0 erros em modo `strict: true`.
- `npm run build` (`vite build` + `vite-plugin-singlefile`): gerou `dist/pentatonica.html` (235,48 kB, gzip 61,59 kB) em ~167 ms, 0 CDNs externas, 0 `fetch()`.
- `npm test` (`vitest run`): 3 arquivos de teste, 14/14 testes aprovados (exit code `0`), incluindo execução completa do bundle `dist/pentatonica.html` em JSDOM simulando `file://` e verificação de todas as 81 funções da ponte UI.
- Arquivamento (`T018`): 28/28 snapshots HTML (`v1`–`v31`) movidos para `archive/` com 100% de paridade SHA-256 (`v30`: `622e6054...`, `v31`: `48ea3a69...`).

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-to-do` | reversa |
| 2026-12-10 | Todas as 20 ações (T001–T020) concluídas via `/reversa-coding` | reversa |
