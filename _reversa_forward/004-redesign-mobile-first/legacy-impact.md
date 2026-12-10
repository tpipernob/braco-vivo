# Legacy Impact: Redesign Mobile-First do Estúdio Braço Vivo

> Identificador: `004-redesign-mobile-first`
> Data: `2026-12-10`
> Política de edição do legado: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário)
> Âncora de contexto: cenário `legado` (`_reversa_sdd/architecture.md`, `_reversa_sdd/domain.md` e adendos vigentes `001`–`003`)

## 1. Mapa de arquivos afetados

| Arquivo afetado | Componente (`_reversa_sdd/architecture.md`) | Tipo | Severidade | Justificativa |
|-----------------|---------------------------------------------|------|------------|---------------|
| `src/styles/main.css` | Apresentação & Temas (`#1-visao-geral-arquitetural`) | `regra-alterada` | HIGH | Reescrita mobile-first completa na estética **Estúdio Moderno / Luthiaria Sóbria** (`dark`/`light`), tokens `--diagram-*`, barra inferior fixa, `#mobileAudioDock`, painel "Ajustes" e alvos `>= 44 × 44 px`. |
| `index.html` | Estrutura de Views (`#1-visao-geral-arquitetural`) | `regra-alterada` | HIGH | Remoção do bloqueio de zoom no `<meta viewport>`, hierarquia "palco primeiro" nas 4 abas, barra adaptativa com ícones SVG, painéis recolhíveis "Ajustes", editor recolhível na Aba 4 e `#mobileAudioDock`, preservando 100% dos IDs funcionais existentes. |
| `src/ui/mobile-studio.ts` | Coordenador de Ergonomia Mobile (`#1-visao-geral-arquitetural`) | `componente-novo` | MEDIUM | Novo módulo isolando estado efêmero de UI (`MobileUiState`), sincronização contextual do `#mobileAudioDock`, painéis "Ajustes"/editor de cifra e foco automático proporcional do braço horizontal (`focusFretboardRegion`). |
| `src/ui/window-actions.ts` | Ponte Global de Interface (`003-renomeacao-braco-vivo`) | `contrato-alterado` | MEDIUM | Mantém integralmente as 81 ações legadas e adiciona 9 novas ações tipadas de ergonomia mobile em `WINDOW_ACTIONS` (`window.__BRACO_VIVO_API__`). |
| `src/core/theme.ts` | `core-audio-theme` (`#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Sincroniza `<meta name="theme-color">` (`#111214` / `#f5f2eb`) e `aria-pressed` mantendo intacta a persistência `braco_vivo_theme` com fallback `pentatonica_theme`. |
| `src/core/navigation.ts` | `core-audio-theme` (`#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Atualiza `aria-selected` nas 4 abas e adiciona `setTabChangeListener()` para sincronizar o `#mobileAudioDock` e fechar popovers ao trocar de módulo, preservando `stopAudio()` e `onLeave` (`stopWorshipPad`). |
| `src/core/fretboard-svg.ts` | `core-audio-theme` (`#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Anota `data-fret-count="20"` no braço horizontal SVG para suporte ao cálculo proporcional de região ativa. |
| `src/main.ts` | Bootstrap da SPA (`#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Registra os 4 `MobileDockController`s e inicializa `initMobileStudioUi()` sem alterar a sequência de inicialização das 4 abas. |
| `src/modules/matrizes-caged-triades/engine.ts` | `matrizes-caged-triades` (`#1-visao-geral-arquitetural`) | `regra-alterada` | MEDIUM | Migra cores hardcoded de `buildVerticalMatrixSvg()` e `buildVerticalTriadSvg()` para `var(--diagram-*)` e atualiza readout ao toque, mantendo marcadores `X` sempre visíveis. |
| `src/modules/worship-studio/engine.ts` | `worship-studio` (`#1-visao-geral-arquitetural`) | `regra-alterada` | MEDIUM | Migra cores hardcoded de `buildVerticalWorshipSvg()` para `var(--diagram-*)` e atualiza readout ao toque, preservando Dedos Pivô, comparação `A → B` e marcadores `X`. |
| `src/modules/montador-cifra/parser.ts` | `montador-cifra` (`#1-visao-geral-arquitetural`) | `regra-alterada` | MEDIUM | Migra cores hardcoded de `buildCfVerticalSvg()` para `var(--diagram-*)` e atualiza readout ao toque, preservando `topPad = 42/34`, cordas soltas e marcadores `X`. |
| `src/modules/{pentatonica,matrizes-caged-triades,worship-studio,montador-cifra}/index.ts` | Módulos de Domínio (4 Abas) | `regra-alterada` | LOW | Integram `focusFretboardRegion()`, `syncMobileAudioDock()` e recolhimento do editor na Aba 4 após montagem, sem alterar nenhuma regra musical ou algoritmo. |
| `tests/mobile-layout.test.ts` e `tests/singlefile-bundle.test.ts` | Suíte de Testes (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `componente-novo` | LOW | Adicionados 7 novos testes de ergonomia/tokens mobile-first (`30/30` testes aprovados em 5 suítes). |

## 2. Diff conceitual por componente

- **Apresentação, Temas & Views (`src/styles/main.css`, `index.html`, `src/core/theme.ts`):** A folha de estilos passou de desktop-first com patches `max-width` para mobile-first (`min-width: 768px` e `min-width: 1024px`) com paleta **Estúdio Moderno / Luthiaria Sóbria** (`#111214`/`#181a1f` no escuro; `#f5f2eb`/`#fcfbf8` no claro) e remoção de bloqueio de zoom. No celular, as 4 abas operam como barra inferior fixa (`>= 48 px` de altura) com `#mobileAudioDock` fixo logo acima, enquanto controles secundários ficam recolhidos no painel **"Ajustes"** e o instrumento aparece acima da dobra.
- **Coordenador de Ergonomia Mobile (`src/ui/mobile-studio.ts`, `src/ui/window-actions.ts`, `src/core/navigation.ts`, `src/main.ts`):** Introduzida camada desacoplada para projetar o contexto de áudio da aba ativa (`Ouvir`, `Parar`, `Mudo`, `BPM` e `Pad` na Aba 3) no dock fixo móvel, gerenciar os painéis expansíveis e centralizar automaticamente `.fretboard-scroll` sobre a região ativa das casas.
- **Renderizadores Verticais SVG (`matrizes-caged-triades/engine.ts`, `worship-studio/engine.ts`, `montador-cifra/parser.ts`):** Substituídas cores fixas de fundo branco (`#0f172a`, `#334155`, `#1e293b`, `#ffffff`) por CSS Custom Properties `--diagram-*`, permitindo adaptação imediata ao tema escuro/claro sem re-renderização e mantendo contraste `>= 4,5:1` e leitura por toque no `click`.

## 3. Preservadas

Regras 🟢 de `_reversa_sdd/domain.md` e adendos `001`–`003` mantidas 100% intactas:

- **RN-01 (`domain.md`):** Guitarra de 6 cordas em afinação padrão (`E–A–D–G–B–e`) e braço de 19 casas (`MAX_FRET = 19`).
- **RN-02 (`domain.md`):** Relação de relativas maior/menor (`minorRoot = (majorRoot + 9) % 12`) preservada em todas as abas.
- **RN-03 (`domain.md` + Adendo `003`):** Persistência exclusiva do tema visual em `localStorage["braco_vivo_theme"]` com fallback retrocompatível em `"pentatonica_theme"` e degradação segura para `"dark"`.
- **RN-04 (Adendo `001`):** Ambient Pad continua sendo encerrado automaticamente ao navegar para fora da Aba 3 (`Worship Studio`).
- **RN-05 a RN-15 (`domain.md`):** Filtro de oitava completa, ergonomia de células geométricas, presets geométricos, proibição de corda solta em caixas CAGED fechadas, limite FIFO de 8 acordes, voice-leading de tríades, acorde de passagem `V/3ª`, detecção automática de Dedos Pivô, parser PT-BR de cifras, adaptação estilística e regra de slash chords.
- **Contratos de distribuição (Adendos `002` e `003`):** Artefato único offline `dist/braco-vivo.html` (`0` CDNs externas, `0` `fetch()`), identidade pública **Braço Vivo — Estúdio Interativo de Guitarra**, integridade dos `28` snapshots históricos em `archive/` e marcadores `X` sempre visíveis + `topPad = 42/34` na Aba 4.

## 4. Modificadas

Regras e contratos de interface alterados ou introduzidos por esta entrega:

- **Interface Mobile-First e Hierarquia Palco Primeiro (`RN-02` da feature `004`):** Em telas móveis (`360 px` a `767 px`), a navegação principal desloca-se para barra inferior fixa, o `#mobileAudioDock` fixa-se imediatamente acima dela e controles secundários iniciam recolhidos no painel **"Ajustes"** (`aria-expanded="false"`), expandindo-se automaticamente em `>= 768 px`.
- **Acessibilidade de Zoom e Ergonomia de Toque (`RN-05` da feature `004`):** Removido o bloqueio `user-scalable=no` / `maximum-scale=1.0` de `index.html`, garantindo zoom até `200%` e alvos interativos `>= 44 × 44 px` com `0 px` de overflow horizontal de página.
- **Diagramas Verticais Temáticos (`RF-07` / `RF-09` da feature `004`):** Os quatro renderizadores verticais SVG passam a utilizar tokens `var(--diagram-*)` adaptados ao tema escuro (grafite suave) e claro (superfície clara nítida), substituindo o cartão branco fixo do legado.
- **Ponte UI Global (`window.__BRACO_VIVO_API__`):** Estendida de 81 para 90 ações com as funções de ergonomia mobile (`toggleMobileSettings`, `toggleCifraEditor`, `mobileDock*`, `centerActiveFretboard`).
