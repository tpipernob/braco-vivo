# Legacy Impact: Validador Ergonômico de Acordes e Alocação Real de Dedos

> Identificador: `008-validador-ergonomico`
> Data: `2026-12-10`
> Cenário: `legado` (âncora: `_reversa_sdd/architecture.md` + `_reversa_sdd/domain.md` + adendos `001`–`007`)
> Política de edição do legado: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto)

## Tabela de arquivos afetados

| Arquivo afetado | Componente (`_reversa_sdd/`) | Tipo | Severidade | Justificativa |
|---|---|---|---|---|
| `src/core/ergonomics.ts` | `core-audio-theme` (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `componente-novo` | HIGH | Novo motor biomecânico compartilhado de mão esquerda (`solveChordFingering` CSP + backtracking, `repairChordVoicing` e `renderVerticalBarreSvg`). |
| `src/modules/montador-cifra/data.ts` | `montador-cifra` (`_reversa_sdd/code-analysis.md#modulo-5-montador-cifra`) | `regra-alterada` | MEDIUM | Corrige templates inviáveis de `Shape G` (`add9`, `sus2`, `min`, `m7`, `m9`) em `CAGED_TEMPLATES` preservando as notas essenciais de cada qualidade. |
| `src/modules/montador-cifra/parser.ts` | `montador-cifra` (`_reversa_sdd/code-analysis.md#modulo-5-montador-cifra`) | `regra-alterada` | HIGH | Substitui a fórmula `fret - minFret + 1` por `repairChordVoicing()` + `solveChordFingering()` com fallback seguro de shape em `buildAccurateChordVoicing()`, anexa `barres` e `ergonomicCost` em `CfVoicing`, aplica desempate ergonômico (`+ 0.12 * ergonomicCost`) em `resolveVoicingsForChords()` e desenha `.barre-bar` em `buildCfVerticalSvg()`. |
| `src/modules/matrizes-caged-triades/engine.ts` | `matrizes-caged-triades` (`_reversa_sdd/code-analysis.md#modulo-3-matrizes-caged-triades`) | `regra-alterada` | MEDIUM | Substitui `p.fret - minF + 1` em `getTriadInversionsForState()` e integra `solveChordFingering()` em `getMatrixChordDataForState()`, anexando `barres` e renderizando `.barre-bar` em `buildVerticalMatrixSvg()` e `buildVerticalTriadSvg()`. |
| `src/modules/worship-studio/engine.ts` | `worship-studio` (`_reversa_sdd/code-analysis.md#modulo-4-worship-studio`) | `regra-alterada` | MEDIUM | Substitui `Math.max(1, p.fret - minFret + 1)` em `getWorshipChordDataForState()` por `solveChordFingering()`, anexa `barres` em `WorshipChordData` e renderiza `.barre-bar` em `buildVerticalWorshipSvg()`. |
| `src/styles/main.css` | Apresentação & Temas (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Define tokens `--diagram-barre-fill` e `--diagram-barre-stroke` nos temas escuro (`:root`) e claro (`[data-theme="light"]`). |
| `tests/ergonomics.test.ts` | Suíte de Testes (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `componente-novo` | LOW | Nova suíte com 6 testes abrangentes cobrindo bloqueio dos contraexemplos (`G` com `D0`, `D/F#` com `D7`), varredura exaustiva das 3.600 combinações CAGED + 150 *slash chords*, Abas 2 e 3 e renderização de `.barre-bar`. |
| `dist/braco-vivo.html` | Artefato Único Offline (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Recompilado em arquivo único offline (`287,13 kB`, `0` CDNs, `0` `fetch()`, 3 ícones offline preservados). |

## Diff conceitual por componente

- **Núcleo (`src/core/ergonomics.ts`):** Introduz a fonte única de verdade anatômica do estúdio. O solver CSP garante no máximo 4 dedos (`1–4`, `0` para solta), proíbe qualquer pestana atravessando corda solta ou casa menor intermediária, permite pestana principal apenas no dedo `1` (`minFret`) e meia-pestana auxiliar somente no dedo `3` (2–3 cordas estritamente adjacentes com `span <= 2`), proíbe pestana nos dedos `2` e `4`, impõe monotonicidade de casas e ranqueia digitações válidas por conforto biomecânico.
- **`montador-cifra`:** Templates inviáveis de `Shape G` foram saneados; após adaptação estilística e injeção de baixo invertido, `repairChordVoicing()` simplifica automaticamente qualquer configuração impossível preservando baixo, terça e extensão dentro do mesmo shape (com fallback para shape executável em último caso). A condução automática nas 3 regiões usa `+ 0.12 * ergonomicCost` como critério leve de desempate.
- **`matrizes-caged-triades`, `worship-studio` e diagramas verticais:** Todas as abas de acordes aposentaram a fórmula `fret - minFret + 1`, exibindo dedos reais `1–4` e uma cápsula visual discreta `.barre-bar` abaixo dos círculos de notas sempre que existir uma pestana real validada.

## Preservadas

Regras 🟢 de `_reversa_sdd/domain.md` e adendos `001`–`007` mantidas 100% intactas:
- `RN-01`, `RN-02`, `RN-03`, `RN-13`, `RN-14`, `RN-15` (`_reversa_sdd/domain.md`): afinação padrão `E–A–D–G–B–e`, 19 casas, relativas maior/menor, tema em `localStorage["braco_vivo_theme"]`, parser PT-BR, adaptação estilística e baixo invertido na corda mais grave.
- `RN-08` (`_reversa_sdd/montador-cifra/requirements.md`) e `W002`–`W004` (Adendo `001`): marcadores `X` sempre visíveis e `topPad = 42/34` na Aba 4.
- Condução por 3 regiões (`open`, `mid`, `high`), seletor individual `#cfChordShapePicker`, separação `#cfPositionBlock` vs. `#settingsPanel_cifra` (Adendo `007`), `0 px` de overflow em `360 px`, alvos `>= 44 px`, `0` CDNs/`fetch()` e `28` snapshots preservados em `archive/`.

## Modificadas

Regras 🟢 alteradas em relação à extração original:
1. **`_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-04` e `RN-06`):** Os templates CAGED e a injeção de baixo invertido passam a ser validados e, quando necessário, simplificados pelo solver ergonômico compartilhado (`solveChordFingering` + `repairChordVoicing`), eliminando acordes que exijam `> 4` dedos ou pestanas atravessando corda solta/casa menor e substituindo `fret - minFret + 1` pela digitação real `1–4`.
2. **`_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-10` — Tríades) e `_reversa_sdd/code-analysis.md#modulo-4-worship-studio`:** Além da abertura `<= 4` casas, tríades, matrizes CAGED e voicings dinâmicos do Worship Studio passam a exigir validação/atribuição real de dedos (`1–4`) via `src/core/ergonomics.ts`.
3. **`_reversa_sdd/code-analysis.md#resumo-consolidado-da-escavacao-5-5-modulos` (Diagramas Verticais SVG):** Os 4 renderizadores verticais (`buildCfVerticalSvg`, `buildVerticalMatrixSvg`, `buildVerticalTriadSvg`, `buildVerticalWorshipSvg`) passam a renderizar cápsulas discretas `.barre-bar` (`--diagram-barre-fill` / `--diagram-barre-stroke`) exclusivamente para pestanas reais validadas.
