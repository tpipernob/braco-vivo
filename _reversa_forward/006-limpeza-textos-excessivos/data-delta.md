# Data Delta: Remoção de Textos Excessivos e Técnicos da Interface

> Identificador: `006-limpeza-textos-excessivos`
> Data: `2026-12-10`
> Base no legado: `_reversa_sdd/architecture.md#2-modelo-conceitual-de-dados-erd-em-memoria`

## 1. Resumo do impacto em dados

Esta feature atua exclusivamente sobre textos estáticos da camada de apresentação (`index.html` e `src/styles/main.css`) e asserções da suíte de testes (`tests/`). **Nenhum** modelo em memória (`state`, `mcState`, `wsState`, `cfState`, `MobileUiState`), **nenhuma** chave de `localStorage` (`braco_vivo_theme`, `pentatonica_theme`) e **nenhum** ativo gráfico em `src/assets/` sofre alteração.

## 2. Migrações necessárias

Nenhuma (`n/a`).
