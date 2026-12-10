# montador-cifra, Tarefas de Implementação

> Roteiro de tarefas executáveis para reimplementação da unit `montador-cifra` (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Pré-requisitos
- [ ] Unit `core-audio-theme` implementada
- [ ] Mapa de nomes de intervalos (`WORSHIP_INTERVAL_NAMES` ou equivalente compartilhado) disponível
- [ ] Containers `#viewCifra`, `#cfInput`, `#cfParseFeedback`, `#cfVerticalSvg`, `#cfFretboardSvg`, `#cfAllGrid`, `#cfChordsCards` e `#cfTabPre` presentes no DOM

## Tarefas

- [ ] **T-01**, Modelar constantes `CIFRA_SAMPLES`, `CIFRA_STYLES`, `CHORD_QUALITY_INTERVALS`, os 60 templates `CAGED_TEMPLATES`, `PT_STOPWORDS`, `STRICT_CHORD_RE` e estado `cfState`
  - Origem no legado: `sistema-estudo-guitarra-v30.html:6854-7022`
  - Critério de pronto: Todos os 5 shapes × 12 qualidades (`60` templates) com abertura `<= 4` casas e conjunto completo de stopwords
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-02**, Implementar parser heurístico de cifras PT-BR (`parseNoteToken`, `detectChordQuality`, `cleanRawChordToken`, `lineLooksLikeChordLine`, `isLikelyChordToken`, `parseCifraText`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:7024-7145`
  - Critério de pronto: Extrai cifras misturadas com letras em português sem falsos positivos em `a`/`e`, suporta `|` e `uniqueOnly`
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-03**, Implementar motor de voicings CAGED, adaptação por estilo, slash-bass e voice-leading (`findFretNear`, `getEffectiveStyleQuality`, `buildAccurateChordVoicing`, `resolveAllCifraVoicings`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:7147-7282`
  - Critério de pronto: Resolve shapes fixos ou `auto` por menor salto, aplica recorte agudo worship e injeta slash bass nas cordas 5/6
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-04**, Implementar renderizadores SVG e visão detalhada/grade (`buildCfVerticalSvg`, `renderCfDetail`, `renderCfGrid`, `renderCfCardsAndTab`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:7284-7437, 7617-7773`
  - Critério de pronto: Renderiza cordas soltas acima do nut, `X` sempre visíveis, destaque de nota do topo, braço horizontal e tablatura com `[Shape]`
  - Confiança: 🟢 CONFIRMADO

- [ ] **T-05**, Implementar players e orquestração protegida por `try/catch` (`applyCifraInput`, `playCfVoicing`, `playCfAllChords`, setters e `refreshCifraTab`)
  - Origem no legado: `sistema-estudo-guitarra-v30.html:7439-7615, 7775-7824`
  - Critério de pronto: Reprodução ilumina diagrama vertical e braço horizontal em sincronia e erros exibem feedback amigável
  - Confiança: 🟢 CONFIRMADO

## Tarefas de Teste

- [ ] **TT-01**, Testar `parseCifraText()` com cifra + letra PT-BR (validando rejeição de `"a"`, `"e"`, `"Deus"`, `"sol"` na letra e aceitação de `"A"`, `"E"`, `"G"`, `"D/F#"` na linha de cifra)
- [ ] **TT-02**, Testar `detectChordQuality()` nas 12 qualidades (`E5`, `Bm7(b5)`, `C°`, `Dsus4`, `Asus2`, `Cmaj7`, `Gadd9`, `Dm9`, `Em7`, `Am`, `G7`, `C`)
- [ ] **TT-03**, Testar `buildAccurateChordVoicing()` para slash chords (`D/F#`, `G/B`, `A/C#`) garantindo que o baixo na corda mais grave corresponde exatamente a `bassPc`
- [ ] **TT-04**, Testar `resolveAllCifraVoicings()` em modo `auto` vs shape fixo (`C`, `A`, `G`, `E`, `D`) e entrada vazia/inválida

## Ordem Sugerida
1. **T-01** → **T-02** → **T-03** (parser e motor CAGED puros, 100% testáveis em Node/unit tests)
2. **T-04** (renderizadores SVG e tablatura)
3. **T-05** (interação de UI, players e fronteira de erro)

## Lacunas Pendentes (🔴)
Nenhuma lacuna pendente. *(Decisão validada em `questions.md#pergunta-3` 🟢: manter o estilo `bass_slash` respeitando barras explícitas e tônica no baixo, sem gerar inversões automáticas fora de barras explícitas. Além disso, o corte de 2–2,5 px no topo do anel de corda solta em `buildCfVerticalSvg` foi confirmado matematicamente 🟢 a partir de `L7295`/`L7379`/`L7394` e deve adotar `topPad = 42 / 34` como na `v29`.)*
