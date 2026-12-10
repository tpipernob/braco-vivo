# Legacy Impact: Verificação e Efetivação da Renomeação para Braço Vivo

> Identificador: `003-renomeacao-braco-vivo`
> Data: `2026-12-10`
> Política de edição do legado (`.reversa/reversa-config.json`): `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário)

## 1. Mapa de arquivos afetados

| Arquivo afetado | Componente | Tipo | Severidade | Justificativa |
|---|---|---|---|---|
| `index.html` | Estrutura de Views (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | MEDIUM | Atualiza `<title>`, adiciona barra de marca **Braço Vivo • Estúdio Interativo de Guitarra** com ícone SVG vetorial em `nav.main-nav` e atualiza assinatura do rodapé. |
| `src/styles/main.css` | Apresentação & Temas (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Adapta `.main-nav` para duas linhas responsivas e adiciona classes `.nav-header-row`, `.nav-brand`, `.nav-brand-mark`, `.nav-brand-name`, `.nav-brand-sep` e `.nav-brand-tagline` compatíveis com temas escuro e claro. |
| `src/core/theme.ts` | `core-audio-theme` (`_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme`) | `delta-de-dados` | MEDIUM | Migra chave de gravação/leitura prioritária de `pentatonica_theme` para `braco_vivo_theme`, mantendo leitura retrocompatível de `pentatonica_theme`. |
| `src/ui/window-actions.ts` | Ponte UI (`_reversa_sdd/addenda/002-modularizacao-e-git.md`) | `regra-alterada` | LOW | Renomeia tipo `PentatonicaWindowApi` e referência `window.__PENTATONICA_API__` para `BracoVivoWindowApi` e `window.__BRACO_VIVO_API__`, preservando as 81 funções globais. |
| `package.json`, `package-lock.json`, `vite.config.ts` | Empacotamento & Manifesto (`_reversa_sdd/addenda/002-modularizacao-e-git.md`) | `regra-alterada` | MEDIUM | Altera identificador do pacote para `braco-vivo` e renomeia o artefato offline de saída de `dist/pentatonica.html` para `dist/braco-vivo.html`. |
| `tests/branding-and-theme.test.ts`, `tests/singlefile-bundle.test.ts`, `tests/node-env.d.ts` | Suíte de Testes (`_reversa_sdd/addenda/002-modularizacao-e-git.md`) | `componente-novo` | LOW | Adiciona 9 novos testes cobrindo migração retrocompatível de tema, identidade pública **Braço Vivo**, metadados `.reversa/`, `_reversa_docs/` e integridade de `archive/`, além de estender validações do bundle `dist/braco-vivo.html`. |
| `README.md` | Documentação Operacional (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `regra-alterada` | LOW | Atualiza título, descrição, comandos, artefato `dist/braco-vivo.html` e pasta raiz da árvore (`braco-vivo/`). |
| `.reversa/config.toml`, `.reversa/state.json`, `.reversa/setup.json` | Metadados do Reversa | `regra-alterada` | LOW | Alinha nome do projeto para `Braço Vivo`, preservando todos os registros do módulo `pentatonica` e checkpoints da extração. |
| `_reversa_docs/{*.html,features/*.html,.config.json,assets/img/seal*.svg,assets/data/features-index.json,assets/data/soul.json,assets/js/data.js}` | Mini-site Visual de Documentação | `regra-alterada` | LOW | Atualiza marca e títulos do projeto para **Braço Vivo** em todas as 12 páginas HTML, selos SVG e dados de apresentação, preservando rotas `features/pentatonica.html` e IDs de módulo. |

## 2. Diff conceitual por componente

- **`core-audio-theme`:** O módulo de tema (`src/core/theme.ts`) passa a gravar em `localStorage["braco_vivo_theme"]` e implementa leitura em cascata (`braco_vivo_theme` → `pentatonica_theme` → `"dark"`), garantindo transição transparente para usuários que já tinham preferência salva no nome antigo sem apagar a chave legada.
- **Estrutura de Views e Estilos (`index.html`, `src/styles/main.css`):** A barra de navegação superior deixa de começar diretamente nos 4 botões de aba e ganha uma faixa superior dedicada com a identidade **Braço Vivo • Estúdio Interativo de Guitarra** (ícone vetorial SVG inline sem assets externos) alinhada ao alternador de tema, evitando quebras de linha apertadas e comunicando o propósito integral das 4 abas.
- **Empacotamento e Ponte UI (`vite.config.ts`, `package.json`, `src/ui/window-actions.ts`):** O contrato de distribuição offline muda exclusivamente de nome (`dist/pentatonica.html` → `dist/braco-vivo.html`) e identificador de pacote (`pentatonica` → `braco-vivo`), mantendo 100% intactas a autonomia offline (`0` CDNs, `0` `fetch()`) e todas as 81 ações registradas em `window`.
- **Verificação Automatizada (`tests/`):** A suíte passa de 14 para 23 testes automatizados (4 arquivos), transformando a conformidade da renomeação e a retrocompatibilidade de tema em guarda contínua executada a cada `npm run check`.
- **Documentação, Metadados e Mini-site (`README.md`, `.reversa/`, `_reversa_docs/`):** A identidade do produto fica uniforme em toda a superfície do repositório e da documentação interativa, distinguindo claramente o produto (**Braço Vivo**) do primeiro módulo musical (`pentatonica`).

## 3. Preservadas

Todas as regras musicais, visuais, sonoras e históricas 🟢 confirmadas no legado e nas entregas anteriores permanecem intactas:

- `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas`: `RN-01` (afinação padrão 6 cordas, 19 casas), `RN-02` (relativas maior/menor), `RN-05`–`RN-07` (Aba 1 Pentatônica e Células Geométricas), `RN-08`–`RN-10` (Aba 2 Matrizes CAGED e Tríades), `RN-11`–`RN-12` (Aba 3 Worship Studio), `RN-13`–`RN-15` (Aba 4 Montador de Cifra PT-BR).
- `_reversa_sdd/addenda/001-correcoes-specs-v30.md`: correções `W001`–`W004` e `O001` (isolamento do Ambient Pad, desligamento ao sair da Aba 3, marcadores `X` permanentes nas Abas 2 e 3, `topPad` da Aba 4).
- `_reversa_sdd/addenda/002-modularizacao-e-git.md`: modularização TypeScript em `src/` (incluindo `src/modules/pentatonica/`), arquivamento intacto dos 28 snapshots em `archive/`, controle de versão na branch `main` e execução 100% offline.

## 4. Modificadas

1. **`RN-03` (`_reversa_sdd/domain.md#2-regras-de-negocio-implicitas`):** Chave canônica de persistência do tema em `localStorage` alterada de `"pentatonica_theme"` para `"braco_vivo_theme"`, com leitura retrocompatível da chave legada `"pentatonica_theme"` quando a nova chave ainda não existe.
2. **Identidade do sistema (`_reversa_sdd/soul.md#1-proposito`, `_reversa_sdd/architecture.md#1-visao-geral-arquitetural`):** Nome público do aplicativo alterado de `Pentatonica` ("Estúdio de Guitarra — Pentatônica, Matrizes CAGED & Tríades") para **Braço Vivo — Estúdio Interativo de Guitarra** (`braco-vivo`), com exposição global da ponte UI renomeada para `window.__BRACO_VIVO_API__`.
3. **Contrato do artefato offline (`_reversa_sdd/addenda/002-modularizacao-e-git.md#impacto-por-artefato-da-extracao`, `RN-05` da `002`):** Artefato HTML único de distribuição renomeado de `dist/pentatonica.html` para `dist/braco-vivo.html`.
