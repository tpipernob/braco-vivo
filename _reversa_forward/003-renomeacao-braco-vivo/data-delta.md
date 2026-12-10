# Data Delta: Verificação e Efetivação da Renomeação para Braço Vivo

> Identificador: `003-renomeacao-braco-vivo`
> Data: `2026-12-10`
> Base no legado: `_reversa_sdd/architecture.md#2-modelo-conceitual-de-dados-erd-em-memoria` e `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas`

## 1. Entidades musicais em memória

Nenhuma entidade do modelo conceitual em memória (`HARMONIC_FIELD`, `DEGREE`, `CAGED_MATRIX`, `CHORD_VARIANT`, `GUITAR_STRING`, `NOTE_POSITION`, `SONG_PROGRESSION`, `CIFRA_INPUT`, `PARSED_CHORD`, `CAGED_TEMPLATE`) sofre alteração de estrutura, tipo ou regra de negócio.

## 2. Delta de persistência no navegador (`localStorage`)

| Campo / Chave | Antes (legado `v30`/`v31` e entrega `002`) | Depois (entrega `003`) | Tipo de mudança | Regra de migração |
|---|---|---|---|---|
| `localStorage["pentatonica_theme"]` | Chave única de leitura e escrita (`"dark" \| "light"`). | Chave legada somente leitura (fallback). | Alterada (depreciada para escrita) | Se `braco_vivo_theme` estiver ausente, `loadSavedTheme()` lê `pentatonica_theme` para manter a escolha anterior do usuário. |
| `localStorage["braco_vivo_theme"]` | Inexistente. | Chave canônica de leitura prioritária e escrita (`"dark" \| "light"`). | Nova | Gravada em toda chamada a `applyTheme()` (incluindo inicialização após leitura do fallback). Quando ambas estiverem ausentes ou storage inacessível, assume `"dark"`. |

## 3. Delta de metadados de runtime, pacote e processo

| Local | Campo / Símbolo | Valor anterior | Valor novo | Preservação |
|---|---|---|---|---|
| `window` (runtime navegador) | Propriedade global de inspeção da ponte UI | `window.__PENTATONICA_API__` (`PentatonicaWindowApi`) | `window.__BRACO_VIVO_API__` (`BracoVivoWindowApi`) | Todas as 81 funções globais em `window` permanecem com nomes idênticos. |
| `package.json` & `package-lock.json` | `name` / `packages[""].name` | `"pentatonica"` | `"braco-vivo"` | Versão `1.0.0`, scripts e `devDependencies` preservados. |
| Artefato de distribuição (`vite.config.ts`) | Arquivo de saída em `dist/` | `dist/pentatonica.html` | `dist/braco-vivo.html` | Formato single-file 100% offline preservado. |
| `.reversa/config.toml` | `[project].name` | `"Pentatonica"` | `"Braço Vivo"` | Demais seções (`[user]`, `[output]`, `[agents]`, `[specs]`) intactas. |
| `.reversa/state.json` | `project` | `"Pentatonica"` | `"Braço Vivo"` | Lista `modules_analyzed` e paths `_reversa_sdd/pentatonica/*` intactos. |
| `.reversa/setup.json` | `project-name` | `"Pentatonica"` | `"Braço Vivo"` | Demais campos intactos. |
| `_reversa_docs/.config.json` | `projectName` | `"Pentatonica"` | `"Braço Vivo"` | `features: ["pentatonica", ...]` e `pages: ["features/pentatonica.html", ...]` intactos. |
