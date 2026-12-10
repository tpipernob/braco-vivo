# core-audio-theme, Design Técnico

> Especificação técnica da unit `core-audio-theme` (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Interface

| Símbolo | Assinatura | Retorno | Observação |
|---|---|---|---|
| `applyTheme` | `(themeName: "dark" \| "light")` | `void` | Atualiza `data-theme` em `documentElement`, rótulo `#btnThemeToggle` e persiste em `localStorage["pentatonica_theme"]` (`L2124`) |
| `toggleTheme` | `()` | `void` | Inverte `currentTheme` entre `"dark"` e `"light"` via `applyTheme` (`L2138`) |
| `switchMainTab` | `(tabName: "penta" \| "chords" \| "worship" \| "cifra")` | `void` | Chama `stopAudio()`, alterna `.hidden` / `.active-tab-*` e executa função `refresh*` da aba destino (`L2142`) |
| `ensureAudio` | `()` | `void` | Instancia `AudioContext` (ou `webkitAudioContext`) sob demanda e chama `resume()` se `"suspended"` (`L2182`) |
| `isAudioMuted` | `()` | `boolean` | Lê a flag de mudo correspondente a `activeMainTab` (`L2192`) |
| `togglePentaMute` | `()` | `void` | Alterna `state.pentaMute`, atualiza `#btnPentaMute` e chama `stopAudio()` se ativado (`L2199`) |
| `playMidiNote` | `(midi: number, duration?: number, delaySec?: number)` | `void` | Sintetiza nota MIDI (`duration = 0.75`, `delaySec = 0`) com grafo Web Audio (`L2209`) |
| `stopAudio` | `()` | `void` | Cancela todos os timers em `playbackTimers` e limpa `.playing` / `.playing-chord` (`L2249`) |
| `buildFretboardBase` | `(svg: SVGElement, anchorStringIdx?: number)` | `{ createSvgEl, getCx, getCy, leftMargin, topMargin, fretWidth, boardHeight }` | Desenha braço `1240×270` de `0..19` casas e 6 cordas (`L2256`) |
| `formatTabLine` | `(stringName: string, events: Array<{col: number, text: string}>, totalCols?: number)` | `string` | Formata linha ASCII `e |---5---|` (`totalCols = 38`, `L2361`) |
| `init` | `()` | `void` | Bootstrap síncrono executado no fim do `<script>` (`L7829`) |

## Fluxo Principal
1. **Bootstrap (`init`, `L7829`):** lê `localStorage.getItem("pentatonica_theme")` (fallback `"dark"`), chama `applyTheme()`, cria os 12 botões de tonalidade para `#keyButtons`, `#mcKeyButtons` e `#wsKeyButtons` e invoca `refreshAll()`, `refreshTab2()`, `refreshWorshipTab()` e `applyCifraInput()`. (🟢 CONFIRMADO)
2. **Síntese sonora (`playMidiNote`, `L2209`):** valida `!isAudioMuted()` → chama `ensureAudio()` → calcula `freq = 440 * 2^((midi - 69) / 12)` → conecta `osc1(triangle, freq)` e `osc2(sawtooth, freq * 1.0015) → osc2Gain(0.22)` em `filter(lowpass, Q=1.5, ramp min(freq*5.8, 3200) → max(freq*1.4, 380))` → `gain(0.001 → 0.21 em 15ms → 0.0008 em duration)` → `audioCtx.destination`. (🟢 CONFIRMADO)
3. **Renderização base SVG (`buildFretboardBase`, `L2256`):** limpa `svg.innerHTML`, calcula `fretWidth = (1240 - 56 - 24) / 20 = 58px` e `stringSpacing = (270 - 28 - 34) / 5 = 41.6px`, desenha coluna de cordas soltas, números `Solta`/`1..19`, inlays simples e duplo na 12ª casa, trastes (`stroke-width: 5` no nut) e 6 cordas com espessura `1.1 + idx * 0.35`. (🟢 CONFIRMADO)

## Fluxos Alternativos
- **Falha no `localStorage`:** blocos `try/catch` vazios em `applyTheme` (`L2133`) e `init` (`L7831`) absorvem exceções mantendo o tema em memória. (🟢 CONFIRMADO)
- **Navegador com política estrita de autoplay:** `ensureAudio()` testa `audioCtx.state === "suspended"` e invoca `audioCtx.resume()` a cada clique/evento do usuário (`L2187`). (🟢 CONFIRMADO)
- **Corda âncora destacada:** quando `anchorStringIdx >= 0`, `buildFretboardBase` pinta rótulo e linha da corda com `var(--accent-anchor)` e aumenta a espessura para `1.6 + idx * 0.35` (`L2335-L2355`). (🟢 CONFIRMADO)

## Dependências
- **Web Audio API (`window.AudioContext || window.webkitAudioContext`)** — síntese em tempo real sem arquivos de áudio. (🟢 CONFIRMADO)
- **SVG DOM (`http://www.w3.org/2000/svg`)** — criação programática de elementos vetoriais. (🟢 CONFIRMADO)
- **Web Storage API (`localStorage`)** — persistência opcional do tema. (🟢 CONFIRMADO)
- **Acoplamento reverso com abas:** `isAudioMuted()` lê `state`, `mcState`, `wsState`, `cfState`; `switchMainTab()` e `init()` invocam funções `refresh*` das 4 abas. (🟢 CONFIRMADO)

## Decisões de Design Identificadas

| Decisão | Evidência no código | Confiança |
|---|---|---|
| Síntese subtrativa de 2 osciladores em vez de samples MP3/WAV | `sistema-estudo-guitarra-v30.html:2215-2246` | 🟢 |
| Variáveis CSS (`--var`) + atributo `data-theme="light"` para tematização | `sistema-estudo-guitarra-v30.html:10-80, 2127` | 🟢 |
| Temporização de sequências baseada em array global `playbackTimers` com `setTimeout` | `sistema-estudo-guitarra-v30.html:2120, 2249-2254` | 🟢 |
| `switchMainTab` não encerra o Ambient Pad no legado — **regra corrigida na revisão:** deve chamar `stopWorshipPad()` ao sair da Aba 3 | `sistema-estudo-guitarra-v30.html:2142-2144` + `questions.md#pergunta-1` | 🟢 |

## Estado Interno
- `audioCtx`: `AudioContext | null` (lazy singleton em memória, `L2119`). (🟢)
- `playbackTimers`: `number[]` (IDs de `setTimeout` ativos, limpos por `stopAudio()`, `L2120`). (🟢)
- `currentTheme`: `"dark" | "light"` (sincronizado com `localStorage["pentatonica_theme"]`, `L2121`). (🟢)
- `activeMainTab`: `"penta" | "chords" | "worship" | "cifra"` (`L2122`). (🟢)

## Observabilidade
Nenhum log, métrica ou telemetria emitidos por esta unit (`L2097-L2370`, `L7829-L7869`). (🟢 CONFIRMADO)

## Riscos e Lacunas
- 🟡 **Precisão rítmica com `setTimeout`:** sequências musicais usam `setTimeout` do event loop em vez de lookahead scheduler do `AudioContext.currentTime`, podendo sofrer jitter em abas em segundo plano.
- 🟡 **Acoplamento bidirecional:** `core-audio-theme` conhece diretamente variáveis de estado e funções `refresh*` das 4 abas (em uma refatoração modular, deve receber callbacks/injeção de dependência).
- 🟢 **Decisão confirmada (`questions.md#pergunta-1`, reclassificado 🔴→🟢):** `switchMainTab()` deve desligar automaticamente o Ambient Pad ao sair da Aba 3 (chamando `stopWorshipPad()`).
