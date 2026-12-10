# Análise Técnica de Código — Pentatonica

> Gerado pelo **Arqueólogo** (`reversa-archaeologist` v1.1.0) em 2026-12-10 (`doc_level: essencial`)
> Arquivo fonte canônico analisado: `sistema-estudo-guitarra-v30.html` (7.872 linhas)
> Status: **5 de 5 módulos analisados** ✅ (`core-audio-theme`, `pentatonica`, `matrizes-caged-triades`, `worship-studio`, `montador-cifra`).

---

## Módulo 1: `core-audio-theme`

- **Localização:** `sistema-estudo-guitarra-v30.html` (`L2097–L2370` e `L7826–L7870`)
- **Propósito:** Fornecer constantes musicais compartilhadas, gerenciamento de tema claro/escuro (`localStorage`), navegação entre as 4 abas principais, motor de síntese sonora Web Audio API, renderização base do braço horizontal SVG e utilitário de formatação de tablatura ASCII. 🟢 CONFIRMADO
- **Complexidade:** Média

### Fluxo de controle (texto)
1. `init()` (`L7829`) carrega `"pentatonica_theme"` do `localStorage` (fallback `"dark"` em `try/catch`), aplica via `applyTheme()`, cria os botões das 12 tonalidades para as abas 1, 2 e 3, e inicializa todas as 4 abas (`refreshAll()`, `refreshTab2()`, `refreshWorshipTab()`, `applyCifraInput()`). 🟢
2. `switchMainTab(tabName)` (`L2142`) interrompe timers de reprodução (`stopAudio()`), alterna classes `.hidden` e `.active-tab-*` e re-renderiza apenas a aba ativada. *(Nota: não chama `stopWorshipPad()`, mantendo eventual pad contínuo ativo entre abas.)* 🟢
3. `playMidiNote(midi, duration, delaySec)` (`L2209`) checa `isAudioMuted()` conforme `activeMainTab`, inicializa/retoma `AudioContext` (`ensureAudio()`) e dispara dois osciladores (`triangle` + `sawtooth` desafinado) passando por filtro passa-baixas dinâmico e envelope de ganho. 🟢
4. `buildFretboardBase(svg, anchorStringIdx)` (`L2256`) limpa o `<svg>` (`1240×270`), desenha 20 colunas (`0` a `MAX_FRET = 19`), marcações de casas (`INLAY_FRETS`), nut reforçado (`stroke-width: 5`) e 6 cordas com espessura crescente (`1.1 + idx * 0.35`), retornando helpers de coordenadas (`createSvgEl`, `getCx`, `getCy`). 🟢

### Algoritmos e fórmulas principais
- **Conversão MIDI → Frequência (Hz):** `freq = 440 * Math.pow(2, (midi - 69) / 12)` (`L2213`). 🟢
- **Síntese subtrativa de corda pinçada (`playMidiNote`, `L2215–L2246`):**
  - `osc1` (`triangle`, `freq`) + `osc2` (`sawtooth`, `freq * 1.0015`, ganho `0.22`).
  - Filtro `lowpass` (`Q = 1.5`): corte cai exponencialmente de `min(freq * 5.8, 3200)` Hz até `max(freq * 1.4, 380)` Hz em `0.85 * duration`.
  - Envelope ADSR simplificado: ataque linear `0.001 → 0.21` em `15 ms`, decaimento exponencial até `0.0008` em `duration`. 🟢
- **Renderização de linha de tablatura (`formatTabLine`, `L2361`):** preenche buffer de `totalCols` caracteres `"-"` e sobrepõe cada evento `{ col, text }` caractere a caractere. 🟢

### Tabela resumida de dados (`core-audio-theme`)

| Identificador | Tipo / Estrutura | Padrão / Valores | Local | Confiança |
|---|---|---|---|---|
| `NOTES` | `string[12]` | `["C","C#","D","Eb","E","F","F#","G","Ab","A","Bb","B"]` | `L2100` | 🟢 |
| `NOTE_NAMES_PT` | `Record<string, string>` | Mapeamento inglês → português (`C: "Dó"`, etc.) | `L2101` | 🟢 |
| `STRINGS` | `Array<{num, name, midi, pc}>` | 6 cordas afinação padrão E-A-D-G-B-e (`idx 0` = 1ª corda `e` MIDI 64; `idx 5` = 6ª corda `E` MIDI 40) | `L2107` | 🟢 |
| `MAX_FRET` / `INLAY_FRETS` | `number` / `number[]` | `19` / `[3, 5, 7, 9, 12, 15, 17, 19]` | `L2116` | 🟢 |
| `audioCtx` / `playbackTimers` | `AudioContext\|null` / `number[]` | `null` / `[]` | `L2119` | 🟢 |
| `currentTheme` / `activeMainTab` | `"dark"\|"light"` / `"penta"\|"chords"\|"worship"\|"cifra"` | `"dark"` / `"penta"` (tema salvo em `localStorage["pentatonica_theme"]`) | `L2121` | 🟢 |

---

## Módulo 2: `pentatonica`

- **Localização:** `sistema-estudo-guitarra-v30.html` (`L2371–L3928`)
- **Propósito:** Estúdio interativo de escala pentatônica (Maior/Menor), 5 shapes CAGED, âncora na 5ª corda (A), 7 células geométricas combináveis com sobreposição no braço, diagnósticos teóricos e módulo de prática com tablaturas e áudio sincronizado. 🟢 CONFIRMADO
- **Complexidade:** Alta

### Fluxo de controle (texto)
1. Ações do usuário (`setKey`, `setMode`, `setAnchor`, `setShape`, `selectGeomCell`, `toggleBlueNote`, `toggleOctaveBox`, `toggleWholeNeck`, `setPattern`) mutam o objeto global `state` (`L2543`) e disparam `refreshAll()` (`L3920`). 🟢
2. `refreshAll()` executa `stopAudio()` → `renderShapeControls()` → `updateOctaveButton()` → `updateDiagnostics()` → `renderFretboard()` → `renderPracticeModule()`. 🟢
3. Interações diretas no braço SVG: `mouseenter` atualiza o readout (`handleNoteHover`), `click` toca a nota MIDI e destaca todos os uníssonos/oitavas da mesma classe de altura (`data-pc`, `handleNoteClick`). 🟢
4. `playCurrentShape()` (`L3274`) toca a escala ascendente+descendente removendo MIDI duplicados (ou delega para `playPracticeSequence("lick")` no modo geométrico), sincronizando o destaque visual `.playing` via `setTimeout` calculado pelo `state.bpm`. 🟢

### Algoritmos e lógica não-trivial
- **Cálculo de relativas (`getRoots`, `L2561`):** `majorRoot = (minorRoot + 3) % 12` e `minorRoot = (majorRoot + 9) % 12`. Todas as formas (`SHAPE_OFFSETS`) e células (`GEOMETRIC_CELLS`) usam `minorRoot` como referência única de transposição, alterando apenas a tônica destacada e os rótulos de intervalo/grau (`getIntervalInfo`, `L2580`). 🟢
- **Posicionamento de oitavas completas (`getCompleteShapePlacements`, `L2753`):** calcula `baseR6 = (minorRoot - 4 + 12) % 12` e testa deslocamentos `[-12, 0, 12]`, mantendo apenas caixas com todas as notas dentro de `[0, 19]`. 🟢
- **Conexão de shapes por pivô na Corda A (`getConnectedAnchorPlacements`, `L2772`):** combina pares `(backwardBox, forwardBox)` onde a nota direita do shape anterior na 5ª corda coincide exatamente com a nota esquerda do shape posterior (`pb.fretsPerString[4][1] === pf.fretsPerString[4][0]`). 🟢
- **Busca exaustiva de células geométricas (`findAllGeometricInstances`, `L2615`):** varre todas as cordas base e casas `0..19` casando deltas de corda `dS` e graus relativos `deg` na janela `[f0-3, f0+4]` com `maxF - minF <= cellDef.maxSpan`. Ordena priorizando `cellDef.defaultString` e região ergonômica (`minFret` entre 3 e 10). 🟢
- **Sobreposição multi-célula (`getResolvedGeometricCells`, `L2721`):** escolhe a ocorrência de cada padrão secundário com centro de casas mais próximo do centro do padrão primário (ou todas as ocorrências se `wholeNeck = true`). 🟢
- **Gerador dinâmico de padrões e licks (`renderPracticeModule`, `L3334`):** transpõe automaticamente 3 exercícios (`seq3` descendente em tercinas, `seq4` ascendente em grupos de 4, `skip` salto de cordas `[5,3],[4,2],[3,1],[2,0]`) e 6 licks/motivos (5 shapes + motivo geométrico) gerando simultaneamente tablatura ASCII e array `currentPracticeAudio`. 🟢

### Tabela resumida de dados (`pentatonica`)

| Identificador | Tipo / Estrutura | Padrão / Valores | Local | Confiança |
|---|---|---|---|---|
| `SHAPE_OFFSETS` | `Record<"1".."5", {name, offsets[6][2], minorRoots, majorRoots, tip}>` | 5 shapes CAGED (2 notas/corda) relativos a `minorRoot` na 6ª corda | `L2374` | 🟢 |
| `ANCHOR_MAP` | `{ A: { stringIdx: 4, minor, major } }` | Mapeia pivô na 5ª corda (`A`) para pares de shapes (`4/3` menor; `5/4` maior) | `L2412` | 🟢 |
| `GEOMETRIC_CELLS` | `Record<7 ids, {template, passTemplate, maxSpan, defaultString, closed, color, ...}>` | `trapezoid`, `house`, `albert_king`, `triad_hybrid`, `zigzag_root`, `bluenote_ext`, `upper_box` | `L2433` | 🟢 |
| `state` | Objeto de estado da Aba 1 | `key: 9` (A), `mode: "minor"`, `anchor: "all"`, `shape: "all"`, `geomIds: ["trapezoid"]`, `wholeNeck: false`, `labelMode: "intervals"`, `blueNote: false`, `ghostMap: false`, `octaveIndex: 0`, `bpm: 95`, `patternType: "seq3"`, `pentaMute: false` | `L2543` | 🟢 |
| `currentPracticeAudio` | `{ pattern: NoteEvent[], lick: NoteEvent[] }` | Filas de reprodução MIDI sincronizadas com a tablatura | `L3332` | 🟢 |

---

## Módulo 3: `matrizes-caged-triades`

- **Localização:** `sistema-estudo-guitarra-v30.html` (`L3929–L5503`) *(Nota: `WORSHIP_CAGED_MATRICES` em `L5505–L5700` pertence semanticamente ao Módulo 4 `worship-studio`.)*
- **Propósito:** Explorar 5 matrizes CAGED de acordes (4 casas fixas por caixa com múltiplas variações por grau harmônico), motor dinâmico de tríades e 3 inversões (incluindo *spread triads*) em 4 conjuntos de cordas, além de sequenciador de progressões com presets e tablatura. 🟢 CONFIRMADO
- **Complexidade:** Alta

### Fluxo de controle (texto)
1. Controles da Aba 2 (`setMcKey`, `setMcMode`, `setMcSubMode`, `setMcMatrixType`, `setMcViewMode`, `setTriadSet`, `selectMatrixCard`, `selectTriadDegree`, `cycleMcVariant`, `toggleMcMute`) atualizam `mcState` (`L4223`) e chamam `refreshTab2()` (`L5493`). 🟢
2. `refreshTab2()` executa `stopAudio()` → `renderTab2Controls()` → `renderTab2DegreeGrid()` → (`renderMatrixDisplay()` ou `renderTriadsExplorer()`) → `renderMatrixSongSection()`. 🟢
3. No submodo `matrix`, renderiza diagramas verticais de 4 casas (`buildVerticalMatrixSvg`, `L4298`) em modo único ou grade de todos os 7 graus (`viewMode: "grid"`). 🟢
4. No submodo `triads`, calcula todas as 3 inversões (`getTriadInversionsForDegree`, `L4475`), renderiza os 3 diagramas verticais + todas as ocorrências no braço horizontal completo (`#triadFretboardSvg`) ou os 7 graus lado a lado na inversão selecionada. 🟢
5. O sequenciador (`playMcSong`, `L5324`) reproduz cada passo da progressão (`mcState.songSeq`, máx. 8 acordes) em modo arpejo (`arp`) ou batida (`strum`) no intervalo `measureMs = (60 / mcState.bpm) * 1000 * 2.2`, destacando o card e re-renderizando o diagrama ativo a cada compasso. 🟢

### Algoritmos e lógica não-trivial
- **Casa base da caixa CAGED (`getMatrixBaseFret`, `L4242`):** `f = (minorRoot - STRINGS[refStr].pc - refOffset + 24) % 12`, convertendo `0 → 12` para manter a caixa fechada sem cordas soltas. 🟢
- **Nomeação de acordes de passagem (`getMatrixChordData`, `L4261`):** quando o sufixo contém `"V/3ª"`, substitui o nome por `NOTES[fifthRoot] + "/" + NOTES[chordRoot]` (ex.: `D/F#` em G maior). 🟢
- **Motor de Tríades e Inversões (`getTriadInversionsForDegree`, `L4475`):** para cada conjunto de 3 cordas (`high`, `mid`, `low`, `spread`), gera as 3 ordens intervalares (fechadas `1-3-5 / 3-5-1 / 5-1-3` ou abertas *spread* `1-5-3 / 3-1-5 / 5-3-1`), busca ocorrências válidas nas casas `1..18` com `maxF - minF <= 4` e elege como primária a primeira ocorrência em `minFret ∈ [3, 10]`. 🟢
- **Voice-leading automático no sequenciador de tríades (`getResolvedSongSteps`, `L5196`):** escolhe para cada acorde da música a inversão/ocorrência em `minFret ∈ [2, 13]` que minimiza `|occ.avgFret - prevAvg| + |occ.avgFret - 6.5| * 0.4`, mantendo condução de vozes suave na região central do braço. 🟢
- **Acoplamento de `mcState.muteEnabled` (observação crítica):** a mesma flag `mcState.muteEnabled` silencia o áudio (`isAudioMuted`, `L2194`) **e** controla a exibição dos marcadores `X` de cordas abafadas nos diagramas SVG (`L4363`, `L4620`). Quando o som está ativo (`muteEnabled = false`), os `X` de abafamento ficam ocultos. 🟢 CONFIRMADO

### Tabela resumida de dados (`matrizes-caged-triades`)

| Identificador | Tipo / Estrutura | Padrão / Valores | Local | Confiança |
|---|---|---|---|---|
| `MATRIX_DEFS` | `Record<5 matrizes, {name, refStr, refOffset, mutedStrings, dots[], majorChords[7][]}>` | `am_c`, `em_g`, `dm_f`, `cm_eb`, `gm_bb` — cada uma com 7 graus × 4–5 variações de voicings | `L3932` | 🟢 |
| `HARMONIC_FIELDS` | `{ major: Degree[7], minor: Degree[7] }` | Graus romanos, `offset`, `majorIdx` (mapeamento relativo), `quality` (`maj\|min\|dim`), `func` | `L4181` | 🟢 |
| `SONG_PRESETS` | `{ major: Preset[4], minor: Preset[3] }` | Progressões prontas (ex.: `I–V–vi–IV`, `i–bVI–bIII–bVII`) | `L4202` | 🟢 |
| `TRIAD_STRING_SETS` | `Record<"high"\|"mid"\|"low"\|"spread", {strings[3], defaultMuted[3], spread, tip}>` | 4 conjuntos de cordas (`e-B-G`, `B-G-D`, `G-D-A`, `e-G-D`) | `L4216` | 🟢 |
| `mcState` | Objeto de estado da Aba 2 | `key: 5` (F), `mode: "major"`, `subMode: "matrix"`, `matrixType: "am_c"`, `viewMode: "single"`, `selectedCard: "base"`, `variantByDeg: [0..0]`, `dotLabel: "finger"`, `muteEnabled: false`, `triadSet: "high"`, `triadDegIdx: 0`, `triadInvIdx: 0`, `playFeel: "arp"`, `bpm: 74`, `songSeq: [0,4,5,3]` | `L4223` | 🟢 |

---

## Módulo 4: `worship-studio`

- **Localização:** `sistema-estudo-guitarra-v30.html` (`L5505–L5700` `WORSHIP_CAGED_MATRICES` + `L5703–L6850`)
- **Propósito:** Estúdio dedicado à guitarra Worship com 5 categorias de voicings (4 estilos livres + 5 caixas CAGED Worship), detecção automática de dedos pivô compartilhados entre os 7 graus, comparador de transição A→B (dedos fixos vs. móveis), sintetizador de Ambient Pad contínuo e sequenciador Worship. 🟢 CONFIRMADO
- **Complexidade:** Alta

### Fluxo de controle (texto)
1. Ações da Aba 3 (`setWsKey`, `setWsMode`, `setWsCategory`, `setWsCagedBox`, `setWsViewMode`, `selectWorshipDegree`, `cycleWsVariant`, `toggleWsPivot`, `toggleWsMute`, `toggleWorshipPad`) atualizam `wsState` (`L5809`) e invocam `refreshWorshipTab()` (`L6838`). 🟢
2. `refreshWorshipTab()` chama `stopAudio()` → `renderWorshipControls()` → `renderWorshipDegreeGrid()` → `renderWorshipDisplay()` → `renderWorshipSongSection()`. 🟢
3. `renderWorshipDisplay()` (`L6441`) alterna entre 3 visualizações:
   - `single`: diagrama vertical (`buildVerticalWorshipSvg`) + braço horizontal completo com notas fantasma da escala diatônica (7 notas) + polilinha conectando o voicing + lista de notas pivô.
   - `compare`: `renderCompareView()` (`L6335`) exibe Acorde A e Acorde B lado a lado colorindo notas comuns em verde (`stay`) e notas alteradas em âmbar (`move`), com botão de troca (`swapCompareChords`) e audição de transição (`playWorshipTransition`).
   - `grid`: grade com todos os 7 graus da tonalidade simultaneamente. 🟢
4. `startWorshipPad()` / `stopWorshipPad()` (`L5830–L5900`) operam de forma independente de `playbackTimers`; mudar o tom (`setWsKey`) com o pad ligado reinicia o pad na nova tonalidade (`L6770`). 🟢

### Algoritmos e lógica não-trivial
- **Síntese de Ambient Pad contínuo (`startWorshipPad`, `L5851`):** cria 6 osciladores simultâneos para `[rootMidi, rootMidi+7, rootMidi+12]` (`rootMidi = 48 + wsState.key`), pareando `sine` + `triangle` desafinado (`×1.002` / `×0.998`, ganho `0.28`), filtrados por `lowpass` (`520 Hz`, `Q = 0.8`) com fade-in linear de `0.8s` até ganho `0.11`. 🟢
- **Detecção automática de dedos pivô (`getWorshipChordData`, `L6048`):** constrói todos os 7 acordes do campo harmônico (`buildSingleWorshipChord`) e marca cada nota `(stringIdx, fret)` presente em qualquer outro grau como `isPivot = true`, acumulando `sharedWith`. 🟢
- **Posicionamento de templates livres (`buildSingleWorshipChord`, `L5990–L5997`):** calcula `anchorFret = (chordRoot - STRINGS[refStr].pc + 12) % 12`; se `anchorFret + minRel < 1` soma `+12`; se `anchorFret + maxRel > 15` e couber uma oitava abaixo (`>= 1`), subtrai `12`. 🟢
- **Condição de corrida em `stopWorshipPad` (`L5835` — observação crítica):** o `setTimeout(..., 400)` lê a variável global `worshipPadNodes` em vez de capturar a referência anterior em variável local. Quando `startWorshipPad()` (ex.: ao trocar de tom em `setWsKey`) chama `stopWorshipPad()` e logo recria `worshipPadNodes`, o timer de 400 ms interrompe os **novos** osciladores e zera `worshipPadNodes`. 🟢 CONFIRMADO
- **Acoplamento de `wsState.muteEnabled`:** assim como na Aba 2, controla tanto o silenciamento de áudio (`L2195`) quanto a exibição dos `X` de abafamento no SVG (`L6124`). 🟢 CONFIRMADO

### Tabela resumida de dados (`worship-studio`)

| Identificador | Tipo / Estrutura | Padrão / Valores | Local | Confiança |
|---|---|---|---|---|
| `WORSHIP_CAGED_MATRICES` | `Record<5 caixas, {shortName, name, refStr, refOffset, dots[], majorChords[7][]}>` | 5 caixas CAGED (`am_c`, `em_g`, `dm_f`, `cm_eb`, `gm_bb`) com voicings worship + `role`/`tip` | `L5505` | 🟢 |
| `WORSHIP_INTERVAL_NAMES` | `Record<0..11, string>` | Nomes de intervalos (`1`, `b2`, `9`, `b3`, `3`, `4`, `b5`, `5`, `#5`, `6`, `b7`, `7M`) — reutilizado pelo módulo `montador-cifra` | `L5706` | 🟢 |
| `WORSHIP_TEMPLATES` | `Record<"upper"\|"open"\|"spread"\|"slash", {name, desc, maj[], min[], dim[]}>` | 4 categorias de voicings com offsets relativos a `refStr` | `L5711` | 🟢 |
| `WORSHIP_PRESETS` | `{ major: Preset[5], minor: Preset[3] }` | Progressões worship (ex.: `I–V/3ª–vi–IV`, `IV–I/3ª–ii–V`) | `L5794` | 🟢 |
| `wsState` | Objeto de estado da Aba 3 | `key: 7` (G), `mode: "major"`, `category: "upper"`, `cagedBox: "am_c"`, `showPivots: true`, `viewMode: "single"`, `compareDegA: 0`, `compareDegB: 3`, `dotLabel: "degree"`, `muteEnabled: false`, `padOn: false`, `bpm: 72`, `songSeq: [0,6,5,3]` | `L5809` | 🟢 |
| `worshipPadNodes` | `{ oscs: OscillatorNode[], masterGain: GainNode } \| null` | Referência ativa dos nós de áudio do Ambient Pad | `L5828` | 🟢 |

---

## Módulo 5: `montador-cifra`

- **Localização:** `sistema-estudo-guitarra-v30.html` (`L6851–L7825`)
- **Propósito:** Parser de cifras coladas em texto livre (incluindo cifras misturadas com letras em português), motor de montagem de acordes em 60 templates CAGED verificados com adaptação por estilo musical, injeção de baixos invertidos (slash chords), voice-leading automático entre shapes CAGED, visualização em diagrama/braço/grade e geração de tablatura com reprodução. 🟢 CONFIRMADO
- **Complexidade:** Alta

### Fluxo de controle (texto)
1. Entrada via textarea (`applyCifraInput`, `handleMontarCifraClick`, `loadSampleCifra`, `clearCifraInput`) ou alteração de filtros (`setCfStyle`, `setCfShapeFilter`, `setCfViewMode`, `toggleCfUnique`) atualiza `cfState` (`L6994`), executa `parseCifraText()` (`L7117`), atualiza o feedback `#cfParseFeedback` e chama `refreshCifraTab()` (`L7775`). 🟢
2. `refreshCifraTab()` (único ponto com `try/catch` de interface, exibindo erros em vermelho no `#cfParseFeedback`) chama `resolveAllCifraVoicings()` (`L7262`) → `renderCfCardsAndTab()` (`L7723`) → (`renderCfDetail()` ou `renderCfGrid()`). 🟢
3. `playCfAllChords()` (`L7590`) percorre sequencialmente todos os voicings resolvidos em intervalo `measureMs = (60 / cfState.bpm) * 1000 * 2.1`, sincronizando seleção de card, destaque visual simultâneo no diagrama vertical e no braço horizontal (`playCfVoicing`, `L7558`). 🟢

### Algoritmos e lógica não-trivial
- **Parser heurístico de cifras com filtro de stopwords PT-BR (`parseCifraText`, `lineLooksLikeChordLine`, `isLikelyChordToken`, `L7007–L7145`):**
  - Remove marcações `[Intro]`, `[Refrão]` e ignora cabeçalhos `Tom:`, `Afinação:`, `Capotraste:`, `Capo:`.
  - Classifica cada linha como linha de cifra (`lineLooksLikeChordLine`) se contiver `|` ou se `chordMatches > nonChordWords`.
  - Usa conjunto `PT_STOPWORDS` (~115 palavras comuns em português/worship) para evitar falsos positivos na letra; exceção explícita permite `A` e `E` maiúsculos **apenas** em linhas de cifra (`L7067`).
  - Em linhas não classificadas como cifra, exige modificador após a tônica (`m`, `7`, `#`, `b`, `/`, `maj`, `sus`, `add`, `dim`, etc.) antes de validar contra `STRICT_CHORD_RE` (`L7022`).
  - Classifica o sufixo em 12 qualidades (`detectChordQuality`, `L7035`): `power`, `m7b5`, `dim`, `sus4`, `sus2`, `maj7`, `add9`, `m9`, `m7`, `min`, `dom7`, `maj`. 🟢
- **Adaptação por estilo e injeção de slash-bass (`buildAccurateChordVoicing`, `L7168`):**
  - `getEffectiveStyleQuality()` (`L7160`) remapeia qualidades: `rock` (`maj|add9 → power`), `neosoul` (`maj → maj7`, `min → m7`), `worship` (`maj → add9`). *(Observação: o estilo `bass_slash` não possui regra adicional de inversão em `getEffectiveStyleQuality` quando a cifra não traz barra explícita.)*
  - No estilo `worship`, se o voicing tiver `> 4` notas e `minFret >= 2`, recorta para as 4 cordas agudas (`stringIdx <= 3`), revertendo se restarem `< 3` notas (`L7186`).
  - Para acordes com barra (`bassPc !== rootPc`, ex.: `D/F#`), busca o baixo mais próximo nas cordas 6 e 5 (`findFretNear`, `L7147`) dentro de `dist <= 4`, remove notas nas cordas iguais/mais graves que `chosenBass` e insere o baixo invertido (`L7194`). 🟢
- **Voice-leading automático entre os 5 shapes CAGED (`resolveAllCifraVoicings`, `L7262`):** no modo `shapeFilter === "auto"`, avalia todos os 5 shapes (`C, A, G, E, D`) e escolhe o menor custo `|avgFret - targetCenterFret| + (span > 4 ? 8 : 0) + (hasOpen ? -0.6 : 0)`, iniciando em `targetCenterFret = 2.5` e atualizando para `best.avgFret` a cada acorde. 🟢
- **Desacoplamento de `X` de abafamento:** ao contrário das Abas 2 e 3, `buildCfVerticalSvg()` (`L7341`) sempre renderiza `X` nas cordas não tocadas (`!activeStrings.has(sIdx)`), independentemente de `cfState.muteEnabled`, e suporta renderização explícita de cordas soltas acima do nut (`isOpen`, círculo branco com borda colorida). 🟢

### Tabela resumida de dados (`montador-cifra`)

| Identificador | Tipo / Estrutura | Padrão / Valores | Local | Confiança |
|---|---|---|---|---|
| `CIFRA_SAMPLES` | `{ worship, mpb, rock: string }` | 3 exemplos pré-carregados (cifra com letra, progressão MPB com `\|`, power chords rock) | `L6854` | 🟢 |
| `CIFRA_STYLES` | `Record<5 estilos, {name, desc, tip}>` | `worship`, `caged_classic`, `neosoul`, `rock`, `bass_slash` | `L6860` | 🟢 |
| `CHORD_QUALITY_INTERVALS` | `Record<12 qualidades, {intervals[], names{}}>` | Intervalos e rótulos das 12 qualidades suportadas | `L6888` | 🟢 |
| `CAGED_TEMPLATES` | `Record<"C"\|"A"\|"G"\|"E"\|"D", {anchorStr, qualities[12]}>` | 60 templates CAGED verificados (abertura `<= 4` casas) | `L6904` | 🟢 |
| `PT_STOPWORDS` / `STRICT_CHORD_RE` | `Set<string>` / `RegExp` | Filtro léxico PT-BR (~115 termos) e regex estrita de cifra | `L7007`, `L7022` | 🟢 |
| `cfState` | Objeto de estado da Aba 4 | `rawText: CIFRA_SAMPLES.worship`, `parsedChords: []`, `uniqueOnly: false`, `selectedIdx: 0`, `style: "worship"`, `shapeFilter: "auto"`, `viewMode: "single"`, `dotLabel: "degree"`, `muteEnabled: false`, `bpm: 78` | `L6994` | 🟢 |

---

## Resumo Consolidado da Escavação (5/5 Módulos)

- **Total de módulos analisados:** 5 (`core-audio-theme`, `pentatonica`, `matrizes-caged-triades`, `worship-studio`, `montador-cifra`)
- **Dependências internas entre módulos:**
  - Todos os 4 módulos de aba dependem de `core-audio-theme` (`NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `MAX_FRET`, `playMidiNote`, `stopAudio`, `buildFretboardBase`, `formatTabLine`).
  - `worship-studio` reutiliza `HARMONIC_FIELDS` definido em `matrizes-caged-triades`.
  - `montador-cifra` reutiliza `WORSHIP_INTERVAL_NAMES` definido em `worship-studio` (`L7228`).
- **Principais achados estruturais para o Detetive/Arquiteto:**
  1. Duplicação de renderizadores de diagrama vertical SVG (3 funções quase paralelas: `buildVerticalMatrixSvg`, `buildVerticalTriadSvg`, `buildVerticalWorshipSvg`, `buildCfVerticalSvg`).
  2. Inconsistência no papel de `muteEnabled` entre abas (acoplado a `X` visual nas Abas 2 e 3; desacoplado na Aba 4).
  3. Condição de corrida em `stopWorshipPad()` ao trocar de tom com o Ambient Pad ativo (`L5835`).
  4. `switchMainTab()` não interrompe o Ambient Pad ao sair da Aba 3 (`L2142`).
  5. Estado volátil em memória (4 objetos globais `state`, `mcState`, `wsState`, `cfState`), persistindo apenas o tema em `localStorage`.

