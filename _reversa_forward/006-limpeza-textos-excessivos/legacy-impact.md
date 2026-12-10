# Legacy Impact: Remoção de Textos Excessivos e Técnicos da Interface

> Identificador: `006-limpeza-textos-excessivos`
> Data: `2026-12-10`
> Cenário: `legado` (âncora em `_reversa_sdd/architecture.md` e `_reversa_sdd/domain.md`, atualizados pelos adendos vigentes `001`–`005`)
> Política de edição do legado (`.reversa/reversa-config.json`): `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário)

## 1. Mapa de arquivos afetados

| Arquivo afetado | Componente (`_reversa_sdd/architecture.md` / adendos) | Tipo | Severidade | Justificativa |
|---|---|---|---|---|
| `index.html` | Apresentação & Estrutura de Views (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Reduz `<footer>` para `Braço Vivo — Estúdio Interativo de Guitarra` (removendo `"• Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones."`) e remove os 4 parágrafos `<p class="stage-desc">` das abas (`RF-01`, `RF-02`, `RF-03`). |
| `src/styles/main.css` | Apresentação & Temas (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Remove as duas regras CSS órfãs `.stage-desc` (base mobile e breakpoint `>= 768px`), preservando o estilo de `footer` e o design system **Estúdio Moderno / Luthiaria Sóbria** (`RF-03`, `RNF-01`). |
| `dist/braco-vivo.html` | Artefato Único Offline (`_reversa_sdd/addenda/003-renomeacao-braco-vivo.md`, `005-icone-e-favicon.md`) | `regra-alterada` | LOW | Recompilado (`271,83 kB`, único arquivo em `dist/`) sem o texto técnico do rodapé e sem `.stage-desc`, mantendo `0` CDNs, `0` `fetch()` e os `3` ícones embutidos offline. |
| `tests/branding-and-theme.test.ts` | Suíte de Testes (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `regra-alterada` | LOW | Acrescenta teste garantindo ausência dos textos técnicos e de `.stage-desc` em `index.html`, assinatura exata de `<footer>` e preservação de `.nav-brand-tagline` e dicas internas (`RF-04`). |
| `tests/singlefile-bundle.test.ts` | Suíte de Testes (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `regra-alterada` | LOW | Fortalece a auditoria do artefato `dist/braco-vivo.html` verificando ausência dos textos removidos, igualdade exata de `footer.textContent.trim()` e `0` elementos `.stage-desc` (`RF-04`). |

## 2. Diff conceitual por componente

- **Apresentação & Estrutura de Views (`index.html`, `src/styles/main.css`):** O rodapé deixa de exibir jargão técnico de implementação (`HTML5 + Web Audio API` / `offline em computadores, tablets e smartphones`) e exibe apenas a assinatura de marca `Braço Vivo — Estúdio Interativo de Guitarra`. Os cabeçalhos das 4 abas deixam de exibir os parágrafos descritivos `.stage-desc`, aproximando o palco musical do topo também em desktop (`>= 768px`), sem alterar o subtítulo do cabeçalho nem as dicas instrucionais internas.
- **Qualidade e Testes (`tests/branding-and-theme.test.ts`, `tests/singlefile-bundle.test.ts`):** Cobertura ampliada de `31` para `32` testes aprovados em 5 suítes, blindando o rodapé enxuto e a ausência dos textos removidos em `index.html` e `dist/braco-vivo.html`.

## 3. Preservadas

Todas as regras 🟢 confirmadas do legado e das entregas `001`–`005` permanecem integralmente intactas:
- `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas`: `RN-01`–`RN-15` (regras musicais das 4 abas, persistência de tema `braco_vivo_theme` com fallback `pentatonica_theme` e desligamento do Ambient Pad ao sair da Aba 3).
- `_reversa_sdd/soul.md#3-decisoes-fundadoras` (D1) e `_reversa_sdd/addenda/005-icone-e-favicon.md`: funcionamento 100% offline via `dist/braco-vivo.html` com `0` CDNs, `0` `fetch()` e os `3` ícones/favicons embutidos como `data:` URIs.
- `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md` e `004-redesign-mobile-first.md`: `.nav-brand-tagline` (`Estúdio Interativo de Guitarra`), todas as dicas instrucionais internas das abas, layout `mobile-first` (`0 px` de overflow horizontal) e os `28` arquivos históricos em `archive/`.

## 4. Modificadas

1. **Conteúdo textual do rodapé (`_reversa_sdd/soul.md#3-decisoes-fundadoras` D1 + `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md`):** O elemento `<footer>` deixa de anunciar `"Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones."` e exibe exclusivamente `"Braço Vivo — Estúdio Interativo de Guitarra"` (`RN-01`).
2. **Cabeçalho das 4 abas (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural` + `_reversa_sdd/addenda/004-redesign-mobile-first.md`):** Os 4 parágrafos descritivos `.stage-desc` e suas regras CSS são removidos da interface, mantendo apenas título, badge de contexto e pills de estado no topo de cada aba (`RN-02`).
