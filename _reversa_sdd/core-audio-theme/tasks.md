# core-audio-theme, Tarefas de Implementação

> Roteiro de tarefas executáveis para reimplementação da unit `core-audio-theme` (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Pré-requisitos
- [ ] Ambiente de execução navegador moderno com suporte a ES6+, SVG DOM, CSS Custom Properties e Web Audio API
- [ ] Containers HTML das 4 abas (`#viewPenta`, `#viewChords`, `#viewWorship`, `#viewCifra`) e botões `#navTab*` / `#btnThemeToggle` definidos no markup

## Tarefas

- [ ] **T-01**, Definir constantes musicais imutáveis (`NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `MAX_FRET = 19`, `INLAY_FRETS`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:2100-2117`
  - Critério de pronto: As 12 notas, nomes em português e 6 cordas (MIDI 64→40, `pc` correto) exportados e verificáveis
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-02**, Implementar gerenciador de tema (`applyTheme`, `toggleTheme`) com persistência resiliente em `localStorage["pentatonica_theme"]`
  - Origem no legado: `sistema-estudo-guitarra-v30.html:2124-2140`
  - Critério de pronto: Alterna `data-theme="light"`, atualiza botão e absorve erros de `localStorage` sem quebrar
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-03**, Implementar motor de áudio Web Audio (`ensureAudio`, `isAudioMuted`, `playMidiNote`, `stopAudio`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:2182-2254`
  - Critério de pronto: Reproduz frequência correta (`440 * 2^((midi-69)/12)`), respeita mudo da aba ativa e limpa `playbackTimers` + classes `.playing` em `stopAudio()`
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-04**, Implementar renderizador base do braço horizontal SVG (`buildFretboardBase`) e utilitário `formatTabLine`
  - Origem no legado: `sistema-estudo-guitarra-v30.html:2256-2369`
  - Critério de pronto: SVG `1240×270` renderiza casas `0..19`, inlays corretos (duplo na 12ª), nut, 6 cordas com destaque opcional de âncora e `formatTabLine` alinha eventos por coluna
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-05**, Implementar roteador de abas (`switchMainTab`) e bootstrap (`init`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:2142-2180, 7829-7869`
  - Critério de pronto: Troca de abas chama `stopAudio()`, exibe apenas a aba selecionada e `init()` inicializa seletores de tom e as 4 views
  - Confiança: 🟢 CONFIRMADO

## Tarefas de Teste

- [ ] **TT-01**, Testar cálculo de frequência MIDI (ex.: MIDI 69 = 440 Hz, MIDI 40 = 82.41 Hz) e bloqueio quando `isAudioMuted() === true`
- [ ] **TT-02**, Testar `applyTheme` / `init` quando `localStorage` lança `SecurityError` (fallback `"dark"`)
- [ ] **TT-03**, Testar `formatTabLine` com eventos de 1 e 2 dígitos (ex.: casas `5`, `12`, `7b9`) e estouro de `totalCols`
- [ ] **TT-04**, Testar `switchMainTab` garantindo cancelamento de timers ativos e visibilidade exclusiva da aba selecionada

## Ordem Sugerida
1. **T-01** (constantes) e **T-04** (`buildFretboardBase` / `formatTabLine`) — sem dependências externas
2. **T-02** (tema) e **T-03** (motor de áudio) — consumidos pelas 4 abas
3. **T-05** (`switchMainTab` e `init`) — integra todas as abas após estarem registradas

## Lacunas Pendentes (🔴)
Nenhuma lacuna pendente. *(Decisão validada em `questions.md#pergunta-1` 🟢: `switchMainTab()` deve desligar o Ambient Pad automaticamente ao sair da Aba 3.)*
