# Adendo: Verificação e Efetivação da Renomeação para Braço Vivo

> Identificador: `003-renomeacao-braco-vivo`
> Data: `2026-12-10T16:12:39Z`
> Cenário: `legado`

## Vigência

Vigente desde 2026-12-10.

## Resumo da entrega

Esta entrega verificou de ponta a ponta e efetivou a renomeação do aplicativo de **Pentatonica** para **Braço Vivo — Estúdio Interativo de Guitarra** (`braco-vivo`), alinhando identidade visual (`<title>`, faixa de marca SVG na barra superior e rodapé), manifesto de pacote (`package.json` e `package-lock.json`), artefato único offline (`dist/braco-vivo.html` sem gerar `dist/pentatonica.html`), migração retrocompatível da chave de tema (`pentatonica_theme` → `braco_vivo_theme`), ponte global `window.__BRACO_VIVO_API__`, documentação (`README.md`), metadados `.reversa/`, mini-site visual `_reversa_docs/` e cobertura automatizada (`tests/branding-and-theme.test.ts`, totalizando `23/23` testes aprovados), preservando integralmente o módulo interno `src/modules/pentatonica/` e os `28` snapshots históricos em `archive/`, com commit limpo (`0fcea50`) na branch `main`. Todas as **12 de 12 ações** (`T001`–`T012`) de `actions.md` foram concluídas.

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| `_reversa_sdd/soul.md` | `#1-proposito` | `regra-alterada` | O nome público oficial do sistema passa a ser **Braço Vivo — Estúdio Interativo de Guitarra** (`braco-vivo`) em substituição a `Pentatonica`, preservando o identificador `pentatonica` exclusivamente para o módulo da Aba 1; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#1-visao-geral-arquitetural` | `regra-alterada` | A barra de navegação (`nav.main-nav`) incorpora faixa de marca **Braço Vivo • Estúdio Interativo de Guitarra** com ícone SVG vetorial inline, `<title>` e rodapé atualizados, e a ponte global de interface em `src/ui/window-actions.ts` passa a expor `window.__BRACO_VIVO_API__` (`BracoVivoWindowApi`); ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#2-modelo-conceitual-de-dados-erd-em-memoria` | `delta-de-dados` | A persistência visual em `localStorage` passa a gravar na chave canônica `"braco_vivo_theme"`, mantendo leitura retrocompatível da chave legada `"pentatonica_theme"` quando a nova chave está ausente; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/domain.md` | `#2-regras-de-negocio-implicitas` | `regra-alterada` | `RN-03` passa a persistir o tema em `localStorage["braco_vivo_theme"]` com fallback de leitura em `"pentatonica_theme"` e degradação segura para `"dark"`, e o contrato do artefato offline único (introduzido como `RN-05` na entrega `002`) passa de `dist/pentatonica.html` para `dist/braco-vivo.html`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/code-analysis.md` | `#modulo-1-core-audio-theme` | `delta-de-dados` | `src/core/theme.ts` utiliza `THEME_STORAGE_KEY = "braco_vivo_theme"` com fallback `LEGACY_THEME_STORAGE_KEY = "pentatonica_theme"` em `loadSavedTheme()`, mantendo tratamento silencioso para armazenamento indisponível; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/inventory.md` | `#5-pontos-de-entrada-infraestrutura-e-testes` | `componente-novo` | Adicionada suíte `tests/branding-and-theme.test.ts` (`9` novos testes, totalizando `23/23` em 4 arquivos) auditando migração de tema, identidade pública **Braço Vivo**, metadados `.reversa/`, mini-site `_reversa_docs/` e integridade dos `28` arquivos em `archive/`, com `package.json`, `vite.config.ts` e `README.md` alinhados a `braco-vivo` e `dist/braco-vivo.html`; ver `legacy-impact.md` da feature. |

## Regras sob vigilância

- `W001`, `W002`, `W003`, `W004` — detalhes completos em `_reversa_forward/003-renomeacao-braco-vivo/regression-watch.md`.

## Fontes

- `_reversa_forward/003-renomeacao-braco-vivo/requirements.md`
- `_reversa_forward/003-renomeacao-braco-vivo/legacy-impact.md`
- `_reversa_forward/003-renomeacao-braco-vivo/regression-watch.md`
- `_reversa_forward/003-renomeacao-braco-vivo/progress.jsonl`
