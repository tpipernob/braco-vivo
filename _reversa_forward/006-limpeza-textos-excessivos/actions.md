# Actions: Remoção de Textos Excessivos e Técnicos da Interface

> Identificador: `006-limpeza-textos-excessivos`
> Data: `2026-12-10`
> Roadmap: `_reversa_forward/006-limpeza-textos-excessivos/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 6 |
| Paralelizáveis (`[//]`) | 4 |
| Maior cadeia de dependência | 3 (`T003 → T005 → T006`) |

## Fase 1, Preparação

> n/a — Nenhum setup, scaffolding ou migração de dados é necessário para esta limpeza estática.

## Fase 2, Testes

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T001 | Estender `tests/branding-and-theme.test.ts` validando em `index.html` ausência de `"Arquivo autônomo HTML5 + Web Audio API"`, `"Funciona offline em computadores, tablets e smartphones"` e `class="stage-desc"`, assinatura exata de `<footer>` e preservação de `.nav-brand-tagline` e dicas instrucionais internas | - | `[//]` | `tests/branding-and-theme.test.ts` | 🟢 | [X] |
| `[//]` T002 | Estender `tests/singlefile-bundle.test.ts` validando em `dist/braco-vivo.html` ausência dos textos técnicos removidos e de `.stage-desc`, igualdade exata do conteúdo normalizado de `<footer>` (`Braço Vivo — Estúdio Interativo de Guitarra`) e preservação dos `3` ícones offline | - | `[//]` | `tests/singlefile-bundle.test.ts` | 🟢 | [X] |

## Fase 3, Núcleo

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T003 | Atualizar `index.html` reduzindo `<footer>` para `Braço Vivo — Estúdio Interativo de Guitarra` e removendo os 4 parágrafos `<p class="stage-desc">` das abas (`#viewPenta`, `#viewChords`, `#viewWorship`, `#viewCifra`), preservando `.nav-brand-tagline` e todas as dicas instrucionais internas | - | `[//]` | `index.html` | 🟢 | [X] |
| `[//]` T004 | Remover as duas regras CSS órfãs `.stage-desc` em `src/styles/main.css` (base mobile e breakpoint `>= 768px`), preservando a estilização de `footer` e o layout `mobile-first` | - | `[//]` | `src/styles/main.css` | 🟢 | [X] |

## Fase 4, Integração

> n/a — Nenhum módulo TypeScript ou contrato externo referencia os textos removidos.

## Fase 5, Polimento

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T005 | Executar `npm run check` (`tsc --noEmit`, `vite build` gerando exclusivamente `dist/braco-vivo.html`, `vitest run`) validando `0` erros TypeScript, `100%` dos testes aprovados e preservação dos `28` arquivos em `archive/` | T001, T002, T003, T004 | - | `dist/braco-vivo.html` | 🟢 | [X] |
| T006 | Realizar conferência visual em navegador real confirmando ausência dos textos removidos nas 4 abas e no rodapé, alinhamento limpo dos cabeçalhos, preservação das dicas internas e `0` erros de console nos temas escuro e claro | T005 | - | `index.html`, `dist/braco-vivo.html` | 🟢 | [X] |

## Notas de execução

- Política verificada em `.reversa/reversa-config.json`: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário).
- `index.html` e `src/styles/main.css` atualizados conforme esclarecimentos `1a`, `2b`, `3a`: rodapé reduzido para `Braço Vivo — Estúdio Interativo de Guitarra`, removidos os 4 parágrafos `.stage-desc` e suas 2 regras CSS órfãs, mantendo `.nav-brand-tagline` e todas as dicas instrucionais internas.
- `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`): `0` erros TypeScript, artefato único offline `dist/braco-vivo.html` (`271,83 kB`, gzip `75,45 kB`, único arquivo em `dist/`, `0` CDNs, `0` `fetch()`, `3` ícones embutidos offline) e **32/32 testes aprovados** em 5 suítes.
- Conferência em navegador real (`http://localhost:4173/`): `0` elementos `.stage-desc` nas 4 abas, `<footer>` exibindo estritamente `"Braço Vivo — Estúdio Interativo de Guitarra"`, dicas internas preservadas, `0 px` de overflow horizontal, `0` falhas de rede e `0` erros de console nos temas escuro e claro.

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-to-do` | reversa |
| 2026-12-10 | Todas as 6 ações (T001–T006) concluídas via `/reversa-coding` | reversa |
