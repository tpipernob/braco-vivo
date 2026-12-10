# Adendo: Criação do Ícone Oficial do Site e Adição no Favicon

> Identificador: `005-icone-e-favicon`
> Data: `2026-12-10T18:17:00Z`
> Cenário: `legado`

## Vigência

Vigente desde 2026-12-10.

## Resumo da entrega

Esta entrega criou o ícone oficial do **Braço Vivo — Estúdio Interativo de Guitarra** — evoluindo o selo minimalista de braço e notas em um medalhão quadrado arredondado escuro na estética **Estúdio Moderno / Luthiaria Sóbria** (`src/assets/favicon.svg`, `64 × 64`, fundo em carvão/jacarandá, 3 cordas marfim, 2 trastes e nota tônica `#e05246`) —, gerou deterministicamente as variantes matriciais `src/assets/favicon-32x32.png` (`958` bytes) e `src/assets/apple-touch-icon.png` (`180 × 180`, `6.151` bytes) via script zero-dependências `scripts/generate-icons.mjs`, declarou os 3 vínculos de ícone em `index.html`, sincronizou o selo `.nav-brand-mark` no cabeçalho (`index.html` e `src/styles/main.css`) e adicionou o plugin pós-build `inlineIconLinks()` em `vite.config.ts` para embutir os 3 ativos como `data:` URIs (`11.154` bytes / `10,89 KB`, dentro do teto `<= 25 KB`) no artefato único offline `dist/braco-vivo.html` (`272,62 kB`, único arquivo em `dist/`, `0` CDNs, `0` `fetch()`), com validação automatizada (`31/31` testes aprovados em 5 suítes) e conferência em navegador real (`0` erros de console e `0` falhas de rede nos temas escuro e claro). Todas as **10 de 10 ações** (`T001`–`T010`) de `actions.md` foram concluídas.

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| `_reversa_sdd/architecture.md` | `#1-visao-geral-arquitetural` | `regra-alterada` | A camada de apresentação (`index.html`, `src/styles/main.css`) declara o pacote completo de favicons (`favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`) no `<head>` e exibe o medalhão oficial unificado de `64×64` em `.nav-brand-mark`, enquanto `vite.config.ts` inclui o plugin pós-build `inlineIconLinks()` embutindo os 3 ícones como `data:` URIs em `dist/braco-vivo.html`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/inventory.md` | `#2-estrutura-de-diretorios` | `componente-novo` | Introduzidos os ativos gráficos oficiais em `src/assets/` (`favicon.svg`, `favicon-32x32.png` e `apple-touch-icon.png`) e o gerador determinístico `scripts/generate-icons.mjs`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/domain.md` | `#2-regras-de-negocio-implicitas` | `regra-nova` | Acrescentadas as regras de identidade unificada entre favicon, atalho móvel e cabeçalho (`RN-01`), autocontenção offline do pacote de ícones em `dist/braco-vivo.html` (`RN-02`, `<= 25 KB`) e medalhão escuro fixo de alto contraste entre temas (`RN-03`), preservando todas as regras musicais, o tema `braco_vivo_theme` e os `28` arquivos em `archive/`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/dependencies.md` | `#3-dependencias-de-desenvolvimento-ferramental` | `componente-novo` | Introduzido o utilitário local zero-dependências `scripts/generate-icons.mjs` (`node:zlib`) e sobrecarga binária `readFileSync` em `tests/node-env.d.ts`, sem acrescentar dependências npm ao `package.json`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/inventory.md` | `#5-pontos-de-entrada-infraestrutura-e-testes` | `regra-alterada` | Estendidas `tests/branding-and-theme.test.ts` e `tests/singlefile-bundle.test.ts` (`31/31` testes aprovados em 5 suítes) validando segurança do SVG, assinaturas/dimensões dos PNGs, exclusividade de `dist/braco-vivo.html` (`272,62 kB`), inlining offline (`11.154` bytes) e teto de `<= 25 KB`; ver `legacy-impact.md` da feature. |

## Regras sob vigilância

- `W001`, `W002`, `W003` (mais observação `O001`) — detalhes completos em `_reversa_forward/005-icone-e-favicon/regression-watch.md`.

## Fontes

- `_reversa_forward/005-icone-e-favicon/requirements.md`
- `_reversa_forward/005-icone-e-favicon/legacy-impact.md`
- `_reversa_forward/005-icone-e-favicon/regression-watch.md`
- `_reversa_forward/005-icone-e-favicon/progress.jsonl`
