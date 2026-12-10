# Data Delta: Criação do Ícone Oficial do Site e Adição no Favicon

> Identificador: `005-icone-e-favicon`
> Data: `2026-12-10`
> Base no legado: `_reversa_sdd/architecture.md#2-modelo-conceitual-de-dados-erd-em-memoria` e `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md`

## 1. Resumo do impacto em dados

Esta feature **não adiciona, altera nem remove** nenhuma estrutura de dados em memória (`state`, `mcState`, `wsState`, `cfState`, `MobileUiState`) e **não altera** nenhuma chave de persistência em `localStorage` (`braco_vivo_theme` e fallback legado `pentatonica_theme`).

A única adição de conteúdo estático consiste nos ativos gráficos do ícone oficial da marca armazenados no código-fonte e embutidos no artefato único offline `dist/braco-vivo.html`.

## 2. Ativos estáticos adicionados

| Ativo no repositório | Formato / Dimensão | Uso em runtime | Forma no `dist/braco-vivo.html` |
|---|---|---|---|
| `src/assets/favicon.svg` | SVG (`viewBox="0 0 64 64"`, proporção `1:1`) | Favicon principal (`<link rel="icon" type="image/svg+xml">`) | Embutido como `data:image/svg+xml;charset=utf-8,...` (ou `base64`) |
| `src/assets/favicon-32x32.png` | PNG RGBA (`32 × 32` px) | Fallback matricial (`<link rel="icon" type="image/png" sizes="32x32">`) | Embutido como `data:image/png;base64,...` |
| `src/assets/apple-touch-icon.png` | PNG RGBA (`180 × 180` px) | Ícone de atalho móvel (`<link rel="apple-touch-icon" sizes="180x180">`) | Embutido como `data:image/png;base64,...` |

## 3. Persistência e migrações

- **`localStorage`:** Intacto (`braco_vivo_theme` + leitura retrocompatível de `pentatonica_theme`).
- **Banco de dados / APIs remotas:** Inexistentes (`0` alterações).
- **Migrações necessárias:** Nenhuma (`n/a`).
