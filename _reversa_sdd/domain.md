# Domínio e Regras de Negócio — Pentatonica

> Gerado pelo **Detetive** (`reversa-detective` v1.1.0) em 2026-12-10 (`doc_level: essencial`)
> Base: `sistema-estudo-guitarra-v30.html`, snapshots históricos `v1`–`v29`, `inventory.md`, `code-analysis.md` e `.reversa/context/modules.json`.

---

## 1. Glossário de Domínio

| Termo | Definição no Sistema | Confiança |
|---|---|---|
| **Sistema CAGED** | Organização do braço da guitarra em 5 regiões/formatos móveis (`C`, `A`, `G`, `E`, `D`) usada como eixo comum em todas as 4 abas do estúdio. | 🟢 CONFIRMADO |
| **Shape Pentatônico (1–5)** | Cada uma das 5 digitações de 2 notas por corda da escala pentatônica ao longo do braço (`SHAPE_OFFSETS`), sempre referenciadas à relativa menor. | 🟢 CONFIRMADO |
| **Âncora / Pivô na Corda A** | Mecanismo da Aba 1 que fixa a tônica na 5ª corda (`A`) para conectar o shape que recua (tônica à direita) com o shape que avança (tônica à esquerda). | 🟢 CONFIRMADO |
| **Célula Geométrica** | Um dos 7 polígonos/motivos móveis da pentatônica (Trapézio, Casinha, Albert King, Triângulo Híbrido, Zigue-Zague, Extensão Blue Note, Retângulo Agudo) combináveis no braço. | 🟢 CONFIRMADO |
| **Mapa Fantasma (Ghost Map)** | Camada discreta de notas da escala completa renderizadas ao fundo do braço para contextualizar o shape ou célula isolada. | 🟢 CONFIRMADO |
| **Matriz CAGED (Aba 2)** | Grade vertical fechada de 4 casas (`am_c`, `em_g`, `dm_f`, `cm_eb`, `gm_bb`) contendo os 7 graus do campo harmônico sem deslocar a mão. | 🟢 CONFIRMADO |
| **Spread Triad (Tríade Aberta)** | Tríade nas cordas `D–G–e` pulando a corda `B`, deslocando a terça uma oitava acima para sonoridade cristalina típica do Worship moderno. | 🟢 CONFIRMADO |
| **Dedo Pivô (Aba 3)** | Nota exatamente na mesma corda e casa compartilhada entre dois ou mais graus do campo harmônico ativo, destacada com anel roxo. | 🟢 CONFIRMADO |
| **Acorde de Passagem (`V/3ª`)** | Inversão do acorde dominante com a terça no baixo (ex.: `D/F#` em Sol Maior) mapeada sobre o grau `vii°` (ou `ii°` no modo menor) para criar condução descendente `I → V/3ª → vi`. | 🟢 CONFIRMADO |
| **Ambient Pad** | Tapete harmônico contínuo (tônica + 5ª + oitava) sintetizado em tempo real via Web Audio API no Worship Studio. | 🟢 CONFIRMADO |
| **Voice-Leading Automático** | Heurística presente no sequenciador de tríades (Aba 2) e no modo `Auto` do Montador de Cifra (Aba 4) que escolhe a inversão/shape com menor salto médio de casas. | 🟢 CONFIRMADO |

---

## 2. Regras de Negócio Implícitas

### Núcleo Musical e Áudio
- **RN-01 — Afinação e extensão fixas:** Todo cálculo musical assume guitarra de 6 cordas em afinação padrão `E–A–D–G–B–e` (`STRINGS`, MIDI 40 a 64) e braço de 19 casas (`MAX_FRET = 19`, `L2107–L2117`). 🟢 CONFIRMADO
- **RN-02 — Relação de relativas maior/menor:** A escala pentatônica e as matrizes CAGED usam a tônica menor relativa (`minorRoot = (majorRoot + 9) % 12`) como âncora geométrica única, alterando apenas o destaque da tônica e os nomes de intervalos/graus conforme o modo (`L2561`, `L4243`, `L5912`). 🟢 CONFIRMADO
- **RN-03 — Persistência exclusivamente visual:** Apenas o tema claro/escuro (`"dark"` padrão) persiste em `localStorage["pentatonica_theme"]` (`L2134`, `L7832`); tonalidades, progressões e cifras digitadas vivem somente em memória. 🟢 CONFIRMADO
- **RN-04 — Pad contínuo sobrevive à troca de aba:** `switchMainTab()` chama `stopAudio()` (limpa timers de notas/sequências), mas não interrompe o Ambient Pad do Worship Studio (`L2142`), permitindo praticar pentatônica ou tríades sobre o pad. 🟡 INFERIDO *(comportamento confirmado em código; intencionalidade inferida)*

### Aba 1 — Pentatônica & Células Geométricas
- **RN-05 — Filtro de oitava completa:** Um shape só é exibido em determinada oitava (`shift ∈ {-12, 0, 12}`) se **todas** as suas 12 notas couberem em `[0, 19]` (`L2759–L2766`). 🟢 CONFIRMADO
- **RN-06 — Abertura máxima e ergonomia geométrica:** Instâncias de células geométricas só são aceitas quando `maxF - minF <= cellDef.maxSpan` (`4` ou `5` casas), priorizando na ordenação `defaultString` e região central do braço (`minFret ∈ [3, 10]`, `L2653`, `L2685`). 🟢 CONFIRMADO
- **RN-07 — Presets automáticos do modo geométrico:** Ao entrar no modo `"geom"`, o sistema liga automaticamente `ghostMap = true` e troca rótulos `"intervals"` para `"degrees"`, garantindo sempre pelo menos 1 célula selecionada em `state.geomIds` (`L3797–L3827`). 🟢 CONFIRMADO

### Aba 2 — Matrizes CAGED & Tríades
- **RN-08 — Proibição de corda solta nas caixas CAGED fechadas:** Quando `getMatrixBaseFret()` (e `getWsCagedBaseFret()` na Aba 3) resulta em casa `0`, a caixa é deslocada para a casa `12` para preservar o formato móvel de 4 casas (`L4247`, `L5916`). 🟢 CONFIRMADO
- **RN-09 — Limite FIFO de progressões:** Sequências personalizadas de música nas Abas 2 e 3 suportam no máximo **8 acordes**; adicionar o 9º descarta o 1º (`L5372`, `L6747`). 🟢 CONFIRMADO
- **RN-10 — Restrição ergonômica e condução de tríades:** Tríades válidas restringem-se às casas `1..18` com abertura `<= 4` casas (`L4501–L4523`); no sequenciador, o algoritmo de voice-leading restringe candidatos a `minFret >= 2 && maxFret <= 13` e minimiza distância para a casa anterior ponderada pelo centro do braço (`6.5`, `L5206`). 🟢 CONFIRMADO

### Aba 3 — Worship Studio
- **RN-11 — Acorde de passagem `V/3ª` no 7º grau:** Em matrizes e templates Worship, variantes com sufixo `"V/3ª"` substituem a cifra do grau diminuto pela barra `V/terça` (ex.: `D/F#` em G maior ou `F/A` em Dm — `L4261`, `L5970`, `L6026`). 🟢 CONFIRMADO
- **RN-12 — Detecção automática de pivôs no campo harmônico:** Qualquer nota `(stringIdx, fret)` coincidente entre o grau selecionado e outro dos 7 graus na variação atual é promovida automaticamente a dedo pivô (`L6048–L6064`). 🟢 CONFIRMADO

### Aba 4 — Montador de Cifra CAGED
- **RN-13 — Desambiguação léxica PT-BR no parser de cifras:** Palavras em `PT_STOPWORDS` são descartadas para não confundir letra de música com acordes; `"A"` e `"E"` maiúsculos só são aceitos como acordes se a linha inteira for reconhecida como linha de cifra (`L7066–L7075`). 🟢 CONFIRMADO
- **RN-14 — Adaptação estilística de qualidades e recorte agudo:** O estilo transforma qualidades base (`rock`: `maj/add9 → power`; `neosoul`: `maj → maj7`, `min → m7`; `worship`: `maj → add9` e recorte para as 4 cordas agudas quando `> 4` notas e `minFret >= 2`, `L7160–L7191`). 🟢 CONFIRMADO
- **RN-15 — Regra de baixo invertido (*slash chords*):** Em acordes com baixo explícito (`bassPc !== rootPc`), o motor busca o baixo mais próximo nas cordas 6 ou 5 (`dist <= 4`), remove notas nas cordas iguais/mais graves e injeta o baixo (`L7194–L7208`). 🟢 CONFIRMADO

---

## 3. Arqueologia de Evolução (Snapshots `v1` → `v30`)

> Sem repositório `.git`, a arqueologia foi conduzida comparando os 27 snapshots `.html` presentes na pasta raiz. 🟢 CONFIRMADO

| Marco / Versão | Evolução Detectada | Evidência |
|---|---|---|
| `pentatonica.html` → `v7` | Nasce focado exclusivamente na Escala Pentatônica (1.561 → 2.717 linhas), incorporando células geométricas na `v6`. | Títulos e estrutura DOM |
| `guitarra-v8` → `v15` | Torna-se "Estúdio de Guitarra" ao introduzir a Aba 2 (microacordes/matrizes CAGED na `v8`, Tríades na `v12`). | `navTabChords` / `viewChords` |
| `guitarra-v16` → `v18` | Introduz a Aba 3 (`Worship Studio`). A queda de `12.081` linhas (`v17`) para `6.329` (`v18`) foi **compactação de dados em JSON inline** sem remoção de nenhuma função — na verdade `v18` adicionou `buildSingleWorshipChord` e `toggleWsPivot`. | Diff de funções `v17` vs `v18` |
| `guitarra-v21` → `v29` | Introduz a Aba 4 (`Montador de Cifra CAGED`) e realiza ajustes graduais no parser e no padding do diagrama vertical (`v28 → v29`). | `navTabCifra` / diff `v28 → v29` |
| `guitarra-v30` (atual) | Evolui as Células Geométricas da Aba 1 para **seleção múltipla e sobreposição simultânea** dos 7 padrões com cores distintas (`geomIds[]`, `selectAllGeomCells`, `resetGeomCellsToSingle`). | Diff `v29 → v30` (+363 linhas alteradas) |

---

## 4. Estados de Navegação e Permissões (RBAC/ACL)

- **Máquinas de estado de domínio:** Não há entidade transacional com ciclo de vida de status (ex.: rascunho/aprovado/cancelado); os estados existentes são puramente de interface/estudo (`activeMainTab`, `mcState.subMode/viewMode`, `wsState.category/viewMode/padOn`, `cfState.viewMode/shapeFilter`). 🟢 CONFIRMADO
- **Permissões (RBAC/ACL):** **Não aplicável.** A aplicação é 100% client-side, offline, single-user, sem autenticação, papéis ou restrições de acesso. 🟢 CONFIRMADO
- **Logs:** Não há sistema de logging persistente; apenas `console.error(err)` dentro do `try/catch` de `refreshCifraTab()` (`L7822`). 🟢 CONFIRMADO

---

## 5. Anomalias de Domínio e Lacunas para Validação

- 🟡 **ANOMALIA — Acoplamento de `muteEnabled` nas Abas 2 e 3:** A flag `muteEnabled` controla simultaneamente o mudo do áudio e a exibição dos `X` de cordas abafadas nos diagramas SVG (`L4363`, `L4620`, `L6124`), comportamento corrigido/desacoplado apenas na Aba 4 (`L7341`). *Impacto: com som ativo nas Abas 2 e 3, o músico não vê quais cordas deve abafar.*
- 🟡 **ANOMALIA — Condição de corrida em `stopWorshipPad()` (`L5835`):** Ao trocar a tonalidade com o Ambient Pad ligado (`setWsKey`), o `setTimeout` de 400 ms referencia a variável global `worshipPadNodes` já substituída, podendo silenciar o novo pad imediatamente após o fade-in.
- 🟡 **ANOMALIA — Estilo `bass_slash` no Montador de Cifra (`L6881`):** Possui descrição prometendo destacar inversões/baixo em evidência, mas `getEffectiveStyleQuality` e `buildAccurateChordVoicing` só aplicam baixo invertido quando há barra explícita (`/X`) na cifra, comportando-se de forma idêntica a `caged_classic` em cifras sem barra.
- 🔴 **LACUNA — Regressão menor entre `v29` e `v30` no `topPad` da Aba 4:** O diff mostrou que `v29` aumentou `topPad` em `buildCfVerticalSvg` (`28/34 → 34/42`) para acomodar `xY = topPad - (17/21)`, enquanto `v30` manteve `topPad = 28/34` com `xY = topPad - (17/21)`. *Pergunta ao usuário: o posicionamento dos marcadores `O`/`X` acima do nut na Aba 4 da `v30` está visualmente correto ou a `v30` perdeu o ajuste da `v29`?*
- 🔴 **LACUNA — Intencionalidade do Pad contínuo entre abas:** Confirmar se manter o Ambient Pad tocando ao trocar da Aba 3 para Pentatônica/Tríades é um recurso desejado ou efeito colateral de `switchMainTab()`.
