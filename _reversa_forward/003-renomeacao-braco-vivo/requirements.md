# Requirements: Verificação e Efetivação da Renomeação para Braço Vivo

> Identificador: `003-renomeacao-braco-vivo`
> Data: `2026-12-10`
> Pasta da extração reversa: `_reversa_sdd/`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA / DÚVIDA

## 1. Resumo executivo

Esta entrega verifica de ponta a ponta e consolida a renomeação do aplicativo de **Pentatonica** para **Braço Vivo — Estúdio Interativo de Guitarra** para guitarristas estudantes e mantenedores do projeto. Ela corrige a defasagem aberta pela alteração de nome aplicada diretamente no código após a feature `002-modularizacao-e-git`, assegurando consistência entre identidade visual, metadados de pacote, artefato único offline (`dist/braco-vivo.html`), migração retrocompatível da preferência de tema, testes automatizados, documentação (`README.md`), metadados em `.reversa/`, mini-site visual em `_reversa_docs/` e commit limpo na branch `main`. O escopo preserva intactos o módulo da Aba 1 (Escala Pentatônica), as regras musicais das 4 abas e os 28 snapshots históricos arquivados.

## 2. Contexto a partir do legado

| Fonte | Trecho relevante | Confidência |
|---|---|---|
| `_reversa_sdd/soul.md#1-proposito` | Define o sistema como aplicação web offline para estudo prático de guitarra em 4 abas unificadas pelo sistema CAGED (formatos móveis de acordes C, A, G, E e D), originalmente identificada como `Pentatonica`. | 🟢 |
| `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | Descreve a barra de navegação superior (`nav.main-nav`), o núcleo compartilhado (`core-audio-theme`) e a persistência visual no armazenamento local do navegador (`localStorage`). | 🟢 |
| `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` | Estabelece a regra `RN-03` (persistência exclusivamente visual do tema claro ou escuro na chave legada `pentatonica_theme`) e as regras musicais das 4 abas. | 🟢 |
| `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` | Confirma execução 100% offline sem chamadas de rede e ausência de banco de dados remoto, mantendo apenas o armazenamento local do navegador. | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme` | Documenta a inicialização do tema (leitura da chave do armazenamento local com valor padrão `"dark"` em bloco protegido contra exceções) e o carregamento das 4 abas. | 🟢 |
| `_reversa_sdd/addenda/002-modularizacao-e-git.md#resumo-da-entrega` | Registra a arquitetura modular sob `src/`, o contrato de distribuição híbrida (`dist/pentatonica.html`), a suíte automatizada (`14` testes) e o controle de versão local na branch `main`. | 🟢 |

## 3. Personas e cenários de uso

| Persona | Objetivo | Cenário-chave |
|---|---|---|
| Guitarrista usuário recorrente | Abrir a versão atualizada do estúdio sem perder o tema claro ou escuro escolhido anteriormente e continuar estudando nas 4 abas sem interrupções. | O músico abre `dist/braco-vivo.html` offline no navegador, vê a marca **Braço Vivo — Estúdio Interativo de Guitarra** no topo e mantém o tema previamente salvo na chave legada `pentatonica_theme`. |
| Guitarrista novo usuário | Compreender imediatamente que o aplicativo abrange todo o braço da guitarra (escalas, matrizes CAGED, tríades, voicings worship e cifras em Português do Brasil — PT-BR) e não apenas a escala pentatônica. | O músico acessa o arquivo único offline pela primeira vez, identifica a marca **Braço Vivo** na barra superior e navega pelas 4 abas com áudio sintetizado local. |
| Desenvolvedor mantenedor | Garantir por verificação automatizada que a mudança de nome foi efetivada de forma completa, sem resquícios indevidos na superfície pública, sem regressões funcionais e com documentação, metadados e mini-site coerentes. | O mantenedor executa a verificação estática de tipos, o empacotamento offline e a suíte de testes automatizados confirmando a geração de `dist/braco-vivo.html`, `100%` de aprovação e commit limpo na branch `main`. |

## 4. Regras de negócio novas ou alteradas

1. **RN-01 — Identidade canônica da aplicação:** O nome público oficial do aplicativo passa a ser **Braço Vivo**, com título completo **Braço Vivo — Estúdio Interativo de Guitarra** e identificador técnico (`slug`) `braco-vivo`, substituindo **Pentatonica** e **Estúdio de Guitarra — Pentatônica, Matrizes CAGED & Tríades** em toda a superfície pública (título da página HTML — HyperText Markup Language, barra de navegação superior, rodapé, manifesto de pacote, documentação principal, metadados de processo em `.reversa/` e mini-site visual em `_reversa_docs/`). 🟢
   - Origem no legado: `_reversa_sdd/soul.md#1-proposito`, `_reversa_sdd/addenda/002-modularizacao-e-git.md#resumo-da-entrega` e Sessão de Esclarecimentos 2026-12-10 (Q1)
   - Tipo: alterada
2. **RN-02 — Contrato do artefato único offline renomeado:** O processo de empacotamento deve gerar exclusivamente o artefato autônomo `dist/braco-vivo.html` (substituindo `dist/pentatonica.html`), mantendo `0` dependências externas em tempo de execução, `0` chamadas de rede e abertura direta via protocolo local `file://`. 🟢
   - Origem no legado: `_reversa_sdd/addenda/002-modularizacao-e-git.md#impacto-por-artefato-da-extracao` (`RN-05` da entrega `002`)
   - Tipo: alterada
3. **RN-03 — Migração retrocompatível da preferência de tema:** A preferência de tema claro ou escuro deve ser gravada na chave `braco_vivo_theme` do armazenamento local do navegador (`localStorage`); quando `braco_vivo_theme` estiver ausente e a chave legada `pentatonica_theme` existir, o sistema deve ler o valor legado para preservar a escolha do usuário, assumindo `"dark"` quando ambas estiverem ausentes ou quando o armazenamento estiver indisponível. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-03`) e `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme`
   - Tipo: alterada
4. **RN-04 — Preservação de escopo musical e integridade histórica:** O identificador de domínio `pentatonica` deve permanecer inalterado nos locais em que representa a Aba 1 (Escala Pentatônica e Células Geométricas em `src/modules/pentatonica/`), assim como os `28` arquivos históricos em `archive/`, os registros das entregas encerradas (`001` e `002`) e todas as regras sob vigilância (`W001`–`W006` e `O001`). 🟢
   - Origem no legado: `_reversa_sdd/addenda/002-modularizacao-e-git.md#regras-sob-vigilancia`
   - Tipo: nova

## 5. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de aceite | Confidência |
|---|---|---|---|---|
| RF-01 | Exibir a identidade **Braço Vivo — Estúdio Interativo de Guitarra** de forma consistente no título do documento (`<title>`), na barra de navegação superior (ícone vetorial em SVG — Scalable Vector Graphics, nome **Braço Vivo** e subtítulo **Estúdio Interativo de Guitarra**) e no rodapé, compatível com os temas escuro e claro. | Must | O documento compilado contém exatamente `Braço Vivo — Estúdio Interativo de Guitarra` em `<title>`, renderiza a barra de marca e o rodapé sem sobrepor as 4 abas em ambos os temas e apresenta `0` ocorrências do título antigo na interface. | 🟢 |
| RF-02 | Manter consistência do identificador `braco-vivo` no manifesto de pacote, no arquivo de trava de dependências, na ponte global da interface (`__BRACO_VIVO_API__`) e no artefato de saída `dist/braco-vivo.html`. | Must | O manifesto de pacote e o arquivo de trava declaram `"name": "braco-vivo"`, o empacotamento gera `dist/braco-vivo.html` sem gerar `dist/pentatonica.html` e o ambiente de execução expõe `__BRACO_VIVO_API__` com todas as `81` ações da interface. | 🟢 |
| RF-03 | Garantir cobertura por testes automatizados verificando a presença da marca **Braço Vivo** no artefato final, a migração retrocompatível da chave de tema (`pentatonica_theme` para `braco_vivo_theme` com estados vazio e indisponível) e a ausência de referências residuais indevidas ao nome antigo na superfície pública. | Must | A suíte automatizada conclui com código de saída `0` cobrindo: marca visível e `<title>` em `dist/braco-vivo.html`; carga inicial `"dark"` com armazenamento vazio; leitura de `"light"` via chave legada `pentatonica_theme`; gravação em `braco_vivo_theme`; fallback sem erro com armazenamento bloqueado; e `0` referências residuais a `dist/pentatonica.html` ou ao título antigo nos arquivos públicos. | 🟢 |
| RF-04 | Confirmar paridade funcional integral das `4` abas (Escala Pentatônica, Matrizes CAGED e Tríades, Worship Studio e Montador de Cifra) e regressão zero das regras vigiadas (`W001`–`W006` e `O001`) após a renomeação. | Must | A checagem estática de tipos termina com `0` erros, `100%` dos testes de teoria, parser PT-BR e regressão são aprovados e as `4` abas inicializam `12` tonalidades sem erros em tempo de execução. | 🟢 |
| RF-05 | Alinhar integralmente a documentação operacional (`README.md`) — incluindo a atualização da pasta raiz exibida na árvore de diretórios para `braco-vivo/` — e registrar a entrega validada em um novo commit limpo na branch `main` do controle de versão local. | Must | O arquivo `README.md` exibe `braco-vivo/` na árvore de estrutura, apresenta `0` menções a `dist/pentatonica.html` e ao título antigo, permite executar verificação e build em até `3` comandos claros e o controle de versão registra novo commit limpo na branch `main` após `100%` de aprovação das verificações. | 🟢 |
| RF-06 | Atualizar o nome do projeto para **Braço Vivo** nos metadados do processo (`.reversa/config.toml`, `.reversa/state.json` e `.reversa/setup.json`) e atualizar o mini-site visual de documentação (`_reversa_docs/`) refletindo o novo nome do aplicativo sem alterar referências ao módulo interno `pentatonica`. | Must | Os três arquivos de metadados em `.reversa/` exibem `Braço Vivo` como nome do projeto, todas as páginas e dados públicos do mini-site em `_reversa_docs/` exibem **Braço Vivo** em vez de `Pentatonica` como título do sistema, mantendo links e referências ao módulo `pentatonica` funcionais. | 🟢 |

## 6. Requisitos Não Funcionais

| Tipo | Requisito | Evidência ou justificativa | Confidência |
|---|---|---|---|
| Portabilidade / Offline (RNF-01) | O artefato final `dist/braco-vivo.html` deve executar 100% offline via `file://`, com `0` folhas de estilo externas, `0` scripts externos, `0` redes de distribuição de conteúdo (CDN — Content Delivery Network) e `0` chamadas de rede (`fetch`). | Preserva a decisão fundadora D1 de `_reversa_sdd/soul.md#3-decisoes-fundadoras` e `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`. | 🟢 |
| Compatibilidade (RNF-02) | A leitura da preferência de tema deve preservar configurações existentes em `pentatonica_theme` e não pode interromper a inicialização da interface quando o armazenamento local do navegador estiver vazio, nulo ou bloqueado. | Preserva a experiência de usuários recorrentes conforme `RN-03` de `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas`. | 🟢 |
| Integridade de Histórico (RNF-03) | Os `28` arquivos arquivados em `archive/` e os diretórios de entregas encerradas (`001-correcoes-specs-v30` e `002-modularizacao-e-git`) devem permanecer `100%` intactos sem sobrescrita. | Garante rastreabilidade histórica estabelecida em `_reversa_sdd/addenda/002-modularizacao-e-git.md#resumo-da-entrega`. | 🟢 |
| Desempenho e Verificabilidade (RNF-04) | A execução conjunta da checagem estática de tipos, do empacotamento único e de toda a suíte automatizada de testes deve concluir localmente em menos de `15` segundos. | Mantém o padrão operacional de verificação rápida adotado na entrega `002`. | 🟢 |
| Concorrência e Retentativa (RNF-05) | Operações de rede, retentativa e timeout remoto não se aplicam a esta aplicação client-side síncrona e 100% offline; falhas locais de acesso ao armazenamento do navegador devem ser tratadas com degradação silenciosa para o tema `"dark"`. | Confirmado por `_reversa_sdd/architecture.md#3-integracoes-externas` (`0` integrações externas) e `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme`. | 🟢 |

## 7. Critérios de Aceitação

```gherkin
Cenário: Identidade Braço Vivo exibida corretamente na interface e no artefato offline (RF-01, RF-02)
  Dado que o artefato único dist/braco-vivo.html foi gerado a partir dos arquivos atuais do projeto
  Quando o usuário abre dist/braco-vivo.html no navegador via protocolo file://
  Então o título do documento exibe "Braço Vivo — Estúdio Interativo de Guitarra", a barra superior exibe o ícone vetorial com o nome "Braço Vivo" e o subtítulo "Estúdio Interativo de Guitarra", o rodapé exibe a assinatura "Braço Vivo" e a ponte global __BRACO_VIVO_API__ expõe todas as 81 ações

Cenário: Empacotamento offline preserva autonomia sem gerar artefato com nome antigo (RF-02, RNF-01)
  Dado que o manifesto de pacote e o arquivo de trava declaram o identificador "braco-vivo"
  Quando o desenvolvedor executa a rotina de empacotamento
  Então o diretório dist/ contém dist/braco-vivo.html com 0 scripts externos, 0 folhas de estilo externas e 0 chamadas fetch(), e não contém dist/pentatonica.html

Cenário: Migração retrocompatível e estado inicial da preferência de tema (RF-03, RNF-02)
  Dado que o armazenamento local do navegador não possui a chave braco_vivo_theme, mas possui a chave legada pentatonica_theme com valor "light"
  Quando a aplicação inicializa e o usuário alterna o tema posteriormente
  Então a aplicação carrega inicialmente no tema claro respeitando a chave legada e grava as alterações seguintes na chave braco_vivo_theme

Cenário: Inicialização segura com armazenamento local vazio ou bloqueado (RF-03, RNF-02 — caso negativo)
  Dado que o armazenamento local do navegador está vazio ou lança exceção de acesso negado
  Quando a aplicação inicializa
  Então a interface inicia no tema padrão "dark" sem lançar exceção não tratada e todas as 4 abas funcionam normalmente

Cenário: Detecção de resquício do nome antigo ou regressão funcional pela suíte automatizada (RF-03, RF-04 — caso negativo)
  Dado que a suíte automatizada valida identidade pública, retrocompatibilidade de tema e regras vigiadas W001 a W006 e O001
  Quando algum arquivo público mantém referência indevida a dist/pentatonica.html ou ao título antigo, ou quando qualquer regra vigiada das 4 abas sofre regressão
  Então a execução dos testes falha com código de saída diferente de zero identificando o desvio encontrado

Cenário: Documentação principal atualizada e entrega registrada na branch main (RF-05)
  Dado que todas as verificações de tipos, empacotamento e testes concluíram com 100% de aprovação
  Quando um desenvolvedor consulta o README.md e o histórico do repositório na branch main
  Então o README.md exibe "braco-vivo/" na estrutura de diretórios com 0 referências a dist/pentatonica.html ou ao título antigo, e a branch main contém novo commit limpo com as alterações da renomeação

Cenário: Metadados do processo e mini-site visual alinhados com Braço Vivo (RF-06, RNF-03)
  Dado que os arquivos .reversa/config.toml, .reversa/state.json, .reversa/setup.json e o mini-site em _reversa_docs/ foram atualizados
  Quando o usuário abre o mini-site em _reversa_docs/index.html ou inspeciona os metadados do projeto
  Então o nome do projeto exibido é "Braço Vivo", os links para o módulo da Aba 1 (pentatonica) permanecem válidos e os 28 arquivos de archive/ continuam intactos
```

## 8. Prioridade MoSCoW

| Item | MoSCoW (Must, Should, Could, Won't) | Justificativa |
|---|---|---|
| RF-01 | Must | Sem a identidade consistente no título, na barra de navegação e no rodapé, a mudança de nome fica incompleta para o usuário final. |
| RF-02 | Must | O nome do pacote, a ponte global e o artefato `dist/braco-vivo.html` definem o contrato técnico e de distribuição da aplicação. |
| RF-03 | Must | Testes automatizados garantem objetivamente que a renomeação foi efetivada sem resquícios e sem quebrar o tema salvo de usuários antigos. |
| RF-04 | Must | A renomeação não pode degradar nenhuma funcionalidade musical, visual ou sonora já validada nas 4 abas. |
| RF-05 | Must | Escopo confirmado pelo usuário: `README.md` com raiz `braco-vivo/` e registro em commit limpo na branch `main`. |
| RF-06 | Must | Escopo confirmado pelo usuário: alinhamento completo dos metadados em `.reversa/` e do mini-site visual em `_reversa_docs/`. |
| RNF-01 | Must | Preserva a decisão fundadora de funcionamento 100% offline via arquivo único. |
| RNF-02 | Must | Impede perda de preferência salva ou falha de inicialização em navegadores restritivos. |
| RNF-03 | Must | Protege a integridade dos 28 snapshots históricos e das entregas anteriores. |
| RNF-04 | Should | Mantém o ciclo local de verificação rápido e prático no dia a dia. |

## 9. Esclarecimentos

### Sessão 2026-12-10

- **Q:** Além do aplicativo, testes, `README.md` e adendo de convergência em `_reversa_sdd/addenda/`, o escopo desta entrega deve atualizar também os metadados do Reversa (`.reversa/config.toml`, `.reversa/state.json`, `.reversa/setup.json`) e o mini-site visual (`_reversa_docs/`) para **Braço Vivo**?
  **R:** Opção c) Atualizar tudo, incluindo metadados em `.reversa/` e atualização do mini-site visual em `_reversa_docs/`.
- **Q:** Na árvore de estrutura de diretórios do `README.md` (linha 8, atualmente `Pentatonica/`), como devemos representar a pasta raiz do projeto?
  **R:** Opção a) Alterar para `braco-vivo/` (alinhado ao novo identificador do pacote e do projeto).
- **Q:** Ao concluir a verificação e os ajustes da renomeação para **Braço Vivo**, devemos registrar as alterações em um novo commit na branch `main` do repositório Git local?
  **R:** Opção a) Sim, registrar um commit limpo na branch `main` após `npm run check` passar 100%.

## 10. Lacunas

- Nenhuma lacuna em aberto. Todas as dúvidas levantadas na geração inicial foram esclarecidas na sessão `2026-12-10`.

## 11. Histórico de alterações

| Data | Alteração | Autor |
|---|---|---|
| 2026-12-10 | Versão inicial gerada por `/reversa-requirements` | reversa |
| 2026-12-10 | Sessão de esclarecimentos integrada via `/reversa-clarify` (Q1–Q3; 0 lacunas pendentes) | reversa |
