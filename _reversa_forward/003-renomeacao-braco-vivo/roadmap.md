# Roadmap: Verificação e Efetivação da Renomeação para Braço Vivo

> Identificador: `003-renomeacao-braco-vivo`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/003-renomeacao-braco-vivo/requirements.md`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA

## 1. Resumo da abordagem

A renomeação da aplicação de **Pentatonica** para **Braço Vivo — Estúdio Interativo de Guitarra** (`braco-vivo`) será consolidada como um delta de identidade, verificação automatizada, documentação e metadados sobre a arquitetura modular entregue em `002-modularizacao-e-git`. Parte das alterações de código e empacotamento (`index.html`, `src/styles/main.css`, `package.json`, `package-lock.json`, `vite.config.ts`, `src/core/theme.ts`, `src/ui/window-actions.ts`, `tests/singlefile-bundle.test.ts`) já está presente no diretório de trabalho e será auditada e complementada por: (1) testes automatizados dedicados para marca visível, ausência de resquícios do nome antigo na superfície pública e migração retrocompatível da chave de tema (`pentatonica_theme` → `braco_vivo_theme`); (2) ajuste final da raiz exibida no `README.md` (`braco-vivo/`); (3) atualização de metadados em `.reversa/` (`config.toml`, `state.json`, `setup.json`) e alinhamento completo das páginas/metadados do mini-site em `_reversa_docs/` sem tocar nos links nem na identidade do módulo interno `pentatonica`; e (4) validação integral via `npm run check` seguida de commit limpo na branch `main`.

## 2. Princípios aplicados

| Princípio | Como a feature se relaciona | Status |
|---|---|---|
| `.reversa/principles.md` (não configurado) | O arquivo `.reversa/principles.md` não existe neste repositório; foram aplicadas as diretrizes estruturais de `AGENTS.md` (política `.reversa/reversa-config.json` com `allowLegacyEdits: true` e preservação do histórico). | respeita |
| Decisão Fundadora D1 (`_reversa_sdd/soul.md#3-decisoes-fundadoras`) | Mantém execução 100% offline via arquivo HTML único autônomo (`dist/braco-vivo.html`) sem CDNs ou chamadas de rede. | respeita |
| Preservação de Histórico (`_reversa_sdd/addenda/002-modularizacao-e-git.md`) | Preserva integralmente os 28 arquivos em `archive/`, o módulo `src/modules/pentatonica/` e as entregas encerradas `001` e `002`. | respeita |

## 3. Decisões técnicas

| ID | Decisão | Justificativa | Alternativas descartadas | Confidência |
|---|---|---|---|---|
| D-01 | Adotar migração preguiçosa e retrocompatível da chave de tema (`braco_vivo_theme` com fallback de leitura para `pentatonica_theme`) em `src/core/theme.ts`. | Preserva a preferência já salva por usuários recorrentes da versão anterior sem depender de script manual de migração e com degradação segura para `"dark"` caso `localStorage` esteja vazio ou bloqueado. | (a) Ler apenas `braco_vivo_theme` perdendo preferências antigas; (b) Manter indefinidamente `pentatonica_theme`. | 🟢 |
| D-02 | Manter `pentatonica` intacto exclusivamente como identificador de domínio da Aba 1 (`src/modules/pentatonica/`, `_reversa_sdd/pentatonica/`, `_reversa_docs/features/pentatonica.html`). | Evita confundir o nome do produto (**Braço Vivo**) com o domínio musical da primeira aba (Escala Pentatônica) e elimina risco de quebra de imports, testes e links internos da documentação. | Renomear `src/modules/pentatonica/` para `escala-pentatonica/` ou `aba-1/`, gerando churn desnecessário. | 🟢 |
| D-03 | Criar suíte de verificação dedicada (ou expandir `tests/singlefile-bundle.test.ts` + teste unitário de tema em `tests/branding-and-theme.test.ts`) cobrindo identidade pública, migração de `localStorage` e ausência de referências residuais. | Transforma a checagem "a mudança de nome foi efetivada corretamente?" em verificação determinística e repetível executada em todo `npm run check`. | Validação apenas manual por inspeção visual ou `grep` ad-hoc. | 🟢 |
| D-04 | Atualizar cirurgicamente o título/marca de projeto em `.reversa/{config.toml,state.json,setup.json}` e nos arquivos de apresentação/metadados de `_reversa_docs/` (`*.html`, `features/*.html`, `.config.json`, `assets/img/seal*.svg`, `assets/data/features-index.json`, `assets/data/soul.json`, `assets/js/data.js`), preservando slugs/IDs do módulo `pentatonica`. | Atende integralmente à decisão Q1(c) preservando os gráficos 3D/D3/Highcharts e a navegação do mini-site offline sem sobrescrever links de `features/pentatonica.html` nem caminhos `_reversa_sdd/pentatonica`. | Substituição global cega (`s/pentatonica/braco-vivo/gi`) que corromperia links, nomes de arquivos e referências à Aba 1. | 🟢 |
| D-05 | Consolidar todas as alterações validadas em commit único e limpo na branch `main` após `npm run check` passar 100%, deixando `dist/` ignorado conforme `.gitignore`. | Atende à decisão Q3(a) e mantém o contrato Git estabelecido em `002-modularizacao-e-git`. | Commitar `dist/braco-vivo.html` no Git (viola `.gitignore` da `002`) ou deixar mudanças soltas no working tree. | 🟢 |

## 4. Premissas

| Premissa | Origem (`requirements.md` seção) | Risco se errada |
|---|---|---|
| Nenhuma premissa pendente de `[DÚVIDA]` — todas as lacunas foram resolvidas na Sessão `2026-12-10` de `/reversa-clarify` (`0` marcadores `[DÚVIDA]` restantes). | `## 9. Esclarecimentos` e `## 10. Lacunas` | n/a |

## 5. Delta arquitetural

| Componente | Arquivo de origem no legado | Tipo de mudança | Resumo |
|---|---|---|---|
| `core-audio-theme` (`src/core/theme.ts`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` e `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme` | regra-alterada | Migra a chave de persistência de tema de `localStorage["pentatonica_theme"]` para `localStorage["braco_vivo_theme"]` com fallback de leitura para a chave legada. |
| Estrutura de Views (`index.html` e `src/styles/main.css`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | regra-alterada | Atualiza `<title>`, adiciona barra de marca **Braço Vivo • Estúdio Interativo de Guitarra** com ícone SVG vetorial em `nav.main-nav` e atualiza o rodapé. |
| Ponte UI (`src/ui/window-actions.ts`) | `_reversa_sdd/addenda/002-modularizacao-e-git.md#impacto-por-artefato-da-extracao` | contrato-alterado | Renomeia o tipo `PentatonicaWindowApi` e a exposição global `window.__PENTATONICA_API__` para `BracoVivoWindowApi` e `window.__BRACO_VIVO_API__` preservando todas as 81 ações globais. |
| Empacotamento e Manifesto (`package.json`, `package-lock.json`, `vite.config.ts`) | `_reversa_sdd/addenda/002-modularizacao-e-git.md#impacto-por-artefato-da-extracao` | contrato-alterado | Renomeia pacote para `braco-vivo` e altera artefato offline único de `dist/pentatonica.html` para `dist/braco-vivo.html`. |
| Suíte de Testes (`tests/`) | `_reversa_sdd/addenda/002-modularizacao-e-git.md#impacto-por-artefato-da-extracao` | componente-novo | Adiciona cobertura automatizada para identidade **Braço Vivo**, migração retrocompatível de tema e varredura contra resquícios do nome antigo na superfície pública. |
| Documentação, Metadados e Mini-site (`README.md`, `.reversa/`, `_reversa_docs/`) | `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` | regra-alterada | Alinha `README.md` (`braco-vivo/`), metadados do Reversa (`config.toml`, `state.json`, `setup.json`) e páginas/ativos de marca em `_reversa_docs/` para **Braço Vivo**. |

## 6. Delta no modelo de dados

- Resumo das mudanças: Não há banco de dados nem mudança nas entidades musicais em memória (`HARMONIC_FIELD`, `CAGED_MATRIX`, `TRIAD`, `WORSHIP_TEMPLATE`, `CIFRA`). O único delta de persistência é a migração da chave `localStorage["pentatonica_theme"]` para `localStorage["braco_vivo_theme"]` (com leitura retrocompatível), somada à atualização dos campos nominais de metadados em `package.json`, `.reversa/` e `_reversa_docs/`.
- Detalhe completo em: `_reversa_forward/003-renomeacao-braco-vivo/data-delta.md`

## 7. Delta de contratos externos

- Não aplicável (`n/a`): conforme `_reversa_sdd/c4-context.md`, a aplicação não expõe nem consome contratos HTTP, fila, gRPC ou GraphQL (0 integrações externas). O diretório `interfaces/` é omitido.

## 8. Plano de migração

1. **Auditoria de código já editado:** confirmar que `index.html`, `src/styles/main.css`, `package.json`, `package-lock.json`, `vite.config.ts`, `src/core/theme.ts`, `src/ui/window-actions.ts` e `tests/singlefile-bundle.test.ts` atendem integralmente `RF-01` e `RF-02`.
2. **Documentação operacional (`README.md`):** atualizar a linha 8 de `Pentatonica/` para `braco-vivo/` e validar ausência de referências residuais a `dist/pentatonica.html` ou ao título antigo.
3. **Metadados `.reversa/`:** atualizar o nome do projeto para `"Braço Vivo"` em `.reversa/config.toml` (`[project].name`), `.reversa/state.json` (`project`) e `.reversa/setup.json` (`project-name`), preservando intactas todas as chaves de módulo `pentatonica` e histórico de checkpoints.
4. **Mini-site `_reversa_docs/`:** atualizar título de páginas (`<title>`), cabeçalho (`.project-name`), `aria-label` do selo, título do hero (`index.html`), `.config.json` (`projectName`), `assets/img/seal*.svg`, `assets/data/features-index.json` (resumo de `core-audio-theme`), `assets/data/soul.json`, `assets/js/data.js` e texto de projeto nas páginas HTML (`topologia.html`, `deck.html`, etc.), preservando 100% dos links/slugs da unit `pentatonica` (`features/pentatonica.html`, `_reversa_sdd/pentatonica`, `data-page="feature-pentatonica"`).
5. **Cobertura de testes automatizados:** criar `tests/branding-and-theme.test.ts` cobrindo: (a) `<title>`, `.nav-brand-name`, `.nav-brand-tagline`, `footer` e `__BRACO_VIVO_API__` no bundle `dist/braco-vivo.html`; (b) `loadSavedTheme()` com storage vazio (`"dark"`), com chave legada `pentatonica_theme="light"` (fallback), com preferência prioritária em `braco_vivo_theme` e com `localStorage` lançando erro; (c) inexistência de `dist/pentatonica.html` e ausência de resquícios indevidos do nome antigo em `index.html`, `package.json`, `README.md` e `.reversa/{config.toml,state.json,setup.json}`.
6. **Validação e commit Git:** executar `npm run check` (confirmando `0` erros TS, geração exclusiva de `dist/braco-vivo.html`, `100%` dos testes aprovados em `< 15s` e integridade dos `28` arquivos de `archive/`), verificar `git status` e registrar commit limpo na branch `main`.

## 9. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|---|---|---|---|
| Substituição excessiva em `_reversa_docs/` quebrar links ou referências ao módulo `pentatonica` (Aba 1) | médio | médio | Aplicar substituições direcionadas apenas em tags/campos de título de projeto (`\| Pentatonica`, `"project-name">Pentatonica`, `Estúdio Pentatonica`, `projectName`), nunca em `features/pentatonica.html` ou `_reversa_sdd/pentatonica`, e validar por teste automatizado. |
| Quebra de JSON/TOML ao editar `.reversa/{config.toml,state.json,setup.json}` ou `_reversa_docs/assets/data/*.json` | alto | baixo | Validar parse de todos os JSONs alterados após edição e realizar checagem estrutural no `config.toml`. |
| Sobrescrita acidental de `archive/` ou features encerradas (`001`, `002`) | alto | baixo | Não tocar em `archive/`, `_reversa_forward/001-*` ou `_reversa_forward/002-*`; validar via `git status` antes do commit. |
| Preferência de tema salva em `pentatonica_theme` não migrar ou gerar exceção em ambientes restritos | médio | baixo | Cobrir os 4 cenários (vazio, legado, novo prioritário, storage bloqueado) na suíte unitária `tests/branding-and-theme.test.ts`. |

## 10. Critério de pronto

- [ ] Todas as ações do `actions.md` marcadas `[X]`
- [ ] `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`) aprovado com código de saída `0` e geração exclusiva de `dist/braco-vivo.html`
- [ ] Nova suíte `tests/branding-and-theme.test.ts` aprovada cobrindo identidade **Braço Vivo**, migração retrocompatível de tema e ausência de resquícios
- [ ] `.reversa/{config.toml,state.json,setup.json}` e `_reversa_docs/` alinhados para **Braço Vivo** com links para `features/pentatonica.html` íntegros
- [ ] `README.md` com raiz `braco-vivo/` e commit limpo registrado na branch `main`
- [ ] `legacy-impact.md` e `regression-watch.md` gerados pelo `/reversa-coding` e adendo `003-renomeacao-braco-vivo.md` convergido pelo `/reversa-sync`

## 11. Histórico de alterações

| Data | Alteração | Autor |
|---|---|---|
| 2026-12-10 | Versão inicial gerada por `/reversa-plan` | reversa |
