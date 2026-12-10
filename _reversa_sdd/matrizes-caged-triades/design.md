# matrizes-caged-triades, Design Técnico

> Especificação técnica da unit `matrizes-caged-triades` — Aba 2 (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Interface

| Símbolo | Assinatura | Retorno | Observação |
|---|---|---|---|
| `getMatrixBaseFret` | `()` | `number` (`1..12`) | Calcula casa base da caixa a partir de `minorRoot`, `refStr` e `refOffset` (`L4242`) |
| `getMatrixChordData` | `(degIdx: number)` | `MatrixChordData` | Resolve nome, variante, dedos e notas MIDI de um grau dentro da matriz (`L4251`) |
| `buildVerticalMatrixSvg` | `(svgEl: SVGElement, activeChordData?: MatrixChordData\|null, isMini?: boolean)` | `void` | Desenha caixa vertical de 4 casas (`250×295` ou mini `210×255`, `L4298`) |
| `getTriadInversionsForDegree` | `(degIdx: number)` | `TriadInversion[3]` | Busca proceduralmente todas as ocorrências válidas das 3 inversões (`L4475`) |
| `buildVerticalTriadSvg` | `(svgEl: SVGElement, invData: TriadInversion)` | `void` | Desenha diagrama vertical `220×260` colorido por função tonal (`L4560`) |
| `renderTriadsExplorer` | `()` | `void` | Renderiza 3 inversões + braço horizontal completo ou grade dos 7 graus (`L4702`) |
| `getResolvedSongSteps` | `()` | `ResolvedSongStep[]` | Resolve passos de `mcState.songSeq` (direto na matriz ou por voice-leading em tríades, `L5181`) |
| `playChordData` / `playTriadOccurrence` | `(data, delayOffsetSec?, svgSelector?)` | `void` | Reproduz arpejo (`arp`) ou batida (`strum`, passo `45ms`) sincronizados (`L5109`, `L4853`) |
| `playMcSong` | `()` | `void` | Sequencia todos os passos de `mcState.songSeq` a cada `(60 / bpm) * 2200 ms` (`L5324`) |
| `refreshTab2` | `()` | `void` | Pipeline completo da Aba 2 (`L5493`) |

## Fluxo Principal
1. Controles da Aba 2 atualizam `mcState` e invocam `refreshTab2()` (`L5493`): `stopAudio()` → `renderTab2Controls()` → `renderTab2DegreeGrid()` → (`renderMatrixDisplay()` ou `renderTriadsExplorer()`) → `renderMatrixSongSection()`. (🟢 CONFIRMADO)
2. Em `subMode === "matrix"`: `getMatrixBaseFret()` determina as 4 casas `[baseFret..baseFret+3]`; `buildVerticalMatrixSvg()` desenha todos os pontos da escala da matriz e destaca em verde os pontos pertencentes à variação ativa (`variantByDeg[degIdx]`). (🟢 CONFIRMADO)
3. Em `subMode === "triads"`: `getTriadInversionsForDegree()` varre casas `1..16` na corda grave do conjunto (`setCfg.strings[0]`), encontra as duas outras notas em `[max(1, f0-3), min(18, f0+4)]`, filtra por `maxF - minF <= 4` e renderiza os 3 diagramas verticais + polígonos no braço horizontal `#triadFretboardSvg`. (🟢 CONFIRMADO)
4. Em `renderMatrixSongSection()`: `getResolvedSongSteps()` gera cards clicáveis e tablatura ASCII (`col += 6` por compasso com separador `"|"`). (🟢 CONFIRMADO)

## Fluxos Alternativos
- **Modo `selectedCard === "base"`:** exibe todas as notas da matriz base colorindo tônicas menores de azul (`#00b4d8`) e maiores de amarelo (`#f59e0b`); ao tocar (`playActiveTab2Chord`), toca apenas a tônica menor seguida da tônica maior após `450ms` (`L5158-L5166`). (🟢 CONFIRMADO)
- **Visualização `viewMode === "grid"`:** oculta o palco individual e renderiza 7 mini-cards lado a lado (`#miniSvg_0..6` ou `#all7TriadSvg_0..6`), cada um clicável para selecionar e ouvir (`L4709`, `L5036`). (🟢 CONFIRMADO)
- **Troca de modo (`setMcMode`):** reseta `selectedCard = "base"`, `triadDegIdx = 0`, zera `variantByDeg` e carrega o primeiro preset do modo (`SONG_PRESETS[m][0]`, `L5400`). (🟢 CONFIRMADO)

## Dependências
- **`core-audio-theme`** — `NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `playMidiNote`, `stopAudio`, `playbackTimers`, `buildFretboardBase`, `formatTabLine`. (🟢 CONFIRMADO)
- **Exportação implícita para `worship-studio`:** `HARMONIC_FIELDS` (`L4181`) é lido diretamente pelo módulo `worship-studio`. (🟢 CONFIRMADO)

## Decisões de Design Identificadas

| Decisão | Evidência no código | Confiança |
|---|---|---|
| Matrizes pré-definidas estaticamente (`MATRIX_DEFS`) enquanto tríades são computadas proceduralmente | `sistema-estudo-guitarra-v30.html:3932, 4475` | 🟢 |
| Voice-leading heurístico por menor distância média ponderada ao centro do braço (casa 6,5) | `sistema-estudo-guitarra-v30.html:5196-5217` | 🟢 |
| Arpejo padrão de 4 notas em padrão sobe-desce `[0,1,2,3,2,1]` e de 3 notas `[0,1,2,1]` | `sistema-estudo-guitarra-v30.html:4857, 5115-5117` | 🟢 |

## Estado Interno
Objeto global `mcState` (`L4223`) em memória:
- `key` (`5` = F), `mode` (`"major"|"minor"`), `subMode` (`"matrix"|"triads"`), `matrixType` (`"am_c"|"em_g"|"dm_f"|"cm_eb"|"gm_bb"`), `viewMode` (`"single"|"grid"`), `selectedCard` (`"base"|0..6`), `variantByDeg` (`number[7]`), `dotLabel` (`"finger"|"degree"|"note"`), `muteEnabled` (`boolean`), `triadSet` (`"high"|"mid"|"low"|"spread"`), `triadDegIdx` (`0..6`), `triadInvIdx` (`0..2`), `playFeel` (`"arp"|"strum"`), `bpm` (`74`), `songSeq` (`number[]`), `activePresetIdx` (`number`). (🟢 CONFIRMADO)

## Observabilidade
Sem logs ou telemetria; feedback em `#mcHoverReadout`, `#mcBoxFretPill` e `#mcMuteHint`. (🟢 CONFIRMADO)

## Riscos e Lacunas
- 🟡 **Acoplamento de `mcState.muteEnabled`:** controla tanto silenciar áudio (`L2194`) quanto desenhar `X` nas cordas abafadas (`L4363`, `L4620`); em uma refatoração, separar `audioMuted` de `showMutedStrings`.
- 🟡 **Duplicação de SVG vertical:** `buildVerticalMatrixSvg` e `buildVerticalTriadSvg` duplicam lógica de grade vertical de 4 casas.
