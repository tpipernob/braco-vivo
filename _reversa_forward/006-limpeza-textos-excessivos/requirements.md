# Requirements: Remoção de Textos Excessivos e Técnicos da Interface

> Identificador: `006-limpeza-textos-excessivos`
> Data: `2026-12-10`
> Pasta da extração reversa: `_reversa_sdd/`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA / DÚVIDA

## 1. Resumo executivo

Esta entrega remove textos excessivos da interface pública do **Braço Vivo — Estúdio Interativo de Guitarra** para guitarristas em computadores, tablets e smartphones: retira o trecho técnico `"• Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones."` do rodapé (mantendo a assinatura enxuta `Braço Vivo — Estúdio Interativo de Guitarra`) e remove os 4 parágrafos descritivos `.stage-desc` abaixo do título de cada aba. Ficam preservados o subtítulo do cabeçalho (`Estúdio Interativo de Guitarra`), todas as dicas instrucionais internas das abas, as funcionalidades musicais e sonoras, o pacote de ícones/favicons e o funcionamento 100% offline do artefato único `dist/braco-vivo.html`.

## 2. Contexto a partir do legado

| Fonte | Trecho relevante | Confidência |
|---|---|---|
| `_reversa_sdd/soul.md#3-decisoes-fundadoras` | Registra que o texto `"Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones"` surgiu originalmente no rodapé do monólito histórico como descrição técnica de distribuição (decisão fundadora D1). | 🟢 |
| `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | Descreve a camada de apresentação com a barra de navegação principal, as 4 abas do estúdio (`Pentatônica`, `Matrizes CAGED & Tríades` — organização do braço da guitarra em 5 formatos móveis: C, A, G, E e D —, `Worship Studio` e `Montador de Cifra`) e o rodapé da página. | 🟢 |
| `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` | Estabelece as regras musicais das 4 abas (`RN-01`–`RN-15`) e a persistência visual do tema claro/escuro que devem permanecer 100% preservadas. | 🟢 |
| `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#resumo-da-entrega` | Consolida a identidade pública **Braço Vivo — Estúdio Interativo de Guitarra**, o artefato único offline `dist/braco-vivo.html` e a suíte automatizada de auditoria de marca e rodapé. | 🟢 |
| `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega` | Define a arquitetura voltada primeiro para dispositivos móveis (`mobile-first`) com hierarquia "palco primeiro", `0` pixels (px) de transbordamento horizontal e estética **Estúdio Moderno / Luthiaria Sóbria** nos temas escuro e claro. | 🟢 |
| `_reversa_sdd/addenda/005-icone-e-favicon.md#resumo-da-entrega` | Consolida o ícone oficial em medalhão escuro, o pacote completo de favicons (ícones de aba e atalho móvel) embutidos offline e os `31` testes automatizados em 5 suítes. | 🟢 |

## 3. Personas e cenários de uso

| Persona | Objetivo | Cenário-chave |
|---|---|---|
| Guitarrista em smartphone ou tablet | Visualizar o palco musical (braço da guitarra, diagramas e controles de estudo) sem jargão técnico de infraestrutura nem parágrafos introdutórios ocupando espaço vertical no topo de cada aba. | O músico abre qualquer uma das 4 abas, vê o título da aba e entra direto nos controles musicais; ao chegar ao fim da página, vê apenas a assinatura limpa `Braço Vivo — Estúdio Interativo de Guitarra`. |
| Guitarrista em computador | Navegar entre as 4 abas com interface objetiva, mantendo os apoios de uso (como indicação de arraste no braço, dica de cordas abafadas e readouts ao toque) sem blocos descritivos redundantes. | O músico alterna entre Pentatônica, Acordes, Worship e Cifra CAGED com menor densidade textual nos cabeçalhos das abas e mantém todas as dicas interativas intactas. |
| Mantenedor do produto | Garantir por testes automatizados que o texto técnico removido e os 4 parágrafos `.stage-desc` não retornem e que os textos mantidos permaneçam íntegros. | O mantenedor executa a rotina local completa de verificação e confirma `100%` dos testes aprovados, `0` ocorrências dos trechos removidos e preservação da assinatura enxuta do rodapé. |

## 4. Regras de negócio novas ou alteradas

1. **RN-01 — Rodapé enxuto sem jargão técnico de infraestrutura:** O rodapé (`<footer>`) do aplicativo deve exibir exclusivamente a assinatura `Braço Vivo — Estúdio Interativo de Guitarra`, removendo completamente `"• Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones."`. 🟢
   - Origem no legado: `_reversa_sdd/soul.md#3-decisoes-fundadoras` (D1), `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#resumo-da-entrega` e Sessão de Esclarecimentos 2026-12-10 (Q1)
   - Tipo: alterada
2. **RN-02 — Remoção seletiva dos 4 parágrafos descritivos `.stage-desc` com preservação dos demais textos:** Os 4 parágrafos descritivos introdutórios abaixo do título de cada aba (`.stage-desc`) devem ser removidos; o subtítulo do cabeçalho (`Estúdio Interativo de Guitarra`) e todos os 4 grupos de dicas instrucionais internas (`"• Arraste para explorar"`, `"Mute (X) sempre visível"`, instruções de montagem de sequência nas Abas 2 e 3 e readouts de toque nas 4 abas) devem permanecer intactos. 🟢
   - Origem no legado: `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega` e Sessão de Esclarecimentos 2026-12-10 (Q2, Q3)
   - Tipo: alterada
3. **RN-03 — Preservação de funcionalidades, acessibilidade e contrato offline:** A remoção dos textos excessivos não pode alterar a autonomia 100% offline do artefato único `dist/braco-vivo.html`, o pacote de `3` ícones/favicons embutidos, os rótulos acessíveis para leitores de tela, as regras musicais das 4 abas, a migração do tema (`braco_vivo_theme` e `pentatonica_theme`), o layout `mobile-first` (`0` px de transbordamento horizontal) nem os `28` arquivos históricos em `archive/`. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas`, `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega` e `_reversa_sdd/addenda/005-icone-e-favicon.md#resumo-da-entrega`
   - Tipo: nova

## 5. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de aceite | Confidência |
|---|---|---|---|---|
| RF-01 | Remover da interface visível (`index.html` e `dist/braco-vivo.html`) o texto técnico excessivo `"• Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones."`. | Must | Tanto `index.html` quanto `dist/braco-vivo.html` apresentam `0` ocorrências de `"Arquivo autônomo HTML5 + Web Audio API"` e `0` ocorrências de `"Funciona offline em computadores, tablets e smartphones"`. | 🟢 |
| RF-02 | Manter no elemento `<footer>` exclusivamente a assinatura enxuta `Braço Vivo — Estúdio Interativo de Guitarra`, preservando espaçamento inferior limpo em desktop e sem sobreposição com a barra fixa inferior em smartphones (`< 768` px). | Must | O conteúdo textual normalizado de `<footer>` em `index.html` e `dist/braco-vivo.html` é exatamente `"Braço Vivo — Estúdio Interativo de Guitarra"`, com `0` px de transbordamento horizontal nos temas escuro e claro. | 🟢 |
| RF-03 | Remover os 4 parágrafos descritivos `.stage-desc` abaixo do título de cada aba (`#viewPenta`, `#viewChords`, `#viewWorship`, `#viewCifra`) e preservar intactos o subtítulo do cabeçalho (`.nav-brand-tagline`) e todas as dicas instrucionais internas das abas (`"• Arraste para explorar"`, `#mcMuteHint`, instruções de progressão nas Abas 2 e 3 e os 4 readouts de toque). | Must | O documento contém `0` elementos `<p class="stage-desc">`, mantém `<span class="nav-brand-tagline">Estúdio Interativo de Guitarra</span>`, preserva os 4 grupos de dicas instrucionais internas e exibe os cabeçalhos das 4 abas alinhados sem espaço morto excessivo nos temas escuro e claro. | 🟢 |
| RF-04 | Atualizar e estender a suíte automatizada de testes para assegurar a ausência do texto técnico do rodapé e dos 4 parágrafos `.stage-desc`, a exatidão da assinatura enxuta do rodapé e a preservação dos textos mantidos e do pacote offline. | Must | A rotina local de verificação (checagem estática de tipos, empacotamento único e testes automatizados) encerra com código de saída `0`, confirmando `0` ocorrências dos textos removidos em `index.html` e `dist/braco-vivo.html`, `0` requisições externas, `0` erros de console e integridade dos `28` arquivos em `archive/`. | 🟢 |

## 6. Requisitos Não Funcionais

| Tipo | Requisito | Evidência ou justificativa | Confidência |
|---|---|---|---|
| Ergonomia Visual e Responsividade (RNF-01) | A remoção dos textos deve preservar `0` px de transbordamento horizontal em viewports de `360 × 740` px a `1280 × 800` px nos temas escuro (`#111214`) e claro (`#f5f2eb`), mantendo alinhamento limpo dos cabeçalhos das 4 abas sem lacunas verticais desnecessárias. | Mantém os critérios ergonômicos validados em `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega`. | 🟢 |
| Acessibilidade (RNF-02) | Os rótulos semânticos e atributos de acessibilidade dos controles interativos (abas, botões de áudio, alternância de tema e diagramas do braço) devem permanecer `100%` preservados após a limpeza textual. | Garante navegabilidade por teclado e leitores de tela sem regressão. | 🟢 |
| Portabilidade Offline (RNF-03) | Embora o texto mencionando funcionamento offline seja retirado da tela, o artefato único `dist/braco-vivo.html` deve continuar executando 100% offline via protocolo local `file://`, com `0` chamadas externas de rede e os `3` ícones embutidos intactos. | Preserva a decisão fundadora D1 em `_reversa_sdd/soul.md#3-decisoes-fundadoras` e o contrato consolidado em `_reversa_sdd/addenda/005-icone-e-favicon.md`. | 🟢 |
| Concorrência, Retentativa e Estados Iniciais (RNF-04) | Como a alteração atua sobre marcação estática local sem chamadas de rede, não se aplicam retentativas ou timeouts remotos; a inicialização das 4 abas no estado inicial (armazenamento local vazio ou preenchido) deve permanecer livre de exceções e sem referências quebradas aos parágrafos `.stage-desc` removidos. | Previne falhas de referência nula na inicialização dos módulos descritos em `_reversa_sdd/code-analysis.md`. | 🟢 |
| Integridade de Histórico (RNF-05) | Os `28` arquivos históricos em `archive/` e as especificações das entregas anteriores (`001` a `005`) devem permanecer `100%` inalterados. | Garante rastreabilidade histórica contínua estabelecida desde `_reversa_sdd/addenda/002-modularizacao-e-git.md#resumo-da-entrega`. | 🟢 |

## 7. Critérios de Aceitação

```gherkin
Cenário: Rodapé exibe apenas a assinatura enxuta Braço Vivo sem jargão técnico (RF-01, RF-02, RNF-03)
  Dado que o aplicativo foi empacotado em dist/braco-vivo.html após a limpeza textual
  Quando o guitarrista abre a aplicação em ambiente local ou via protocolo file:// e observa o rodapé
  Então o rodapé exibe exatamente "Braço Vivo — Estúdio Interativo de Guitarra", apresenta 0 ocorrências de "Arquivo autônomo HTML5 + Web Audio API" e 0 ocorrências de "Funciona offline em computadores, tablets e smartphones", mantendo funcionamento 100% offline

Cenário: Remoção dos 4 parágrafos descritivos das abas com preservação do cabeçalho e das dicas internas (RF-03, RNF-01, RNF-02)
  Dado que os 4 parágrafos .stage-desc foram removidos conforme decisão 2b e os demais textos mantidos conforme 2b e 3a
  Quando o usuário navega pelas 4 abas nos temas escuro e claro nas larguras mobile (390 px) e desktop (1280 px)
  Então existem 0 elementos .stage-desc na página, o cabeçalho mantém "Estúdio Interativo de Guitarra", as dicas internas ("• Arraste para explorar", "Mute (X) sempre visível", instruções de progressão e readouts de toque) permanecem intactas e o transbordamento horizontal é 0 px

Cenário: Validação automatizada impedindo retorno dos textos removidos e preservando o pacote offline (RF-04, RNF-03, RNF-05)
  Dado que a suíte automatizada inclui verificações para o rodapé enxuto, ausência de .stage-desc e integridade do artefato offline
  Quando o mantenedor executa a rotina local completa de verificação
  Então a verificação termina com código de saída 0, 100% dos testes aprovados, 0 arquivos extras em dist/ e 28 arquivos preservados em archive/

Cenário: Detecção de regressão caso o texto técnico ou parágrafos .stage-desc voltem à interface (RF-01, RF-03, RF-04 — caso negativo)
  Dado que a suíte automatizada audita index.html e dist/braco-vivo.html
  Quando a frase "Arquivo autônomo HTML5 + Web Audio API", a frase "Funciona offline em computadores, tablets e smartphones" ou um parágrafo .stage-desc é reintroduzido no documento
  Então a execução dos testes falha com código de saída diferente de zero apontando a reintrodução indevida do texto

Cenário: Inicialização segura sem exceções após a remoção dos parágrafos .stage-desc (RF-03, RNF-04 — caso negativo)
  Dado que os 4 elementos .stage-desc não existem mais no documento
  Quando a aplicação inicializa sem preferência salva no armazenamento local e o usuário alterna entre as 4 abas e os temas escuro/claro
  Então nenhum módulo lança exceção de elemento nulo no console e todas as funcionalidades musicais e sonoras operam normalmente
```

## 8. Prioridade MoSCoW

| Item | MoSCoW (Must, Should, Could, Won't) | Justificativa |
|---|---|---|
| RF-01 | Must | Remoção explícita do trecho técnico `"Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones."` solicitada diretamente pelo usuário. |
| RF-02 | Must | Escopo confirmado em Q1 (`1a`): manter apenas a assinatura enxuta `Braço Vivo — Estúdio Interativo de Guitarra` no rodapé. |
| RF-03 | Must | Escopo confirmado em Q2 (`2b`) e Q3 (`3a`): remover os 4 parágrafos `.stage-desc` e preservar o subtítulo do cabeçalho e todas as dicas instrucionais internas. |
| RF-04 | Must | Garante que a suíte automatizada valide os contratos atualizados e impeça o retorno dos textos removidos. |
| RNF-01 | Must | Preserva `0` px de transbordamento e alinhamento limpo após a remoção dos 4 parágrafos. |
| RNF-02 | Must | Protege rótulos acessíveis enquanto limpa textos visuais redundantes. |
| RNF-03 | Must | Mantém intacto o funcionamento 100% offline apesar da remoção do texto que o anunciava. |
| RNF-04 | Must | Garante inicialização segura das 4 abas sem exceção de referência nula. |
| RNF-05 | Must | Protege os `28` arquivos históricos e as entregas anteriores (`001`–`005`). |

## 9. Esclarecimentos

### Sessão 2026-12-10

- **Q:** No rodapé (`<footer>`), após retirar `"• Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones."`, o que você prefere?
  **R:** Opção **1a** — Manter assinatura enxuta: deixar apenas `Braço Vivo — Estúdio Interativo de Guitarra` no rodapé.
- **Q:** O que fazer com os 5 textos descritivos de apresentação (subtítulo `.nav-brand-tagline` no cabeçalho e os 4 parágrafos `.stage-desc` abaixo do título de cada aba)?
  **R:** Opção **2b** — Remover os 4 parágrafos `.stage-desc` das abas e manter `"• Estúdio Interativo de Guitarra"` no cabeçalho.
- **Q:** Algum dos 4 grupos de dicas instrucionais internas nas abas (`"• Arraste para explorar"`, `"Mute (X) sempre visível"`, instruções de sequência nas Abas 2 e 3, e readouts de toque nas 4 abas) deve ser retirado?
  **R:** Opção **3a** — Manter todos como apoio de uso, sem mexer nessas dicas internas.

## 10. Lacunas

Nenhuma lacuna em aberto após a Sessão de Esclarecimentos 2026-12-10 (`1a`, `2b`, `3a`).

## 11. Histórico de alterações

| Data | Alteração | Autor |
|---|---|---|
| 2026-12-10 | Versão inicial gerada por `/reversa-requirements` | reversa |
| 2026-12-10 | Integração da Sessão de Esclarecimentos 2026-12-10 (`1a`, `2b`, `3a`) via `/reversa-clarify`; 3 dúvidas resolvidas, `0` pendentes | reversa |
