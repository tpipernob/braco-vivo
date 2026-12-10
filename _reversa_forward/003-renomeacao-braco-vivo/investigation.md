# Investigation: Verificação e Efetivação da Renomeação para Braço Vivo

> Identificador: `003-renomeacao-braco-vivo`
> Data: `2026-12-10`
> Roadmap: `_reversa_forward/003-renomeacao-braco-vivo/roadmap.md`

## 1. Levantamento do estado atual no repositório

A varredura completa do workspace após a edição inicial de renomeação identificou quatro camadas distintas de ocorrências de `Pentatonica` / `pentatonica` / `Estúdio de Guitarra`:

| Camada | Arquivos inspecionados | Situação atual | Ação necessária |
|---|---|---|---|
| **Aplicação e Build (superfície pública)** | `index.html`, `src/styles/main.css`, `package.json`, `package-lock.json`, `vite.config.ts`, `src/core/theme.ts`, `src/ui/window-actions.ts`, `tests/singlefile-bundle.test.ts` | Já atualizados para `Braço Vivo` / `braco-vivo` / `dist/braco-vivo.html` / `braco_vivo_theme` / `__BRACO_VIVO_API__` no working tree, ainda sem commit. | Verificar exaustivamente via novos testes automatizados (`RF-01`–`RF-04`). |
| **Documentação operacional** | `README.md` | Título, descrição e comandos já atualizados, exceto linha 8 (`Pentatonica/` na árvore de estrutura). | Atualizar linha 8 para `braco-vivo/` (`RF-05`). |
| **Metadados `.reversa/` e mini-site `_reversa_docs/`** | `.reversa/{config.toml,state.json,setup.json}`, `_reversa_docs/{*.html,features/*.html,.config.json,assets/img/seal*.svg,assets/data/features-index.json,assets/data/soul.json,assets/js/data.js}` | Ainda referenciam `Pentatonica` como nome do projeto/título das páginas. | Atualizar nome do projeto para `Braço Vivo` preservando slugs/links do módulo `pentatonica` (`RF-06`). |
| **Domínio musical da Aba 1 e Histórico** | `src/modules/pentatonica/*`, `archive/*` (28 arquivos), `_reversa_sdd/pentatonica/*`, `_reversa_forward/001-*`, `_reversa_forward/002-*` | Referenciam legitimamente a Escala Pentatônica (Aba 1) ou snapshots históricos. | Preservar 100% intactos (`RN-04`, `RNF-03`). |

## 2. Alternativas avaliadas

### A. Migração da chave de tema em `localStorage`
- **Alternativa 1 (escolhida):** Gravar sempre em `braco_vivo_theme` e ler com fallback `localStorage.getItem("braco_vivo_theme") || localStorage.getItem("pentatonica_theme") || "dark"` dentro de `try/catch`.
  - *Vantagem:* zero perda de preferência do usuário, compatível com modo privado/navegadores sem storage, zero efeito colateral destrutivo.
- **Alternativa 2 (descartada):** Remover a chave legada via `localStorage.removeItem("pentatonica_theme")` durante a leitura.
  - *Motivo do descarte:* se o usuário abrir temporariamente um snapshot histórico em `archive/` no mesmo domínio/origem, perderia a preferência antiga; manter a chave legada em leitura somente é mais seguro.

### B. Atualização do mini-site `_reversa_docs/`
- **Alternativa 1 (escolhida):** Atualização cirúrgica e verificada dos títulos de projeto, selos, `.config.json`, `soul.json`, `features-index.json` e `assets/js/data.js` preservando todas as rotas (`features/pentatonica.html`), gráficos D3/Three.js/Highcharts e IDs de módulo (`pentatonica`).
  - *Vantagem:* determinístico, offline, verificável por teste automatizado e sem risco de quebrar referências ao módulo da Aba 1.
- **Alternativa 2 (descartada):** Substituição global case-insensitive em toda a pasta `_reversa_docs/`.
  - *Motivo do descarte:* quebraria links (`href="features/pentatonica.html"`), metadados (`data-page="feature-pentatonica"`, `_reversa_sdd/pentatonica/requirements.md`) e nós dos grafos (`metrics.json`, `deps.json`).

### C. Verificação de efetivação da renomeação
- **Alternativa 1 (escolhida):** Criar uma suíte dedicada `tests/branding-and-theme.test.ts` executada junto ao `npm test` / `npm run check`.
  - *Vantagem:* evita regressões futuras caso alguém reintroduza o nome antigo no `<title>`, `README.md`, `package.json`, `.reversa/` ou quebre o fallback de tema.
- **Alternativa 2 (descartada):** Conferência manual única via `grep`.
  - *Motivo do descarte:* não protege contra regressões futuras e não gera evidência automatizada repetível.

## 3. Padrões aplicáveis

- **Dual-read / Write-new para chaves de armazenamento local:** padrão clássico de migração segura de chaves de preferência no cliente sem exigir migração síncrona destrutiva.
- **Separação entre marca de produto e nome de domínio (Ubiquitous Language):** o produto chama-se **Braço Vivo**, enquanto o primeiro módulo de domínio continua sendo **Pentatônica** (`pentatonica`).
- **Smoke test de contrato de artefato single-file:** validar o HTML final compilado (`dist/braco-vivo.html`) além do código-fonte, garantindo que o que o usuário abre via `file://` corresponde exatamente às especificações.
