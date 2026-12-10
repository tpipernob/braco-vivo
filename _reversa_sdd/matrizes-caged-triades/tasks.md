# matrizes-caged-triades, Tarefas de Implementação

> Roteiro de tarefas executáveis para reimplementação da unit `matrizes-caged-triades` (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Pré-requisitos
- [ ] Unit `core-audio-theme` implementada
- [ ] Containers `#viewChords`, `#subViewMatrix`, `#subViewTriads`, `#mcMainVerticalSvg` e `#triadFretboardSvg` presentes no DOM

## Tarefas

- [ ] **T-01**, Definir `HARMONIC_FIELDS`, `MATRIX_DEFS` (5 matrizes × 7 graus), `SONG_PRESETS`, `TRIAD_STRING_SETS` e estado `mcState`
  - Origem no legado: `sistema-estudo-guitarra-v30.html:3932-4240`
  - Critério de pronto: Todas as 5 matrizes, 7 graus maiores/menores, 4 conjuntos de tríades e presets completos e validados
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-02**, Implementar cálculo de matrizes e renderizador vertical (`getMatrixBaseFret`, `getMatrixChordData`, `buildVerticalMatrixSvg`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:4242-4470`
  - Critério de pronto: Casa base nunca cai em `0` (converte para `12`), acordes `V/3ª` formatam barra correta e diagrama renderiza modos base, acorde único e mini-grid
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-03**, Implementar motor procedural de tríades/inversões e renderizadores (`getTriadInversionsForDegree`, `buildVerticalTriadSvg`, `renderTriadsExplorer`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:4475-4851`
  - Critério de pronto: Gera as 3 inversões fechadas e *spread* com abertura `<= 4` casas e renderiza 3 diagramas + braço completo ou 7 acordes lado a lado
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-04**, Implementar sequenciador de músicas com voice-leading e players (`getResolvedSongSteps`, `renderMatrixSongSection`, `playChordData`, `playTriadOccurrence`, `playMcSong`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:4853-5390`
  - Critério de pronto: Limite FIFO de 8 acordes, voice-leading suave em tríades, tablatura alinhada e reprodução `arp`/`strum`
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-05**, Implementar controles unificados e orquestração da Aba 2 (`renderTab2Controls`, `renderTab2DegreeGrid`, setters e `refreshTab2`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:4912-5503`
  - Critério de pronto: Todos os seletores de tom, modo, submodo, matriz, visão, rótulo, mudo e BPM sincronizados
  - Confiança: 🟢 CONFIRMADO

## Tarefas de Teste

- [ ] **TT-01**, Testar `getMatrixBaseFret()` para os 12 tons × 5 matrizes verificando retorno sempre em `[1, 12]`
- [ ] **TT-02**, Testar `getTriadInversionsForDegree()` em todos os 7 graus × 4 conjuntos confirmando exatamente 3 inversões com `maxF - minF <= 4`
- [ ] **TT-03**, Testar `getResolvedSongSteps()` em modo `triads` garantindo continuidade de voice-leading (`minFret >= 2 && maxFret <= 13`)
- [ ] **TT-04**, Testar limite FIFO em `addDegToSong()` ao adicionar 9 acordes

## Ordem Sugerida
1. **T-01** (dados e `HARMONIC_FIELDS`, desbloqueando também `worship-studio`)
2. **T-02** e **T-03** (motores independentes de matrizes e tríades)
3. **T-04** → **T-05** (sequenciador, players e integração de UI)

## Lacunas Pendentes (🔴)
Nenhuma lacuna pendente. *(Decisão validada em `questions.md#pergunta-2` 🟢: desacoplar `mcState.muteEnabled` e sempre exibir os marcadores `X` nas cordas abafadas, igual à Aba 4.)*
