# Legacy Impact: Criação do Ícone Oficial do Site e Adição no Favicon

> Identificador: `005-icone-e-favicon`
> Data: `2026-12-10`
> Cenário: `legado` (âncora em `_reversa_sdd/architecture.md` e `_reversa_sdd/domain.md`, atualizados pelos adendos vigentes `001`–`004`)
> Política de edição do legado (`.reversa/reversa-config.json`): `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário)

## 1. Mapa de arquivos afetados

| Arquivo afetado | Componente (`_reversa_sdd/architecture.md` / adendos) | Tipo | Severidade | Justificativa |
|---|---|---|---|---|
| `src/assets/favicon.svg` | Ativos Gráficos Oficiais (`_reversa_sdd/inventory.md#2-estrutura-de-diretorios`) | `componente-novo` | LOW | Ícone oficial vetorial canônico (`viewBox="0 0 64 64"`) evoluindo o selo de braço + notas em medalhão escuro na estética **Estúdio Moderno / Luthiaria Sóbria**, sem scripts nem URLs externas (`RF-01`, `RN-01`, `RNF-03`). |
| `src/assets/favicon-32x32.png` | Ativos Gráficos Oficiais (`_reversa_sdd/inventory.md#2-estrutura-de-diretorios`) | `componente-novo` | LOW | Fallback matricial `32 × 32` px (`958` bytes) para navegadores sem suporte a favicon vetorial (`RF-03`, `RN-02`). |
| `src/assets/apple-touch-icon.png` | Ativos Gráficos Oficiais (`_reversa_sdd/inventory.md#2-estrutura-de-diretorios`) | `componente-novo` | LOW | Ícone de atalho móvel `180 × 180` px (`6.151` bytes, fundo contínuo sem cantos transparentes) para tela inicial de smartphones/tablets (`RF-03`, `RN-02`). |
| `scripts/generate-icons.mjs` | Ferramental Local de Build (`_reversa_sdd/dependencies.md#3-dependencias-de-desenvolvimento-ferramental`) | `componente-novo` | LOW | Gerador determinístico zero-dependências (`node:zlib` + supersampling `4×4`) para regeneração portável dos PNGs oficiais (`D-03`). |
| `index.html` | Apresentação & Estrutura de Views (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | MEDIUM | Declara os 3 vínculos de ícone (`favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`) no `<head>` e sincroniza o SVG inline de `.nav-brand-mark` com o medalhão oficial (`RF-01`, `RF-02`, `RF-03`). |
| `src/styles/main.css` | Apresentação & Temas (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Ajusta `.nav-brand-mark` (`32 × 32` px, `border-radius: 7px`, `background: transparent`, sombra suave) para exibir o medalhão oficial sem borda dupla nos temas escuro e claro (`RF-01`, `RF-04`). |
| `vite.config.ts` | Empacotamento Single-File (`_reversa_sdd/addenda/002-modularizacao-e-git.md`) | `regra-alterada` | MEDIUM | Introduz o plugin pós-build `inlineIconLinks()` para contornar `noInlineLinkRels` do Vite 6, embutindo os 3 ícones como `data:` URIs (`11.154` bytes) dentro de `dist/braco-vivo.html` e removendo ativos soltos de `dist/` (`RF-02`, `RF-03`, `RN-02`, `RNF-01`). |
| `dist/braco-vivo.html` | Artefato Único Offline (`_reversa_sdd/addenda/003-renomeacao-braco-vivo.md`) | `regra-alterada` | MEDIUM | Recompilado (`272,62 kB`, único arquivo em `dist/`) com os 3 vínculos de ícone embutidos como `data:` URIs, `0` CDNs e `0` `fetch()`. |
| `tests/branding-and-theme.test.ts` | Suíte de Testes (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `regra-alterada` | LOW | Acrescenta validação de existência e higiene de segurança de `favicon.svg`, assinatura/dimensões dos PNGs (`32×32`, `180×180`), declaração dos 3 vínculos em `index.html` e sincronização do selo `.nav-brand-mark` (`RF-05`). |
| `tests/singlefile-bundle.test.ts` | Suíte de Testes (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `regra-alterada` | LOW | Acrescenta verificação de exclusividade de `dist/braco-vivo.html` em `dist/`, inlining offline (`data:`) dos 3 ícones e orçamento `<= 25 KB` (`RF-05`, `RNF-01`, `RNF-02`). |
| `tests/node-env.d.ts` | Suíte de Testes (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `regra-alterada` | LOW | Declara sobrecarga binária `readFileSync(path: string): Uint8Array` para leitura tipada dos cabeçalhos PNG nos testes sem adicionar `@types/node`. |

## 2. Diff conceitual por componente

- **Apresentação & Estrutura de Views (`index.html`, `src/styles/main.css`):** O `<head>` passa a expor o pacote completo de ícones do **Braço Vivo** (`svg`, `png 32×32` e `apple-touch-icon 180×180`), enquanto `.nav-brand-mark` abandona o desenho simples em `24×24` dentro de caixa genérica e adota o medalhão oficial de `64×64` (rosewood/carvão, 3 cordas marfim, 2 trastes, ponto superior marfim e tônica `#e05246`), unificando a assinatura visual entre aba do navegador, atalhos móveis e cabeçalho.
- **Empacotamento Single-File (`vite.config.ts` → `dist/braco-vivo.html`):** Acrescentado o estágio pós-build `inlineIconLinks()` antes de `renameOutputHtml("braco-vivo.html")`, garantindo que vínculos `<link rel="icon">` e `<link rel="apple-touch-icon">` — ignorados pelo inliner padrão do Vite (`noInlineLinkRels`) — sejam convertidos em `data:` URIs base64 e removidos do diretório de saída, preservando `dist/` com um único arquivo offline (`272,62 kB`).
- **Ativos Gráficos e Ferramental (`src/assets/*`, `scripts/generate-icons.mjs`):** Introduzida a tríade oficial de ativos sob `src/assets/` e um script gerador portável sem dependências npm extras para reproduzir os PNGs com anti-aliasing `4×4`.
- **Qualidade e Testes (`tests/*`):** Cobertura ampliada de `30` para `31` testes (mais asserções integradas no teste do bundle), assegurando presença, segurança SVG, autonomia offline e orçamento de peso (`11.154` bytes vs. teto `25.600` bytes).

## 3. Preservadas

Todas as regras 🟢 confirmadas do legado e das entregas anteriores permanecem integralmente intactas:
- `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas`: `RN-01` (afinação padrão e 19 casas), `RN-02` (relativas maior/menor), `RN-03` (persistência de tema em `braco_vivo_theme` com fallback `pentatonica_theme`), `RN-04` (desligamento automático do Ambient Pad ao sair da Aba 3 — conforme `001`), `RN-05` a `RN-15` (regras das 4 abas musicais).
- `_reversa_sdd/architecture.md#3-integracoes-externas`: `0` integrações de rede externas, `0` CDNs e `0` `fetch()`.
- `_reversa_sdd/addenda/002-modularizacao-e-git.md` e `003-renomeacao-braco-vivo.md`: preservação integral dos `28` arquivos históricos em `archive/`, módulo `src/modules/pentatonica/`, ponte `window.__BRACO_VIVO_API__` e ausência de `dist/pentatonica.html`.
- `_reversa_sdd/addenda/004-redesign-mobile-first.md`: layout mobile-first (`0 px` de overflow horizontal), barra inferior fixa, `#mobileAudioDock`, alvos `>= 44×44 px` e sincronização de `<meta name="theme-color">`.

## 4. Modificadas

1. **Identidade visual do selo de marca e adição do pacote de ícones (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural` + `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md`):** A camada de apresentação (`index.html` e `src/styles/main.css`) passa a declarar o pacote completo de favicons (`favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`) e exibe o medalhão escuro unificado de `64×64` em `.nav-brand-mark` (`RN-01`, `RN-03`).
2. **Contrato de autocontenção offline do artefato `dist/braco-vivo.html` (`_reversa_sdd/soul.md#3-decisoes-fundadoras` D1 + `_reversa_sdd/addenda/002-modularizacao-e-git.md` + `003-renomeacao-braco-vivo.md`):** O empacotamento single-file (`vite.config.ts`) passa a embutir também os ativos de favicon e ícone de atalho móvel como `data:` URIs no arquivo único `dist/braco-vivo.html`, sem emitir arquivos soltos em `dist/` e respeitando o orçamento `<= 25 KB` (`RN-02`, `RNF-01`).
