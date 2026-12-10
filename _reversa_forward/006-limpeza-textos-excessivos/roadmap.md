# Roadmap: Remoção de Textos Excessivos e Técnicos da Interface

> Identificador: `006-limpeza-textos-excessivos`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/006-limpeza-textos-excessivos/requirements.md`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA

## 1. Resumo da abordagem

A entrega remove exatamente os textos excessivos aprovados pelo usuário na Sessão de Esclarecimentos (`1a`, `2b`, `3a`): em `index.html`, reduz o conteúdo de `<footer>` para a assinatura enxuta `Braço Vivo — Estúdio Interativo de Guitarra` (retirando `"• Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones."`) e remove os 4 parágrafos descritivos `<p class="stage-desc">` abaixo do título de cada aba (`#viewPenta`, `#viewChords`, `#viewWorship`, `#viewCifra`). Em `src/styles/main.css`, remove as duas regras CSS órfãs de `.stage-desc` (base e breakpoint `>= 768px`), mantendo intactos o subtítulo `.nav-brand-tagline` no cabeçalho e todos os 4 grupos de dicas instrucionais internas das abas. Por fim, estende `tests/branding-and-theme.test.ts` e `tests/singlefile-bundle.test.ts` para garantir `0` ocorrências dos textos removidos tanto em `index.html` quanto em `dist/braco-vivo.html`, validar a assinatura exata do rodapé e confirmar paridade visual e funcional via `npm run check` e navegador real.

## 2. Princípios aplicados

> Nota: `.reversa/principles.md` não está configurado neste repositório; a verificação ancora-se nas decisões fundadoras registradas em `_reversa_sdd/soul.md#3-decisoes-fundadoras` e nos adendos vigentes (`002`–`005`).

| Princípio | Como a feature se relaciona | Status |
|---|---|---|
| D1. Artefato único HTML autônomo (`0` dependências externas, abertura via `file://`) | Embora o texto anunciando o funcionamento offline saia do rodapé visual, `dist/braco-vivo.html` continua 100% autocontido com os 3 ícones embutidos e `0` requisições externas. | respeita |
| D2. Ativos vetoriais leves e sem dependências remotas | Nenhum ativo gráfico ou dependência externa é adicionado ou degradado. | respeita |
| D3. Preservação das 4 abas musicais, tema retrocompatível e `28` snapshots históricos | Nenhum módulo em `src/modules/*`, arquivo de áudio/tema em `src/core/*` ou arquivo em `archive/` é modificado. | respeita |

## 3. Decisões técnicas

| ID | Decisão | Justificativa | Alternativas descartadas | Confidência |
|---|---|---|---|---|
| D-01 | Reduzir `<footer>` em `index.html` (linhas 979–981) para exatamente `Braço Vivo — Estúdio Interativo de Guitarra` | Atende integralmente `RF-01`, `RF-02`, `RN-01` e a decisão `1a` do usuário, mantendo compatibilidade visual com a regra `footer` em `src/styles/main.css` (`padding: 8px 4px 12px`). | (a) Remover `<footer>` por completo; (b) Reduzir apenas para `"Braço Vivo"`. | 🟢 |
| D-02 | Remover os 4 elementos `<p class="stage-desc">` de `index.html` (linhas 135, 305, 547 e 804) e podar as duas regras CSS mortas `.stage-desc` em `src/styles/main.css` (linhas 555–559 e 1794–1796) | Atende `RF-03`, `RN-02` e a decisão `2b`, evita código CSS morto e foi confirmado por busca em `src/` que `0` scripts TypeScript referenciam `.stage-desc`. | (a) Ocultar com `display: none` deixando texto inútil no HTML compilado; (b) Remover também `.nav-brand-tagline`. | 🟢 |
| D-03 | Preservar intactos `.nav-brand-tagline` no cabeçalho e todos os 4 grupos de dicas instrucionais internas (`"• Arraste para explorar"`, `#mcMuteHint`, instruções de progressão nas Abas 2 e 3 e os 4 readouts de toque) | Respeita estritamente `RN-02` e as decisões `2b` e `3a` do usuário. | (a) Encurtar ou remover dicas instrucionais sem solicitação. | 🟢 |
| D-04 | Estender `tests/branding-and-theme.test.ts` e `tests/singlefile-bundle.test.ts` com asserções explícitas de ausência dos textos removidos (`Arquivo autônomo HTML5 + Web Audio API`, `Funciona offline em computadores, tablets e smartphones`, `class="stage-desc"`), exatidão do `<footer>` normalizado e preservação de `.nav-brand-tagline` e das dicas internas | Cobre integralmente `RF-04`, `RNF-03` e `RNF-05` dentro da rotina `npm run check`, evitando reintrodução acidental dos textos. | (a) Validação apenas visual manual. | 🟢 |

## 4. Premissas

> Nenhuma premissa aberta: todas as 3 dúvidas de `requirements.md` foram resolvidas na Sessão de Esclarecimentos 2026-12-10 (`1a`, `2b`, `3a`).

| Premissa | Origem (`requirements.md` seção) | Risco se errada |
|---|---|---|
| n/a (`0` marcadores `[DÚVIDA]` restantes) | Seção 9 (`Esclarecimentos`) e Seção 10 (`Lacunas`) | n/a |

## 5. Delta arquitetural

| Componente | Arquivo de origem no legado | Tipo de mudança | Resumo |
|---|---|---|---|
| Apresentação & Estrutura de Views (`index.html`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (atualizado por `003`, `004`, `005`) | regra-alterada | `<footer>` passa a exibir somente `Braço Vivo — Estúdio Interativo de Guitarra` e os 4 `<p class="stage-desc">` das abas são removidos, mantendo `.nav-brand-tagline` e dicas internas intactas. |
| Apresentação & Temas (`src/styles/main.css`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (atualizado por `004`) | regra-alterada | Removidas as duas regras CSS órfãs de `.stage-desc` (mobile base e breakpoint `>= 768px`). |
| Suíte de Testes (`tests/branding-and-theme.test.ts`, `tests/singlefile-bundle.test.ts`) | `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` (atualizado por `003`–`005`) | regra-alterada | Acrescentadas asserções garantindo `0` ocorrências dos textos técnicos e `.stage-desc`, exatidão do rodapé enxuto e preservação de `.nav-brand-tagline` e dicas internas em `index.html` e `dist/braco-vivo.html`. |

## 6. Delta no modelo de dados

- Resumo das mudanças: Nenhuma alteração em estruturas de dados em memória, chaves de `localStorage` ou ativos binários.
- Detalhe completo em: `_reversa_forward/006-limpeza-textos-excessivos/data-delta.md`

## 7. Delta de contratos externos

> Não aplicável: `0` contratos externos de rede conforme `_reversa_sdd/architecture.md#3-integracoes-externas`. O diretório `interfaces/` é omitido.

| Contrato | Tipo | Arquivo de detalhe |
|---|---|---|
| n/a (`0` contratos externos) | n/a | n/a |

## 8. Plano de migração

n/a — Alteração estritamente de marcação HTML/CSS estática e testes, sem impacto em armazenamento local ou arquivos históricos.

## 9. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|---|---|---|---|
| Algum script em `src/` ou teste existente depender de `.stage-desc` ou da frase antiga do rodapé | médio | baixo | Auditoria via `grep` em `src/` e `tests/` já confirmou `0` referências em `src/` e apenas `expect(footer.textContent).toContain("Braço Vivo — Estúdio Interativo de Guitarra")` em `tests/singlefile-bundle.test.ts`, que continuará passando e será tornado exato (`toBe`). |
| Desalinhamento vertical nos cabeçalhos das 4 abas em desktop após retirar `.stage-desc` | baixo | baixo | `.stage-desc` já era `display: none` no mobile; conferir visualmente o alinhamento de `.stage-header` em desktop (`1280 × 800`) e mobile (`390 × 844`) nos temas escuro e claro via navegador real. |

## 10. Critério de pronto

- [ ] Todas as ações do `actions.md` marcadas `[X]`
- [ ] `index.html` e `dist/braco-vivo.html` contêm `0` ocorrências do texto técnico removido e `0` elementos `.stage-desc`
- [ ] `<footer>` exibe exatamente `Braço Vivo — Estúdio Interativo de Guitarra`
- [ ] `.nav-brand-tagline` e os 4 grupos de dicas instrucionais internas permanecem intactos
- [ ] `npm run check` conclui com código `0` e `100%` dos testes aprovados
- [ ] Conferência visual em navegador real confirma cabeçalhos das 4 abas e rodapé limpos nos temas escuro e claro com `0` erros de console
- [ ] `legacy-impact.md` e `regression-watch.md` gerados e verificados

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-plan` | reversa |
