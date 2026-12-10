# Roadmap: Criação do Ícone Oficial do Site e Adição no Favicon

> Identificador: `005-icone-e-favicon`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/005-icone-e-favicon/requirements.md`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA

## 1. Resumo da abordagem

A entrega cria o ícone oficial do **Braço Vivo — Estúdio Interativo de Guitarra** como um emblema quadrado arredondado em estética **Estúdio Moderno / Luthiaria Sóbria** (medalhão escuro em carvão/jacarandá, borda sutil, 3 cordas em marfim, 2 trastes e nota tônica em vermelho `#e05246`), armazenado em `src/assets/favicon.svg` junto das versões matriciais geradas deterministicamente sem novas dependências externas (`src/assets/favicon-32x32.png` e `src/assets/apple-touch-icon.png`). O `index.html` declara os 3 vínculos de ícone no `<head>` e sincroniza o selo vetorial inline do cabeçalho (`.nav-brand-mark`) com o mesmo emblema oficial. Como o empacotador Vite exclui explicitamente `rel="icon"` e `rel="apple-touch-icon"` do inlining nativo (`noInlineLinkRels`), `vite.config.ts` recebe um plugin dedicado (`inlineIconLinks`) que embute os 3 ativos como `data:` URIs dentro de `dist/braco-vivo.html` e remove os arquivos soltos do bundle, mantendo `dist/` com um único arquivo 100% offline. Por fim, `tests/branding-and-theme.test.ts` e `tests/singlefile-bundle.test.ts` são estendidos para auditar presença, segurança SVG, tamanho (`<= 25 KB`) e autonomia offline.

## 2. Princípios aplicados

> Nota: `.reversa/principles.md` não está configurado neste repositório; a verificação abaixo ancora-se nas decisões fundadoras registradas em `_reversa_sdd/soul.md#3-decisoes-fundadoras` e nos adendos vigentes (`002`, `003`, `004`).

| Princípio | Como a feature se relaciona | Status |
|---|---|---|
| D1. Artefato único HTML autônomo (`0` dependências externas em runtime, abertura via `file://`) | O plugin `inlineIconLinks()` em `vite.config.ts` embute `favicon.svg`, `favicon-32x32.png` e `apple-touch-icon.png` como `data:` URIs dentro de `dist/braco-vivo.html`, sem emitir arquivos soltos nem referências externas. | respeita |
| D2. Ativos gráficos leves e vetoriais sem dependência de hospedagem remota | O ícone canônico é um SVG geométrico puro (~`0,8 KB`), com PNGs matriciais gerados localmente por script zero-dependências (`scripts/generate-icons.mjs`) apenas para fallback (`32×32`) e atalho móvel (`180×180`), somando `< 10 KB` no bundle final. | respeita |
| D3. Preservação das 4 abas musicais, tema retrocompatível e `28` snapshots históricos | Nenhum módulo musical (`src/modules/*`), motor de áudio (`src/core/audio.ts`), persistência de tema (`src/core/theme.ts`) ou arquivo em `archive/` é alterado. | respeita |

## 3. Decisões técnicas

| ID | Decisão | Justificativa | Alternativas descartadas | Confidência |
|---|---|---|---|---|
| D-01 | Adotar o medalhão quadrado arredondado escuro (`viewBox="0 0 64 64"`, fundo `#181a1f` → `#211b17`, borda `#382f28`, 2 trastes `#968f85`, 3 cordas `#f4f1ea`, nota secundária marfim e nota tônica `#e05246`) como ícone canônico em `src/assets/favicon.svg` e sincronizar o SVG inline de `.nav-brand-mark` em `index.html` | Evolui diretamente o selo já criado na feature `003` e confirmado em Q1/Q3, oferece razão de contraste superior a `4,5:1` sobre abas claras e escuras e permanece nítido de `16×16` px a `512×512` px. | (a) Ícone separado para cabeçalho e favicon; (b) Palheta ou monograma "BV"; (c) Favicon dinâmico dependente de `prefers-color-scheme` ou JS. | 🟢 |
| D-02 | Posicionar os ativos de ícone em `src/assets/` (`favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`) referenciados em `index.html` e adicionar o plugin `inlineIconLinks()` em `vite.config.ts` para embutir `<link rel="icon">` e `<link rel="apple-touch-icon">` como `data:` URIs no `generateBundle` | Inspeção de `node_modules/vite` confirmou que `noInlineLinkRels` bloqueia o inlining automático de `icon` e `apple-touch-icon`, e `vite-plugin-singlefile` inline apenas `.js` e `.css`. O plugin `inlineIconLinks()` garante funcionamento perfeito em `vite dev` (arquivos reais) e em `dist/braco-vivo.html` (100% single-file offline, `0` arquivos soltos em `dist/`). | (a) Pasta `public/` (gera arquivos soltos e quebra abertura via `file://`); (b) Hardcode manual de base64 direto em `index.html` (dificulta manutenção e leitura do código-fonte). | 🟢 |
| D-03 | Gerar `src/assets/favicon-32x32.png` (`32×32`) e `src/assets/apple-touch-icon.png` (`180×180`) via script determinístico zero-dependências `scripts/generate-icons.mjs` usando `node:zlib` e rasterização geométrica com supersampling `4×4` a partir das mesmas coordenadas do SVG | Evita adicionar novas `devDependencies` (como `sharp` ou `resvg`) ao `package.json`, funciona de forma idêntica em macOS, Linux e Windows e gera PNGs nítidos e compactos (`~1–4 KB`). | (a) Instalar `sharp` / `@resvg/resvg-js` (adiciona binários nativos pesados); (b) Usar `qlmanage`/`sips` do macOS (não portável e menos nítido em `32×32`). | 🟢 |
| D-04 | Ajustar `.nav-brand-mark` em `src/styles/main.css` para acomodar o medalhão oficial unificado sem borda dupla ou perda de alinhamento nos temas escuro e claro | O selo anterior usava caixa própria (`background: var(--bg-panel); border: 1px solid var(--border-strong)`) envolvendo linhas soltas; com o medalhão oficial auto-emoldurado, ajustar o padding/borda de `.nav-brand-mark` evita moldura redundante mantendo exatamente `32 × 32` px e integridade mobile-first. | (a) Empilhar uma segunda caixa em volta do medalhão (efeito de borda dupla); (b) Trocar o SVG inline do cabeçalho por `<img src="...">` (desnecessário e mais lento para pintar na primeira carga). | 🟢 |
| D-05 | Estender `tests/branding-and-theme.test.ts` e `tests/singlefile-bundle.test.ts` para validar os 3 vínculos de ícone em `index.html` e `dist/braco-vivo.html`, assinatura mágica PNG/SVG, ausência de `<script>`/`on*` no SVG, ausência de arquivos extras em `dist/` e acréscimo de peso `<= 25 KB` | Cobre integralmente `RF-05`, `RNF-01`, `RNF-02` e `RNF-03` dentro da rotina já existente `npm run check` (`tsc --noEmit && vite build && vitest run`). | (a) Verificação somente manual no navegador; (b) Criar script de verificação isolado fora do Vitest. | 🟢 |

## 4. Premissas

> Nenhuma premissa aberta: todas as 3 dúvidas identificadas em `requirements.md` foram resolvidas pelo usuário na Sessão de Esclarecimentos 2026-12-10 (`1a`, `2a`, `3a`).

| Premissa | Origem (`requirements.md` seção) | Risco se errada |
|---|---|---|
| n/a (`0` marcadores `[DÚVIDA]` restantes) | Seção 9 (`Esclarecimentos`) e Seção 10 (`Lacunas`) | n/a |

## 5. Delta arquitetural

| Componente | Arquivo de origem no legado | Tipo de mudança | Resumo |
|---|---|---|---|
| Apresentação & Estrutura de Views (`index.html`, `src/styles/main.css`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (atualizado por `003` e `004`) | regra-alterada | `<head>` passa a declarar o pacote completo de ícones (`favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`) e `.nav-brand-mark` passa a renderizar o medalhão oficial unificado do **Braço Vivo**. |
| Ativos Gráficos Oficiais (`src/assets/*`, `scripts/generate-icons.mjs`) | `_reversa_sdd/inventory.md#2-estrutura-de-diretorios` (atualizado por `002`) | componente-novo | Introduzidos o ícone vetorial canônico `src/assets/favicon.svg`, as variantes matriciais `src/assets/favicon-32x32.png` e `src/assets/apple-touch-icon.png` e o gerador determinístico `scripts/generate-icons.mjs`. |
| Empacotamento Single-File (`vite.config.ts`) | `_reversa_sdd/addenda/002-modularizacao-e-git.md#impacto-por-artefato-da-extracao` | regra-alterada | Adicionado o plugin pós-build `inlineIconLinks()` para embutir `<link rel="icon">` e `<link rel="apple-touch-icon">` como `data:` URIs dentro de `dist/braco-vivo.html`, removendo ativos soltos de `dist/`. |
| Suíte de Testes Automatizados (`tests/branding-and-theme.test.ts`, `tests/singlefile-bundle.test.ts`) | `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` (atualizado por `003` e `004`) | regra-alterada | Acrescentadas asserções verificando presença dos 3 ícones, autonomia offline (`data:`), segurança do SVG, exclusividade de `dist/braco-vivo.html` em `dist/` e teto de `<= 25 KB`. |

## 6. Delta no modelo de dados

- Resumo das mudanças: Nenhum campo em memória (`state`, `mcState`, `wsState`, `cfState`, `MobileUiState`) nem chave de `localStorage` (`braco_vivo_theme` / `pentatonica_theme`) é criado, alterado ou removido. A mudança acrescenta apenas 3 ativos estáticos em `src/assets/` (incorporados como `data:` URIs em `dist/braco-vivo.html`).
- Detalhe completo em: `_reversa_forward/005-icone-e-favicon/data-delta.md`

## 7. Delta de contratos externos

> Não aplicável: a aplicação possui `0` contratos externos de rede (HTTP, fila, gRPC, GraphQL), conforme `_reversa_sdd/architecture.md#3-integracoes-externas` e `_reversa_sdd/c4-context.md`. Por isso, o diretório `interfaces/` é omitido.

| Contrato | Tipo | Arquivo de detalhe |
|---|---|---|
| n/a (`0` contratos externos) | n/a | n/a |

## 8. Plano de migração

n/a — A entrega não altera persistência (`localStorage`), esquema de dados nem arquivos históricos em `archive/`. A substituição do selo do cabeçalho e a inclusão do favicon são imediatas na geração de `dist/braco-vivo.html`.

## 9. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|---|---|---|---|
| Vite manter arquivos `.svg`/`.png` soltos em `dist/` devido a `noInlineLinkRels` (`icon`, `apple-touch-icon`) | alto | alta (sem plugin dedicado) | Implementar `inlineIconLinks()` no `generateBundle` de `vite.config.ts` com `enforce: "post"` e validar em `tests/singlefile-bundle.test.ts` que `dist/` contém exatamente 1 arquivo (`braco-vivo.html`) e que todos os `<link rel="*icon*">` usam `data:`. |
| Baixa legibilidade dos traços internos do ícone quando reduzido a `16 × 16` px na aba do navegador | médio | médio | Usar geometria limpa em grade `64 × 64` com traços generosos (`stroke-width >= 3.5` para cordas e raio `>= 6.5` para notas), fundo escuro `#181a1f`–`#211b17` e inspeção visual real em navegador (`16×16` na aba + renderização em `32×32` e `180×180`). |
| Acréscimo excessivo de bytes em `dist/braco-vivo.html` devido ao PNG `180 × 180` px em base64 | médio | baixo | Rasterizar geometria plana/suave com compressão `zlib` nível 9 (`scripts/generate-icons.mjs`), mantendo o pacote completo bem abaixo de `10 KB` (limite `RNF-01`: `<= 25 KB`), com asserção automatizada no teste do bundle. |
| Quebra de compatibilidade com os testes existentes de branding (`tests/branding-and-theme.test.ts`) ou layout mobile (`tests/mobile-layout.test.ts`) | baixo | baixo | Preservar exatamente as classes `.nav-brand`, `.nav-brand-mark`, `.nav-brand-name` e `.nav-brand-tagline`, mantendo dimensões `32 × 32` px e executando `npm run check` (`100%` dos testes aprovados) mais conferência visual nos temas escuro e claro. |

## 10. Critério de pronto

- [ ] Todas as ações do `actions.md` marcadas `[X]`
- [ ] `src/assets/favicon.svg`, `src/assets/favicon-32x32.png` e `src/assets/apple-touch-icon.png` criados, limpos (`0` scripts/handlers) e coerentes com a estética **Estúdio Moderno / Luthiaria Sóbria**
- [ ] `index.html` declara os 3 vínculos de ícone e sincroniza `.nav-brand-mark` com o ícone oficial
- [ ] `dist/braco-vivo.html` contém os 3 ícones embutidos como `data:` URIs (`0` arquivos extras em `dist/`, `0` referências externas, acréscimo `<= 25 KB`)
- [ ] `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`) conclui com código `0` e `100%` de aprovação
- [ ] Conferência visual em navegador real confirmando favicon na aba e selo no cabeçalho nos temas escuro e claro com `0` erros de console
- [ ] `regression-watch.md` e `legacy-impact.md` gerados e verificados

## 11. Histórico de alterações

| Data | Alteração | Autor |
|---|---|---|
| 2026-12-10 | Versão inicial gerada por `/reversa-plan` | reversa |
