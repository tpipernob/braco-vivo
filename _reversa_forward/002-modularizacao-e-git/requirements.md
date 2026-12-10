# Requirements: Modularização do Projeto e Versionamento com Git

> Identificador: `002-modularizacao-e-git`
> Data: `2026-12-10`
> Pasta da extração reversa: `_reversa_sdd/`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA / DÚVIDA

## 1. Resumo executivo

Esta entrega reorganiza o projeto Pentatonica — hoje concentrado em um único arquivo HTML (HyperText Markup Language) de aproximadamente 7.877 linhas acompanhado por 27 snapshots históricos manuais na raiz — em uma arquitetura modular tipada estaticamente em `src/`, sob controle de versão Git na branch `main`. A solução adota modelo híbrido de distribuição: o desenvolvimento ocorre em módulos limpos e testáveis por domínio, enquanto um comando de build continua gerando um único artefato autônomo `dist/pentatonica.html` abrível por duplo clique offline (`file://`), com os 28 arquivos históricos preservados em `archive/` dentro do repositório.

## 2. Contexto a partir do legado

| Fonte | Trecho relevante | Confidência |
|-------|------------------|-------------|
| `_reversa_sdd/architecture.md#4-dividas-tecnicas-identificadas` | Dívidas técnicas DT-01 (monólito em arquivo único e 26 snapshots sem Git), DT-02 (4 renderizadores SVG verticais duplicados), DT-05 (acoplamento implícito global entre abas) e DT-06 (ausência de testes no repositório principal). | 🟢 |
| `_reversa_sdd/inventory.md#2-estrutura-de-diretorios` | Inventário dos 27 arquivos `.html` históricos na raiz (`v1` a `v30`) sem repositório Git e sem separação entre folha de estilos, marcação e lógica. | 🟢 |
| `_reversa_sdd/soul.md#3-decisoes-fundadoras` | Decisão fundadora D1 (execução offline sem dependências externas em qualquer navegador) e D3 (organização lógica em núcleo compartilhado mais 4 abas funcionais). | 🟢 |
| `_reversa_sdd/addenda/001-correcoes-specs-v30.md#impacto-por-artefato-da-extracao` | Define `sistema-estudo-guitarra-v31.html` como versão canônica vigente contendo as correções de ciclo de vida do Ambient Pad, marcadores `X` permanentes e margem superior da Aba 4, além dos 4 itens de vigilância (`W001`–`W004`). | 🟢 |
| `_reversa_sdd/code-analysis.md#resumo-consolidado-da-escavacao-5-5-modulos` | Delimitação exata dos 5 módulos lógicos (`core-audio-theme`, `pentatonica`, `matrizes-caged-triades`, `worship-studio`, `montador-cifra`) e suas dependências internas. | 🟢 |

## 3. Personas e cenários de uso

| Persona | Objetivo | Cenário-chave |
|---------|----------|---------------|
| Desenvolvedor mantenedor | Encontrar, editar com verificação estática de tipos, testar e versionar cada módulo do estúdio no Git sem risco de quebrar abas não relacionadas nem criar cópias manuais de arquivos. | O desenvolvedor abre o repositório Git na branch `main`, edita um módulo tipado em `src/`, executa checagem de tipos + testes automatizados, gera `dist/pentatonica.html` e registra o commit. |
| Guitarrista usuário final | Continuar usando todas as 4 abas do estúdio (Pentatônica, Matrizes CAGED e Tríades, Worship Studio e Montador de Cifra) com o mesmo comportamento visual, sonoro e offline da versão `v31`. | O músico abre `dist/pentatonica.html` por duplo clique offline no navegador e utiliza escalas, acordes, Ambient Pad e cifras sem perda de funcionalidades. |

## 4. Regras de negócio novas ou alteradas

1. **RN-01 — Paridade funcional total com a versão canônica `v31`:** A reorganização estrutural não pode remover, alterar nem regredir nenhuma regra musical, visual ou sonora confirmada em `_reversa_sdd/domain.md` nem as 4 correções registradas no adendo vigente `_reversa_sdd/addenda/001-correcoes-specs-v30.md` (`W001`–`W004` e `O001`). 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` e `_reversa_sdd/addenda/001-correcoes-specs-v30.md`
   - Tipo: nova
2. **RN-02 — Separação modular por domínio e camada com tipagem estática:** O código-fonte da aplicação em `src/` deve ser escrito com tipagem estática (TypeScript) e separado em módulos independentes refletindo as camadas (estilos, entrada HTML e lógica) e os 5 domínios identificados na extração (`core-audio-theme`, `pentatonica`, `matrizes-caged-triades`, `worship-studio`, `montador-cifra`), com importações explícitas e eliminação de acoplamento implícito por variáveis globais. 🟢
   - Origem no legado: `_reversa_sdd/architecture.md#4-dividas-tecnicas-identificadas` (DT-01, DT-05) e Sessão de Esclarecimentos 2026-12-10 (Q3)
   - Tipo: nova
3. **RN-03 — Versionamento Git estruturado na branch `main`:** O projeto deve ser inicializado como repositório Git local na branch `main` com `.gitignore` adequado (ignorando `.DS_Store`, `node_modules/`, `.reversa/config.user.toml` e artefatos temporários) e commit inicial limpo e descritivo contemplando o código modular, `archive/` e artefatos do Reversa. 🟢
   - Origem no legado: `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` e Sessão de Esclarecimentos 2026-12-10 (Q4)
   - Tipo: nova
4. **RN-04 — Arquivamento versionado dos 28 arquivos HTML históricos (`v1`–`v31`):** Todos os 28 arquivos `.html` pré-existentes na raiz (`sistema-estudo-pentatonica*.html` e `sistema-estudo-guitarra-v8..v31.html`) devem ser movidos intactos para a pasta `archive/` na raiz do projeto e versionados no repositório Git, mantendo a raiz limpa sem perda de histórico. 🟢
   - Origem no legado: `_reversa_sdd/inventory.md#2-estrutura-de-diretorios` e Sessão de Esclarecimentos 2026-12-10 (Q2)
   - Tipo: nova
5. **RN-05 — Distribuição híbrida preservando artefato único offline:** O fluxo de build do projeto deve gerar um artefato HTML único autônomo (`dist/pentatonica.html`) contendo estilos e lógica compilados inline, abrível diretamente por duplo clique via `file://` sem servidor HTTP nem chamadas externas, preservando integralmente a decisão fundadora D1 de `_reversa_sdd/soul.md`. 🟢
   - Origem no legado: `_reversa_sdd/soul.md#3-decisoes-fundadoras` (D1) e Sessão de Esclarecimentos 2026-12-10 (Q1)
   - Tipo: alterada

## 5. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de aceite | Confidência |
|----|-----------|------------|--------------------|-------------|
| RF-01 | Separar o conteúdo da versão canônica `sistema-estudo-guitarra-v31.html` em estrutura modular tipada em `src/` contemplando estilos CSS (Cascading Style Sheets), entrada HTML, núcleo compartilhado (`core-audio-theme`) e 4 módulos de aba (`pentatonica`, `matrizes-caged-triades`, `worship-studio`, `montador-cifra`), com importações explícitas e checagem estática de tipos sem erros. | Must | A verificação de tipos conclui com zero erros, cada domínio possui pasta/arquivos próprios com exports tipados e as 4 abas carregam e operam sem erros no console. | 🟢 |
| RF-02 | Prover comando de build que empacota os módulos tipados de `src/` em um único arquivo HTML autônomo (`dist/pentatonica.html`) sem referências externas a scripts, folhas de estilo ou CDNs (Content Delivery Networks). | Must | Executar o comando de build produz `dist/pentatonica.html` autocontido (`0` `<script src="http...">`, `0` `<link href="http...">`, `0` `fetch()`), funcional por duplo clique via `file://`. | 🟢 |
| RF-03 | Mover todos os 28 arquivos HTML históricos (`v1`–`v31`) da raiz para `archive/` preservando integridade bit-a-bit e mantendo-os versionados no Git. | Must | Nenhum arquivo `sistema-estudo-*.html` permanece solto na raiz; `archive/` contém exatamente os 28 arquivos históricos íntegros. | 🟢 |
| RF-04 | Inicializar repositório Git local na branch `main`, configurar `.gitignore` (ignorando `.DS_Store`, `node_modules/`, `.reversa/config.user.toml` e saídas temporárias) e registrar commit inicial limpo. | Must | `git branch --show-current` retorna `main`, `git status` indica árvore limpa após o commit inicial, `git log -n 1` exibe o commit inicial e arquivos ignorados não aparecem como não rastreados. | 🟢 |
| RF-05 | Garantir paridade funcional total e regressão zero das 4 abas e das regras vigiadas da `v31` (`W001`–`W004` e `O001`) por meio de suíte de testes automatizados executável sobre a nova estrutura modular e sobre `dist/pentatonica.html`. | Must | Todos os testes automatizados (Ambient Pad sem condição de corrida, desligamento ao sair da Aba 3, marcadores `X` sempre visíveis nas Abas 2/3 inclusive Matriz Base, margem superior da Aba 4, cálculos musicais centrais) passam com código de saída `0`. | 🟢 |
| RF-06 | Documentar na raiz do projeto (`README.md`) a nova estrutura de pastas (`src/`, `archive/`, `dist/`), comandos de desenvolvimento, checagem de tipos, testes, build single-file e fluxo Git. | Should | Um novo desenvolvedor consegue ler o `README.md` e executar dev, testes e build em até 3 comandos claros. | 🟢 |

## 6. Requisitos Não Funcionais

| Tipo | Requisito | Evidência ou justificativa | Confidência |
|------|-----------|----------------------------|-------------|
| Manutenibilidade | Cada um dos 5 domínios do sistema deve residir em pasta dedicada sob `src/` com contratos tipados explícitos e sem dependência circular implícita por variáveis globais. | Resolve DT-01 e DT-05 de `_reversa_sdd/architecture.md#4-dividas-tecnicas-identificadas`. | 🟢 |
| Segurança de Tipos | Checagem estática de tipos em modo estrito (sem erros de compilação) validando modelos musicais, estados das 4 abas e assinaturas entre módulos. | Sessão de Esclarecimentos 2026-12-10 (Q3). | 🟢 |
| Portabilidade / Offline | O artefato final `dist/pentatonica.html` deve executar 100% offline via `file://` sem chamadas de rede nem dependências remotas. | Preserva `_reversa_sdd/dependencies.md#1-gerenciador-de-pacotes-e-dependencias-externas` e decisão fundadora D1. | 🟢 |
| Segurança | O repositório Git não deve versionar credenciais, chaves privadas, `.reversa/config.user.toml` nem arquivos temporários do sistema operacional (`.DS_Store`). | Boas práticas de controle de versão e diretriz de `.reversa/config.user.toml`. | 🟢 |
| Verificabilidade | A suíte de verificação automatizada e a checagem de tipos devem rodar localmente em menos de 15 segundos após instalação das dependências de desenvolvimento. | Continuidade do padrão de verificação estabelecido na feature `001`. | 🟢 |

## 7. Critérios de Aceitação

```gherkin
Cenário: Build híbrido gera arquivo único offline funcional a partir dos módulos tipados (RF-01, RF-02)
  Dado que os 5 domínios e estilos da versão v31 foram separados em módulos tipados sob src/
  Quando o desenvolvedor executa a checagem de tipos e o comando de build
  Então a verificação de tipos termina com 0 erros e gera dist/pentatonica.html autocontido sem CDNs externas nem chamadas fetch(), pronto para abertura via file://

Cenário: Detecção de regressão nas regras vigiadas da v31 (RF-05 — caso negativo)
  Dado que a suíte automatizada de testes valida W001 a W004 e O001 sobre a arquitetura modular e o artefato final
  Quando qualquer módulo viola o isolamento do Ambient Pad, o desligamento ao trocar de aba, os marcadores X ou a margem superior da Aba 4
  Então a execução dos testes falha com código de saída diferente de zero indicando a regra violada

Cenário: Arquivamento seguro dos 28 arquivos históricos na pasta archive/ (RF-03)
  Dado que existem 28 arquivos HTML históricos na raiz (v1 até v31)
  Quando a reorganização move os arquivos para archive/
  Então todos os 28 arquivos permanecem íntegros em archive/ e nenhum arquivo sistema-estudo-*.html fica solto na raiz

Cenário: Repositório Git inicializado na branch main com higiene de arquivos (RF-04)
  Dado que o projeto não possuía diretório .git
  Quando o controle de versão Git é inicializado na branch main com .gitignore configurado e commit inicial registrado
  Então git branch --show-current retorna main, git status indica árvore limpa, archive/ está versionado e .DS_Store, node_modules/ e .reversa/config.user.toml são ignorados

Cenário: Tentativa de versionar arquivo pessoal ou temporário (RF-04 — caso negativo)
  Dado que existe um arquivo .DS_Store ou alteração em .reversa/config.user.toml
  Quando o desenvolvedor executa git status
  Então esses arquivos não aparecem como candidatos a commit
```

## 8. Prioridade MoSCoW

| Item | MoSCoW | Justificativa |
|------|--------|---------------|
| RF-01 | Must | Objetivo central: modularizar o monólito em `src/` com tipagem estática (Q3). |
| RF-02 | Must | Preserva a distribuição offline em arquivo único `dist/pentatonica.html` (Q1). |
| RF-03 | Must | Limpa a raiz preservando todos os 28 arquivos históricos versionados em `archive/` (Q2). |
| RF-04 | Must | Habilita versionamento Git na branch `main` com `.gitignore` e commit inicial (Q4). |
| RF-05 | Must | Garante paridade funcional e regressão zero (`W001`–`W004` e `O001`). |
| RF-06 | Should | Documenta o novo fluxo de desenvolvimento, build e Git no `README.md`. |
| RNF de Manutenibilidade, Segurança de Tipos e Portabilidade | Must | Sustenta a qualidade estrutural sem abrir mão do uso offline. |

## 9. Esclarecimentos

### Sessão 2026-12-10

- **Q:** Modo de distribuição offline após modularizar (`RN-05`)?
  **R:** Opção a — Modelo híbrido: desenvolver em arquivos modulares em `src/` e incluir comando de build (`npm run build`) que gera um único arquivo `dist/pentatonica.html` abrível por duplo clique offline (`file://`).
- **Q:** Destino dos 28 arquivos HTML históricos (`v1`–`v31`) atualmente na raiz (`RN-04`)?
  **R:** Opção a — Mover todos os 28 arquivos para `archive/` e versioná-los no Git.
- **Q:** Linguagem dos módulos em `src/`?
  **R:** Opção b — TypeScript (tipagem estática com checagem de tipos em build).
- **Q:** Configuração inicial do Git (`RF-02`)?
  **R:** Opção a — Inicializar na branch `main`, criar `.gitignore` (ignorando `.DS_Store`, `node_modules/`, `.reversa/config.user.toml`, etc.) e criar o commit inicial local.

## 10. Lacunas

Nenhuma lacuna em aberto.

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-requirements` | reversa |
| 2026-12-10 | Sessão de esclarecimentos concluída via `/reversa-clarify` (4 respostas integradas, zero dúvidas restantes) | reversa |
