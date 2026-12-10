# Adendo: Validador Ergonômico de Acordes e Alocação Real de Dedos

> Identificador: `008-validador-ergonomico`
> Data: `2026-12-10T20:58:00Z`
> Cenário: `legado`

## Vigência

Vigente desde 2026-12-10.

## Resumo da entrega

Esta entrega eliminou a geração e a exibição de acordes humanamente impossíveis de executar na guitarra — como pestanas atravessando cordas soltas (caso real `G` Shape G com `D0` solta) ou casas menores intermediárias (caso real `D/F#` Shape G com `D7` entre `A9` e `G9`) — seguindo integralmente as decisões confirmadas na Sessão de Esclarecimentos (`1a`, `2a`, `3a`): introduziu o motor biomecânico CSP compartilhado `src/core/ergonomics.ts` (`solveChordFingering`, `repairChordVoicing` e `renderVerticalBarreSvg`), saneou os templates inviáveis de `Shape G` em `CAGED_TEMPLATES`, aposentou a fórmula simplificada `fret - minFret + 1` nas Abas 2 (`matrizes-caged-triades`), 3 (`worship-studio`) e 4 (`montador-cifra`), adicionou simplificação automática preservando baixo, terça e extensão em combinações dinâmicas (*slash chords*) e desempate ergonômico suave na condução por região, renderizou cápsulas visuais discretas `.barre-bar` (tokens `--diagram-barre-fill` / `--diagram-barre-stroke`) nos 4 diagramas verticais SVG para pestanas reais validadas, e validou 100% das 3.600 combinações CAGED + 150 *slash chords* + Abas 2 e 3 em `tests/ergonomics.test.ts` (**41/41 testes aprovados** em 6 suítes, artefato único offline `dist/braco-vivo.html` de `287,13 kB`, `0` CDNs, `0` `fetch()`, conferência em navegador real desktop e mobile `360×740` nos temas escuro e claro com `0 px` de overflow horizontal e `0` erros de console). Todas as **9 de 9 ações** (`T001`–`T009`) de `actions.md` foram concluídas.

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| `_reversa_sdd/architecture.md` | `#1-visao-geral-arquitetural` | `componente-novo` | Introduzido o módulo compartilhado `src/core/ergonomics.ts` no núcleo (`solveChordFingering`, `repairChordVoicing`, `renderVerticalBarreSvg`), integrado às Abas 2, 3 e 4 e acompanhado pelos tokens `--diagram-barre-fill` / `--diagram-barre-stroke` em `src/styles/main.css`, mantendo `dist/braco-vivo.html` (`287,13 kB`) 100% offline; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#2-modelo-conceitual-de-dados-erd-em-memoria` | `delta-de-dados` | Acrescentados em memória os tipos `BarreSpan`, `ErgonomicSolution`, `RepairableNote` e `RepairedVoicingResult`, além de `barres: BarreSpan[]` em `CfVoicing`, `MatrixChordData`, `TriadOccurrence` e `WorshipChordData` (e `ergonomicCost` em `CfVoicing`), sem alterar `localStorage["braco_vivo_theme"]`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/domain.md` | `#2-regras-de-negocio-implicitas` | `regra-alterada` | Formalizadas as restrições anatômicas de mão esquerda em todas as abas de acordes (máximo 4 dedos `1–4` + `0` solta, proibição de pestana atravessando corda solta ou casa menor intermediária, meia-pestana restrita ao dedo `3` em cordas adjacentes com `span <= 2`, proibição de pestana nos dedos `2` e `4` e simplificação automática preservando baixo/terça/cor), preservando `RN-01`–`RN-15`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/code-analysis.md` | `#modulo-5-montador-cifra` | `regra-alterada` | `CAGED_TEMPLATES` (`Shape G`) saneado, `buildAccurateChordVoicing()` aplica `repairChordVoicing()` com fallback seguro de shape, `resolveVoicingsForChords()` usa desempate ergonômico (`+ 0.12 * ergonomicCost`) e `buildCfVerticalSvg()` desenha `.barre-bar` abaixo dos `.note-group`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/code-analysis.md` | `#resumo-consolidado-da-escavacao-5-5-modulos` | `regra-alterada` | `matrizes-caged-triades/engine.ts` e `worship-studio/engine.ts` substituem a fórmula `fret - minFret + 1` por `solveChordFingering()` e renderizam `.barre-bar` via `renderVerticalBarreSvg()` nos diagramas verticais preservando `X` e `topPad`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/inventory.md` | `#5-pontos-de-entrada-infraestrutura-e-testes` | `componente-novo` | Adicionada a suíte `tests/ergonomics.test.ts` (`6` novos testes incluindo varredura exaustiva das 3.600 combinações CAGED + 150 *slash chords* + Abas 2 e 3 + `.barre-bar`), elevando o total para `41/41` testes aprovados em 6 suítes; ver `legacy-impact.md` da feature. |

## Regras sob vigilância

- `W001`, `W002`, `W003` — detalhes completos em `_reversa_forward/008-validador-ergonomico/regression-watch.md`.

## Fontes

- `_reversa_forward/008-validador-ergonomico/requirements.md`
- `_reversa_forward/008-validador-ergonomico/legacy-impact.md`
- `_reversa_forward/008-validador-ergonomico/regression-watch.md`
- `_reversa_forward/008-validador-ergonomico/progress.jsonl`
