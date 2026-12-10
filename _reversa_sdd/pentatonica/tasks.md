# pentatonica, Tarefas de Implementação

> Roteiro de tarefas executáveis para reimplementação da unit `pentatonica` (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Pré-requisitos
- [ ] Unit `core-audio-theme` implementada (`NOTES`, `STRINGS`, `playMidiNote`, `stopAudio`, `buildFretboardBase`, `formatTabLine`)
- [ ] Container `#viewPenta`, `#fretboardSvg` e controles da Aba 1 presentes no DOM

## Tarefas

- [ ] **T-01**, Modelar tabelas de domínio `SHAPE_OFFSETS` (5 shapes), `ANCHOR_MAP` (Corda A), `GEOMETRIC_CELLS` (7 células) e estado inicial `state`
  - Origem no legado: `sistema-estudo-guitarra-v30.html:2374-2559`
  - Critério de pronto: Todos os offsets, cores, `maxSpan`, `passTemplate` e metadados didáticos correspondem ao legado
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-02**, Implementar motor teórico de relativas e posicionamento de shapes (`getRoots`, `getIntervalInfo`, `getCompleteShapePlacements`, `getConnectedAnchorPlacements`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:2561-2815`
  - Critério de pronto: Transposição correta em 12 tons (Maior/Menor), detecção exata de oitavas em `[0, 19]` e pivô compartilhado na 5ª corda
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-03**, Implementar motor de busca e sobreposição multi-célula geométrica (`findAllGeometricInstances`, `getResolvedGeometricCell`, `getResolvedGeometricCells`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:2615-2751`
  - Critério de pronto: Localiza todas as ocorrências válidas respeitando `maxSpan`, alinha células secundárias à região primária e suporta `wholeNeck`
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-04**, Implementar resolução de notas e renderização completa do braço (`getShapeNotes`, `renderFretboard`, `handleNoteHover`, `handleNoteClick`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:2905-3272`
  - Critério de pronto: Renderiza caixas, Mapa Fantasma, polígonos/polilinhas coloridas, Blue Note em losango, destaque de pivô e uníssonos ao clicar
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-05**, Implementar módulo de prática e players (`renderPracticeModule`, `playCurrentShape`, `playPracticeSequence`) e controles/diagnósticos (`renderShapeControls`, `updateDiagnostics`, `refreshAll`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:3274-3927`
  - Critério de pronto: Tablaturas de `seq3`/`seq4`/`skip` e 6 licks transpõem corretamente e reproduzem sincronizadas com o BPM
  - Confiança: 🟢 CONFIRMADO

## Tarefas de Teste

- [ ] **TT-01**, Testar `getRoots()` e `getIntervalInfo()` em pares relativos (ex.: Am e C maior compartilham exatamente as mesmas 5 classes de altura)
- [ ] **TT-02**, Testar `findAllGeometricInstances()` garantindo que nenhuma instância excede `maxSpan` nem sai de `[0, 19]`
- [ ] **TT-03**, Testar `selectGeomCell()` garantindo invariante `state.geomIds.length >= 1`
- [ ] **TT-04**, Testar `renderPracticeModule()` verificando consistência entre casas na tablatura ASCII e notas MIDI em `currentPracticeAudio`

## Ordem Sugerida
1. **T-01** → **T-02** → **T-03** (camada pura de teoria e geometria, 100% testável sem DOM)
2. **T-04** (renderização SVG interativa)
3. **T-05** (prática, áudio e binding dos controles em `refreshAll`)

## Lacunas Pendentes (🔴)
Nenhuma lacuna bloqueante identificada para esta unit.
