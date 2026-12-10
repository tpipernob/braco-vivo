# Requirements: Criação do Ícone Oficial do Site e Adição no Favicon

> Identificador: `005-icone-e-favicon`
> Data: `2026-12-10`
> Pasta da extração reversa: `_reversa_sdd/`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA / DÚVIDA

## 1. Resumo executivo

Esta entrega cria o ícone oficial do **Braço Vivo — Estúdio Interativo de Guitarra** — evoluindo o selo minimalista de braço e notas em um emblema quadrado arredondado na estética **Estúdio Moderno / Luthiaria Sóbria** — e o adiciona como favicon (ícone exibido na aba, no histórico e nos favoritos do navegador), ícone de atalho móvel e selo sincronizado do cabeçalho para guitarristas em computadores, tablets e smartphones. A funcionalidade resolve a ausência atual de identidade visual na aba do navegador e nos atalhos salvos após a renomeação para **Braço Vivo** e o redesign voltado primeiro para dispositivos móveis (`mobile-first`), preservando o funcionamento 100% offline do artefato único distribuído (`dist/braco-vivo.html`).

## 2. Contexto a partir do legado

| Fonte | Trecho relevante | Confidência |
|---|---|---|
| `_reversa_sdd/soul.md#1-proposito` | Define o sistema como aplicação web interativa e offline para estudo prático de guitarra unificada pelo sistema CAGED (organização do braço da guitarra em 5 formatos móveis: C, A, G, E e D), com foco em clareza visual no braço do instrumento. | 🟢 |
| `_reversa_sdd/soul.md#3-decisoes-fundadoras` | Registra a decisão fundadora D1 (aplicação entregue como artefato único autônomo com `0` dependências externas de rede) e a decisão D2 (diagramas vetoriais sem dependência de ativos hospedados remotamente). | 🟢 |
| `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | Descreve a camada de apresentação em HTML5 (Linguagem de Marcação de Hipertexto versão 5) e SVG (Gráfico Vetorial Escalável), além do núcleo compartilhado de tema (`core-audio-theme`). | 🟢 |
| `_reversa_sdd/architecture.md#3-integracoes-externas` | Confirma que a aplicação possui `0` integrações de rede externas e opera 100% offline no navegador. | 🟢 |
| `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` | Estabelece a persistência exclusivamente visual da preferência de tema claro ou escuro (`RN-03`) e o conjunto de regras musicais das 4 abas que devem permanecer inalteradas. | 🟢 |
| `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` | Confirma execução direta via protocolo local `file://` ou servidor estático, com `0` requisições externas de rede e cobertura por suíte automatizada de testes. | 🟢 |
| `_reversa_sdd/addenda/002-modularizacao-e-git.md#resumo-da-entrega` | Registra a arquitetura modular sob `src/`, o empacotamento em arquivo único offline e o arquivamento integral dos `28` snapshots históricos em `archive/`. | 🟢 |
| `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#resumo-da-entrega` | Consolida a identidade pública **Braço Vivo — Estúdio Interativo de Guitarra**, o selo vetorial exibido no cabeçalho, a chave de tema `braco_vivo_theme` e o artefato único offline `dist/braco-vivo.html`. | 🟢 |
| `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega` | Introduz a estética **Estúdio Moderno / Luthiaria Sóbria** (tema escuro em grafite quente `#111214` / jacarandá `#211b17` com acento de tônica `#e05246` e marfim `#f4f1ea`; tema claro em marfim suave `#f5f2eb` / maple), a sincronização do metadado `theme-color` e os metadados de aplicativo web móvel no documento de entrada. | 🟢 |

## 3. Personas e cenários de uso

| Persona | Objetivo | Cenário-chave |
|---|---|---|
| Guitarrista em computador (múltiplas abas abertas) | Localizar rapidamente a aba do **Braço Vivo** entre diversas abas de estudo, cifras e vídeos abertas simultaneamente. | O músico olha para a barra de abas do navegador e identifica de imediato o medalhão escuro do **Braço Vivo** em tamanho reduzido (`16 × 16` pixels — px) sem precisar ler o título completo. |
| Guitarrista em smartphone ou tablet | Salvar o estúdio nos favoritos ou fixar um atalho na tela inicial do aparelho com visual profissional e reconhecível. | O músico adiciona o **Braço Vivo** à tela inicial do celular e visualiza o ícone oficial em alta resolução (`180 × 180` px) idêntico ao selo exibido no cabeçalho da aplicação. |
| Usuário do artefato único offline (`dist/braco-vivo.html`) | Abrir o arquivo distribuído diretamente do disco sem conexão com a internet mantendo o ícone visível na aba do navegador. | O músico abre `dist/braco-vivo.html` via protocolo local `file://` em modo avião e o navegador exibe o favicon normalmente sem falhas de rede nem erros no console. |
| Desenvolvedor mantenedor | Assegurar por verificação automatizada que o ícone oficial permanece presente, válido e embutido offline a cada nova versão gerada. | O mantenedor executa a rotina local de verificação e confirma que tanto o documento de entrada quanto `dist/braco-vivo.html` declaram o pacote completo de ícones offline sem referências externas. |

## 4. Regras de negócio novas ou alteradas

1. **RN-01 — Identidade única de marca entre ícone oficial, favicon e cabeçalho:** O ícone oficial do **Braço Vivo** evolui o selo minimalista de braço de guitarra (cordas, trastes e nota tônica em vermelho `#e05246`) em um emblema quadrado arredondado na paleta **Estúdio Moderno / Luthiaria Sóbria**, mantendo identidade visual unificada entre o favicon, o ícone de atalho móvel e o selo exibido no cabeçalho do estúdio, com reconhecimento claro desde `16 × 16` px até `512 × 512` px. 🟢
   - Origem no legado: `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#resumo-da-entrega`, `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega` e Sessão de Esclarecimentos 2026-12-10 (Q1)
   - Tipo: alterada
2. **RN-02 — Autocontenção offline do pacote completo de ícones:** O pacote completo de ícones — favicon vetorial principal, alternativa compatível em `32 × 32` px e ícone de atalho móvel em `180 × 180` px — deve funcionar 100% offline tanto no ambiente local quanto no artefato único `dist/braco-vivo.html`, com `0` chamadas externas de rede e sem depender de servidor remoto ou de arquivos soltos fora do arquivo distribuído. 🟢
   - Origem no legado: `_reversa_sdd/architecture.md#3-integracoes-externas`, `_reversa_sdd/soul.md#3-decisoes-fundadoras` (D1), `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#impacto-por-artefato-da-extracao` e Sessão de Esclarecimentos 2026-12-10 (Q2)
   - Tipo: alterada
3. **RN-03 — Medalhão escuro fixo de alto contraste entre temas:** O favicon e o ícone de atalho mantêm aparência fixa em medalhão escuro (fundo em carvão/jacarandá com borda sutil, cordas em marfim e nota tônica em vermelho `#e05246`), garantindo destaque uniforme e contraste mínimo de `4,5:1` nos elementos centrais tanto sobre abas escuras quanto sobre abas claras, sem depender de troca dinâmica de tema do favicon. 🟢
   - Origem no legado: `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega` e Sessão de Esclarecimentos 2026-12-10 (Q3)
   - Tipo: nova
4. **RN-04 — Preservação de funcionalidades existentes e integridade histórica:** A adição do ícone e do favicon não pode alterar as regras musicais das 4 abas, o desligamento automático do Ambient Pad (tapete harmônico contínuo sintetizado na Aba 3) ao sair da Aba 3, a migração retrocompatível do tema (`braco_vivo_theme` e `pentatonica_theme`), o layout `mobile-first` (`0` px de transbordamento horizontal) nem qualquer um dos `28` arquivos históricos em `archive/`. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` e `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega`
   - Tipo: nova

## 5. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de aceite | Confidência |
|---|---|---|---|---|
| RF-01 | Criar o ícone oficial do **Braço Vivo** evoluindo o selo minimalista de braço da guitarra (cordas, trastes e nota tônica em vermelho `#e05246`) em emblema quadrado arredondado na estética **Estúdio Moderno / Luthiaria Sóbria**, e sincronizar o selo exibido no cabeçalho da aplicação com essa mesma identidade visual. | Must | O ícone oficial existe no repositório como ativo gráfico válido, apresenta silhueta, cordas, trastes e tônica distinguíveis sem borramento em `16 × 16` px, `32 × 32` px, `180 × 180` px e `512 × 512` px, e o selo exibido no cabeçalho reflete visualmente a mesma marca unificada nos temas escuro e claro. | 🟢 |
| RF-02 | Configurar o ícone oficial como favicon vetorial principal do documento de entrada (`index.html`) e garantir sua inclusão embutida no artefato único offline `dist/braco-vivo.html`. | Must | O documento de entrada (`index.html`) e o artefato compilado (`dist/braco-vivo.html`) declaram o vínculo de favicon vetorial apontando para o ícone oficial; ao abrir a aplicação no navegador (via servidor local ou via `file://`), a aba exibe o medalhão do **Braço Vivo** sem ícone genérico padrão do navegador e sem erro de carregamento. | 🟢 |
| RF-03 | Fornecer o pacote completo offline de compatibilidade e atalhos móveis: alternativa matricial compatível em `32 × 32` px para navegadores sem suporte a favicon vetorial e ícone de atalho móvel em alta resolução (`180 × 180` px) para fixação na tela inicial de smartphones e tablets, ambos embutidos no artefato único `dist/braco-vivo.html`. | Must | Tanto `index.html` quanto `dist/braco-vivo.html` declaram o favicon vetorial, a alternativa matricial `32 × 32` px e o vínculo de ícone de atalho móvel `180 × 180` px, todos resolvendo localmente sem dependência externa e mantendo o artefato único 100% autocontido. | 🟢 |
| RF-04 | Garantir visibilidade e contraste consistentes do medalhão escuro fixo sobre abas, favoritos e telas iniciais claros e escuros, preservando razão de contraste mínima de `4,5:1` nos elementos centrais do símbolo e mantendo o comportamento do tema da aplicação inalterado. | Must | O medalhão escuro (fundo em carvão/jacarandá com borda sutil, cordas em marfim e nota tônica `#e05246`) mantém contraste mínimo de `4,5:1` nos elementos principais sobre fundos escuros (`#111214`) e claros (`#f5f2eb` / `#ffffff`), sem cintilação ou alteração indevida ao alternar o tema claro/escuro do aplicativo. | 🟢 |
| RF-05 | Estender a cobertura de testes automatizados para validar a presença do pacote completo de ícones (favicon vetorial, alternativa `32 × 32` px e atalho móvel `180 × 180` px) no documento de entrada e em `dist/braco-vivo.html`, a ausência de referências externas, a segurança do conteúdo vetorial e a integridade das suítes já existentes. | Must | A rotina local de verificação (checagem estática de tipos, empacotamento único e testes automatizados) conclui com código de saída `0`, validando os 3 vínculos de ícone em `index.html` e `dist/braco-vivo.html`, `0` requisições externas de rede, `0` marcação executável no ativo vetorial, `0` geração de `dist/pentatonica.html` e `100%` de aprovação nos testes existentes e novos. | 🟢 |

## 6. Requisitos Não Funcionais

| Tipo | Requisito | Evidência ou justificativa | Confidência |
|---|---|---|---|
| Desempenho e Peso (RNF-01) | O pacote completo de ícones embutidos (favicon vetorial, alternativa `32 × 32` px e atalho móvel `180 × 180` px) deve acrescentar no máximo `25` quilobytes (KB) ao tamanho total do artefato único offline `dist/braco-vivo.html` e gerar `0` requisições externas adicionais no carregamento inicial. | Mantém a leveza do artefato único offline entregue em `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega` (`~260` KB) e preserva carregamento instantâneo em dispositivos móveis. | 🟢 |
| Portabilidade Offline (RNF-02) | O favicon, a alternativa matricial e o ícone de atalho móvel devem operar normalmente em execução 100% offline via protocolo local `file://` e sem conexão com a internet, contendo `0` referências a redes de distribuição de conteúdo (CDN) ou domínios externos. | Preserva a decisão fundadora D1 em `_reversa_sdd/soul.md#3-decisoes-fundadoras` e `_reversa_sdd/architecture.md#3-integracoes-externas`. | 🟢 |
| Segurança e Privacidade (RNF-03) | Os ativos gráficos do ícone não devem conter scripts embutidos, manipuladores de eventos, referências a recursos remotos, rastreadores ou coleta de dados do usuário, operando exclusivamente com marcação gráfica estática e segura. | Garante higiene de segurança para arquivos gráficos embutidos em documentos web executados localmente. | 🟢 |
| Compatibilidade e Qualidade Visual (RNF-04) | O ícone deve manter proporção quadrada (`1:1`), nitidez sem distorção entre `16 × 16` px e `512 × 512` px, contraste mínimo de `4,5:1` nos elementos de destaque e `0` erros de console em navegadores modernos ou restritivos. | Alinha a identidade da aba do navegador e dos atalhos ao padrão visual e de acessibilidade definido em `_reversa_sdd/addenda/004-redesign-mobile-first.md#resumo-da-entrega`. | 🟢 |
| Concorrência, Retentativa e Estados Iniciais (RNF-05) | Como o pacote de ícones é estático, fixo e local, não há chamadas de rede, retentativas, timeouts remotos nem mutação dinâmica em tempo de execução; no primeiro carregamento sem preferência salva no armazenamento local e em alternâncias rápidas de tema claro/escuro, o ícone permanece determinístico, idempotente e livre de condição de corrida ou exceções não tratadas. | Confirmado por `_reversa_sdd/architecture.md#3-integracoes-externas`, `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme` e Sessão de Esclarecimentos 2026-12-10 (Q3). | 🟢 |
| Integridade de Histórico (RNF-06) | Os `28` arquivos históricos em `archive/` e as especificações das entregas anteriores (`001` a `004`) devem permanecer `100%` inalterados. | Garante rastreabilidade histórica contínua estabelecida desde `_reversa_sdd/addenda/002-modularizacao-e-git.md#resumo-da-entrega`. | 🟢 |

## 7. Critérios de Aceitação

```gherkin
Cenário: Exibição do ícone oficial como favicon e selo unificado no cabeçalho (RF-01, RF-02, RNF-04)
  Dado que o ícone oficial do Braço Vivo foi criado evoluindo o selo de braço e notas em medalhão escuro na estética Estúdio Moderno / Luthiaria Sóbria
  Quando o guitarrista abre a aplicação no navegador em ambiente local ou pelo artefato único dist/braco-vivo.html
  Então a aba do navegador exibe o medalhão oficial do Braço Vivo nítido em 16 × 16 px, o cabeçalho exibe a marca sincronizada com o mesmo conceito visual e o navegador não apresenta ícone genérico padrão

Cenário: Funcionamento integral do pacote completo de ícones em modo offline via arquivo local (RF-02, RF-03, RNF-01, RNF-02)
  Dado que o artefato único dist/braco-vivo.html foi gerado com o favicon vetorial, a alternativa 32 × 32 px e o ícone de atalho móvel 180 × 180 px embutidos e o dispositivo está sem acesso à internet
  Quando o guitarrista abre dist/braco-vivo.html diretamente via protocolo file://
  Então o navegador carrega o favicon sem realizar requisições externas de rede, o acréscimo total de tamanho do arquivo permanece em até 25 KB e o console registra 0 erros

Cenário: Exibição do ícone em atalho móvel e em navegadores sem suporte a favicon vetorial (RF-03, RNF-04)
  Dado que o documento declara o favicon vetorial, a alternativa matricial 32 × 32 px e o vínculo de atalho móvel 180 × 180 px
  Quando o usuário fixa o estúdio na tela inicial de um smartphone ou acessa o site em um navegador sem suporte a favicon vetorial
  Então o dispositivo utiliza o ícone de atalho em alta resolução 180 × 180 px e o navegador legado utiliza a alternativa matricial 32 × 32 px sem quebrar a página nem gerar erro no console

Cenário: Contraste e estabilidade do medalhão escuro nos temas escuro e claro (RF-04, RNF-04, RNF-05)
  Dado que o estúdio suporta tema escuro (#111214) e tema claro (#f5f2eb) e pode ser aberto pela primeira vez sem preferência salva
  Quando o usuário abre o aplicativo no estado inicial e alterna o tema repetidamente entre escuro e claro
  Então o medalhão escuro fixo mantém contraste mínimo de 4,5:1 nos elementos centrais sobre ambos os fundos, o selo do cabeçalho permanece legível nos dois temas e o console registra 0 exceções

Cenário: Validação automatizada do pacote completo de ícones e da autonomia offline (RF-05, RNF-02, RNF-06)
  Dado que a suíte automatizada inclui verificações para o pacote completo de ícones e para os contratos existentes do projeto
  Quando o mantenedor executa a rotina completa de verificação local
  Então a execução termina com código de saída 0 confirmando os 3 vínculos de ícone válidos em index.html e dist/braco-vivo.html, 0 referências externas, 0 arquivos dist/pentatonica.html e integridade dos 28 arquivos de archive/

Cenário: Detecção de favicon ausente, quebrado ou dependente de rede externa (RF-02, RF-03, RF-05, RNF-02 — caso negativo)
  Dado que o artefato dist/braco-vivo.html é auditado pela suíte automatizada de testes
  Quando qualquer um dos vínculos de ícone obrigatórios (favicon vetorial, alternativa 32 × 32 px ou atalho móvel 180 × 180 px) está ausente, vazio ou aponta para endereço externo na internet
  Então a suíte automatizada falha com código de saída diferente de zero reportando a violação de presença ou de autonomia offline

Cenário: Segurança contra conteúdo executável embutido no arquivo de ícone (RF-01, RF-05, RNF-03 — caso negativo)
  Dado que o ativo vetorial do ícone oficial é inspecionado pela validação automatizada
  Quando o recurso gráfico contém marcação executável, manipuladores de evento ou chamadas externas indevidas
  Então a validação falha rejeitando o ativo como inseguro e impedindo sua incorporação silenciosa no artefato distribuído
```

## 8. Prioridade MoSCoW

| Item | MoSCoW (Must, Should, Could, Won't) | Justificativa |
|---|---|---|
| RF-01 | Must | Sem a criação do ícone oficial evoluindo o selo de braço e notas e sincronizado com o cabeçalho, o pedido central confirmado em Q1 não existe. |
| RF-02 | Must | Adicionar o ícone no favicon do site e do artefato único offline é o objetivo explícito solicitado pelo usuário. |
| RF-03 | Must | Escopo confirmado pelo usuário em Q2: pacote completo offline incluindo alternativa `32 × 32` px e ícone de atalho móvel `180 × 180` px. |
| RF-04 | Must | Escopo confirmado pelo usuário em Q3: medalhão escuro fixo garantindo contraste e destaque imediato em abas claras e escuras. |
| RF-05 | Must | A validação automatizada evita regressão de favicon quebrado, perda de autonomia offline ou insegurança no ativo vetorial em builds futuros. |
| RNF-01 | Must | Garante que o pacote completo embutido não infle o artefato único distribuído nem degrade o tempo de abertura. |
| RNF-02 | Must | Preserva o requisito fundador do projeto de operar 100% offline via arquivo único. |
| RNF-03 | Must | Evita introdução de vetores inseguros ou chamadas externas embutidas no recurso gráfico. |
| RNF-04 | Must | Assegura qualidade visual em tamanhos reduzidos (`16 × 16` px) e alta resolução (`180 × 180` px / `512 × 512` px) sem erros de console. |
| RNF-05 | Must | Garante previsibilidade no carregamento inicial e em trocas rápidas de tema sem condição de corrida. |
| RNF-06 | Must | Protege a integridade dos `28` arquivos históricos e das entregas anteriores. |

## 9. Esclarecimentos

### Sessão 2026-12-10

- **Q:** Qual direção visual você quer para o ícone oficial do **Braço Vivo** e qual deve ser a relação com o selo atual do cabeçalho?
  **R:** Opção **1a** — Evoluir o selo atual de braço + notas: refinar o conceito de cordas, trastes e nota tônica vermelha (`#e05246`) em um emblema quadrado arredondado na paleta Luthiaria Sóbria, sincronizando também o selo do cabeçalho com esse ícone oficial.
- **Q:** Além da aba e dos favoritos do navegador, quais superfícies de exibição o ícone deve cobrir?
  **R:** Opção **2a** — Pacote completo offline: favicon vetorial principal (`SVG`), alternativa compatível (`PNG` `32 × 32` px) para navegadores sem suporte a favicon vetorial e ícone de atalho em alta resolução (`180 × 180` px) para tela inicial de smartphones/tablets, tudo embutido no artefato único offline `dist/braco-vivo.html`.
- **Q:** Como o favicon deve se comportar entre o tema escuro e o tema claro?
  **R:** Opção **3a** — Medalhão escuro fixo de alto contraste: fundo em carvão/jacarandá com borda sutil, cordas em marfim e nota tônica em vermelho (`#e05246`), garantindo destaque uniforme tanto em abas claras quanto escuras.

## 10. Lacunas

Nenhuma lacuna em aberto após a Sessão de Esclarecimentos 2026-12-10. Todas as decisões de direção visual, cobertura de superfícies offline e comportamento entre temas foram confirmadas.

## 11. Histórico de alterações

| Data | Alteração | Autor |
|---|---|---|
| 2026-12-10 | Versão inicial gerada por `/reversa-requirements` | reversa |
| 2026-12-10 | Integração da Sessão de Esclarecimentos 2026-12-10 (`1a`, `2a`, `3a`) via `/reversa-clarify`; 3 dúvidas resolvidas, `0` pendentes | reversa |
