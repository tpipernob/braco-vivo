# montador-cifra, Design Técnico

> Especificação técnica da unit `montador-cifra` — Aba 4 (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Interface

| Símbolo | Assinatura | Retorno | Observação |
|---|---|---|---|
| `parseNoteToken` | `(tok: string)` | `number \| null` (`0..11`) | Converte nota + acidente (`#`/`b`) em pitch class (`L7024`) |
| `detectChordQuality` | `(suffix: string)` | `ChordQuality` (12 valores) | Classifica sufixo por cascata de regex (`L7035`) |
| `lineLooksLikeChordLine` | `(line: string)` | `boolean` | Heurística de linha de cifra (`\|` ou `chordMatches > nonChordWords`, `L7090`) |
| `isLikelyChordToken` | `(tok: string, isChordLine: boolean)` | `ParsedChord \| null` | Filtra `PT_STOPWORDS`, aplica `STRICT_CHORD_RE` e extrai `rootPc`/`bassPc`/`quality` (`L7061`) |
| `parseCifraText` | `(text: string)` | `ParsedChord[]` | Pipeline completo de parsing + deduplicação opcional `uniqueOnly` (`L7117`) |
| `findFretNear` | `(stringIdx: number, targetPc: number, nearFret: number)` | `number` (`0..17`) | Localiza casa mais próxima de `nearFret` contendo `targetPc` (`L7147`) |
| `getEffectiveStyleQuality` | `(quality: ChordQuality, styleKey: string)` | `ChordQuality` | Adapta qualidade conforme estilo musical (`L7160`) |
| `buildAccurateChordVoicing` | `(chordObj, shapeName, styleKey, chordIdx?)` | `ResolvedCifraVoicing` | Aplica template CAGED, recorte worship, slash bass, deduplicação por corda e metadados (`L7168`) |
| `resolveAllCifraVoicings` | `()` | `ResolvedCifraVoicing[]` | Resolve todos os acordes por shape fixo ou voice-leading `auto` (`L7262`) |
| `buildCfVerticalSvg` | `(svgEl, vData, isMini?)` | `void` | Diagrama vertical com cordas soltas acima do nut e `X` sempre ativos (`L7284`) |
| `playCfVoicing` / `playCfAllChords` | `(vData, delayOffsetSec?, svgSelector?)` / `()` | `void` | Reproduz arpejo sincronizado com diagrama vertical + braço horizontal (`L7558`, `L7590`) |
| `refreshCifraTab` | `()` | `void` | Pipeline protegido por `try/catch` atualizando cards, tab, detalhe ou grade (`L7775`) |

## Fluxo Principal
1. `applyCifraInput()` (`L7439`) lê `#cfInput`, chama `parseCifraText()`, ajusta `cfState.selectedIdx`, atualiza `#cfParseFeedback` e invoca `refreshCifraTab()`. (🟢 CONFIRMADO)
2. `parseCifraText()` (`L7117`) percorre linha por linha: remove `[...]`, pula linhas `Tom:`/`Capo:`, avalia `lineLooksLikeChordLine()`, divide por espaços/`|`/`–`/`—` e valida cada token com `isLikelyChordToken()`. (🟢 CONFIRMADO)
3. `resolveAllCifraVoicings()` (`L7262`) gera os voicings: no modo `"auto"`, constrói os 5 candidatos (`C, A, G, E, D`), ordena por `|avgFret - targetCenterFret| + (span > 4 ? 8 : 0) + (hasOpen ? -0.6 : 0)` e atualiza `targetCenterFret = best.avgFret`. (🟢 CONFIRMADO)
4. `refreshCifraTab()` renderiza cards e tablatura (`renderCfCardsAndTab`) e exibe `renderCfDetail()` (vertical + braço horizontal `#cfFretboardSvg`) ou `renderCfGrid()`. (🟢 CONFIRMADO)

## Fluxos Alternativos
- **Acorde com barra (`bassPc !== rootPc`):** `buildAccurateChordVoicing` (`L7194`) avalia cordas `5` (E grave) e `4` (A) via `findFretNear`, escolhe menor distância (desempate pela corda mais grave `b.stringIdx - a.stringIdx`) e substitui notas de cordas `>= chosenBass.stringIdx` se `dist <= 4`. (🟢 CONFIRMADO)
- **Recorte agudo Worship:** quando `styleKey === "worship"`, `pts.length > 4` e `minFret >= 2`, filtra para `stringIdx <= 3`, revertendo se restarem `< 3` notas (`L7186-L7191`). (🟢 CONFIRMADO)
- **Cordas soltas (`fret === 0`):** em `buildCfVerticalSvg` (`L7376-L7419`), notas com `fret === 0` são desenhadas acima da linha do nut (`cy = topPad - (isMini ? 17 : 21)`) com preenchimento branco, borda colorida e rótulo `"O"` no modo dedo. (🟢 CONFIRMADO)
- **Erro em tempo de execução:** `catch (err)` em `refreshCifraTab()` (`L7816`) mostra `Erro ao montar cifra: ${err.message}` em `#cfParseFeedback` e chama `console.error(err)`. (🟢 CONFIRMADO)

## Dependências
- **`core-audio-theme`** — `NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `playMidiNote`, `stopAudio`, `playbackTimers`, `buildFretboardBase`, `formatTabLine`. (🟢 CONFIRMADO)
- **`worship-studio`** — usa `WORSHIP_INTERVAL_NAMES` como fallback de rótulo de intervalo em `buildAccurateChordVoicing` (`L7228`). (🟢 CONFIRMADO)

## Decisões de Design Identificadas

| Decisão | Evidência no código | Confiança |
|---|---|---|
| Base de 60 templates estáticos verificados (5 shapes × 12 qualidades) em vez de busca combinatória livre | `sistema-estudo-guitarra-v30.html:6903-6990` | 🟢 |
| Filtro léxico PT-BR dedicado (`PT_STOPWORDS`) com exceção contextual para `A` e `E` em linhas de cifra | `sistema-estudo-guitarra-v30.html:7007-7020, 7066-7070` | 🟢 |
| Bônus de `-0.6` no custo de voice-leading para voicings com cordas soltas na região inicial (`targetCenterFret = 2.5`) | `sistema-estudo-guitarra-v30.html:7263, 7273` | 🟢 |
| Fronteira `try/catch` na renderização da Aba 4 (única aba com entrada textual arbitrária do usuário) | `sistema-estudo-guitarra-v30.html:7776-7823` | 🟢 |

## Estado Interno
Objeto global `cfState` (`L6994`) em memória:
- `rawText` (`string`), `parsedChords` (`ParsedChord[]`), `uniqueOnly` (`boolean`), `selectedIdx` (`number`), `style` (`"worship"|"caged_classic"|"neosoul"|"rock"|"bass_slash"`), `shapeFilter` (`"auto"|"C"|"A"|"G"|"E"|"D"`), `viewMode` (`"single"|"grid"`), `dotLabel` (`"degree"|"finger"|"note"`), `muteEnabled` (`boolean`), `bpm` (`78`). (🟢 CONFIRMADO)

## Observabilidade
- Feedback de usuário em `#cfParseFeedback` (verde = sucesso, âmbar = vazio, vermelho = erro). (🟢 CONFIRMADO)
- Único log de console do projeto: `console.error(err)` em `refreshCifraTab()` (`L7822`). (🟢 CONFIRMADO)

## Riscos e Lacunas
- 🟢 **Decisão confirmada (`questions.md#pergunta-3`, reclassificado 🟡→🟢):** o estilo `bass_slash` mantém o foco atual (respeitar barras explícitas `/X` e tônica no baixo, sem gerar inversões automáticas quando não há barra).
- 🟢 **Bug visual confirmado (`v30`, reclassificado 🔴→🟢 na revisão):** em `buildCfVerticalSvg` (`L7295`, `L7379`, `L7394`), `topPad = 34` (normal) / `28` (mini) combinado com `cy = topPad - 21` (`13`) / `topPad - 17` (`11`) e raio do anel de nota do topo (`15.5` / `13`) faz o topo do anel atingir `y = -2.5` / `y = -2.0`, cortando ligeiramente o topo do viewBox (ajuste já existia em `v29` com `topPad = 42 / 34`).
