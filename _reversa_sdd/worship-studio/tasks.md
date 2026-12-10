# worship-studio, Tarefas de Implementação

> Roteiro de tarefas executáveis para reimplementação da unit `worship-studio` (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Pré-requisitos
- [ ] Units `core-audio-theme` e `matrizes-caged-triades` (`HARMONIC_FIELDS`) disponíveis
- [ ] Containers `#viewWorship`, `#wsMainVerticalSvg`, `#wsFretboardSvg`, `#wsCmpSvgA`, `#wsCmpSvgB` e `#wsAll7Grid` presentes no DOM

## Tarefas

- [ ] **T-01**, Modelar `WORSHIP_CAGED_MATRICES`, `WORSHIP_INTERVAL_NAMES`, `WORSHIP_TEMPLATES`, `WORSHIP_PRESETS` e estado `wsState`
  - Origem no legado: `sistema-estudo-guitarra-v30.html:5505-5828`
  - Critério de pronto: Todas as 5 caixas CAGED Worship, 4 categorias livres e presets completos e tipados
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-02**, Implementar sintetizador de Ambient Pad (`startWorshipPad`, `stopWorshipPad`, `toggleWorshipPad`, `stopAllWorshipAudio`) corrigindo a captura de referência local no `setTimeout` de fade-out
  - Origem no legado: `sistema-estudo-guitarra-v30.html:5830-5909`
  - Critério de pronto: Pad toca tônica+5ª+oitava com fade-in/out suaves e trocar de tom com pad ativo não interrompe o novo pad após 400 ms
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-03**, Implementar resolução de voicings e detecção de dedos pivô (`getWsCagedBaseFret`, `buildSingleWorshipChord`, `getWorshipChordData`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:5911-6065`
  - Critério de pronto: Formata barras `V/3ª`, `/3ª`, `/5ª`, identifica nota do topo e popula `isPivot` + `sharedWith` corretamente
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-04**, Implementar renderizadores SVG vertical/horizontal e comparador A→B (`buildVerticalWorshipSvg`, `renderCompareView`, `playWorshipTransition`, `renderWorshipDisplay`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:6067-6603`
  - Critério de pronto: Modos `single`, `compare` (`stay`/`move`) e `grid` renderizam fielmente com mapa fantasma diatônico e anéis de pivô/topo
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-05**, Implementar sequenciador Worship, players e controles (`playWorshipVoicing`, `renderWorshipSongSection`, `playWsSong`, `renderWorshipControls`, `refreshWorshipTab`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:6270-6333, 6605-6844`
  - Critério de pronto: Presets, adição FIFO (máx. 8), tablatura ASCII e reprodução por BPM funcionam sincronizados
  - Confiança: 🟢 CONFIRMADO

## Tarefas de Teste

- [ ] **TT-01**, Testar `getWorshipChordData()` verificando simetria de dedos pivô entre pares de graus (se nota `(s,f)` de I é pivô com IV, também é pivô de IV com I)
- [ ] **TT-02**, Testar `setWsKey()` com `padOn = true` aguardando `> 500ms` para garantir ausência de condição de corrida no desligamento do pad anterior
- [ ] **TT-03**, Testar `renderCompareView()` garantindo que `stayedNotes.length + leftNotes.length === wA.notes.length`
- [ ] **TT-04**, Testar formatação de slash chords (`V/3ª`, `/3ª`, `/5ª`) nos 12 tons

## Ordem Sugerida
1. **T-01** → **T-03** (dados e lógica pura de voicings/pivôs)
2. **T-02** (Ambient Pad isolado)
3. **T-04** → **T-05** (renderização SVG, comparador e sequenciador)

## Lacunas Pendentes (🔴)
Nenhuma lacuna pendente. *(Decisões validadas em `questions.md#pergunta-1` e `#pergunta-2` 🟢: desligar o Ambient Pad ao sair da Aba 3 e sempre exibir os marcadores `X` nas cordas abafadas.)*
