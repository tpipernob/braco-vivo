# Investigation: Redesign Mobile-First do Estúdio Braço Vivo

> Identificador: `004-redesign-mobile-first`
> Data: `2026-12-10`
> Base: `index.html`, `src/styles/main.css`, `src/core/*`, `src/modules/*`, `_reversa_sdd/`

## 1. Diagnóstico detalhado da superfície atual

| Área inspecionada | Achado concreto no código atual | Impacto para o guitarrista |
|--------------------|---------------------------------|----------------------------|
| `index.html#L5` | `<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />` | Bloqueia ampliação por pinça (violação `WCAG 2.1` SC 1.4.4 — zoom até 200%). |
| `index.html#L39-L52` + `src/styles/main.css#L166-L185` | `.nav-tabs` no topo com 4 textos longos (35–42 caracteres cada) e `flex-wrap: wrap` | Em `390 px`, as 4 abas empilham em 3–4 linhas consumindo `~220 px` antes mesmo do subcabeçalho. |
| `index.html#L59-L135` + `src/styles/main.css#L304-L331` | `header.sub-header` + `.controls-grid` com 4–5 blocos sempre expandidos antes de `.fretboard-card` | Em `390 × 844 px`, o braço da guitarra só surge após `~780–1050 px` de rolagem vertical. |
| `src/styles/main.css#L497-L507`, `L588-L602`, `L771-L775` | `.key-btn` (`38 × ~33 px`), `.anchor-btn` (`~28 px` altura), `.deg-add-btn` (`~22 px` altura), slider BPM (`82 px`) | Alvos abaixo de `44 × 44 px` causam erro de toque quando o músico segura a guitarra. |
| `src/styles/main.css#L653-L660` + `src/modules/matrizes-caged-triades/engine.ts#L166-L284` + `src/modules/worship-studio/engine.ts#L250-L396` + `src/modules/montador-cifra/parser.ts#L314+` | `.vertical-box-frame { background: #ffffff }` e cores fixas `#0f172a` / `#334155` / `#1e293b` dentro dos SVGs | Cria blocos brancos ofuscantes no meio do tema escuro durante ensaios ou palco com pouca luz. |
| `src/styles/main.css#L887-L899` | `.fretboard-wrapper { min-width: 1040px }` em `.fretboard-scroll` sem scroll automático nem indicador de casas ativas | Em smartphones, shapes/acordes nas casas `5–15` ficam fora da tela inicial e exigem busca manual. |
| `index.html#L146-L148`, `L325-L327`, `L557-L559`, `L822-L824` | Textos `"Clique em qualquer nota..."` + dependência perceptiva de hover | Linguagem e feedback voltados a mouse de desktop em vez de toque direto. |
| `src/styles/main.css#L396-L473`, `L1148-L1256` | `box-shadow: 0 0 14px ...` em praticamente todos os botões ativos e cards selecionados | Poluição visual competitiva sem hierarquia clara entre ação primária e estado passivo. |

## 2. Alternativas avaliadas

### A. Arquitetura de navegação mobile
1. **Menu hambúrguer (drawer lateral) no topo:** libera espaço vertical, porém exige 2 toques no canto superior esquerdo (zona de difícil alcance com uma mão) para alternar entre Pentatônica, Acordes, Worship e Cifra. **Descartada.**
2. **Barra inferior fixa de 4 abas (Bottom Tab Bar) no mobile + barra superior no desktop (`>= 768 px`):** 4 módulos é o número ideal para barra inferior; alcance imediato do polegar em `1` toque e transição limpa para desktop sem duplicar elementos. **Escolhida (`D-04`).**

### B. Estratégia de controles secundários no celular (`L-01`)
1. **Trilhos horizontais sempre abertos acima do braço:** mantém tudo visível mas empurra o instrumento em mais `180–260 px` para baixo. **Descartada (opção `1b`).**
2. **Painel expansível `"Ajustes"` recolhido por padrão no celular e aberto em `>= 768 px`:** reduz a zona acima do braço para `< 260 px` no mobile (Tom + Modo/Visão + botão `Ajustes`), colocando o instrumento imediatamente na primeira dobra. **Escolhida pelo usuário (`1a`).**

### C. Adaptação de diagramas verticais ao tema escuro (`L-02`)
1. **Inversão via filtro CSS (`filter: invert(1)`):** distorce cores semânticas musicais (tônica vermelha, terça verde/dourada, pivô lilás). **Descartada.**
2. **Tokens CSS Custom Properties (`--diagram-*`) aplicados nos atributos `fill`/`stroke` dos SVGs verticais:** preserva cores musicais exatas, alcança contraste `>= 4,5:1` nos dois temas e responde instantaneamente ao `toggleTheme()`. **Escolhida (`D-02`).**

### D. Acesso rápido a áudio no mobile (`L-03`)
1. **Apenas botão flutuante (`FAB`) de Play/Stop:** esconde `Mudo`, `BPM` e `Pad` (crítico no Worship). **Descartada.**
2. **Barra compacta fixa (`#mobileAudioDock`) logo acima da barra inferior (`< 768 px`):** agrupa `Ouvir`, `Parar`, `Mudo`, `BPM` (com popover) e `Pad` (contextual na Aba 3) em altura enxuta (`~50 px`), sincronizada com o estado real de cada módulo. **Escolhida pelo usuário (`3a`).**

## 3. Padrões e referências aplicáveis

- **WCAG 2.1 Level AA:** contraste mínimo `4,5:1` (texto normal) e `3:1` (gráficos/componentes), SC 1.4.4 (zoom até `200%`), SC 2.4.7 (foco visível por teclado), SC 2.5.5/2.5.8 (alvos de toque `>= 44 × 44 px`).
- **Ergonomia de polegar (Mobile One-Handed Ergonomics):** ações frequentes (troca de aba e controle de áudio/pad) concentradas no terço inferior da tela; leitura visual principal (braço/diagrama) nos dois terços superiores livres de obstrução pela mão.
- **Direção estética Luthiaria Sóbria (`4a`):** neutros quentes inspirados em madeira, osso e níquel acetinado (`#111214` / `#181a1f` / `#f4f1ea` no escuro; `#f5f2eb` / `#fcfbf8` / `#1b1a18` no claro), tipografia do sistema com escala clara e tabular-nums para casas/BPM, zero sombras neon difusas.
- **Contratos internos verificados em testes:** `tests/branding-and-theme.test.ts` (migração `braco_vivo_theme`, marca **Braço Vivo**, `_reversa_docs/`, `archive/`) e `tests/singlefile-bundle.test.ts` (todas as ações inline registradas em `WINDOW_ACTIONS`, `0` CDNs/`fetch()`, inicialização das 4 abas em JSDOM).
