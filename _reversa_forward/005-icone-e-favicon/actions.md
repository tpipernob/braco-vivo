# Actions: Criação do Ícone Oficial do Site e Adição no Favicon

> Identificador: `005-icone-e-favicon`
> Data: `2026-12-10`
> Roadmap: `_reversa_forward/005-icone-e-favicon/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 10 |
| Paralelizáveis (`[//]`) | 6 |
| Maior cadeia de dependência | 5 (`T001 → T005 → T008 → T009 → T010`) |

## Fase 1, Preparação

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T001 | Criar o ícone oficial vetorial `src/assets/favicon.svg` (`viewBox="0 0 64 64"`) evoluindo o selo de braço e notas em medalhão quadrado arredondado escuro na paleta Estúdio Moderno / Luthiaria Sóbria (`#181a1f`–`#211b17`, borda `#382f28`, 3 cordas marfim, 2 trastes e tônica `#e05246`), livre de `<script>` ou handlers inline | - | `[//]` | `src/assets/favicon.svg` | 🟢 | [X] |
| `[//]` T002 | Criar o gerador determinístico zero-dependências `scripts/generate-icons.mjs` usando `node:zlib` e rasterização geométrica com supersampling `4×4` alinhada às coordenadas de `src/assets/favicon.svg` | - | `[//]` | `scripts/generate-icons.mjs` | 🟢 | [X] |

## Fase 2, Testes

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T003 | Estender `tests/branding-and-theme.test.ts` validando existência e segurança de `src/assets/favicon.svg` (sem `<script>`, `<foreignObject>`, atributos `on*` ou URLs externas), assinatura e dimensões de `src/assets/favicon-32x32.png` (`32×32`) e `src/assets/apple-touch-icon.png` (`180×180`) e declaração dos 3 vínculos de ícone em `index.html` | T001 | `[//]` | `tests/branding-and-theme.test.ts` | 🟢 | [X] |
| `[//]` T004 | Estender `tests/singlefile-bundle.test.ts` validando que `dist/` contém exclusivamente `dist/braco-vivo.html`, que os 3 vínculos de ícone (`svg`, `png 32×32`, `apple-touch-icon 180×180`) estão embutidos como `data:` URIs offline com `0` URLs externas e que o peso do pacote de ícones respeita `<= 25 KB` | T001 | `[//]` | `tests/singlefile-bundle.test.ts` | 🟢 | [X] |

## Fase 3, Núcleo

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T005 | Executar `scripts/generate-icons.mjs` para gerar os ativos matriciais oficiais `src/assets/favicon-32x32.png` (`32 × 32` px) e `src/assets/apple-touch-icon.png` (`180 × 180` px) | T001, T002 | - | `src/assets/favicon-32x32.png`, `src/assets/apple-touch-icon.png` | 🟢 | [X] |
| `[//]` T006 | Implementar o plugin pós-build `inlineIconLinks()` em `vite.config.ts` para embutir `<link rel="icon">` e `<link rel="apple-touch-icon">` como `data:` URIs no `generateBundle` e remover os ativos intermediários de `dist/` | - | `[//]` | `vite.config.ts` | 🟢 | [X] |
| `[//]` T007 | Ajustar o estilo de `.nav-brand-mark` em `src/styles/main.css` para exibir o medalhão oficial unificado (`32 × 32` px) sem borda dupla e com contraste consistente nos temas escuro e claro | - | `[//]` | `src/styles/main.css` | 🟢 | [X] |

## Fase 4, Integração

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T008 | Declarar os 3 vínculos de ícone (`favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`) no `<head>` de `index.html` e sincronizar o SVG inline de `.nav-brand-mark` com o medalhão oficial | T001, T005, T007 | - | `index.html` | 🟢 | [X] |

## Fase 5, Polimento

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T009 | Executar `npm run check` (`tsc --noEmit`, `vite build` gerando exclusivamente `dist/braco-vivo.html`, `vitest run`) validando `0` erros TypeScript, `100%` dos testes aprovados, peso de ícones `<= 25 KB` e preservação dos `28` arquivos em `archive/` | T003, T004, T006, T008 | - | `dist/braco-vivo.html` | 🟢 | [X] |
| T010 | Realizar conferência visual em navegador real confirmando exibição nítida do favicon na aba (`16 × 16` px), integridade dos PNGs (`32 × 32` e `180 × 180`) e alinhamento do selo `.nav-brand-mark` no cabeçalho nos temas escuro e claro com `0` erros de console e `0` requisições externas | T009 | - | `index.html`, `src/assets/favicon.svg` | 🟢 | [X] |

## Notas de execução

- Política verificada em `.reversa/reversa-config.json`: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário).
- Ativos gerados: `src/assets/favicon.svg` (`viewBox="0 0 64 64"`, zero scripts/handlers), `src/assets/favicon-32x32.png` (`32×32`, `958` bytes) e `src/assets/apple-touch-icon.png` (`180×180`, `6.151` bytes) via `scripts/generate-icons.mjs` (zero dependências externas).
- `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`): `0` erros TypeScript (`strict: true`), artefato único offline `dist/braco-vivo.html` gerado (`272,62 kB`, gzip `75,74 kB`, único arquivo em `dist/`, `0` CDNs, `0` `fetch()`, `0` `dist/pentatonica.html`), `3` ícones embutidos como `data:` URIs totalizando `11.154` bytes (`10,89 KB`, dentro do limite `<= 25 KB`), e **31/31 testes aprovados** em 5 suítes.
- Conferência em navegador real (`http://localhost:4173/`): todos os 3 ícones carregaram com HTTP `200` nas dimensões esperadas (`64×64`, `32×32`, `180×180`), medalhão `.nav-brand-mark` renderizado com nitidez e alinhamento nos temas escuro e claro, `0` erros de console, `0` falhas de rede e `0 px` de overflow horizontal.

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-to-do` | reversa |
| 2026-12-10 | Todas as 10 ações (T001–T010) concluídas via `/reversa-coding` | reversa |
