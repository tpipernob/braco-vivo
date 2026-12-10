# Regression Watch: Validador Ergonômico de Acordes e Alocação Real de Dedos

> Identificador: `008-validador-ergonomico`
> Data: `2026-12-10`

## Itens sob vigilância

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|----|-------------------------|-----------------------------|---------------------|-------------------|
| W001 | `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-04`, `RN-06`) | Todo voicing gerado em `buildAccurateChordVoicing()` (incluindo *slash chords* como `D/F#` e templates `Shape G`) passa pelo validador biomecânico CSP (`solveChordFingering` + `repairChordVoicing`), garantindo máximo 4 dedos (`1–4`, `0` solta) e zero pestana atravessando corda solta ou casa menor intermediária. | `redação` | Retorno da fórmula `fret - minFret + 1` em `parser.ts` ou geração de acorde rejeitado por `solveChordFingering()`. |
| W002 | `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-10`) e `_reversa_sdd/code-analysis.md#modulo-4-worship-studio` | Tríades/Matrizes (Aba 2) e Voicings Worship (Aba 3) atribuem dedos reais (`1–4`) via motor compartilhado `src/core/ergonomics.ts`, sem numeração duplicada obstruída. | `presença` | Reaparecimento de `p.fret - minF + 1` sem solver ergonômico nas Abas 2 ou 3. |
| W003 | `_reversa_sdd/code-analysis.md#resumo-consolidado-da-escavacao-5-5-modulos` | Os 4 diagramas verticais SVG renderizam `.barre-bar` via `renderVerticalBarreSvg()` apenas quando `barres.length > 0`, com tokens `--diagram-barre-fill` / `--diagram-barre-stroke` e sem afetar `X`, cordas soltas ou `topPad = 42/34`. | `presença` | Ausência de `.barre-bar` em acordes com pestana real (`F`, `Bm`), presença indevida em acordes abertos (`C`, `G`), ou regressão de `X`/`topPad`. |

## Observações

> Nenhuma observação de baixa confidência (`🟡` ou `🔴`) nesta entrega; todas as alterações derivam de regras `🟢` confirmadas na extração e nas decisões `1a`, `2a`, `3a` da Sessão de Esclarecimentos.

## Histórico de re-extrações

*(Vazio — será preenchido automaticamente quando `/reversa` for executado novamente.)*

## Arquivadas

*(Vazio)*
