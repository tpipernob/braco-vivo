# Legacy Impact: Correções e Melhorias Mapeadas nas Specs (v30 → v31)

> Identificador: `001-correcoes-specs-v30`
> Data: `2026-12-10`
> Cenário: **legado** (âncora: `_reversa_sdd/architecture.md` + `_reversa_sdd/domain.md`)
> Política de edição do legado no momento da execução: `allowLegacyEdits = true`, `allowedPaths = ["sistema-estudo-guitarra-v31.html"]` (`sistema-estudo-guitarra-v30.html` preservada intacta, SHA-256 `622e6054c3811b36...`)

## Arquivos e Componentes Afetados

| Arquivo afetado | Componente (`_reversa_sdd/architecture.md`) | Tipo | Severidade | Justificativa |
|---|---|---|---|---|
| `sistema-estudo-guitarra-v31.html` | `core-audio-theme` | `regra-alterada` | MEDIUM | `switchMainTab(tabName)` agora chama `stopWorshipPad()` quando `tabName !== "worship"` (`RF-02`). |
| `sistema-estudo-guitarra-v31.html` | `matrizes-caged-triades` | `regra-alterada` | MEDIUM | `buildVerticalMatrixSvg()` e `buildVerticalTriadSvg()` desacoplam os marcadores `X` de `mcState.muteEnabled`, exibindo cordas abafadas sempre (inclusive na Matriz Base, `RF-03`). |
| `sistema-estudo-guitarra-v31.html` | `worship-studio` | `regra-alterada` | HIGH | `stopWorshipPad()` captura referência local `nodesToStop` e zera `worshipPadNodes = null` antes do `setTimeout(400ms)` (`RF-01`); `buildVerticalWorshipSvg()` desacopla `X` de `wsState.muteEnabled` (`RF-03`). |
| `sistema-estudo-guitarra-v31.html` | `montador-cifra` | `regra-alterada` | LOW | `buildCfVerticalSvg()` restaura `topPad = isMini ? 34 : 42` e `bottomPad = isMini ? 26 : 30`, eliminando recorte superior de 2–2,5 px em cordas soltas e anel de nota do topo (`RF-04`). |
| `_reversa_forward/001-correcoes-specs-v30/verify-v31.mjs` | Verificação automatizada (`RF-05`) | `componente-novo` | LOW | Suíte zero-dependências em Node.js validando as 4 correções e integridade offline/SHA-256. |

## Diff Conceitual por Componente

- **`core-audio-theme`:** `switchMainTab(tabName)` mantém `stopAudio()` para timers de notas/progressões e passa a encerrar o Ambient Pad (`stopWorshipPad()`) exclusivamente ao navegar para abas distintas de `"worship"`. Clicar em acordes dentro da Aba 3 continua preservando o pad.
- **`matrizes-caged-triades`:** `mcState.muteEnabled` passa a governar exclusivamente `isAudioMuted()`. Os marcadores `X` e linhas tracejadas em `buildVerticalMatrixSvg()` (tanto Matriz Base quanto acordes de grau) e `buildVerticalTriadSvg()` ficam sempre visíveis.
- **`worship-studio`:** `stopWorshipPad()` elimina a condição de corrida ao isolar os osciladores e `masterGain` antigos em `const nodesToStop` antes do `setTimeout(400ms)`, permitindo trocas rápidas sucessivas de tonalidade sem silenciar o novo pad nem vazar osciladores órfãos. Em `buildVerticalWorshipSvg()`, `isMuted` passa a depender apenas de `!activeStrings.has(sIdx)`.
- **`montador-cifra`:** `buildCfVerticalSvg()` amplia a margem superior acima da pestana para `42 px` (normal) e `34 px` (mini), garantindo que círculos `O` de corda solta, anéis verdes de topo e marcadores `X` permaneçam com borda superior `>= 1 px` dentro do `viewBox`.

## Preservadas

Regras 🟢 de `_reversa_sdd/domain.md` que permanecem 100% intactas na `v31`:

- **RN-01 (`domain.md#2`):** Afinação padrão `E–A–D–G–B–e` (`STRINGS`) e 19 casas (`MAX_FRET = 19`).
- **RN-02 (`domain.md#2`):** Cálculo de relativas maior/menor ancorado em `minorRoot`.
- **RN-03 (`domain.md#2`):** Persistência local restrita a `localStorage["pentatonica_theme"]` (offline-first, zero rede).
- **RN-05, RN-06, RN-07 (`domain.md#2`):** Oitavas completas, células geométricas multi-seleção e presets da Aba 1 (`pentatonica` não foi tocada).
- **RN-08, RN-09, RN-10 (`domain.md#2`):** Casa base `0 → 12` nas caixas fechadas, limite FIFO de 8 acordes e voice-leading em tríades.
- **RN-11, RN-12 (`domain.md#2`):** Formatação `V/3ª` e detecção automática de dedos pivô no Worship Studio.
- **RN-13, RN-14, RN-15 (`domain.md#2`):** Parser heurístico PT-BR (`PT_STOPWORDS` + `STRICT_CHORD_RE`), adaptação estilística e slash bass na Aba 4.

## Modificadas

Regras 🟢 do legado alteradas ou corrigidas nesta entrega:

1. **Ciclo de vida de `stopWorshipPad()` (`_reversa_sdd/code-analysis.md#modulo-4-worship-studio`):** antes lia variável global `worshipPadNodes` dentro do `setTimeout(400ms)`; agora isola `nodesToStop` localmente e zera `worshipPadNodes` de forma síncrona (`RF-01`).
2. **Desacoplamento de `mcState.muteEnabled` e `wsState.muteEnabled` nos diagramas verticais (`_reversa_sdd/code-analysis.md#modulo-3-matrizes-caged-triades`, `#modulo-4-worship-studio`):** antes os marcadores `X` só apareciam quando `muteEnabled === true`; agora aparecem sempre nas Abas 2 (incluindo Matriz Base) e 3 (`RF-03`).
3. **Margem superior de `buildCfVerticalSvg()` (`_reversa_sdd/confidence-report.md#historico-de-reclassificacoes`):** restaurada de `34/28 px` para `42/34 px`, garantindo `topEdge >= 1 px` para cordas soltas e anel de nota do topo (`RF-04`).
4. **Encerramento do Ambient Pad ao trocar de aba (`_reversa_sdd/core-audio-theme/requirements.md#regras-de-negocio` — RN-04 consolidada na revisão):** `switchMainTab(tabName)` agora chama `stopWorshipPad()` quando `tabName !== "worship"` (`RF-02`).
