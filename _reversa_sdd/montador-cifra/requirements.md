# montador-cifra

> Especificação de requisitos da unit `montador-cifra` — Aba 4 (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Visão Geral
Recebe cifras musicais em texto livre (incluindo cifras misturadas com letras em português), identifica automaticamente acordes, qualidades e baixos invertidos (*slash chords*), monta voicings precisos sobre **60 templates CAGED verificados** adaptados a 5 estilos musicais com *voice-leading* automático, e exibe diagramas verticais, mapa no braço horizontal, grade completa, tablatura ASCII e reprodução sequencial (🟢 CONFIRMADO).

## Responsabilidades
- Extrair acordes válidos de texto livre (com ou sem letras, separadores `|`, marcações `[Intro]`, cabeçalhos `Tom:`/`Capo:`) filtrando palavras comuns do português para evitar falsos positivos (🟢 CONFIRMADO).
- Permitir modo "Sem Repetição" (`uniqueOnly`), carregamento de 3 exemplos prontos (`worship`, `mpb`, `rock`) e limpeza rápida do campo de entrada (🟢 CONFIRMADO).
- Resolver cada acorde parseado em um dos 5 shapes CAGED (`C`, `A`, `G`, `E`, `D`) — fixo por filtro ou escolhido automaticamente por menor deslocamento no braço (`shapeFilter = "auto"`) — aplicando regras de adaptação de estilo e injeção de baixo invertido (🟢 CONFIRMADO).
- Renderizar diagrama vertical com suporte explícito a cordas soltas (`0` acima do nut) e cordas abafadas (`X` sempre visíveis), mapa horizontal no braço, visão grade (`grid`), cards sequenciais e tablatura ASCII completa da cifra (🟢 CONFIRMADO).
- Reproduzir um acorde selecionado ou toda a cifra sequencialmente por BPM (50–140), destacando simultaneamente o card, o diagrama vertical e o braço horizontal (🟢 CONFIRMADO).

## Regras de Negócio
- **RN-01:** Cabeçalhos `Tom:`, `Afinação:`, `Capotraste:` e `Capo:` são ignorados pelo parser, e blocos entre colchetes (`[Refrão]`, `[Intro]`) são removidos antes da tokenização (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:7091-7093, 7122-7123`).
- **RN-02:** Palavras presentes em `PT_STOPWORDS` (~115 termos PT-BR) são rejeitadas como acordes, exceto `"A"` e `"E"` maiúsculos quando a linha inteira for classificada como linha de cifra (`lineLooksLikeChordLine`) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:7007-7020, 7066-7070`).
- **RN-03:** Em linhas não classificadas como linha de cifra (ex.: letra misturada), um token só é aceito como acorde se possuir modificador após a nota raiz (`m`, `M`, `7`, `#`, `b`, `/`, `+`, `°`, `ø`, `maj`, `sus`, `add`, `dim`, `aug`) e casar com `STRICT_CHORD_RE` (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:7072-7078`).
- **RN-04:** Qualidades reconhecidas mapeiam para 12 categorias canônicas (`power`, `m7b5`, `dim`, `sus4`, `sus2`, `maj7`, `add9`, `m9`, `m7`, `min`, `dom7`, `maj`), cada uma com 5 templates verificados (`CAGED_TEMPLATES`: 60 templates com abertura `<= 4` casas) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:6888-6990, 7035-7051`).
- **RN-05:** Adaptação estilística (`getEffectiveStyleQuality`) remapeia: `rock` (`maj|add9 → power`), `neosoul` (`maj → maj7`, `min → m7`), `worship` (`maj → add9`, além de recortar pestanas `> 4` notas com `minFret >= 2` para as 4 cordas agudas `stringIdx <= 3` se restarem `>= 3` notas) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:7160-7191`).
- **RN-06:** Acordes com baixo explícito (`bassPc !== null && bassPc !== rootPc`) substituem todas as notas das cordas iguais ou mais graves pela posição mais próxima do baixo nas cordas 6 ou 5 dentro de `dist <= 4` (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:7194-7208`).
- **RN-07:** No modo `shapeFilter === "auto"`, o shape CAGED escolhido minimiza `|avgFret - targetCenterFret| + (span > 4 ? 8 : 0) + (hasOpen ? -0.6 : 0)`, iniciando em `targetCenterFret = 2.5` e acompanhando `best.avgFret` ao longo da música (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:7262-7281`).
- **RN-08:** Os marcadores `X` de cordas abafadas em `buildCfVerticalSvg()` são sempre exibidos para cordas não tocadas, de forma independente do botão de mudo de áudio (`cfState.muteEnabled`) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:7341`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | Parsear cifras coladas/digitadas separando acordes de letras PT-BR e exibindo feedback imediato | Must | `#cfParseFeedback` mostra contagem + prévia dos acordes (verde) ou aviso orientativo (âmbar) quando nenhum acorde for encontrado (🟢) |
| RF-02 | Suportar exemplos rápidos (`worship`, `mpb`, `rock`), limpeza e deduplicação (`Sem Repetição`) | Should | `uniqueOnly = true` preserva ordem da primeira ocorrência de cada `symbol` único (🟢) |
| RF-03 | Selecionar estilo musical (5 estilos) e filtro de shape CAGED (`auto`, `C`, `A`, `G`, `E`, `D`) | Must | Altera voicings resolvidos, cards, diagramas e tablatura mantendo consistência harmônica (🟢) |
| RF-04 | Renderizar visão detalhada (diagrama vertical + braço horizontal) ou grade com todos os acordes lado a lado | Must | Suporta cordas soltas acima do nut (`O`/círculo branco), destaque de nota do topo e hover detalhado (🟢) |
| RF-05 | Gerar tablatura ASCII completa da cifra com indicação do shape CAGED por acorde | Must | `#cfTabHeaderLine` lista `Acorde[Shape]` e `#cfTabPre` alinha todas as notas por compasso (🟢) |
| RF-06 | Reproduzir acorde selecionado ou toda a cifra no BPM configurado com destaque sincronizado | Must | `playCfVoicing()` ilumina simultaneamente `.note-group` no diagrama vertical e no braço horizontal (🟢) |
| RF-07 | Tratar erros inesperados na montagem sem travar a interface | Should | `try/catch` em `refreshCifraTab()` exibe mensagem de erro em vermelho em `#cfParseFeedback` e registra em `console.error` (🟢) |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Confiabilidade / Resiliência | Fronteira `try/catch` isolando falhas de parsing/renderização em feedback visível ao usuário | `sistema-estudo-guitarra-v30.html:7776-7823` | 🟢 |
| Precisão de Parsing | Limitar comprimento de token candidato a `<= 15` caracteres em `lineLooksLikeChordLine` e usar regex ancorada `STRICT_CHORD_RE` | `sistema-estudo-guitarra-v30.html:7022, 7108` | 🟢 |

> Inferido diretamente do código.

## Critérios de Aceitação

```gherkin
Dado que o usuário cola a cifra exemplo Worship contendo acordes e versos em português ("Lugar de segurança... Eu quero estar contigo e te adorar")
Quando clica em "Montar Cifra" (applyCifraInput)
Então o parser extrai exatamente os 8 acordes ["G", "D/F#", "Em7", "C", "G", "D/F#", "Em7", "C"], ignora a palavra "e" na letra e exibe feedback verde

Dado que o usuário ativa "Sem Repetição: ON" sobre a mesma cifra Worship
Quando toggleCfUnique() executa
Então a lista filtrada contém exatamente 4 acordes únicos ["G", "D/F#", "Em7", "C"] na ordem de aparição

Dado que o acorde "D/F#" é montado em qualquer shape CAGED
Quando buildAccurateChordVoicing() processa bassPc = F# (6) diferente de rootPc = D (2)
Então o baixo F# é posicionado na corda 6 ou 5 mais próxima (dist <= 4) e notas mais graves que ela são removidas

Dado que o usuário limpa o campo de cifra ou digita apenas texto comum sem acordes
Quando applyCifraInput() executa
Então parsedChords fica vazio, #cfParseFeedback exibe aviso âmbar e #cfVerticalSvg é limpo sem lançar erro
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Parser PT-BR (`parseCifraText`, `PT_STOPWORDS`, `STRICT_CHORD_RE`) | Must | Porta de entrada de todo o módulo (🟢) |
| 60 templates `CAGED_TEMPLATES` + `buildAccurateChordVoicing` + slash bass | Must | Núcleo de precisão musical da Aba 4 (🟢) |
| Voice-leading automático (`resolveAllCifraVoicings`) e renderização vertical/braço/tab | Must | Entrega o valor central de "Cifra → CAGED" (🟢) |
| Modo grade, deduplicação (`uniqueOnly`) e amostras prontas | Should | Melhoram produtividade e exploração (🟢) |
| Estilo `bass_slash` focado em barras explícitas (`/X`) e tônica no baixo | Could | Comportamento atual confirmado pelo usuário (`questions.md#pergunta-3`), sem inversões automáticas fora das barras explícitas (🟢) |

> Prioridade inferida por frequência de chamada e posição na cadeia de dependências.

## Rastreabilidade de Código

| Arquivo | Funções / Constantes | Cobertura |
|---------|----------------------|-----------|
| `sistema-estudo-guitarra-v30.html:6854-7022` | `CIFRA_SAMPLES`, `CIFRA_STYLES`, `CHORD_QUALITY_INTERVALS`, `CAGED_TEMPLATES`, `CAGED_SHAPE_ORDER`, `cfState`, `PT_STOPWORDS`, `STRICT_CHORD_RE` | 🟢 |
| `sistema-estudo-guitarra-v30.html:7024-7145` | `parseNoteToken`, `detectChordQuality`, `cleanRawChordToken`, `isLikelyChordToken`, `lineLooksLikeChordLine`, `parseCifraText` | 🟢 |
| `sistema-estudo-guitarra-v30.html:7147-7282` | `findFretNear`, `getEffectiveStyleQuality`, `buildAccurateChordVoicing`, `resolveAllCifraVoicings` | 🟢 |
| `sistema-estudo-guitarra-v30.html:7284-7824` | `buildCfVerticalSvg`, `applyCifraInput`, `playCfVoicing`, `playCfAllChords`, `renderCfDetail`, `renderCfGrid`, `renderCfCardsAndTab`, `refreshCifraTab` | 🟢 |
