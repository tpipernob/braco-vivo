# pentatonica

> Especificação de requisitos da unit `pentatonica` — Aba 1 (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Visão Geral
Estúdio interativo para estudo e improviso na escala pentatônica (Maior e Menor) ao longo de todo o braço da guitarra, reunindo os 5 shapes CAGED, modo pivô na 5ª corda (A), 7 células geométricas combináveis/sobreponíveis, Blue Note, Mapa Fantasma e gerador automático de padrões de digitação e licks com tablatura e áudio sincronizado (🟢 CONFIRMADO).

## Responsabilidades
- Calcular e exibir a escala pentatônica (5 notas + Blue Note opcional) em qualquer uma das 12 tonalidades nos modos Menor e Maior, informando automaticamente a escala relativa (🟢 CONFIRMADO).
- Permitir alternância entre visualização de braço completo, 5 shapes individuais, conexão diagonal, âncora na 5ª corda (`A`: avança, recua ou ambos conectados por pivô) e modo de 7 Células Geométricas (🟢 CONFIRMADO).
- Suportar seleção múltipla e sobreposição simultânea de 1 a 7 células geométricas, bem como replicação em todo o braço (`wholeNeck`) e navegação entre oitavas/regiões (`octaveIndex`) (🟢 CONFIRMADO).
- Renderizar notas interativas no braço SVG com hover informativo, clique sonoro com destaque de uníssonos/oitavas da mesma classe de altura (`data-pc`), rótulos alternáveis (Intervalos / Graus / Notas) e Mapa Fantasma (🟢 CONFIRMADO).
- Gerar tablaturas transpostas e reprodução MIDI por BPM (55–170) para 3 padrões técnicos (`seq3`, `seq4`, `skip`) e licks característicos por shape ou motivo geométrico (🟢 CONFIRMADO).

## Regras de Negócio
- **RN-01:** Todas as posições de shapes e células geométricas são ancoradas na tônica menor relativa (`minorRoot = mode === "minor" ? key : (key + 9) % 12`), compartilhando a mesma geometria entre escalas relativas (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2561-2567`).
- **RN-02:** A Blue Note corresponde sempre a `(minorRoot + 6) % 12` (`b5` no modo menor, `b3` no modo maior), renderizada como losango âmbar (`rotate(45)`) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2583, 3223-3228`).
- **RN-03:** Oitavas de um shape (`shift ∈ {-12, 0, 12}`) só são válidas se todas as notas permanecerem em `[0, 19]` (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2759-2766`).
- **RN-04:** No modo âncora `A` com `anchor_both`, dois shapes só conectam quando a casa direita do shape que recua na 5ª corda é idêntica à casa esquerda do shape que avança (`pb.fretsPerString[4][1] === pf.fretsPerString[4][0]`) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2784`).
- **RN-05:** Instâncias de células geométricas exigem distância entre vértices `maxF - minF <= cellDef.maxSpan` (`4` ou `5` casas) e busca de candidatos na janela `[f0 - 3, f0 + 4]`, ordenadas priorizando `defaultString` e região `minFret ∈ [3, 10]` (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2638-2693`).
- **RN-06:** Ao ativar o modo `"geom"`, `ghostMap` é ligado automaticamente, `labelMode` muda de `"intervals"` para `"degrees"` e `state.geomIds` mantém sempre ao menos 1 célula selecionada (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:3797-3827`).
- **RN-07:** No modo multi-célula com `wholeNeck = false`, cada célula secundária escolhe automaticamente sua ocorrência mais próxima do centro de casas da célula primária (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2738-2749`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | Selecionar tonalidade (12 notas) e modo (Menor/Maior) exibindo escala ativa e relativa | Must | Alterar tom/modo atualiza `#activeScalePill`, `#relativeScalePill`, chips de notas, braço SVG e tablaturas (🟢) |
| RF-02 | Visualizar 5 shapes CAGED, Braço Completo e Conexão Diagonal com alternância de oitava | Must | Cada shape exibe caixa tracejada, tônicas destacadas e botão `#btnOctaveToggle` cicla posições válidas (🟢) |
| RF-03 | Ativar modo Âncora na Corda A (`forward`, `backward`, `both`) destacando pivô dourado | Should | Corda A destaca-se no SVG e `anchor_both` exibe duas caixas conectadas pela casa pivô (🟢) |
| RF-04 | Ativar modo Células Geométricas com seleção múltipla (1–7 padrões), sobreposição colorida e modo Todo o Braço | Must | Polígonos/polilinhas coloridas e blocos pivô/passagem aparecem no SVG; botões "Selecionar Todos (7)", "Apenas 1" e "Todo o Braço" funcionam (🟢) |
| RF-05 | Alternar rótulos (`intervals`/`degrees`/`notes`), Mapa Fantasma, Blue Note e Mudo | Should | Cada toggle atualiza botão e re-renderiza imediatamente o braço SVG (🟢) |
| RF-06 | Reproduzir nota ao clicar (destacando uníssonos) e tocar shape/célula, padrões e licks por BPM | Must | Clique destaca todos `data-pc` iguais e toca MIDI; `playCurrentShape()` / `playPracticeSequence()` animam `.playing` no ritmo do BPM (55–170) (🟢) |
| RF-07 | Gerar tablaturas ASCII transpostas para `seq3`, `seq4`, `skip` e 6 licks/motivos | Must | `#patternTab` e `#lickTab` refletem exatamente as casas da tonalidade, modo e shape/célula ativos (🟢) |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Usabilidade / Ergonomia | Priorizar posições tocáveis entre casas 3 e 10 e abertura máxima de 4–5 casas nas buscas geométricas | `sistema-estudo-guitarra-v30.html:2653, 2689` | 🟢 |
| Sincronização Audiovisual | Animar destaque visual `.playing` na nota exata do SVG durante reprodução sequencial | `sistema-estudo-guitarra-v30.html:3297-3306, 3574-3582` | 🟢 |

> Inferido diretamente do código.

## Critérios de Aceitação

```gherkin
Dado que o usuário está na Aba 1 em Lá Menor (key = 9, mode = "minor")
Quando seleciona o modo "Pentatônica Maior"
Então a escala ativa muda para Lá Maior (A), a relativa muda para Fá# Menor (F#m) e as tônicas destacadas passam a ser A com intervalos T, 2M, 3M, 5J, 6M

Dado que o usuário ativa o modo "Células Geométricas" com apenas 1 padrão selecionado ("trapezoid")
Quando clica no botão do padrão "house" e depois clica novamente em "trapezoid"
Então ambos os padrões se sobrepõem no braço na mesma região e, ao desmarcar "trapezoid", apenas "house" permanece ativo

Dado que apenas 1 padrão geométrico está selecionado em state.geomIds
Quando o usuário clica nesse único padrão ativo tentando desmarcá-lo
Então o sistema impede a lista vazia e mantém o padrão ativo

Dado que o usuário aciona "Ouvir Shape" com state.shape = "all" e state.anchor != "geom"
Quando playCurrentShape() executa
Então o sistema utiliza o Shape 1 como fallback para reproduzir a escala ascendente e descendente sem duplicar notas MIDI
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Cálculo de escala/intervalos, 5 shapes e renderização no braço SVG | Must | Núcleo funcional da Aba 1 (🟢) |
| Células geométricas multi-seleção e busca exaustiva no braço | Must | Principal evolução da versão canônica `v30` (🟢) |
| Módulo de prática (padrões `seq3`/`seq4`/`skip`, licks e reprodução BPM) | Must | Entrega valor prático imediato de estudo (🟢) |
| Modo Âncora na Corda A (`anchor_both`) e Conexão Diagonal | Should | Recursos didáticos complementares aos 5 shapes (🟢) |
| Mapa Fantasma, Blue Note e alternância de rótulos | Should | Camadas auxiliares de leitura visual (🟢) |

> Prioridade inferida por frequência de chamada e posição na cadeia de dependências.

## Rastreabilidade de Código

| Arquivo | Funções / Constantes | Cobertura |
|---------|----------------------|-----------|
| `sistema-estudo-guitarra-v30.html:2374-2559` | `SHAPE_OFFSETS`, `ANCHOR_MAP`, `GEOMETRIC_CELLS`, `SHAPE_COLORS`, `state` | 🟢 |
| `sistema-estudo-guitarra-v30.html:2561-2903` | `getRoots`, `getIntervalInfo`, `findAllGeometricInstances`, `getResolvedGeometricCells`, `getCompleteShapePlacements`, `getConnectedAnchorPlacements`, `toggleOctaveBox` | 🟢 |
| `sistema-estudo-guitarra-v30.html:2905-3272` | `getShapeNotes`, `renderFretboard`, `handleNoteHover`, `handleNoteClick` | 🟢 |
| `sistema-estudo-guitarra-v30.html:3274-3588` | `playCurrentShape`, `renderPracticeModule`, `playPracticeSequence` | 🟢 |
| `sistema-estudo-guitarra-v30.html:3590-3927` | `renderShapeControls`, `updateDiagnostics`, setters e `refreshAll` | 🟢 |
