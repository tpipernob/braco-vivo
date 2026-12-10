# Requirements: Redesign Mobile-First do Estúdio Braço Vivo

> Identificador: `004-redesign-mobile-first`
> Data: `2026-12-10`
> Pasta da extração reversa: `_reversa_sdd/`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA / DÚVIDA

## 1. Resumo executivo

Esta feature reconstrói toda a estrutura visual, a navegação e a ergonomia de interação do **Braço Vivo — Estúdio Interativo de Guitarra** sob uma abordagem mobile-first (projetada primeiro para smartphones e expandida para tablets e computadores). A entrega destina-se a guitarristas que estudam, ensaiam ou tocam ao vivo com o instrumento no colo e o celular na estante ou ao alcance de uma mão. O redesenho resolve os principais problemas do layout atual: excesso de controles empilhados acima do braço da guitarra, botões de navegação verbosos no topo, alvos de toque reduzidos, ausência de foco automático na região ativa das casas do braço e sobrecarga visual no tema escuro. Todas as capacidades musicais, sonoras e o funcionamento 100% offline em arquivo único das quatro abas permanecem preservados.

## 2. Contexto a partir do legado

| Fonte | Trecho relevante | Confidência |
|-------|------------------|-------------|
| `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | A aplicação organiza-se em quatro módulos interativos principais (Escala Pentatônica, Matrizes do Sistema CAGED e Tríades, Estúdio Worship e Montador de Cifra) sobre um núcleo compartilhado de áudio, tema, navegação e braço vetorial. | 🟢 |
| `_reversa_sdd/addenda/002-modularizacao-e-git.md#resumo-da-entrega` | O projeto opera em arquitetura modular empacotada em um único arquivo autônomo offline sem chamadas de rede externas e sem dependências externas em tempo de execução. | 🟢 |
| `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#impacto-por-artefato-da-extracao` | A identidade pública oficial é **Braço Vivo — Estúdio Interativo de Guitarra**, com persistência da preferência de tema claro/escuro no armazenamento local do navegador sob a chave canônica `braco_vivo_theme` e leitura retrocompatível de `pentatonica_theme`. | 🟢 |
| `_reversa_sdd/domain.md#1-glossario-de-dominio` | O domínio musical compartilha o Sistema CAGED (organização do braço da guitarra em cinco formatos móveis derivados de Dó, Lá, Sol, Mi e Ré), Shapes Pentatônicos (cinco digitações da escala pentatônica), Células Geométricas (sete polígonos móveis), Mapa Fantasma (camada discreta das notas da escala ao fundo), Matrizes CAGED (grades de quatro casas com os sete graus do campo harmônico), Tríades (acordes de três notas e suas inversões), Dedos Pivô (notas em comum entre graus) e Ambient Pad (tapete harmônico contínuo). | 🟢 |
| `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` | O núcleo fixa guitarra de 6 cordas em afinação padrão (`E–A–D–G–B–e`) e braço de 19 casas (`RN-01`), limita progressões personalizadas a 8 acordes em política primeiro a entrar, primeiro a sair (`RN-09`) e mantém persistência apenas da preferência visual de tema (`RN-03`). | 🟢 |
| `_reversa_sdd/addenda/001-correcoes-specs-v30.md#impacto-por-artefato-da-extracao` | O Ambient Pad desliga automaticamente ao sair da aba Estúdio Worship (`RN-04` alterada), e os marcadores `X` de cordas abafadas nos diagramas verticais permanecem sempre visíveis independentemente do estado de áudio mudo nas abas de Acordes, Worship e Cifra. | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme` | A camada visual atual empilha barra de navegação superior, subcabeçalho descritivo e grade extensa de controles antes do braço horizontal de largura fixa (`1040 px`), utiliza eventos de ponteiro de computador para leitura de notas e apresenta diagrama vertical em fundo branco fixo mesmo no tema escuro. | 🟢 |

## 3. Personas e cenários de uso

| Persona | Objetivo | Cenário-chave |
|---------|----------|---------------|
| Guitarrista em estudo individual com smartphone | Praticar escalas pentatônicas, células geométricas e tríades com a guitarra no colo usando apenas uma mão livre na tela | O músico abre o Braço Vivo no celular apoiado na estante, escolhe a tonalidade com um toque e enxerga imediatamente o braço focado nas casas do desenho sem precisar rolar blocos de configuração. |
| Guitarrista de banda ou igreja em ensaio | Consultar voicings (aberturas de acorde) do Estúdio Worship, identificar Dedos Pivô e alternar transições rapidamente em ambiente com pouca luz | O músico usa o tema escuro no celular sem ofuscamento visual, aciona ou silencia o Ambient Pad pela barra rápida fixa com um toque e alterna entre dois acordes de uma progressão sem perder o diagrama de vista. |
| Guitarrista preparando repertório de músicas | Colar cifras em texto livre em português do Brasil (PT-BR), escolher um estilo musical e revisar os acordes em sequência | O músico cola a cifra no Montador de Cifra, recolhe a caixa de texto após montar os acordes e navega pelos cartões da música ouvindo cada acorde e visualizando diagrama vertical, braço e tablatura. |
| Estudante de guitarra em tablet ou computador | Comparar todos os 7 graus do campo harmônico lado a lado, analisar diagnósticos teóricos e praticar tablaturas completas | O músico abre a aplicação em tela larga, aproveita o layout de colunas equilibradas com controles laterais ou superiores compactos e visualiza grades completas de acordes e o braço inteiro sem rolagem desnecessária. |

## 4. Regras de negócio novas ou alteradas

1. **RN-01 (Preservada — Contrato Musical e Dimensões do Instrumento):** Todo cálculo e representação visual do instrumento continuam operando em guitarra de 6 cordas em afinação padrão (`E–A–D–G–B–e`) com braço de 19 casas, preservando integralmente as regras musicais das quatro abas. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-01`, `RN-02`, `RN-05` a `RN-15`)
   - Tipo: alterada (sem mudança de cálculo; reforço explícito de preservação no novo layout)
2. **RN-02 (Nova — Hierarquia Palco Primeiro e Painel "Ajustes" Recolhido em Telas Móveis):** Em telas móveis (largura de `360 px` a `767 px`), a aplicação mantém visíveis de imediato apenas a seleção musical essencial (Tom, Modo/Visão principal ou ação de cifra) e a área do instrumento (braço horizontal ou diagrama vertical do acorde ativo); todos os controles secundários da aba permanecem recolhidos por padrão em um painel expansível acionado pelo botão **"Ajustes"**. 🟢
   - Origem no legado: `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme`
   - Tipo: nova
3. **RN-03 (Preservada — Persistência Retrocompatível do Tema Visual):** A preferência de tema claro ou escuro (`dark` como padrão inicial) continua gravada no armazenamento local do navegador sob a chave `braco_vivo_theme`, com migração automática de leitura a partir da chave legada `pentatonica_theme` quando a chave canônica estiver ausente, degradando para `dark` sem erro quando o armazenamento estiver indisponível. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-03`) e `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#impacto-por-artefato-da-extracao`
   - Tipo: alterada (preservação obrigatória do contrato de migração no novo sistema visual)
4. **RN-04 (Preservada — Interrupção de Áudio e Ambient Pad na Troca de Aba):** Toda troca entre as quatro abas principais interrompe imediatamente qualquer nota ou progressão em reprodução e encerra o Ambient Pad ao sair da aba Estúdio Worship. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-04`) e `_reversa_sdd/addenda/001-correcoes-specs-v30.md#impacto-por-artefato-da-extracao`
   - Tipo: alterada (mantém a regra vigente do adendo `001` sobre a nova navegação móvel e desktop)
5. **RN-05 (Nova — Ergonomia de Toque e Acessibilidade de Zoom):** Todos os controles interativos primários devem respeitar área mínima clicável/tocável de `44 × 44 px` com espaçamento mínimo de `6 px` entre elementos adjacentes, e a página não pode bloquear o zoom nativo do navegador até `200%`. 🟢
   - Origem no legado: `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme`
   - Tipo: nova
6. **RN-06 (Preservada — Visibilidade Permanente de Cordas Abafadas e Operação 100% Offline):** Os marcadores `X` de cordas abafadas nos diagramas verticais das abas de Matrizes/Tríades, Estúdio Worship e Montador de Cifra permanecem sempre visíveis independentemente do controle de áudio mudo, e toda a interface redesenhada deve continuar sendo distribuída em arquivo único autônomo offline (`dist/braco-vivo.html`) sem chamadas de rede externas nem fontes remotas. 🟢
   - Origem no legado: `_reversa_sdd/addenda/001-correcoes-specs-v30.md#impacto-por-artefato-da-extracao` e `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#impacto-por-artefato-da-extracao`
   - Tipo: nova

## 5. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de aceite | Confidência |
|----|-----------|------------|--------------------|-------------|
| RF-01 | A aplicação deve apresentar cabeçalho compacto com a identidade **Braço Vivo — Estúdio Interativo de Guitarra** e alternador de tema claro/escuro, combinado com navegação principal adaptativa: barra inferior fixa alcançável pelo polegar em telas móveis (`360 px` a `767 px`) com rótulos curtos e ícones coerentes para guitarra, e barra superior horizontal organizada em tablets e computadores (`>= 768 px`). | Must | Em `390 × 844 px`, as quatro abas (`Pentatônica`, `Acordes`, `Worship`, `Cifra`) permanecem fixas na base da tela com área mínima de `44 × 44 px` cada, sem quebra em múltiplas linhas; em `1280 × 800 px`, a navegação aparece integrada ao topo e exibe a identidade oficial completa. | 🟢 |
| RF-02 | A aplicação deve reorganizar a hierarquia de todas as quatro abas para colocar o seletor essencial de contexto (Tom e Modo/Visão principal, ou cabeçalho de cifra) e o palco do instrumento (braço horizontal ou diagrama vertical) no topo do fluxo visual em telas móveis, mantendo todos os controles secundários (rótulos das bolinhas, Blue Note, Mapa Fantasma, Oitava, variações de voicing e filtros avançados) recolhidos por padrão em um painel expansível acionado pelo botão **"Ajustes"**. | Must | Em `390 × 844 px`, ao abrir qualquer uma das quatro abas no estado padrão, o usuário visualiza o seletor essencial e o instrumento ativo em menos de `320 px` de altura acumulada de cabeçalho e controles essenciais; ao tocar em **"Ajustes"**, todos os controles secundários da aba expandem com feedback claro de estado aberto/fechado e podem ser recolhidos novamente com `1` toque. | 🟢 |
| RF-03 | O braço horizontal interativo da guitarra deve oferecer navegação intuitiva em telas estreitas, incluindo indicação visual clara de rolagem lateral quando houver casas fora da tela, deslocamento automático suave para centralizar a região das casas ativas ao trocar de tonalidade, shape, célula geométrica ou acorde, e leitura detalhada da nota por toque (sem depender de passagem de cursor de mouse). | Must | Ao selecionar um desenho ou acorde concentrado nas casas `7` a `12` em tela de `390 px`, o contêiner do braço desloca automaticamente a visualização para exibir a região ativa dentro da área visível; tocar em qualquer nota do braço reproduz o som (quando o áudio não estiver mudo), destaca as oitavas/uníssonos e atualiza o painel de leitura com nome da nota, casa, corda e intervalo. | 🟢 |
| RF-04 | O seletor de tonalidades (12 tons cromáticos) e os seletores de graus harmônicos (`I` a `vii°` / `i` a `bVII`) devem adaptar sua disposição à largura da tela com rolagem horizontal por toque ou grade compacta de fácil acerto, preservando feedback imediato de seleção ativa e acesso direto à ação `"+ Música"` sem provocar toques acidentais. | Must | Em `360 px` de largura, os 12 botões de tonalidade e os cartões de graus harmônicos não causam transbordamento horizontal da página inteira, mantêm área de toque mínima de `44 × 44 px` (com separação mínima de `6 px` entre seleção do grau e botão `"+ Música"`) e mantêm legíveis cifra, grau romano e função harmônica. | 🟢 |
| RF-05 | Em telas móveis (`360 px` a `767 px`), a aplicação deve exibir uma barra compacta fixa de controle rápido de áudio logo acima da navegação inferior, acessível de qualquer ponto da rolagem, reunindo `Ouvir`, `Parar`, controle de andamento em batidas por minuto (BPM), alternância de áudio mudo e o botão `Pad` na aba Estúdio Worship; em tablets e computadores (`>= 768 px`), os mesmos controles permanecem integrados de forma consistente e imediata ao topo do palco. | Must | Em `390 × 844 px`, a barra fixa de áudio permanece acessível sem obstruir o conteúdo final da página (espaçamento inferior reservado), permite iniciar ou interromper o áudio e ajustar BPM com `1` toque, e na aba Estúdio Worship exibe o controle de Ambient Pad com estado visual sincronizado; ao trocar de aba, o som do pad e qualquer sequência em curso cessam imediatamente. | 🟢 |
| RF-06 | A aba Escala Pentatônica deve apresentar fluxo claro para alternar entre Shapes Pentatônicos (`1–5`), Âncora na Corda A (`5ª`) e Células Geométricas (`7` padrões com seleção múltipla e sobreposição em todo o braço), mantendo diagnósticos teóricos e tablaturas de padrões e licks (frases musicais curtas) organizados em cartões limpos abaixo do braço sem competir visualmente com a escala. | Must | Todas as operações da aba Pentatônica (troca de tom, modo maior/menor, visão CAGED/Corda A/Células, seleção múltipla das 7 células, Blue Note — nota de passagem blues —, Mapa Fantasma, Oitava, troca de rótulos e reprodução de padrões e licks) executam sem erros e exibem a tablatura com rolagem horizontal interna isolada quando necessário. | 🟢 |
| RF-07 | A aba Matrizes CAGED e Tríades e a aba Estúdio Worship devem oferecer visualização legível no modo destaque (diagrama vertical + informações harmônicas + braço), no modo comparação `A → B` (no Estúdio Worship) e na grade de todos os `7` acordes, adaptando o número de colunas à largura da tela e adaptando os diagramas verticais ao tema ativo: fundo grafite/escuro suave com contraste mínimo de `4,5:1` no tema escuro (sem ofuscar em palco ou igreja) e superfície clara nítida no tema claro. | Must | Em `360 px` a `767 px`, os diagramas verticais cabem integralmente na largura da tela sem corte lateral, exibem superfície grafite/escura suave no tema escuro e clara no tema claro com contraste `>= 4,5:1`, mantêm os marcadores `X` de cordas abafadas sempre visíveis em qualquer estado de áudio mudo, exibem a comparação `A → B` com Dedos Pivô e dedos móveis legíveis e respeitam o limite de `8` acordes no sequenciador. | 🟢 |
| RF-08 | A aba Montador de Cifra deve oferecer fluxo em duas etapas fluidas no celular: edição/colagem da cifra (com exemplos rápidos e limpeza) que pode ser recolhida após montar os acordes, liberando espaço para a faixa de acordes identificados, filtros de estilo/shape CAGED, diagrama vertical, braço e tablatura completa. | Must | Ao colar ou carregar uma cifra válida e confirmar a montagem no celular, o usuário consegue recolher ou reabrir a área de texto da cifra com `1` toque, inspecionar cada acorde da sequência, alternar os `5` estilos e `6` filtros de shape (`Auto`, `C`, `A`, `G`, `E`, `D`), ativar "Sem Repetição" e reproduzir a cifra completa; quando a cifra estiver vazia ou sem acordes reconhecíveis, o sistema exibe mensagem clara de estado vazio sem quebrar o layout. | 🟢 |
| RF-09 | O sistema visual redesenhado deve adotar a direção estética **Estúdio Moderno / Luthiaria Sóbria** nos temas escuro (`dark`: grafite/carvão quente com madeira refinada no braço) e claro (`light`: papel marfim suave com madeira clara refinada), unificando paleta, tipografia, espaçamento, elevação e estados de foco/seleção com acentos equilibrados sem brilho neon excessivo, preservando leitura instantânea de tônicas, intervalos, Dedos Pivô e notas melódicas. | Must | Ambos os temas (`dark` e `light`) aplicam tokens visuais coerentes de luthiaria sóbria em cabeçalho, navegação, barra de áudio, cartões, controles, diagramas verticais, braço e tablaturas; a alternância de tema atualiza toda a tela instantaneamente, persiste em `braco_vivo_theme` e preserva a migração a partir de `pentatonica_theme`. | 🟢 |
| RF-10 | A experiência em tablets (`768 px` a `1023 px`) e computadores (`>= 1024 px`) deve evoluir progressivamente a partir do desenho mobile-first, utilizando espaço horizontal para exibir lado a lado diagrama vertical e painel de informações, grade de acordes em múltiplas colunas (`2` a `4` colunas) e braço horizontal completo visível sem rolagem forçada em telas de `>= 1200 px`. | Should | Em `1280 × 800 px`, o braço completo de `19` casas é exibido integralmente sem barra de rolagem horizontal, a grade de todos os `7` acordes exibe `3` ou `4` colunas equilibradas e todos os controles permanecem acessíveis sem espaços vazios desproporcionais. | 🟡 |

## 6. Requisitos Não Funcionais

| Tipo | Requisito | Evidência ou justificativa | Confidência |
|------|-----------|----------------------------|-------------|
| Desempenho e Concorrência | O redesenho não deve degradar o tempo de inicialização nem a fluidez de interação: o arquivo único autônomo deve carregar localmente em menos de `1 segundo` e responder à troca de aba, tonalidade ou painel recolhível em até `100 ms`; toques rápidos consecutivos em notas, progressões ou trocas de tonalidade com o Ambient Pad ativo devem cancelar imediatamente agendamentos anteriores sem sobreposição nem silenciamento indevido do novo som. | A aplicação é usada em tempo real durante ensaios e estudos; `_reversa_sdd/addenda/001-correcoes-specs-v30.md` e `_reversa_sdd/addenda/002-modularizacao-e-git.md` confirmam execução local e necessidade de controle seguro de reprodução concorrente. | 🟢 |
| Acessibilidade | A interface deve atender ao nível AA (conformidade intermediária) das Diretrizes de Acessibilidade para Conteúdo Web (`WCAG 2.1`): contraste mínimo de `4,5:1` para texto normal e `3:1` para elementos gráficos e botões, foco visível para navegação por teclado, remoção do bloqueio de ampliação até `200%` e rótulos acessíveis para leitores de tela indicando estado selecionado em controles de navegação e áudio. | A versão atual bloqueia a ampliação da tela pelo usuário e utiliza botões com altura inferior a `32 px`, dificultando leitura e toque em smartphones. | 🟢 |
| Usabilidade | Em larguras de `360 px` a `1440 px`, a página inteira deve apresentar `0 px` de rolagem horizontal indesejada (rolagem horizontal permitida exclusivamente em contêineres dedicados como braço da guitarra, trilhos de seleção e tablaturas) e alvos de toque mínimos de `44 × 44 px`. | Guitarristas operam o celular com uma mão durante o treino; alvos pequenos e estouro lateral comprometem o uso prático. | 🟢 |
| Compatibilidade e Offline | A aplicação redesenhada deve continuar sendo empacotada em um único arquivo autônomo (`dist/braco-vivo.html`) sem fontes externas, sem scripts remotos e sem chamadas de rede, funcionando tanto por abertura direta local quanto em hospedagem estática, preservando a integridade dos `28` arquivos históricos em `archive/`. | `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#impacto-por-artefato-da-extracao` e `RN-06`. | 🟢 |
| Segurança e Privacidade | A aplicação não coleta telemetria, não envia cifras nem configurações a servidores externos e trata com segurança eventual bloqueio do armazenamento local do navegador sem lançar exceções visíveis ao usuário. | `_reversa_sdd/architecture.md#3-integracoes-externas` e `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md`. | 🟢 |
| Observabilidade | Falhas de interpretação de cifra ou ausência de acordes reconhecidos no Montador de Cifra devem produzir feedback textual claro e visível na própria área de retorno do módulo em português, sem silenciar erros nem travar a troca para outras abas. | `_reversa_sdd/code-analysis.md#modulo-5-montador-cifra` confirma tratamento dedicado de retorno textual ao usuário no Montador de Cifra. | 🟢 |

## 7. Critérios de Aceitação

```gherkin
Cenário: Navegação mobile-first pela barra inferior e painel Ajustes recolhido (RF-01, RF-02, RN-02)
  Dado que o guitarrista abre o Braço Vivo em uma tela móvel de 390 x 844 pixels
  Quando a tela inicial da aba Pentatônica é carregada
  Então a barra de navegação inferior exibe as 4 abas com rótulos curtos e alvos de toque de pelo menos 44 x 44 pixels
  E a identidade "Braço Vivo" e o alternador de tema aparecem no cabeçalho compacto superior
  E o seletor de tonalidade, o modo/visão principal e o braço interativo ficam visíveis acima da dobra com controles secundários recolhidos no botão "Ajustes"
  E a página inteira não apresenta rolagem horizontal indesejada

Cenário: Foco automático na região ativa e leitura de nota por toque no braço (RF-03)
  Dado que o guitarrista está na aba Pentatônica em uma tela de 390 pixels de largura
  Quando seleciona a tonalidade Lá Menor e um desenho posicionado entre as casas 5 e 9
  Então a área rolável do braço desloca automaticamente a visualização para centralizar as casas 5 a 9
  E ao tocar em uma nota no braço, a nota soa (com áudio ativo), suas oitavas são destacadas e o visor de leitura exibe nota, corda, casa e intervalo

Cenário: Seleção confortável de tonalidade e graus harmônicos em tela mínima (RF-04)
  Dado que o guitarrista abre a aba Matrizes CAGED e Tríades em uma tela de 360 pixels de largura
  Quando escolhe a tonalidade Sol Maior e seleciona o quarto grau para adicioná-lo à progressão
  Então os 12 botões de tonalidade e os cartões de graus permanecem legíveis sem estourar a largura da página
  E o toque na área do acorde seleciona o grau sem disparar acidentalmente a ação "+ Música"

Cenário: Barra fixa de áudio no celular e desligamento do Ambient Pad ao trocar de aba (RF-05, RN-04)
  Dado que o guitarrista está na aba Estúdio Worship em smartphone com o Ambient Pad ligado pela barra fixa inferior de áudio
  Quando toca na aba Pentatônica na barra de navegação inferior
  Então a aba Pentatônica é exibida em até 100 milissegundos e a barra fixa de áudio atualiza suas ações para a aba Pentatônica
  E o Ambient Pad é encerrado imediatamente sem áudio residual
  E ao retornar à aba Estúdio Worship o botão do Ambient Pad exibe estado desligado

Cenário: Uso completo das Células Geométricas e tablaturas na aba Pentatônica (RF-06)
  Dado que o guitarrista está na aba Pentatônica em tela móvel
  Quando alterna para a visão "Células Geométricas", ativa "Selecionar Todos (7)" e toca para ouvir o lick
  Então todas as 7 células são exibidas no braço com cores distintas e legenda clara
  E a tablatura do padrão e do lick permanece legível dentro de seu contêiner sem quebrar o layout da página

Cenário: Diagramas verticais adaptados ao tema escuro, comparação A → B e cordas abafadas (RF-07, RF-09, RN-06)
  Dado que o guitarrista está na aba Estúdio Worship no tema escuro com áudio ligado (mudo desligado)
  Quando alterna para a visualização "Comparar 2 Acordes (A → B)" entre o grau I e o grau IV
  Então os dois diagramas verticais cabem integralmente na largura da tela móvel com superfície grafite/escura suave de contraste mínimo 4,5:1 e marcadores "X" visíveis nas cordas abafadas
  E o resumo exibe separadamente os Dedos Pivô que ficam parados e os dedos que mudam de posição

Cenário: Fluxo de colagem e recolhimento no Montador de Cifra (RF-08)
  Dado que o guitarrista está na aba Montador de Cifra em tela móvel
  Quando cola uma cifra com letra em português do Brasil, aciona "Montar Cifra Agora" e recolhe o editor de texto
  Então o editor se recolhe liberando a tela para a faixa de acordes identificados, diagrama vertical, braço e tablatura
  E ao alternar o filtro de estilo para "Rock / Drive" os voicings são recalculados imediatamente

Cenário: Caso negativo — Cifra vazia ou sem acordes reconhecíveis no Montador de Cifra (RF-08)
  Dado que o guitarrista está na aba Montador de Cifra
  Quando limpa totalmente o campo de cifra ou insere apenas texto comum sem acordes válidos
  Então o sistema exibe feedback claro informando que nenhum acorde foi identificado
  E os painéis de diagrama, braço e tablatura apresentam estado vazio organizado sem erro de execução ou quebra visual

Cenário: Caso negativo — Alternância de tema com armazenamento local bloqueado (RF-09, RN-03)
  Dado que o navegador do usuário bloqueia leitura e escrita no armazenamento local
  Quando o guitarrista abre o Braço Vivo e aciona o alternador de tema claro/escuro
  Então a aplicação inicia com tema escuro em estética Estúdio Moderno / Luthiaria Sóbria sem lançar exceções
  E a alternância para tema claro aplica imediatamente a paleta papel marfim suave em todos os componentes e diagramas durante a sessão atual

Cenário: Adaptação progressiva para desktop e permissão de zoom acessível (RF-10, RN-05)
  Dado que o guitarrista abre o Braço Vivo em tela desktop de 1280 x 800 pixels
  Quando visualiza o braço horizontal de 19 casas e alterna para a grade de todos os 7 acordes
  Então o braço inteiro é exibido sem rolagem horizontal forçada e a grade de acordes organiza-se em 3 ou 4 colunas equilibradas
  E a página permite ampliação de zoom até 200% sem restrições no cabeçalho do documento
```

## 8. Prioridade MoSCoW

| Item | MoSCoW | Justificativa |
|------|--------|---------------|
| RF-01 (Cabeçalho compacto e navegação adaptativa mobile/desktop) | Must | Elimina a barra superior verbosa no celular e coloca a troca entre módulos ao alcance do polegar. |
| RF-02 (Hierarquia palco primeiro e painel "Ajustes" recolhido no celular) | Must | Resolve a principal dor do layout atual: o instrumento enterrado abaixo de várias dobras de controles. |
| RF-03 (Braço horizontal com foco automático na região ativa e toque) | Must | Torna o braço de 19 casas realmente usável em telas de 360–430 px sem caçar casas manualmente. |
| RF-04 (Seletores de tonalidade e graus ergonômicos para toque) | Must | Evita toques errados ao trocar tom ou montar progressões com uma mão livre. |
| RF-05 (Barra rápida fixa de áudio no celular e acesso consistente no desktop) | Must | Essencial para guitarristas pararem, ouvirem, ajustarem BPM ou ligarem o Pad rapidamente durante o treino. |
| RF-06 (Redesign da aba Pentatônica preservando todas as funções) | Must | Mantém 100% da profundidade pedagógica da Aba 1 com leitura mais limpa. |
| RF-07 (Redesign das abas Matrizes/Tríades e Worship + diagramas adaptados ao tema) | Must | Garante legibilidade dos diagramas verticais, comparação A → B e conforto visual em ambiente escuro. |
| RF-08 (Fluxo em etapas recolhível no Montador de Cifra) | Must | Evita que a caixa de texto da cifra ocupe metade da tela enquanto o músico toca a música. |
| RF-09 (Sistema visual Estúdio Moderno / Luthiaria Sóbria dark/light) | Must | Torna o site agradável, coeso e confortável para longas sessões de estudo ou ensaio. |
| RF-10 (Evolução progressiva para tablets e computadores) | Should | Garante que a melhoria mobile-first também eleve a qualidade visual e espacial no desktop. |
| Requisito Não Funcional (RNF) de Acessibilidade (`WCAG 2.1` AA, alvos `44 × 44 px`, zoom `200%`) | Must | Base indispensável para usabilidade real em smartphones e ambientes com pouca ou muita luz. |
| RNF de Compatibilidade e Offline (`dist/braco-vivo.html` autônomo) | Must | Preserva o diferencial central do Braço Vivo e evita regressão na publicação estática e uso local. |

## 9. Esclarecimentos

### Sessão 2026-12-10

- **Q:** (L-01 — Controles secundários no celular) Em telas móveis, como você prefere organizar os controles avançados de cada aba (rótulo das bolinhas, Blue Note, Mapa Fantasma, Oitava, variações de voicing e filtros de shape)?
  **R:** Opção a — Recolhidos por padrão em um botão **"Ajustes"** (painel expansível), deixando visíveis de imediato apenas Tom, Modo/Visão principal e o Instrumento.
- **Q:** (L-02 — Diagramas verticais no tema escuro) Hoje os diagramas verticais de acordes usam fundo branco brilhante mesmo no tema escuro. Como eles devem se comportar no novo layout?
  **R:** Opção a — Adaptados ao tema escuro (fundo grafite/escuro suave com alto contraste `>= 4,5:1`, sem ofuscar em palco ou igreja).
- **Q:** (L-03 — Controles rápidos de áudio no celular) Onde devem ficar os controles de áudio (`Ouvir`, `Parar`, `BPM`, `Mudo` e o botão `Pad` no Estúdio Worship) em smartphones?
  **R:** Opção a — Em uma barra compacta fixa logo acima da navegação inferior, acessível com o polegar de qualquer ponto da rolagem.
- **Q:** (Direção estética do estúdio) Qual personalidade visual combina mais com o novo **Braço Vivo**?
  **R:** Opção a — **Estúdio Moderno / Luthiaria Sóbria**: grafite/carvão quente no escuro, papel marfim suave no claro, braço com madeira refinada e acentos equilibrados sem brilho neon excessivo.

## 10. Lacunas

Nenhuma lacuna em aberto. Todas as dúvidas iniciais (`L-01`, `L-02`, `L-03`) e a direção estética foram esclarecidas na sessão de `2026-12-10`.

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-requirements` | reversa |
| 2026-12-10 | Esclarecimentos integrados (`L-01`, `L-02`, `L-03` e direção estética Luthiaria Sóbria) via `/reversa-clarify` | reversa |
