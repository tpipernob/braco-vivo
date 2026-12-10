# Investigation: Criação do Ícone Oficial do Site e Adição no Favicon

> Identificador: `005-icone-e-favicon`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/005-icone-e-favicon/requirements.md`

## 1. Achados diretos no código-fonte e no ferramental

### 1.1. Estado atual de `index.html` e `.nav-brand-mark`
- O `<head>` de `index.html` (linhas 3–11) declara `<meta charset>`, `<meta name="viewport">`, `<meta name="apple-mobile-web-app-capable">`, `<meta name="apple-mobile-web-app-status-bar-style">`, `<meta name="theme-color" content="#111214" />`, `<title>` e `<link rel="stylesheet" href="/src/styles/main.css" />`.
- Atualmente **não existe** nenhum `<link rel="icon">` nem `<link rel="apple-touch-icon">` no documento.
- O cabeçalho (`index.html`, linhas 18–28) já contém um selo SVG inline em `.nav-brand-mark` (`viewBox="0 0 24 24"`): 3 cordas horizontais, 2 trastes verticais semi-transparentes, 1 ponto em `currentColor` e 1 ponto de tônica em `#e05246`, envolvido por um quadrado arredondado CSS (`32 × 32` px, `border-radius: 9px`, `background: var(--bg-panel)`, `border: 1px solid var(--border-strong)`, `color: var(--accent-worship)` em `src/styles/main.css` linhas 217–228).

### 1.2. Comportamento verificado do Vite 6 e `vite-plugin-singlefile` v2.3.0
- Inspeção direta de `node_modules/vite/dist/node/chunks/dep-Cohbwjf9.js` (linhas 36409–36414) revelou um detalhe crítico:
  ```js
  const noInlineLinkRels = new Set([
    "icon",
    "apple-touch-icon",
    "apple-touch-startup-image",
    "manifest"
  ]);
  ```
- Isso significa que **o Vite 6 recusa-se intencionalmente a converter `<link rel="icon">` e `<link rel="apple-touch-icon">` em `data:` URIs**, mesmo quando `build.assetsInlineLimit` retorna `true`.
- Paralelamente, inspeção de `node_modules/vite-plugin-singlefile/dist/esm/index.js` (linhas 108–120) confirmou que o plugin só embute arquivos `.js` e `.css`, deixando arquivos em `files.other` (como `.svg` e `.png`) como ativos externos soltos dentro de `dist/`.
- **Implicação arquitetural:** Para manter `dist/braco-vivo.html` 100% autocontido e funcional via `file://` sem arquivos auxiliares em `dist/`, é necessário um pequeno plugin pós-build em `vite.config.ts` (`inlineIconLinks()`) que, durante `generateBundle`, detecta `<link ... rel="icon" ...>` e `<link ... rel="apple-touch-icon" ...>`, substitui o `href` emitido pelo Vite pelo respectivo `data:image/svg+xml;charset=utf-8,...` ou `data:image/png;base64,...` e deleta o ativo intermediário do `bundle`.

### 1.3. Paleta e contraste da estética Estúdio Moderno / Luthiaria Sóbria
Extraída diretamente de `src/styles/main.css` (linhas 8–45):
- Fundo escuro do estúdio: `#111214` (página), `#181a1f` (card), `#211b17` (madeira rosewood/jacarandá), `#382f28` (borda de madeira).
- Acentos e tipografia: `#f4f1ea` (marfim de alto contraste), `#cfc9bf` (cordas claras), `#968f85` (trastes metálicos), `#e05246` (tônica vermelha), `#e59d3c` (âmbar/blue note).
- Verificação de contraste sobre o fundo do medalhão (`#1a1715` / `#211b17`):
  - Marfim `#f4f1ea` sobre `#1d1916`: razão `~15,4:1` (muito acima de `4,5:1`).
  - Vermelho tônica `#e05246` (ou com núcleo luminoso `#f4f1ea` / anel `#e05246`) sobre `#1d1916`: razão `~4,8:1` (`>= 4,5:1`).
  - Contorno externo do medalhão (`#463c34` sobre `#181a1f`): cria separação nítida tanto em abas escuras (`#111214` / `#202124`) quanto em abas claras (`#f5f2eb` / `#ffffff`).

## 2. Alternativas avaliadas

### 2.1. Como hospedar e embutir os ativos de ícone
| Alternativa | Prós | Contras | Decisão |
|---|---|---|---|
| **A. `src/assets/*` + plugin `inlineIconLinks()` em `vite.config.ts`** | Ativos legíveis e versionáveis no código-fonte; funciona nativamente no `vite dev`; `dist/` contém apenas `braco-vivo.html` com `data:` URIs; `0` dependências extras. | Requer ~35 linhas de plugin TypeScript em `vite.config.ts`. | **Escolhida (`D-02`)** |
| B. Colocar arquivos em `public/` | Nenhuma configuração extra no Vite. | Vite copia arquivos soltos para `dist/` e o link quebra ao mover/abrir `dist/braco-vivo.html` isoladamente via `file://`. | Descartada |
| C. Colar strings `data:image/png;base64,...` direto em `index.html` | Não precisa de plugin no Vite. | Polui `index.html` com milhares de caracteres base64 difíceis de auditar ou atualizar. | Descartada |

### 2.2. Como gerar os PNGs matriciais (`32 × 32` e `180 × 180`)
| Alternativa | Prós | Contras | Decisão |
|---|---|---|---|
| **A. Script determinístico `scripts/generate-icons.mjs` usando `node:zlib` + supersampling `4×4`** | `0` novas dependências npm; 100% portável (macOS/Linux/Windows); anti-aliasing preciso para formas geométricas simples; PNGs ultracompactos (`~1–4 KB`). | Adequado apenas a ícones geométricos (exatamente o nosso caso). | **Escolhida (`D-03`)** |
| B. Instalar `sharp` ou `@resvg/resvg-js` | Rasteriza qualquer SVG arbitrário. | Adiciona binários nativos pesados ao `package.json` contrariando o minimalismo do projeto. | Descartada |
| C. Usar `qlmanage` + `sips` do macOS | Já existe no host local. | Exclusivo do macOS, não reproduzível em CI Linux/Windows e tende a borrar ícones `32×32`. | Descartada |

## 3. Padrões web aplicáveis

- **Favicon moderno + legado + atalho móvel (padrão HTML5):**
  - `<link rel="icon" type="image/svg+xml" href="/src/assets/favicon.svg" />` — prioridade máxima em navegadores modernos (Chrome, Firefox, Edge, Safari moderno), vetorial infinito.
  - `<link rel="icon" type="image/png" sizes="32x32" href="/src/assets/favicon-32x32.png" />` — fallback matricial para navegadores e leitores que não interpretam `image/svg+xml` em favicons.
  - `<link rel="apple-touch-icon" sizes="180x180" href="/src/assets/apple-touch-icon.png" />` — ícone de atalho na tela inicial em dispositivos móveis de alta densidade (`@3x` em `60 pt`).
- **Segurança de SVG estático:** Sem `<script>`, sem `<foreignObject>`, sem atributos `on*`, sem `href="http..."` ou `@import`.
- **Orçamento de peso (`RNF-01`):**
  - `favicon.svg` (URL-encoded ou base64): `~0,9 KB`
  - `favicon-32x32.png` (base64): `~1,2 KB`
  - `apple-touch-icon.png` (base64): `~4–6 KB`
  - Total estimado no `dist/braco-vivo.html`: **`~6–8 KB`** (margem ampla abaixo do limite de `25 KB`).
