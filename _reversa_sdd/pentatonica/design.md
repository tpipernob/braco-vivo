# pentatonica, Design Técnico

> Especificação técnica da unit `pentatonica` — Aba 1 (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Interface

| Símbolo | Assinatura | Retorno | Observação |
|---|---|---|---|
| `getRoots` | `()` | `{ minorRoot, majorRoot, activeRoot }` | Deriva relativas a partir de `state.key` e `state.mode` (`L2561`) |
| `getIntervalInfo` | `(pc: number, includeBlueRegardless?: boolean)` | `{ inScale, isBlue, isRoot, interval, degree }` | Classifica classe de altura 0..11 na pentatônica ativa (`L2580`) |
| `findAllGeometricInstances` | `(geomId: string)` | `GeometricInstance[]` | Busca exaustiva de ocorrências tocáveis de uma célula nas 19 casas (`L2615`) |
| `getResolvedGeometricCells` | `()` | `ResolvedGeomCell[]` | Alinha múltiplas células selecionadas na região da primária ou em todo o braço (`L2721`) |
| `getCompleteShapePlacements` | `(shapeId: "1".."5")` | `ShapePlacement[]` | Retorna oitavas completas do shape dentro de `[0, 19]` (`L2753`) |
| `getConnectedAnchorPlacements` | `()` | `ConnectedPlacement[]` | Encontra pares `(backwardBox, forwardBox)` com pivô comum na 5ª corda (`L2772`) |
| `getShapeNotes` | `(shapeId: string)` | `FretNote[]` | Resolve todas as notas ativas para `geom`, `all`, `diag`, `anchor_both` ou `1..5` (`L2905`) |
| `renderFretboard` | `()` | `void` | Desenha caixas, ghost map, polígonos geométricos, notas e listeners em `#fretboardSvg` (`L3060`) |
| `renderPracticeModule` | `()` | `void` | Gera ASCII tabs + filas `currentPracticeAudio.pattern` e `.lick` (`L3334`) |
| `playCurrentShape` / `playPracticeSequence` | `()` / `(type: "pattern"\|"lick")` | `void` | Agenda notas MIDI e animação `.playing` via `playbackTimers` (`L3274`, `L3569`) |
| `refreshAll` | `()` | `void` | Pipeline completo de atualização da Aba 1 (`L3920`) |

## Fluxo Principal
1. Evento de controle (`setKey`, `setMode`, `setAnchor`, `setShape`, `selectGeomCell`, etc.) muta `state` e chama `refreshAll()` (`L3920`). (🟢 CONFIRMADO)
2. `refreshAll()` executa sequencialmente: `stopAudio()` → `renderShapeControls()` (botões de shape/células + legenda dinâmica) → `updateOctaveButton()` → `updateDiagnostics()` (pills, chips de notas, guitarristas/dicas) → `renderFretboard()` → `renderPracticeModule()`. (🟢 CONFIRMADO)
3. `renderFretboard()` chama `buildFretboardBase(svg, activeAnchorStringIdx)`, desenha caixas tracejadas do shape, renderiza notas fantasma (`state.ghostMap`), renderiza blocos pivô + polígonos/polilinhas + triângulo cromático da Blue Note (`state.anchor === "geom"`), e por fim plota cada `.note-group` interativo. (🟢 CONFIRMADO)
4. `renderPracticeModule()` resolve o box primário (`getPrimaryBoxFrets`), monta a tablatura do padrão selecionado (`seq3`, `seq4`, `skip`) e do lick correspondente ao `shapeId` (ou vértices do polígono geométrico ativo) usando `formatTabLine()`. (🟢 CONFIRMADO)

## Fluxos Alternativos
- **Modo `geom` com múltiplas células (`state.geomIds.length > 1`):** `getResolvedGeometricCells()` fixa a região pela última célula clicada (`state.geomId`) e seleciona a instância mais próxima para cada célula secundária (`L2721-L2750`). (🟢 CONFIRMADO)
- **Modo `geom` com `wholeNeck = true`:** todas as ocorrências válidas de cada célula selecionada são desenhadas simultaneamente e `#btnOctaveToggle` fica desabilitado (`L2713, L2822`). (🟢 CONFIRMADO)
- **Clique em nota do braço (`handleNoteClick`, `L3260`):** toca `playMidiNote(n.midi, 0.75)` e aplica `.unison-highlight` a todos os elementos do SVG com mesmo `data-pc`. (🟢 CONFIRMADO)
- **`playCurrentShape()` no modo `"all"` ou `"geom"`:** para `"all"` usa o Shape 1 como fallback; para `"geom"` delega para `playPracticeSequence("lick")` (`L3276-L3282`). (🟢 CONFIRMADO)

## Dependências
- **`core-audio-theme`** — `NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `MAX_FRET`, `playMidiNote`, `stopAudio`, `playbackTimers`, `buildFretboardBase`, `formatTabLine`. (🟢 CONFIRMADO)

## Decisões de Design Identificadas

| Decisão | Evidência no código | Confiança |
|---|---|---|
| Todos os 5 shapes e 7 células definidos em coordenadas relativas à relativa menor (`minorRoot`) | `sistema-estudo-guitarra-v30.html:2374-2533, 2561` | 🟢 |
| Re-renderização declarativa completa do SVG (`svg.innerHTML = ""`) a cada alteração de estado | `sistema-estudo-guitarra-v30.html:2257, 3063` | 🟢 |
| Deduplicação de notas por chave `${stringIdx}-${fret}` em `Set` ao sobrepor múltiplas células | `sistema-estudo-guitarra-v30.html:2912-2918` | 🟢 |
| Intervalo rítmico escalado por fator (`0.5` escala, `0.45` padrão, `0.65` lick) sobre `60 / state.bpm` | `sistema-estudo-guitarra-v30.html:3295, 3572` | 🟢 |

## Estado Interno
Objeto global `state` (`L2543`) em memória:
- `key` (`0..11`, padrão `9` = A), `mode` (`"minor"|"major"`), `anchor` (`"all"|"A"|"geom"`), `anchorRole` (`"forward"|"backward"|"both"`), `shape` (`"all"|"1".."5"|"diag"|"anchor_both"`), `geomId` (`string`), `geomIds` (`string[]`), `wholeNeck` (`boolean`), `labelMode` (`"intervals"|"degrees"|"notes"`), `blueNote` (`boolean`), `ghostMap` (`boolean`), `octaveIndex` (`number`), `bpm` (`55..170`, padrão `95`), `patternType` (`"seq3"|"seq4"|"skip"`), `pentaMute` (`boolean`). (🟢 CONFIRMADO)
- Variável auxiliar `currentPracticeAudio`: `{ pattern: NoteEvent[], lick: NoteEvent[] }` (`L3332`). (🟢 CONFIRMADO)

## Observabilidade
Sem logs ou telemetria; feedback visual imediato em `#hoverReadout`, `#geomInstanceInfo` e pills de diagnóstico. (🟢 CONFIRMADO)

## Riscos e Lacunas
- 🟡 **Ancoragem fixa apenas na 5ª corda (`ANCHOR_MAP`):** a estrutura `ANCHOR_MAP` suporta múltiplas cordas por chave, mas apenas `"A"` (5ª corda) está populada (`L2412`).
- 🟡 **Conexão diagonal (`shape === "diag"`):** utiliza offsets fixos a partir de `baseR6` (`L2967-L2991`) sem suporte a alternância de oitava (`#btnOctaveToggle` desabilitado).
