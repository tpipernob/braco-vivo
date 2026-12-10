# matrizes-caged-triades

> Especificação de requisitos da unit `matrizes-caged-triades` — Aba 2 (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Visão Geral
Permite estudar todo o campo harmônico (7 graus, Maior e Menor) de duas formas complementares: por **5 Matrizes CAGED verticais fechadas** (todos os acordes dentro da mesma caixa de 4 casas, com 4 a 5 variações por grau) ou pelo **Explorador de Tríades e 3 Inversões** (fechadas e *spread triads* em 4 conjuntos de cordas), integrados a um sequenciador de progressões musicais com tablatura e reprodução em arpejo ou batida (🟢 CONFIRMADO).

## Responsabilidades
- Calcular e renderizar 5 matrizes CAGED (`am_c`, `em_g`, `dm_f`, `cm_eb`, `gm_bb`) em 12 tonalidades nos modos Maior e Menor, tanto na visão "Matriz Base (Tônicas)" quanto para cada um dos 7 graus e suas variações (🟢 CONFIRMADO).
- Gerar proceduralmente as 3 inversões (Fundamental, 1ª Inversão, 2ª Inversão) para cada grau do campo harmônico nos 4 conjuntos de cordas (`high`, `mid`, `low`, `spread`), exibindo os 3 diagramas verticais + mapa completo no braço horizontal (🟢 CONFIRMADO).
- Alternar entre visualização detalhada (`single`) e grade com todos os 7 acordes lado a lado (`grid`) em ambos os submodos (`matrix` e `triads`) (🟢 CONFIRMADO).
- Montar e reproduzir progressões de até 8 acordes via presets prontos (`SONG_PRESETS`) ou adição manual (`+ Música`), com *voice-leading* automático no submodo de tríades, tablatura ASCII e escolha entre dedilhado (`arp`) e batida (`strum`) (🟢 CONFIRMADO).

## Regras de Negócio
- **RN-01:** `HARMONIC_FIELDS` mapeia os 7 graus maiores (`I..vii°`) e menores (`i..bVII`) para o índice relativo `majorIdx` (`0..6`), reutilizando as mesmas matrizes entre relativas maior e menor (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:4181-4200`).
- **RN-02:** A casa inicial da matriz (`getMatrixBaseFret`) nunca é `0` (corda solta); quando o cálculo resulta em `0`, é deslocada para a casa `12` (`L4247`) (🟢 CONFIRMADO).
- **RN-03:** Variantes do 7º grau cujo sufixo contém `"V/3ª"` exibem nome de acorde com barra `V/terça` (ex.: `D/F#` em G maior) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:4261-4264`).
- **RN-04:** Tríades válidas restringem-se às casas `1..18` com distância máxima `maxF - minF <= 4`, elegendo como posição primária a primeira ocorrência com `minFret ∈ [3, 10]` (fallback índice `0`) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:4501-4547`).
- **RN-05:** No sequenciador em modo `triads`, o algoritmo seleciona automaticamente a inversão/posição em `minFret ∈ [2, 13]` que minimiza `|avgFret - prevAvg| + |avgFret - 6.5| * 0.4` (iniciando em `prevAvg = 6.5`) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:5196-5217`).
- **RN-06:** Sequências personalizadas (`mcState.songSeq`) têm limite máximo de 8 passos em política FIFO (`shift()` ao inserir o 9º) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:5371-5377`).
- **RN-07 (regra consolidada na revisão):** No legado, `mcState.muteEnabled` acopla mudo de áudio e `X` visuais (`L4363`, `L4620`); conforme validação do usuário (`questions.md#pergunta-2`), a especificação alvo determina **sempre exibir os marcadores `X` nas cordas abafadas**, de forma desacoplada do botão Mudo (como na Aba 4) (🟢 CONFIRMADO [Validado pelo usuário]).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | Selecionar tom (12 notas), modo (Maior/Menor) e submodo (`matrix` ou `triads`) | Must | Alterar qualquer controle atualiza pills, grid de graus, diagramas e progressão (🟢) |
| RF-02 | Exibir 5 matrizes CAGED verticais de 4 casas, ciclar variações por grau e alternar visão única vs. 7 acordes lado a lado | Must | Diagramas SVG destacam notas do acorde em verde, tônicas da base em azul/amarelo e respeitam rótulo (`finger`/`degree`/`note`) (🟢) |
| RF-03 | Calcular e renderizar 3 inversões de tríades (fechadas e *spread*) nos 4 conjuntos de cordas + mapa no braço completo | Must | Exibe 3 diagramas verticais com cores por função (tônica vermelha, terça verde, quinta azul) e todas as ocorrências no braço horizontal (🟢) |
| RF-04 | Gerenciar progressões de música (presets, `+ Música` até 8 passos, remover, limpar) e gerar tablatura ASCII | Must | Cards e `#mcSongTab` refletem exatamente as casas da matriz ou das tríades com voice-leading (🟢) |
| RF-05 | Reproduzir acorde/tríade isolado ou progressão completa em modo Dedilhado (`arp`) ou Batida (`strum`) no BPM configurado | Must | `playActiveTab2Chord()` e `playMcSong()` tocam notas sincronizadas com destaque visual dos cards e bolinhas SVG (🟢) |
| RF-06 | Alternar rótulos das bolinhas (`finger`/`degree`/`note`) e mudo (`toggleMcMute`) | Should | Rótulos atualizam imediatamente nos SVGs; mudo silencia reprodução (🟢) |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Ergonomia Musical | Limitar abertura de tríades geradas a no máximo 4 casas e condução de vozes à região central (casas 2–13) | `sistema-estudo-guitarra-v30.html:4523, 5206` | 🟢 |

> Inferido diretamente do código.

## Critérios de Aceitação

```gherkin
Dado que o usuário está na Aba 2 em Fá Maior (key = 5, mode = "major") na Matriz 1 (am_c)
Quando seleciona o grau I e aciona "Variação"
Então mcState.variantByDeg[0] avança ciclicamente entre as 5 variações da Matriz 1, atualizando o diagrama vertical, a dica prática e tocando o acorde

Dado que o usuário alterna para o submodo "Tríades" no conjunto "Spread Triads (e–G–D)"
Quando seleciona um grau do campo harmônico
Então o sistema calcula as 3 inversões abertas (1–5–3, 3–1–5, 5–3–1) com abertura <= 4 casas e desenha todas as ocorrências no braço horizontal

Dado que a progressão em mcState.songSeq já possui 8 acordes
Quando o usuário clica em "+ Música" em um novo grau
Então o primeiro acorde da fila é removido (FIFO), o novo grau é inserido ao final e activePresetIdx passa para -1

Dado que a sequência mcState.songSeq está vazia
Quando o usuário aciona playMcSong() ou renderMatrixSongSection()
Então nenhuma nota é agendada, #mcSongTab fica vazio e é exibida mensagem orientando escolher um preset ou clicar em "+ Música"
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| `HARMONIC_FIELDS`, 5 matrizes CAGED e `buildVerticalMatrixSvg` | Must | Base compartilhada (inclusive `HARMONIC_FIELDS` é reutilizado pelo `worship-studio`) (🟢) |
| Motor procedural de tríades e 3 inversões + *spread* | Must | Segundo pilar funcional principal da Aba 2 (🟢) |
| Sequenciador de músicas com voice-leading e tablatura | Must | Integra prática harmônica com áudio e tablatura (🟢) |
| Visão grade de 7 acordes lado a lado e alternância `arp`/`strum` | Should | Facilita comparação visual e estudo rítmico (🟢) |

> Prioridade inferida por frequência de chamada e posição na cadeia de dependências.

## Rastreabilidade de Código

| Arquivo | Funções / Constantes | Cobertura |
|---------|----------------------|-----------|
| `sistema-estudo-guitarra-v30.html:3932-4240` | `MATRIX_DEFS`, `HARMONIC_FIELDS`, `SONG_PRESETS`, `TRIAD_STRING_SETS`, `mcState` | 🟢 |
| `sistema-estudo-guitarra-v30.html:4242-4470` | `getMatrixBaseFret`, `getMatrixChordData`, `buildVerticalMatrixSvg` | 🟢 |
| `sistema-estudo-guitarra-v30.html:4475-4907` | `getTriadInversionsForDegree`, `buildVerticalTriadSvg`, `renderTriadsExplorer`, `playTriadOccurrence` | 🟢 |
| `sistema-estudo-guitarra-v30.html:4912-5503` | `renderTab2Controls`, `renderTab2DegreeGrid`, `renderMatrixDisplay`, `getResolvedSongSteps`, `playMcSong`, `refreshTab2` | 🟢 |
