# Actions: Verificação e Efetivação da Renomeação para Braço Vivo

> Identificador: `003-renomeacao-braco-vivo`
> Data: `2026-12-10`
> Roadmap: `_reversa_forward/003-renomeacao-braco-vivo/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 12 |
| Paralelizáveis (`[//]`) | 9 |
| Maior cadeia de dependência | 5 (`T001 → T003 → T010 → T011 → T012`) |

## Fase 1, Preparação

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T001 | Auditar o delta já aplicado na superfície de código e build (`index.html`, `src/styles/main.css`, `package.json`, `package-lock.json`, `vite.config.ts`, `src/core/theme.ts`, `src/ui/window-actions.ts`) frente a `RF-01`, `RF-02` e `RN-01`–`RN-04` | - | `[//]` | `index.html`, `package.json`, `vite.config.ts` | 🟢 | [X] |
| `[//]` T002 | Atualizar a linha 8 da árvore de diretórios do `README.md` de `Pentatonica/` para `braco-vivo/` e confirmar ausência de referências a `dist/pentatonica.html` ou ao título antigo | - | `[//]` | `README.md` | 🟢 | [X] |

## Fase 2, Testes

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T003 | Criar `tests/branding-and-theme.test.ts` com testes unitários da migração retrocompatível de tema (`localStorage` vazio → `"dark"`, fallback em `pentatonica_theme`, prioridade de `braco_vivo_theme`, erro de acesso bloqueado) | T001 | `[//]` | `tests/branding-and-theme.test.ts` | 🟢 | [X] |
| `[//]` T004 | Estender `tests/singlefile-bundle.test.ts` para validar no bundle `dist/braco-vivo.html` o `<title>`, a marca visível (`.nav-brand-name`, `.nav-brand-tagline`, `footer`), `window.__BRACO_VIVO_API__` e a inexistência de `dist/pentatonica.html` | T001 | `[//]` | `tests/singlefile-bundle.test.ts` | 🟢 | [X] |

## Fase 3, Núcleo

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T005 | Atualizar o nome do projeto para `"Braço Vivo"` nos metadados `.reversa/config.toml`, `.reversa/state.json` e `.reversa/setup.json`, preservando intactos o módulo `pentatonica` e os checkpoints | T001 | `[//]` | `.reversa/config.toml`, `.reversa/state.json`, `.reversa/setup.json` | 🟢 | [X] |
| `[//]` T006 | Atualizar `<title>`, cabeçalho `.project-name`, `aria-label` do selo e título de projeto nas 7 páginas raiz de `_reversa_docs/` (`index.html`, `arquitetura.html`, `deck.html`, `glossario.html`, `metricas.html`, `modulos.html`, `topologia.html`) para `Braço Vivo` preservando links para `features/pentatonica.html` | T001 | `[//]` | `_reversa_docs/index.html` | 🟢 | [X] |
| `[//]` T007 | Atualizar `<title>`, cabeçalho `.project-name` e `aria-label` do selo nas 5 páginas em `_reversa_docs/features/*.html` para `Braço Vivo`, preservando `data-page="feature-pentatonica"`, fontes `_reversa_sdd/pentatonica/*` e rotas de navegação | T001 | `[//]` | `_reversa_docs/features/pentatonica.html` | 🟢 | [X] |
| `[//]` T008 | Atualizar `projectName` em `_reversa_docs/.config.json` e os rótulos textuais/acessíveis em `_reversa_docs/assets/img/seal.svg` e `_reversa_docs/assets/img/seal-mini.svg` para `Braço Vivo` | T001 | `[//]` | `_reversa_docs/.config.json`, `_reversa_docs/assets/img/seal.svg`, `_reversa_docs/assets/img/seal-mini.svg` | 🟢 | [X] |
| `[//]` T009 | Atualizar menções ao nome do projeto em `_reversa_docs/assets/data/features-index.json`, `_reversa_docs/assets/data/soul.json` e `_reversa_docs/assets/js/data.js` para `Braço Vivo`, preservando os identificadores de módulo `pentatonica` | T001 | `[//]` | `_reversa_docs/assets/data/features-index.json`, `_reversa_docs/assets/data/soul.json`, `_reversa_docs/assets/js/data.js` | 🟢 | [X] |

## Fase 4, Integração

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T010 | Adicionar em `tests/branding-and-theme.test.ts` asserções automatizadas auditando superfície pública (`index.html`, `package.json`, `README.md`), metadados `.reversa/`, mini-site `_reversa_docs/` (incluindo link intacto para `features/pentatonica.html`) e integridade dos 28 arquivos de `archive/` | T002, T003, T005, T006, T007, T008, T009 | - | `tests/branding-and-theme.test.ts` | 🟢 | [X] |
| T011 | Executar `npm run check` (`tsc --noEmit`, `vite build` gerando `dist/braco-vivo.html`, `vitest run`) validando 0 erros, 100% de aprovação em todas as suítes e tempo inferior a 15 segundos | T004, T010 | - | `dist/braco-vivo.html` | 🟢 | [X] |

## Fase 5, Polimento

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T012 | Validar sintaxe dos JSONs/TOML editados, conferir `git status` (sem arquivos ignorados nem modificações em `archive/`, `001-*`, `002-*`) e registrar commit limpo na branch `main` | T011 | - | `.git/` | 🟢 | [X] |

## Notas de execução

- Política verificada em `.reversa/reversa-config.json`: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário).
- `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`): `0` erros TypeScript (`strict: true`), artefato único `dist/braco-vivo.html` gerado (`237,20 kB`, gzip `61,99 kB`, `0` CDNs externas, `0` `fetch()`, sem gerar `dist/pentatonica.html`) e **23/23 testes aprovados** em 4 arquivos (`tests/branding-and-theme.test.ts`, `tests/singlefile-bundle.test.ts`, `tests/theory-and-parser.test.ts`, `tests/regression-v31.test.ts`) em `< 2 s`.
- Todos os JSONs editados (`.reversa/state.json`, `.reversa/setup.json`, `_reversa_docs/.config.json`, `_reversa_docs/assets/data/features-index.json`, `_reversa_docs/assets/data/soul.json`) validados com parser JSON sem erros; `_reversa_docs/` sem referências residuais à marca antiga, mantendo rotas `features/pentatonica.html` e os `28` snapshots de `archive/` intactos.

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-to-do` | reversa |
| 2026-12-10 | Todas as 12 ações (T001–T012) concluídas via `/reversa-coding` | reversa |
