# Actions: Validador Ergonômico de Acordes e Alocação Real de Dedos

> Identificador: `008-validador-ergonomico`
> Data: `2026-12-10`
> Roadmap: `_reversa_forward/008-validador-ergonomico/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 9 |
| Paralelizáveis (`[//]`) | 5 |
| Maior cadeia de dependência | 5 (`T001 → T004 → T005 → T008 → T009`) |

## Fase 1, Preparação

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T001 | Criar `src/core/ergonomics.ts` com os tipos `FretPoint`, `BarreSpan`, `ErgonomicSolution`, `RepairableNote`, `RepairedVoicingResult`, o solver CSP com backtracking `solveChordFingering()`, o reparador determinístico `repairChordVoicing()` e o renderizador compartilhado `renderVerticalBarreSvg()` | - | `[//]` | `src/core/ergonomics.ts` | 🟢 | [X] |
| `[//]` T002 | Adicionar os tokens `--diagram-barre-fill` e `--diagram-barre-stroke` em `:root` e `[data-theme="light"]` e o estilo base `.barre-bar` em `src/styles/main.css` | - | `[//]` | `src/styles/main.css` | 🟢 | [X] |

## Fase 2, Testes

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T003 | Criar `tests/ergonomics.test.ts` testando o solver CSP (bloqueio de `G` com `D0` e `D/F#` com `D7`, pestanas válidas, acordes abertos, casos reduzidos), varredura exaustiva das 12 tonalidades × 12 qualidades × 5 shapes × 5 estilos + *slash chords*, validação nas Abas 2 e 3 e renderização de `.barre-bar` | T001 | `[//]` | `tests/ergonomics.test.ts` | 🟢 | [X] |

## Fase 3, Núcleo

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T004 | Auditar e corrigir templates inviáveis em `CAGED_TEMPLATES` em `src/modules/montador-cifra/data.ts` (especialmente `G.add9` e variações problemáticas de `Shape G`) preservando as notas essenciais de cada qualidade | T001 | - | `src/modules/montador-cifra/data.ts` | 🟢 | [X] |
| T005 | Integrar `solveChordFingering()`, `repairChordVoicing()` (com fallback para shape executável em último caso) e `renderVerticalBarreSvg()` em `src/modules/montador-cifra/parser.ts`, anexar `barres` e `ergonomicCost` em `CfVoicing` e aplicar desempate ergonômico suave em `resolveVoicingsForChords()` | T001, T004 | - | `src/modules/montador-cifra/parser.ts` | 🟢 | [X] |

## Fase 4, Integração

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T006 | Substituir a numeração simplificada de dedos em `getMatrixChordDataForState()` e `getTriadInversionsForState()` por `solveChordFingering()`, anexar `barres` em `MatrixChordData` e `TriadOccurrence` e renderizar `.barre-bar` via `renderVerticalBarreSvg()` em `buildVerticalMatrixSvg()` e `buildVerticalTriadSvg()` | T001 | `[//]` | `src/modules/matrizes-caged-triades/engine.ts` | 🟢 | [X] |
| `[//]` T007 | Substituir `Math.max(1, p.fret - minFret + 1)` em `getWorshipChordDataForState()` por `solveChordFingering()`, anexar `barres` em `WorshipChordData` e renderizar `.barre-bar` via `renderVerticalBarreSvg()` em `buildVerticalWorshipSvg()` | T001 | `[//]` | `src/modules/worship-studio/engine.ts` | 🟢 | [X] |

## Fase 5, Polimento

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T008 | Executar `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`) validando `0` erros TypeScript, `100%` dos testes aprovados (incluindo varredura exaustiva), artefato único offline `dist/braco-vivo.html` (`0` CDNs, `0` `fetch()`) e integridade dos `28` arquivos em `archive/` | T002, T003, T005, T006, T007 | - | `dist/braco-vivo.html` | 🟢 | [X] |
| T009 | Realizar conferência visual em navegador real (desktop `1280×800` e mobile `360×740`, temas escuro e claro) validando `G` (Shape G), `D/F#` (Shape G), modo **Bolinhas: Dedos (1–4)** nas Abas 2, 3 e 4, barra visual discreta de pestana real, `0 px` de overflow horizontal e `0` erros de console | T008 | - | `index.html`, `dist/braco-vivo.html` | 🟢 | [X] |

## Notas de execução

- Política verificada em `.reversa/reversa-config.json`: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário).
- Criado o motor biomecânico compartilhado `src/core/ergonomics.ts` (`solveChordFingering`, `repairChordVoicing`, `renderVerticalBarreSvg`) e integrado nas Abas 2 (`matrizes-caged-triades/engine.ts`), 3 (`worship-studio/engine.ts`) e 4 (`montador-cifra/{data,parser}.ts`), com tokens `--diagram-barre-fill` e `--diagram-barre-stroke` em `src/styles/main.css`.
- `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`): `0` erros TypeScript, artefato único offline `dist/braco-vivo.html` (`287,13 kB`, gzip `80,40 kB`, único arquivo em `dist/`, `0` CDNs, `0` `fetch()`) e **41/41 testes aprovados** em 6 suítes (incluindo varredura exaustiva das 3.600 combinações CAGED + 150 *slash chords* + Abas 2 e 3 executada em `205 ms`).
- Conferência visual em navegador real (`http://localhost:4173/braco-vivo.html`): validados `G` Shape G (`E3=3, A2=1, D0=O, G2=2, B0=O`), `D/F#` Shape G (`A9=3, D7=1, G9=4, B7=2`), pestanas reais `F` (`E1–e1`) e `Bm` (`A2–e2`) com `.barre-bar` discreta nos temas escuro e claro, Abas 2 e 3 no modo Dedos (`1–4`), `0 px` de overflow horizontal em `360×740` e `0` erros de console.

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-to-do` | reversa |
| 2026-12-10 | Todas as 9 ações (`T001`–`T009`) concluídas via `/reversa-coding` | reversa |
