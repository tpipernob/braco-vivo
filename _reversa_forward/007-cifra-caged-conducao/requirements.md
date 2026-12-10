# Requirements: Melhoria do Posicionamento CAGED e Condução na Aba de Cifras

> Identificador: `007-cifra-caged-conducao`
> Data: `2026-12-10`
> Pasta da extração reversa: `_reversa_sdd/`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA / DÚVIDA

## 1. Resumo executivo

Esta funcionalidade redesenha a experiência e a utilidade musical do controle hoje rotulado como "Filtro de Shape CAGED & Visualização" (com a opção "Auto (Condução)") na aba de cifras do Braço Vivo, voltada a guitarristas que estudam e executam progressões no braço da guitarra. O recurso separa posicionamento no braço de opções de visualização, traz o posicionamento CAGED diretamente para a faixa principal da aba, permite condução automática por menor deslocamento em três regiões práticas do braço (Início/Aberto, Meio e Agudo), habilita a troca individual de formato por acorde com retorno rápido ao automático e explica claramente cada decisão musical exibida.

## 2. Contexto a partir do legado

| Fonte | Trecho relevante | Confidência |
|-------|------------------|-------------|
| `_reversa_sdd/domain.md#1-glossario-de-dominio` | Define o Sistema CAGED (5 regiões/formatos móveis C, A, G, E e D usados como eixo comum do estúdio) e o Voice-Leading Automático (escolha do formato com menor salto médio de casas na aba de cifras). | 🟢 |
| `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` | Estabelece afinação padrão de 6 cordas e braço de 19 casas (`RN-01`), persistência visual apenas de tema (`RN-03`), parser de cifras em português (`RN-13`), adaptação por estilo (`RN-14`) e regra de baixo invertido (`RN-15`). | 🟢 |
| `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` | Documenta os 60 formatos verificados com abertura de até 4 casas (`RN-04`), a adaptação estilística (`RN-05`), a injeção de baixo invertido (`RN-06`), o critério atual do modo automático iniciado próximo à casa 2,5 (`RN-07`) e a exibição fixa de cordas abafadas (`RN-08`). | 🟢 |
| `_reversa_sdd/montador-cifra/design.md#fluxo-principal` | Detalha a resolução de acordes da cifra entre modo automático por menor deslocamento e modo fixo em um formato CAGED, além da atualização dos cartões, detalhe, grade e tablatura. | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-5-montador-cifra` | Confirma que a aba de cifras agrupa seleção de formato CAGED, modo de visualização e remoção de repetições, e que o modo automático escolhe o formato de menor salto a partir de uma referência fixa inicial perto das casas iniciais. | 🟢 |
| `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | Registra a operação 100% offline no navegador sem serviços externos, atualizada pelos adendos vigentes `002` (modularização), `003` (identidade Braço Vivo), `004` (redesign voltado a celular), `005` (ícones offline) e `006` (interface limpa sem textos técnicos excessivos). | 🟢 |
| `_reversa_sdd/addenda/004-redesign-mobile-first.md#impacto-por-artefato-da-extracao` | Estabelece a hierarquia "palco primeiro" com controles secundários recolhidos em "Ajustes" no celular, alvos mínimos de toque de 44 × 44 pixels e ausência de transbordamento horizontal (`0 px`). | 🟢 |
| `_reversa_sdd/addenda/006-limpeza-textos-excessivos.md#impacto-por-artefato-da-extracao` | Define a diretriz de manter a interface livre de jargão técnico excessivo e parágrafos introdutórios supérfluos, preservando dicas práticas e objetivas dentro das abas. | 🟢 |

## 3. Personas e cenários de uso

| Persona | Objetivo | Cenário-chave |
|---------|----------|---------------|
| Guitarrista de banda ou igreja (nível iniciante a intermediário) | Tocar uma música cifrada de forma confortável em uma região específica do braço sem dar grandes saltos de mão. | O músico cola uma cifra, seleciona a condução automática na região média (casas 5–8) diretamente na faixa principal e visualiza cada acorde com explicação clara do porquê daquele formato. |
| Guitarrista estudante do Sistema CAGED (nível intermediário) | Praticar a conexão entre os 5 formatos móveis (C, A, G, E e D), treinar um formato fixo ou experimentar um formato alternativo em um acorde pontual. | O músico alterna entre tocar na mesma região e treinar um único formato CAGED fixo, ou troca o formato apenas de um acorde específico no palco de detalhes vendo a faixa de casas de cada opção. |
| Guitarrista em ensaio no celular ou tablet | Conferir rapidamente como montar os acordes da cifra em tela pequena, alternando entre ver um acorde por vez ou todos lado a lado. | O músico ajusta o posicionamento no braço diretamente na faixa principal da aba e usa o painel "Ajustes" exclusivamente para alterar visualização (destaque com braço, todos lado a lado, sem repetição) e opções de rótulo ou áudio. |

## 4. Regras de negócio novas ou alteradas

1. **RN-01 — Separação conceitual entre posicionamento harmônico e layout de tela:** A aba de cifras deve tratar o posicionamento dos acordes no braço (como o Sistema CAGED — os cinco formatos móveis C, A, G, E e D — distribui os acordes na guitarra) e o modo de visualização da tela (acorde em destaque com braço, grade lado a lado e filtro de acordes sem repetição) como dois controles independentes: o posicionamento CAGED permanece visível na faixa principal da aba (logo abaixo de Estilo Musical), enquanto as opções de visualização permanecem em bloco próprio dentro do painel recolhível "Ajustes". 🟢
   - Origem no legado: `_reversa_sdd/montador-cifra/requirements.md#requisitos-funcionais` (`RF-03`, `RF-04`) e `_reversa_sdd/addenda/004-redesign-mobile-first.md`
   - Tipo: alterada

2. **RN-02 — Distinção explícita entre tocar com menor deslocamento por região e treinar formato fixo:** O controle de posicionamento CAGED deve comunicar claramente ao guitarrista os dois objetivos musicais distintos: (a) **Menor salto (Mesma região)** — o sistema combina os 5 formatos CAGED para reduzir o deslocamento da mão dentro da região do braço escolhida pelo músico entre 3 opções: **Início / Aberto (casas 1–4)**, **Meio do braço (casas 5–8)** e **Agudo (casas 9–12)**; e (b) **Treinar formato único fixo** — todos os acordes da cifra são montados no mesmo formato escolhido (`C`, `A`, `G`, `E` ou `D`) para memorização daquele desenho ao longo do braço. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#1-glossario-de-dominio` e `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-07`)
   - Tipo: alterada

3. **RN-03 — Transparência da decisão musical por acorde:** Para cada acorde exibido na cifra, o sistema deve explicar em linguagem acessível de guitarrista por que aquele formato CAGED e aquela região de casas foram escolhidos — diferenciando escolha automática por proximidade (com indicação da variação aproximada de casas frente ao acorde anterior), escolha manual pontual naquele acorde ou formato fixo global de treino — preservando o limite ergonômico de abertura máxima de até 4 casas e todas as regras de estilo musical e baixo invertido. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-14`, `RN-15`) e `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-04`, `RN-05`, `RN-06`, `RN-07`)
   - Tipo: nova

4. **RN-04 — Preservação das regras musicais, acessibilidade móvel e diretriz de texto enxuto:** Todas as melhorias de linguagem, rótulos e recursos de posicionamento CAGED devem manter intactos os 60 formatos CAGED verificados, a afinação padrão de 6 cordas em 19 casas, a exibição permanente de cordas abafadas, a operação 100% offline sem requisições externas, os alvos mínimos de toque de 44 × 44 pixels e textos concisos livres de jargão técnico de programação. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-01`, `RN-13`, `RN-14`, `RN-15`), `_reversa_sdd/addenda/004-redesign-mobile-first.md` e `_reversa_sdd/addenda/006-limpeza-textos-excessivos.md`
   - Tipo: alterada

5. **RN-05 — Condução por região alvo e personalização pontual por acorde:** No modo de menor salto, a escolha do formato de cada acorde deve manter as notas dentro das casas 0 a 19, priorizar a região alvo selecionada (com preferência por cordas soltas exclusivamente na região **Início / Aberto (casas 1–4)** e penalização de saltos grandes entre acordes consecutivos) e permitir que o guitarrista substitua manualmente o formato CAGED de qualquer acorde individual na cifra; substituições individuais devem atualizar diagrama, braço, cartão, tablatura e áudio daquele passo, oferecer restauração rápida para o automático e ser descartadas de forma previsível ao alterar o texto da cifra, alternar "Sem Repetição" ou escolher um novo modo global de posicionamento. 🟢
   - Origem no legado: `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-07`)
   - Tipo: nova

## 5. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de aceite | Confidência |
|----|-----------|------------|--------------------|-------------|
| RF-01 | Separar o antigo bloco único "Filtro de Shape CAGED & Visualização" em dois grupos de controles distintos e autodescritivos na aba de cifras: o controle de posicionamento no braço (CAGED) promovido para a faixa principal (logo abaixo de Estilo Musical) e o controle de visualização da cifra (*Destaque + Braço*, *Todos Lado a Lado*, *Sem Repetição*) isolado em bloco próprio dentro do painel recolhível "Ajustes". | Must | O bloco de posicionamento CAGED aparece visível na faixa principal da aba sem exigir abrir "Ajustes", enquanto "Ajustes" exibe um bloco independente de visualização; alternar entre "Destaque + Braço", "Todos Lado a Lado" ou "Sem Repetição" nunca altera o posicionamento CAGED ativo, e vice-versa. | 🟢 |
| RF-02 | Substituir o rótulo obscuro "Auto (Condução)" e a apresentação plana dos botões por nomenclatura intuitiva para guitarristas, diferenciando o modo **Menor salto (Mesma região)** do treino de **Formato fixo (`C`, `A`, `G`, `E`, `D`)** e exibindo uma legenda dinâmica imediata (1 a 2 linhas curtas) explicando o objetivo musical prático da opção selecionada. | Must | Ao alternar entre o modo de menor salto, suas 3 regiões ou qualquer um dos 5 formatos fixos (`C`, `A`, `G`, `E`, `D`), a legenda dinâmica atualiza instantaneamente descrevendo em português claro o efeito prático na mão do guitarrista. | 🟢 |
| RF-03 | Exibir, no painel do acorde selecionado e no resumo da progressão/tablatura, o motivo objetivo da escolha daquele formato CAGED e o contexto de condução da mão (região escolhida e variação aproximada de casas em relação ao acorde anterior no modo automático, indicação de ajuste manual quando personalizado ou indicação de formato fixo de estudo), sem códigos internos crus sem explicação. | Must | Em uma cifra com 2 ou mais acordes, ao inspecionar o primeiro acorde o painel informa a posição inicial na região; nos acordes seguintes no modo automático, informa o formato escolhido, a faixa de casas e o deslocamento aproximado frente ao acorde anterior; quando ajustado manualmente, sinaliza escolha manual; no modo fixo, indica que o acorde está travado naquele formato para treino. | 🟢 |
| RF-04 | Oferecer seletor de 3 regiões do braço quando o modo **Menor salto (Mesma região)** estiver ativo: **Início / Aberto (casas 1–4)** (padrão), **Meio do braço (casas 5–8)** e **Agudo (casas 9–12)**, concentrando a condução automática dos acordes da cifra na região escolhida. | Must | Selecionar cada uma das 3 regiões recalcula os voicings da cifra dentro das casas 0 a 19 mantendo abertura máxima de até 4 casas por acorde, com a média de casas deslocando-se coerentemente para a região escolhida (início com cordas soltas quando aplicável, meio próximo às casas 5–8 e agudo próximo às casas 9–12). | 🟢 |
| RF-05 | Permitir ao guitarrista trocar o formato CAGED (`C`, `A`, `G`, `E`, `D`) exclusivamente do acorde selecionado no palco de detalhes, exibindo em cada opção a faixa de casas correspondente (ex.: `G · c.1–3`), atualizando imediatamente diagrama, braço, cartão, tablatura e áudio daquele passo, e oferecendo botão rápido para restaurar o formato automático. | Must | Ao selecionar um acorde no trilho e clicar em um formato alternativo no seletor individual, apenas aquele acorde altera seu formato em todos os visuais (diagrama vertical, braço horizontal, cartão, grade e tablatura) e na reprodução sonora, recebendo sinalização discreta de escolha manual; clicar em "Voltar ao automático" restaura a escolha calculada sem afetar o restante da cifra. | 🟢 |
| RF-06 | Garantir que os novos controles na faixa principal, no palco de detalhes e em "Ajustes" respeitem a ergonomia mobile-first e a coerência visual nos temas escuro e claro, mantendo a faixa principal compacta e legível em telas a partir de 360 pixels. | Must | O guitarrista identifica e opera o modo de posicionamento, a região ativa e o seletor individual do acorde em smartphones (`>= 360 px`) e desktop sem transbordamento horizontal (`0 px`), com área clicável mínima de 44 × 44 pixels nos controles interativos e leitura contrastada nos temas claro e escuro. | 🟢 |

## 6. Requisitos Não Funcionais

| Tipo | Requisito | Evidência ou justificativa | Confidência |
|------|-----------|----------------------------|-------------|
| Desempenho | A troca de modo de posicionamento CAGED, região do braço ou formato individual de acorde deve recalcular e atualizar os diagramas, o braço horizontal e a tablatura em menos de 100 milissegundos para cifras de até 64 acordes. | Experiência de estudo musical exige retorno visual imediato ao toque, mantendo execução 100% local no navegador (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`). | 🟢 |
| Usabilidade e Acessibilidade | Todos os controles novos ou renomeados devem possuir área mínima de toque de 44 × 44 pixels em smartphones (`< 768 px`), contraste adequado nos temas escuro e claro, estado ativo sinalizado semanticamente para leitores de tela e `0 px` de rolagem horizontal indesejada em larguras a partir de 360 pixels. | Continuidade obrigatória do padrão mobile-first validado em `_reversa_sdd/addenda/004-redesign-mobile-first.md`. | 🟢 |
| Clareza de Linguagem | Os textos explicativos do posicionamento CAGED devem usar vocabulário musical natural em português do Brasil (PT-BR), com no máximo 2 frases curtas por legenda, sem termos técnicos de engenharia de software ou jargões musicais sem contexto. | Alinhamento com a diretriz de interface limpa estabelecida em `_reversa_sdd/addenda/006-limpeza-textos-excessivos.md`. | 🟢 |
| Portabilidade Offline e Confiabilidade | A aba de cifras deve continuar operando 100% offline em arquivo único sem requisições externas (`0` chamadas de rede) e isolar qualquer falha inesperada de montagem em mensagem de aviso visível ao usuário sem travar a tela. | Continuidade de `_reversa_sdd/architecture.md#3-integracoes-externas` e `_reversa_sdd/montador-cifra/requirements.md#requisitos-nao-funcionais`. | 🟢 |

## 7. Critérios de Aceitação

```gherkin
Cenário: Separação clara entre posicionamento CAGED na faixa principal e visualização em Ajustes (RF-01)
  Dado que o guitarrista acessa a aba de cifras com uma progressão carregada
  Quando ele observa a faixa principal da aba e abre o painel "Ajustes" para alternar para "Todos Lado a Lado" e ativar "Sem Repetição"
  Então o controle de posicionamento no braço (CAGED) está diretamente visível abaixo de "Estilo Musical" na faixa principal
  E o painel "Ajustes" exibe um bloco próprio de "Visualização" sem misturar opções de shape CAGED
  E alternar o modo de visualização preserva o modo de posicionamento CAGED ativo

Cenário: Legenda imediata explica modo de menor salto, regiões e treino de formato fixo (RF-02)
  Dado que o guitarrista está na aba de cifras com acordes identificados
  Quando ele seleciona o modo de menor salto e depois alterna para um formato fixo como "Shape A"
  Então uma legenda curta e imediata ao lado ou abaixo do controle explica que o modo de menor salto combina os formatos CAGED mais próximos na região escolhida para evitar grandes deslocamentos da mão
  E ao selecionar "Shape A" a legenda muda imediatamente para explicar que todos os acordes da cifra passam a usar o formato A para treino desse desenho ao longo do braço

Cenário: Explicação clara da condução no detalhe do acorde e na tablatura (RF-03)
  Dado que o guitarrista tem a cifra "G D/F# Em7 C" montada no modo de menor salto na região inicial
  Quando ele seleciona o segundo acorde ("D/F#") no trilho de acordes
  Então o painel de detalhes informa o formato CAGED aplicado, a faixa de casas e a variação aproximada de casas em relação ao acorde anterior ("G")
  E o resumo da tablatura reflete de forma clara o modo e a região ativos sem códigos internos crus sem explicação

Cenário: Seleção das 3 regiões do braço na condução automática (RF-04)
  Dado que o guitarrista está com a cifra "G D/F# Em7 C" no modo "Menor salto (Mesma região)"
  Quando ele alterna a região do braço de "Início / Aberto (casas 1–4)" para "Meio do braço (casas 5–8)" e depois para "Agudo (casas 9–12)"
  Então os acordes da cifra são recalculados priorizando formatos CAGED concentrados na região selecionada dentro das casas 0 a 19
  E cada acorde mantém abertura de no máximo 4 casas e reprodução sonora fiel às novas posições

Cenário: Troca individual de formato CAGED em um acorde e retorno ao automático (RF-05)
  Dado que o guitarrista está inspecionando o terceiro acorde ("Em7") da cifra no palco de detalhes
  Quando ele escolhe um formato CAGED alternativo no seletor do acorde selecionado (que mostra a faixa de casas de cada opção)
  Então o diagrama vertical, o braço horizontal, o cartão no trilho, a visão em grade, a tablatura e o áudio daquele acorde atualizam imediatamente para o formato escolhido
  E os demais acordes preservam seus formatos anteriores
  E ao acionar "Voltar ao automático" o acorde retorna ao formato calculado pela condução automática

Cenário: Descoberta e ergonomia responsiva em tela móvel e desktop (RF-06)
  Dado que o guitarrista abre a aba de cifras em um smartphone com 360 pixels de largura no tema claro ou escuro
  Quando ele interage com o controle de posicionamento CAGED na faixa principal e com o seletor individual do acorde
  Então todos os rótulos e legendas permanecem legíveis com contraste adequado nos dois temas
  E a página mantém 0 pixels de transbordamento horizontal e área mínima de toque de 44 × 44 pixels

Cenário: Caso negativo — troca global de modo ou edição da cifra limpa ajustes manuais pontuais (RF-05)
  Dado que o guitarrista aplicou um formato manual no segundo acorde da cifra
  Quando ele edita o texto da cifra, alterna "Sem Repetição" ou seleciona um novo modo global de posicionamento
  Então os ajustes manuais pontuais anteriores são limpos de forma previsível sem gerar índices inválidos ou erro de renderização

Cenário: Caso negativo — cifra vazia ou texto sem acordes válidos (RF-02, RF-03, RF-05)
  Dado que o guitarrista limpa o campo de cifra ou digita apenas texto comum sem acordes
  Quando ele alterna entre modo de menor salto, regiões do braço ou formatos fixos
  Então a legenda explicativa do controle continua funcionando normalmente
  E o palco de detalhes exibe estado vazio orientativo sem exibir seletor de acorde inválido, deslocamento inválido ou erro na interface

Cenário: Caso negativo — cifra com apenas um acorde único (RF-03)
  Dado que o guitarrista digita apenas um acorde ("G") na cifra
  Quando o sistema renderiza o detalhe desse acorde no modo de menor salto
  Então o painel explica a posição escolhida na região ativa sem tentar calcular deslocamento em relação a um acorde anterior inexistente
```

## 8. Prioridade MoSCoW

| Item | MoSCoW | Justificativa |
|------|--------|---------------|
| RF-01 | Must | Separar posicionamento CAGED (visível na faixa principal) de visualização (em Ajustes) elimina a ambiguidade estrutural da aba. |
| RF-02 | Must | Trocar "Auto (Condução)" por linguagem direta com legenda imediata resolve diretamente a queixa central do usuário. |
| RF-03 | Must | Mostrar o motivo da escolha e o deslocamento de casas entre acordes torna a condução útil e educativa para o guitarrista. |
| RF-04 | Must | Escolher entre as 3 regiões (casas 1–4, 5–8 e 9–12) entrega o principal ganho prático do Sistema CAGED ao tocar uma cifra (confirmado na Sessão 2026-12-10). |
| RF-05 | Must | Permitir ajustar o formato de um acorde individual com prévia das casas e retorno ao automático dá autonomia musical completa ao guitarrista (confirmado na Sessão 2026-12-10). |
| RF-06 | Must | Garantir clareza visual e ergonomia mobile-first sem regressão assegura boa experiência em celular e desktop. |
| RNF de Usabilidade e Acessibilidade | Must | Preserva o padrão mobile-first (`44 × 44 px`, `0 px` overflow, contraste em ambos os temas). |
| RNF de Clareza de Linguagem | Must | Evita reintroduzir textos técnicos excessivos removidos na entrega anterior (`006`). |
| RNF de Portabilidade Offline e Confiabilidade | Must | Mantém o contrato fundamental do Braço Vivo como estúdio 100% offline em arquivo único. |
| RNF de Desempenho | Should | Recálculo abaixo de 100 milissegundos garante fluidez durante ensaios e comparações rápidas. |

## 9. Esclarecimentos

### Sessão 2026-12-10

- **Q:** No modo automático (tocar na mesma região com menor deslocamento da mão), o guitarrista deve poder escolher em qual região do braço concentrar os acordes?
  **R:** Sim (`1a`) — permitir escolher entre 3 regiões práticas: **Início / Aberto (casas 1–4)**, **Meio do braço (casas 5–8)** e **Agudo (casas 9–12)**, deixando o sistema combinar automaticamente os formatos CAGED mais próximos dentro dessa faixa.
- **Q:** Ao inspecionar um acorde específico da cifra no palco de detalhes, o guitarrista deve poder trocar o formato CAGED (`C`, `A`, `G`, `E`, `D`) apenas daquele acorde?
  **R:** Sim (`2a`) — permitir trocar o formato CAGED só do acorde selecionado (exibindo a faixa de casas de cada opção, ex.: `G · c.1–3`), atualizando diagrama, braço, cartão, tablatura e áudio daquele acorde, com opção rápida de voltar ao automático.
- **Q:** Onde o controle melhorado de Posicionamento no Braço (CAGED) deve ficar na aba de cifras?
  **R:** Diretamente visível na faixa principal da aba de cifras (`3a`), logo abaixo de **Estilo Musical** (sem precisar abrir **Ajustes**), mantendo em **Ajustes** apenas as opções de exibição (*Destaque + Braço*, *Todos Lado a Lado*, *Sem Repetição*) e controles de rótulo/áudio.

## 10. Lacunas

Nenhuma lacuna em aberto após a sessão de esclarecimentos de 2026-12-10.

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-requirements` | reversa |
| 2026-12-10 | Sessão de esclarecimentos (`1a`, `2a`, `3a`) integrada via `/reversa-clarify`; 3 lacunas fechadas | reversa |
