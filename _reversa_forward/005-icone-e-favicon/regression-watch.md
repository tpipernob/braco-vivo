# Regression Watch: Criação do Ícone Oficial do Site e Adição no Favicon

> Identificador: `005-icone-e-favicon`
> Data: `2026-12-10`

## Itens sob vigilância

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|---|---|---|---|---|
| W001 | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (atualizado por `003-renomeacao-braco-vivo`) | `index.html` e `dist/braco-vivo.html` declaram os 3 vínculos oficiais de ícone (`rel="icon"` `image/svg+xml`, `rel="icon"` `image/png` `32×32` e `rel="apple-touch-icon"` `180×180`) e `.nav-brand-mark` exibe o medalhão escuro unificado (`viewBox="0 0 64 64"`, tônica `#e05246`). | presença | Ausência de qualquer um dos 3 `<link>` de ícone no `<head>` ou divergência visual/estrutural em `.nav-brand-mark`. |
| W002 | `_reversa_sdd/soul.md#3-decisoes-fundadoras` (D1) e `_reversa_sdd/architecture.md#3-integracoes-externas` | O plugin `inlineIconLinks()` em `vite.config.ts` embute os 3 ícones como `data:` URIs dentro de `dist/braco-vivo.html`, mantendo `dist/` com exatamente 1 arquivo (`braco-vivo.html`), `0` URLs externas e acréscimo de peso de ícones `<= 25 KB`. | presença | Existência de arquivos `.svg`/`.png` soltos em `dist/`, `<link rel="*icon*">` com `href` relativo/HTTP não inlined em `dist/braco-vivo.html` ou peso dos 3 ícones acima de `25 KB`. |
| W003 | `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` | O ativo vetorial `src/assets/favicon.svg` permanece estático e seguro (`0` `<script>`, `0` `<foreignObject>`, `0` atributos `on*`, `0` URLs externas) e os PNGs em `src/assets/` mantêm cabeçalho válido nas dimensões exatas `32 × 32` e `180 × 180`. | ausência | Presença de marcação executável ou URL remota em `src/assets/favicon.svg`, ou corrupção/dimensão incorreta em `favicon-32x32.png` ou `apple-touch-icon.png`. |

## Observações

- **O001 (sem peso de regressão):** O gerador `scripts/generate-icons.mjs` é um utilitário de build zero-dependências; caso a geometria ou paleta de `src/assets/favicon.svg` seja alterada no futuro, o script deve ser atualizado em sincronia e re-executado antes de `npm run check`.

## Histórico de re-extrações

<!-- Preenchido automaticamente pelo agente reverso quando `/reversa` rodar novamente sobre o código evoluído. -->

## Arquivadas

<!-- Itens arquivados após estabilização em re-extrações futuras. -->
