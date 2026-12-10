# worship-studio

> Especificação de requisitos da unit `worship-studio` — Aba 3 (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Visão Geral
Estúdio dedicado à guitarra Worship moderna, oferecendo 5 categorias de voicings (4 estilos livres + 5 caixas CAGED Worship), detecção automática de dedos pivô compartilhados entre os 7 graus do campo harmônico, comparador visual e sonoro de transições A→B, sintetizador de Ambient Pad contínuo e sequenciador de progressões Worship (🟢 CONFIRMADO).

## Responsabilidades
- Disponibilizar 5 categorias de voicings em 12 tons (Maior/Menor): `upper` (Agudos Sem Baixo), `open` (Cordas Soltas & Pedal Notes), `spread` (Spread & Quartal), `slash` (Inversões & Passagens `I/3ª`, `V/3ª`) e `caged` (5 Caixas CAGED Worship) (🟢 CONFIRMADO).
- Detectar automaticamente todos os **dedos pivô** (notas na mesma corda e casa compartilhadas com qualquer outro grau do tom) e destacar a nota melódica do topo (`isTopNote`) (🟢 CONFIRMADO).
- Fornecer 3 modos de visualização: `single` (diagrama vertical + braço horizontal com mapa fantasma diatônico de 7 notas), `compare` (comparação A→B destacando dedos fixos vs. móveis + audição da transição) e `grid` (7 acordes lado a lado) (🟢 CONFIRMADO).
- Sintetizar um **Ambient Pad contínuo** (tônica + quinta + oitava) via Web Audio API com acompanhamento dinâmico de troca de tom (🟢 CONFIRMADO).
- Montar, editar (FIFO até 8 acordes) e reproduzir progressões Worship com presets e tablatura ASCII (🟢 CONFIRMADO).

## Regras de Negócio
- **RN-01:** Na categoria `caged`, a casa base (`getWsCagedBaseFret`) segue a mesma regra das matrizes fechadas (`0 → 12`) e exibe as notas inativas da caixa ao fundo em opacidade `0.35` (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:5911-5918, 6159-6191`).
- **RN-02:** Nas 4 categorias livres (`WORSHIP_TEMPLATES`), `anchorFret` é deslocado em `+12` se `anchorFret + minRel < 1` e em `-12` se `anchorFret + maxRel > 15` (desde que caiba `>= 1`) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:5990-5997`).
- **RN-03:** Sufixos especiais formatam automaticamente acordes com barra: `"V/3ª"` → `V/terça`, `"/3ª"` → `acorde/3ª maior`, `"/5ª"` → `acorde/5ª justa` (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:6025-6035`).
- **RN-04:** Dedos pivô são recalculados dinamicamente comparando o grau ativo contra todos os outros 6 graus da categoria/caixa atual na mesma `(stringIdx, fret)` (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:6048-6065`).
- **RN-05:** No comparador A→B (`renderCompareView`), notas em `A ∩ B` recebem estado `"stay"` (verde + anel roxo) e notas exclusivas de A ou B recebem `"move"` (âmbar), listando textualmente o que fica, o que sai e o que entra (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:6348-6394`).
- **RN-06:** O Ambient Pad (`startWorshipPad`) sintetiza `[48 + key, +7, +12]` em 6 osciladores (`sine` + `triangle` desafinado) com filtro `lowpass` em `520 Hz` e fade-in de `0.8s`; ao mudar a tonalidade com `padOn = true`, reinicia o pad no novo tom (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:5851-5899, 6770`).
- **RN-07 (anomalia conhecida):** `wsState.muteEnabled` silencia áudio + Ambient Pad (`stopAllWorshipAudio`) e controla os `X` de cordas abafadas no SVG (`L6124`); adicionalmente, `stopWorshipPad` tem condição de corrida no `setTimeout(400ms)` ao trocar de tom com pad ativo (`L5835`) (🟢 CONFIRMADO).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | Selecionar tom (12 notas), modo (Maior/Menor), categoria (`upper`/`open`/`spread`/`slash`/`caged`) e caixa CAGED (quando `caged`) | Must | Atualiza pills, grid de 7 graus, variantes, diagrama e sequenciador (🟢) |
| RF-02 | Detectar e exibir dedos pivô (toggle `showPivots`) e nota melódica do topo (`wsTopNoteBadge`) | Must | Notas compartilhadas recebem anel roxo + listagem em `#wsPivotInfo`; topo recebe anel verde (🟢) |
| RF-03 | Alternar entre visualizações `single`, `compare` (A→B) e `grid` (7 acordes) | Must | Cada modo exibe apenas seu container e renderiza SVGs interativos correspondentes (🟢) |
| RF-04 | Comparar transição A→B (`setCompareA`, `setCompareB`, `swapCompareChords`) e reproduzir transição (`playWorshipTransition`) | Should | Exibe contagem de dedos parados, notas que ficam/saem/entram e toca A seguido de B (🟢) |
| RF-05 | Ligar/desligar Ambient Pad contínuo (`toggleWorshipPad`) sincronizado com a tonalidade | Should | Emite pad contínuo em tônica+5ª+oitava e desliga com fade-out suave (🟢) |
| RF-06 | Gerenciar e reproduzir progressões Worship (presets, FIFO até 8 acordes, tablatura ASCII, BPM) | Must | Cards exibem nota do topo e casas; `playWsSong()` reproduz em arpejo destacando cada passo (🟢) |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Qualidade Sonora | Fade-in linear de `0.8s` e fade-out exponencial (`setTargetAtTime`, constante `0.15s`) no Ambient Pad para evitar cliques/estalos de áudio | `sistema-estudo-guitarra-v30.html:5834, 5866` | 🟢 |

> Inferido diretamente do código.

## Critérios de Aceitação

```gherkin
Dado que o usuário está na Aba 3 em Sol Maior (key = 7) na categoria "caged" (Caixa am_c)
Quando seleciona o grau I e depois o grau IV
Então notas compartilhadas na mesma corda e casa recebem anel roxo de Dedo Pivô e aparecem listadas em #wsPivotInfo

Dado que o usuário abre o modo "Comparar A → B" com Acorde A = I e Acorde B = IV
Quando clica em "Inverter A ↔ B" (swapCompareChords)
Então compareDegA e compareDegB trocam de valor, os dois diagramas são re-renderizados com mapa stay/move e playWorshipTransition() toca o novo A seguido de B

Dado que o usuário ativa o Ambient Pad (padOn = true) e depois aciona "Mudo: ON" (toggleWsMute)
Quando toggleWsMute() executa
Então stopAllWorshipAudio() cancela timers de arpejo e encerra o Ambient Pad imediatamente

Dado que o Ambient Pad está ativo (padOn = true) e o usuário altera o tom via setWsKey()
Quando startWorshipPad() chama stopWorshipPad() antes de criar novos osciladores
Então [BUG LEGADO DOCUMENTADO] o setTimeout de 400ms em stopWorshipPad() pode interromper os novos osciladores caso a referência global não seja isolada em escopo local
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| 5 categorias de voicings + `WORSHIP_CAGED_MATRICES` + `buildVerticalWorshipSvg` | Must | Núcleo funcional da Aba 3 (🟢) |
| Detecção automática de dedos pivô e nota melódica do topo | Must | Diferencial didático central do Worship Studio (🟢) |
| Comparador de transição A→B (`renderCompareView`, `playWorshipTransition`) | Should | Ferramenta importante para fluidez de troca de acordes (🟢) |
| Ambient Pad contínuo (`startWorshipPad`/`stopWorshipPad`) | Should | Acompanhamento atmosférico auxiliar ao estudo (🟢) |
| Sequenciador Worship e visão 7 acordes lado a lado | Must | Reaproveita fluxo de estudo prático com tablatura (🟢) |

> Prioridade inferida por frequência de chamada e posição na cadeia de dependências.

## Rastreabilidade de Código

| Arquivo | Funções / Constantes | Cobertura |
|---------|----------------------|-----------|
| `sistema-estudo-guitarra-v30.html:5505-5828` | `WORSHIP_CAGED_MATRICES`, `WORSHIP_INTERVAL_NAMES`, `WORSHIP_TEMPLATES`, `WORSHIP_PRESETS`, `wsState`, `worshipPadNodes` | 🟢 |
| `sistema-estudo-guitarra-v30.html:5830-5909` | `stopWorshipPad`, `startWorshipPad`, `toggleWorshipPad`, `stopAllWorshipAudio` | 🟢 |
| `sistema-estudo-guitarra-v30.html:5911-6268` | `getWsCagedBaseFret`, `buildSingleWorshipChord`, `getWorshipChordData`, `buildVerticalWorshipSvg` | 🟢 |
| `sistema-estudo-guitarra-v30.html:6270-6844` | `renderWorshipControls`, `renderCompareView`, `playWorshipTransition`, `renderWorshipDisplay`, `playWorshipVoicing`, `renderWorshipSongSection`, `playWsSong`, `refreshWorshipTab` | 🟢 |
