# worship-studio, Design Técnico

> Especificação técnica da unit `worship-studio` — Aba 3 (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Interface

| Símbolo | Assinatura | Retorno | Observação |
|---|---|---|---|
| `startWorshipPad` / `stopWorshipPad` | `()` | `void` | Controla síntese contínua de 6 osciladores com filtro `lowpass 520 Hz` (`L5830`, `L5851`) |
| `toggleWorshipPad` / `stopAllWorshipAudio` | `()` | `void` | Alterna pad ou silencia arpejos + pad simultaneamente (`L5901`, `L5906`) |
| `getWsCagedBaseFret` | `()` | `number` (`1..12`) | Casa base da caixa CAGED Worship ativa (`0 → 12`, `L5911`) |
| `buildSingleWorshipChord` | `(degIdx: number)` | `WorshipChordData` | Monta notas, intervalos, dedos, nome (incluindo barra) e nota do topo (`L5931`) |
| `getWorshipChordData` | `(degIdx: number)` | `WorshipChordData` | Enriquecimento com detecção cruzada de `isPivot` e `sharedWith[]` nos 7 graus (`L6048`) |
| `buildVerticalWorshipSvg` | `(svgEl, wData, isMini?, transitionStatusMap?)` | `void` | Renderiza diagrama vertical com fundo CAGED opcional, anéis pivô/topo e cores `stay`/`move` (`L6067`) |
| `renderCompareView` / `playWorshipTransition` | `()` | `void` | Compara `compareDegA` vs `compareDegB` e reproduz A seguido de B com pausa `0.35s` (`L6335`, `L6420`) |
| `renderWorshipDisplay` | `()` | `void` | Alterna `single` (vertical + braço com escala diatônica fantasma), `compare` e `grid` (`L6441`) |
| `playWorshipVoicing` / `playWsSong` | `(wData, delayOffsetSec?)` / `()` | `void` | Arpeja voicing (`stepSec = (60/bpm)*0.36`) ou sequencia `wsState.songSeq` (`L6605`, `L6713`) |
| `refreshWorshipTab` | `()` | `void` | Pipeline completo da Aba 3 (`L6838`) |

## Fluxo Principal
1. Interação de UI muta `wsState` e chama `refreshWorshipTab()` (`L6838`): `stopAudio()` → `renderWorshipControls()` → `renderWorshipDegreeGrid()` → `renderWorshipDisplay()` → `renderWorshipSongSection()`. (🟢 CONFIRMADO)
2. `getWorshipChordData(degIdx)` constrói os 7 graus do campo harmônico via `buildSingleWorshipChord(0..6)` e compara posições `(stringIdx, fret)` para marcar `isPivot` e popular `sharedWith`. (🟢 CONFIRMADO)
3. Em `viewMode === "single"`, desenha diagrama vertical (`#wsMainVerticalSvg`) e braço horizontal (`#wsFretboardSvg`) com escala diatônica completa (7 notas) em texto fantasma, caixa tracejada âmbar, polilinha conectando o voicing e anéis de pivô (roxo tracejado) e topo (verde). (🟢 CONFIRMADO)
4. Em `viewMode === "compare"`, calcula `setA` e `setB` de chaves `"${stringIdx}-${fret}"`, cria `mapA`/`mapB` (`"stay"` ou `"move"`) e passa os mapas para `buildVerticalWorshipSvg(..., true, map)`. (🟢 CONFIRMADO)

## Fluxos Alternativos
- **Categoria `"caged"` vs. categorias livres:** `"caged"` consulta `WORSHIP_CAGED_MATRICES[wsState.cagedBox]` ancorado em `getWsCagedBaseFret()` e exibe a caixa de fundo em opacidade `0.35`; categorias livres consultam `WORSHIP_TEMPLATES[wsState.category][deg.quality]` ajustando a oitava para manter casas em `[1, 15]` (`L5935-L5997`). (🟢 CONFIRMADO)
- **Seleção de grau no modo `compare`:** `selectWorshipDegree(degIdx)` atualiza também `wsState.compareDegA = degIdx` (`L6798-L6805`). (🟢 CONFIRMADO)
- **Troca de tom com Pad ativo (`setWsKey`):** chama `startWorshipPad()` para atualizar a afinação do pad (`L6770`). (🟢 CONFIRMADO)

## Dependências
- **`core-audio-theme`** — `NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `MAX_FRET`, `audioCtx`, `ensureAudio`, `playMidiNote`, `stopAudio`, `playbackTimers`, `buildFretboardBase`, `formatTabLine`. (🟢 CONFIRMADO)
- **`matrizes-caged-triades`** — lê diretamente a constante global `HARMONIC_FIELDS` (`L5932`, `L6319`, `L6336`, `L6445`). (🟢 CONFIRMADO)
- **Exportação implícita para `montador-cifra`:** `WORSHIP_INTERVAL_NAMES` (`L5706`) é reutilizado em `buildAccurateChordVoicing` (`L7228`). (🟢 CONFIRMADO)

## Decisões de Design Identificadas

| Decisão | Evidência no código | Confiança |
|---|---|---|
| Recálculo O(7 × notas) em `getWorshipChordData` a cada renderização para manter pivôs sempre exatos após trocar variações | `sistema-estudo-guitarra-v30.html:6048-6064` | 🟢 |
| Síntese do Ambient Pad com pares `sine` + `triangle` levemente desafinados (`×1.002` / `×0.998`) para efeito *chorus* natural | `sistema-estudo-guitarra-v30.html:5874-5880` | 🟢 |
| Destaque visual duplo no SVG: anel interno verde (`isTopNote`) e anel externo roxo (`isPivot` / `stay`) | `sistema-estudo-guitarra-v30.html:6215-6226, 6570-6580` | 🟢 |

## Estado Interno
- Objeto global `wsState` (`L5809`): `key` (`7` = G), `mode` (`"major"|"minor"`), `category` (`"upper"|"open"|"spread"|"slash"|"caged"`), `cagedBox` (`"am_c"|...`), `showPivots` (`true`), `viewMode` (`"single"|"compare"|"grid"`), `selectedDegIdx` (`0`), `compareDegA` (`0`), `compareDegB` (`3`), `variantByDeg` (`number[7]`), `dotLabel` (`"degree"|"finger"|"note"`), `muteEnabled` (`false`), `padOn` (`false`), `bpm` (`72`), `songSeq` (`[0,6,5,3]`), `activePresetIdx` (`0`). (🟢 CONFIRMADO)
- Variável global `worshipPadNodes`: `{ oscs: OscillatorNode[], masterGain: GainNode } | null` (`L5828`). (🟢 CONFIRMADO)

## Observabilidade
Sem logs ou telemetria; feedback visual em `#wsHoverReadout`, `#wsTopNoteBadge`, `#wsPivotInfo` e `#wsCmpSummaryBadge`. (🟢 CONFIRMADO)

## Riscos e Lacunas
- 🟡 **Bug confirmado de condição de corrida em `stopWorshipPad` (`L5835`):** `setTimeout` fecha sobre a variável global `worshipPadNodes` em vez de capturar `const oldNodes = worshipPadNodes`; ao trocar de tom em `setWsKey` com `padOn = true`, o timer de 400 ms para os osciladores recém-criados.
- 🟡 **Acoplamento de `wsState.muteEnabled`:** silencia áudio e oculta `X` de abafamento simultaneamente (`L6124`).
- 🟢 **Decisões confirmadas na revisão (`questions.md#pergunta-1`, `#pergunta-2`, reclassificadas 🔴→🟢):** (1) o Ambient Pad deve desligar automaticamente ao sair da Aba 3 via `switchMainTab()`; (2) os marcadores `X` de cordas abafadas devem ser sempre exibidos, desacoplados de `wsState.muteEnabled`.
