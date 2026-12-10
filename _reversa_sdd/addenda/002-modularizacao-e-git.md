# Adendo: Modularização do Projeto e Versionamento com Git

> Identificador: `002-modularizacao-e-git`
> Data: `2026-12-10T13:50:00Z`
> Cenário: `legado`

## Vigência

Vigente desde 2026-12-10.

## Resumo da entrega

Esta entrega reorganizou o projeto Pentatonica — anteriormente concentrado no monólito `sistema-estudo-guitarra-v31.html` acompanhado de 27 snapshots históricos soltos na raiz — em uma arquitetura modular tipada em **TypeScript (`strict: true`)** sob `src/`, com empacotamento híbrido via **Vite + `vite-plugin-singlefile`** gerando o artefato único offline `dist/pentatonica.html` (`0` CDNs externas, `0` `fetch()`, abrível via `file://`), arquivamento bit-a-bit (SHA-256) dos 28 snapshots históricos em `archive/`, suíte automatizada **Vitest** (`14/14` testes aprovados) e inicialização do repositório Git local na branch `main` com `.gitignore`, `README.md` e commit inicial (`dc778ab`). Todas as **20 de 20 ações** (`T001`–`T020`) de `actions.md` foram concluídas.

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| `_reversa_sdd/inventory.md` | `#2-estrutura-de-diretorios` | `componente-extinto` | Os 28 snapshots históricos `sistema-estudo-*.html` (`v1`–`v31`) saíram da raiz e foram arquivados intactos em `archive/`; na raiz permanece apenas `index.html` como ponto de entrada do build; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/inventory.md` | `#5-pontos-de-entrada-infraestrutura-e-testes` | `componente-novo` | Repositório Git inicializado na branch `main` (`.gitignore`, `README.md`, commit inicial `dc778ab`), `package.json`, `tsconfig.json`, `vite.config.ts` e suíte `tests/` (Vitest); ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#1-visao-geral-arquitetural` | `regra-alterada` | A SPA monolítica deu lugar a módulos físicos TypeScript (`src/styles/main.css`, `index.html`, `src/core/*`, `src/modules/{pentatonica,matrizes-caged-triades,worship-studio,montador-cifra}/*`, `src/ui/window-actions.ts`, `src/main.ts`) compilados em `dist/pentatonica.html`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#4-dividas-tecnicas-identificadas` | `regra-alterada` | Dívidas técnicas `DT-01` (monólito sem Git), `DT-05` (acoplamento implícito global entre abas e core) e `DT-06` (ausência de testes) resolvidas; `DT-02` e `DT-07` permanecem abertas para evoluções futuras. |
| `_reversa_sdd/code-analysis.md` | `#modulo-1-core-audio-theme` | `regra-alterada` | Núcleo decomposto em `src/core/{types,music-theory,theme,audio,fretboard-svg,tab-format,navigation}.ts`, promovendo `HARMONIC_FIELDS` e `WORSHIP_INTERVAL_NAMES` para `music-theory.ts` e eliminando o ciclo core ↔ abas via `registerMainTab()`. |
| `_reversa_sdd/code-analysis.md` | `#resumo-consolidado-da-escavacao-5-5-modulos` | `regra-alterada` | As 4 abas residem em `src/modules/*/` com estado encapsulado (`data.ts`, `engine.ts`/`parser.ts`/`pad.ts`, `index.ts`) e ponte única tipada `src/ui/window-actions.ts` para os 81 handlers inline. |
| `_reversa_sdd/dependencies.md` | `#3-dependencias-de-desenvolvimento-ferramental` | `componente-novo` | Introduzidas `devDependencies` (`vite`, `typescript`, `vite-plugin-singlefile`, `vitest`, `jsdom`) exclusivamente para build e testes; runtime de `dist/pentatonica.html` mantém `0` dependências externas e `0` chamadas de rede. |
| `_reversa_sdd/domain.md` | `#2-regras-de-negocio-implicitas` | `regra-nova` | Todas as regras musicais/sonoras da `v31` e `W001`–`W004`/`O001` foram preservadas; acrescidas as regras de distribuição híbrida (`RN-05`: `src/` → `dist/pentatonica.html`), arquivamento em `archive/` (`RN-04`) e versionamento Git em `main` (`RN-03`). |

## Regras sob vigilância

- `W001`, `W002`, `W003`, `W004`, `W005`, `W006` (mais observação `O001`) — detalhes completos em `_reversa_forward/002-modularizacao-e-git/regression-watch.md`.

## Fontes

- `_reversa_forward/002-modularizacao-e-git/requirements.md`
- `_reversa_forward/002-modularizacao-e-git/legacy-impact.md`
- `_reversa_forward/002-modularizacao-e-git/regression-watch.md`
- `_reversa_forward/002-modularizacao-e-git/progress.jsonl`
