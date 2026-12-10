# Roadmap: Redesign Mobile-First do Estúdio Braço Vivo

> Identificador: `004-redesign-mobile-first`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/004-redesign-mobile-first/requirements.md`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA

## 1. Resumo da abordagem

A feature reescreve integralmente a camada de apresentação (`index.html` e `src/styles/main.css`), parametriza as cores dos quatro renderizadores de diagramas verticais SVG para reagir dinamicamente ao tema (`src/modules/matrizes-caged-triades/engine.ts`, `src/modules/worship-studio/engine.ts` e `src/modules/montador-cifra/parser.ts`) e introduz um coordenador leve de ergonomia móvel (`src/ui/mobile-studio.ts`) sem alterar nenhuma regra musical ou algoritmo de cálculo já validado. O layout adota CSS mobile-first na direção estética **Estúdio Moderno / Luthiaria Sóbria** (grafite/carvão quente no tema escuro e papel marfim suave no tema claro), com barra de navegação inferior fixa no celular, barra rápida fixa de áudio logo acima da navegação inferior, hierarquia "palco primeiro" com controles secundários recolhidos no painel **"Ajustes"**, editor de cifra recolhível na Aba 4 e foco automático da rolagem horizontal do braço nas casas ativas. Todos os contratos de runtime existentes (`dist/braco-vivo.html` 100% offline, `window.__BRACO_VIVO_API__`, persistência `braco_vivo_theme` e suíte Vitest) são preservados e expandidos com testes de regressão visual/estrutural.

## 2. Princípios aplicados

> `.reversa/principles.md` não existe neste projeto. Abaixo constam as diretrizes não-negociáveis herdadas da extração reversa (`_reversa_sdd/`) e dos adendos vigentes `001`–`003`.

| Princípio | Como a feature se relaciona | Status |
|-----------|------------------------------|--------|
| Offline-first em arquivo único (`dist/braco-vivo.html`, `0` CDNs, `0` `fetch()`) | Todo o novo CSS, ícones SVG de navegação e lógica mobile-first são empacotados inline sem fontes externas ou requisições de rede | respeita |
| Preservação de identidade **Braço Vivo** e retrocompatibilidade de tema (`braco_vivo_theme` / `pentatonica_theme`) | Mantém `<title>`, `.nav-brand-name`, `.nav-brand-tagline`, rodapé, `#btnThemeToggle` e o módulo `src/core/theme.ts` intactos em contrato | respeita |
| Encerramento do Ambient Pad ao sair da Aba 3 (`RN-04` / Adendo `001`) e `X` sempre visível nas cordas abafadas | Navegação inferior/superior continua invocando `switchMainTab()`; diagramas verticais temáticos preservam todos os marcadores `X` desacoplados de `muteEnabled` | respeita |
| Integridade histórica (`archive/` com 28 snapshots intactos) e ponte global tipada `window.__BRACO_VIVO_API__` | Nenhum arquivo de `archive/` é tocado; todas as novas ações de UI móvel são registradas em `src/ui/window-actions.ts` | respeita |

## 3. Decisões técnicas

| ID | Decisão | Justificativa | Alternativas descartadas | Confidência |
|----|---------|----------------|--------------------------|-------------|
| D-01 | Adotar arquitetura CSS **mobile-first** (`min-width: 768px` e `min-width: 1024px`) em `src/styles/main.css` com tokens semânticos **Estúdio Moderno / Luthiaria Sóbria** (`dark` grafite quente + rosewood; `light` marfim suave + maple) | Elimina sobrescritas em cascata de `max-width`, remove ruído neon e entrega contraste `>= 4,5:1` confortável para palco/igreja e estudo diurno | Manter CSS desktop-first com patches `@media (max-width)` adicionais; importar framework CSS externo (viola simplicidade/tamanho do single-file) | 🟢 |
| D-02 | Migrar cores hardcoded (`#0f172a`, `#334155`, `#1e293b`, `#ffffff`) dos quatro renderizadores verticais SVG (`buildVerticalMatrixSvg`, `buildVerticalTriadSvg`, `buildVerticalWorshipSvg`, `buildCfVerticalSvg`) para CSS Custom Properties (`--diagram-*`) | Permite adaptação instantânea dos diagramas verticais ao tema escuro e claro (`L-02` / `RF-07`) sem re-renderizar SVGs ao alternar tema e sem ofuscamento no escuro | Recolorir via JavaScript a cada `toggleTheme()`; manter `.vertical-box-frame` branco fixo no tema escuro (descartado pelo usuário em `2a`) | 🟢 |
| D-03 | Introduzir o módulo dedicado `src/ui/mobile-studio.ts` para gerenciar painel recolhível **"Ajustes"** por aba (`RF-02`), barra rápida fixa de áudio contextual no mobile (`RF-05`), recolhimento do editor de cifra (`RF-08`) e foco automático de rolagem do braço horizontal (`RF-03`) | Isola interações puramente de ergonomia/viewport sem misturar manipulação de scroll/drawer nos motores musicais (`engine.ts`/`parser.ts`) e mantendo testabilidade em JSDOM | Espalhar estado de drawer/dock em cada um dos 4 módulos de domínio; duplicar botões de áudio sem sincronização centralizada | 🟢 |
| D-04 | Posicionar `.nav-tabs` como barra inferior fixa (`< 768 px`, 4 colunas com ícones SVG inline coerentes para guitarra e rótulos curtos) e como barra superior integrada (`>= 768 px`), mantendo os mesmos IDs `#navTabPenta`, `#navTabChords`, `#navTabWorship`, `#navTabCifra` | Garante alcance do polegar no celular (`RF-01`) e 100% de compatibilidade com `src/core/navigation.ts` e a suíte existente `tests/singlefile-bundle.test.ts` sem duplicar markup de navegação | Criar dois `<nav>` duplicados (um mobile e outro desktop) exigindo sincronização dupla de classes ativas e IDs | 🟢 |
| D-05 | Implementar a barra rápida fixa de áudio (`#mobileAudioDock`) acima da barra inferior no mobile (`< 768 px`), sincronizada via `syncMobileAudioDock()` chamado nas atualizações de aba/estado e com popover compacto de BPM | Oferece `Ouvir`, `Parar`, `Mudo`, `BPM` e `Pad` (na Aba 3) em `1` toque de qualquer ponto da rolagem (`L-03` / `RF-05`) cabendo em `360 px` sem quebrar em duas linhas | Fixar barra no topo abaixo do cabeçalho (rouba espaço do braço); manter controles de áudio apenas dentro do cartão do instrumento (descartado em `3a`) | 🟢 |
| D-06 | Remover `maximum-scale=1.0, user-scalable=no` do `<meta name="viewport">` em `index.html`, substituindo por `width=device-width, initial-scale=1.0, viewport-fit=cover`, e garantir alvos interativos `>= 44 × 44 px` | Atende `RN-05` e `WCAG 2.1` AA (zoom até `200%`, conforto em notch/safe-area e acerto fácil com uma mão) | Manter bloqueio de zoom do legado | 🟢 |
| D-07 | Centralizar automaticamente `.fretboard-scroll` via `focusFretboardRegion(svgEl, activeFrets)` com cálculo proporcional sobre `MAX_FRET = 19`, respeitando preferência de movimento reduzido e com guarda segura para ambientes sem layout real (JSDOM) | Resolve a dor de o braço sempre abrir na casa `0` em celulares quando o shape/acorde está em regiões centrais ou agudas (`RF-03`), sem quebrar testes automatizados | Exigir arrasto manual do usuário; reduzir o número de casas visíveis (violaria `RN-01` de 19 casas) | 🟢 |

## 4. Premissas

> Nenhuma premissa aberta originada de `[DÚVIDA]`. Todas as lacunas iniciais (`L-01`, `L-02`, `L-03` e direção estética) foram resolvidas e confirmadas pelo usuário na sessão `/reversa-clarify` de `2026-12-10` (`requirements.md#9-esclarecimentos`).

| Premissa | Origem (`requirements.md` seção) | Risco se errada |
|----------|----------------------------------|-----------------|
| Nenhuma lacuna pendente (`0` marcadores `[DÚVIDA]`) | `requirements.md#10-lacunas` | Nenhum |

## 5. Delta arquitetural

| Componente | Arquivo de origem no legado | Tipo de mudança | Resumo |
|------------|------------------------------|-----------------|--------|
| **Apresentação & Temas (CSS3)** (`src/styles/main.css`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | regra-alterada | Reescrita mobile-first completa com tokens **Luthiaria Sóbria** (`dark`/`light`), tokens `--diagram-*`, bottom nav, audio dock, trilhos tocáveis (`>= 44 px`) e drawer **"Ajustes"**. |
| **Estrutura de Views (HTML5)** (`index.html`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | regra-alterada | Reordenação "palco primeiro" nas 4 abas, `<meta viewport>` acessível, ícones SVG nas abas, containers de painel **"Ajustes"**, editor recolhível na Aba 4 e `#mobileAudioDock`. |
| **Coordenador Mobile & Ergonomia** (`src/ui/mobile-studio.ts`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | componente-novo | Gerencia abertura/fechamento de **"Ajustes"** e editor de cifra, sincronização do `#mobileAudioDock` com o estado das 4 abas e foco automático de rolagem do braço horizontal (`focusFretboardRegion`). |
| **Ponte Global de Interface** (`src/ui/window-actions.ts`) | `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#impacto-por-artefato-da-extracao` | contrato-alterado | Mantém as 81 ações legadas e adiciona as novas ações tipadas de ergonomia mobile (`toggleMobileSettings`, `toggleCifraEditor`, `mobileDock*`, `centerActiveFretboard`). |
| **Núcleo (`core-audio-theme`)** (`src/core/navigation.ts`, `src/core/theme.ts`, `src/core/fretboard-svg.ts`) | `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme` | regra-alterada | `switchMainTab()` notifica sincronização do dock de áudio móvel e fecha popovers temporários; `applyTheme()` atualiza `<meta name="theme-color">` em sincronia com o tema; `buildFretboardBase()` adota tokens refinados de madeira/trastes. |
| **Módulos de Domínio (4 Abas)** (`src/modules/{pentatonica,matrizes-caged-triades,worship-studio,montador-cifra}/*`) | `_reversa_sdd/code-analysis.md#resumo-consolidado-da-escavacao-5-5-modulos` | regra-alterada | Regras musicais inalteradas; renderizadores verticais migram de cores fixas para `var(--diagram-*)`, renderizadores de braço informam casas ativas ao `focusFretboardRegion()` e sincronizam `#mobileAudioDock` após mudanças de estado/BPM/mudo/pad. |
| **Suíte de Testes** (`tests/mobile-layout.test.ts` + extensão de `tests/singlefile-bundle.test.ts`) | `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#impacto-por-artefato-da-extracao` | componente-novo | Valida estrutura mobile-first, `<meta viewport>` acessível, tokens `--diagram-*` nos SVGs verticais, painel **"Ajustes"**, `#mobileAudioDock`, editor recolhível na Aba 4 e foco automático do braço. |

## 6. Delta no modelo de dados

- Resumo das mudanças: Nenhuma alteração no modelo harmônico/musical nem no schema de persistência (`localStorage["braco_vivo_theme"]` permanece inalterado). Acrescenta-se apenas estado efêmero de interface em memória (`MobileUiState` em `src/ui/mobile-studio.ts`) para rastrear abertura dos painéis **"Ajustes"** por aba, estado recolhido do editor de cifra, abertura do popover de BPM do dock móvel e última região de casas focalizada por braço SVG.
- Detalhe completo em: `_reversa_forward/004-redesign-mobile-first/data-delta.md`

## 7. Delta de contratos externos

> Não aplicável (`n/a`). Conforme `_reversa_sdd/c4-context.md`, a aplicação não possui APIs HTTP, filas, gRPC, GraphQL ou integrações remotas; o diretório `interfaces/` é omitido.

| Contrato | Tipo | Arquivo de detalhe |
|----------|------|--------------------|
| Nenhum contrato externo afetado | n/a | n/a |

## 8. Plano de migração

1. **Preservar compatibilidade total de IDs e testes existentes antes de reestruturar:** mapear e manter todos os IDs esperados por `src/modules/*`, `tests/branding-and-theme.test.ts`, `tests/singlefile-bundle.test.ts` e `tests/regression-v31.test.ts`.
2. **Construir a base de tokens e layout mobile-first (`src/styles/main.css` + `index.html`):** substituir a folha de estilos por design system **Luthiaria Sóbria** mobile-first e reordenar o HTML das 4 abas com palco primeiro, barra inferior, painel **"Ajustes"** e `#mobileAudioDock`.
3. **Adaptar renderizadores verticais SVG ao tema (`--diagram-*`):** atualizar `src/modules/matrizes-caged-triades/engine.ts`, `src/modules/worship-studio/engine.ts` e `src/modules/montador-cifra/parser.ts` preservando `X` sempre visível e `topPad = 42/34` na Aba 4 (`W003`, `W004`).
4. **Integrar ergonomia mobile (`src/ui/mobile-studio.ts` + `src/ui/window-actions.ts` + ganchos leves nas 4 abas):** conectar dock fixo de áudio, toggle **"Ajustes"**, toggle do editor de cifra e `focusFretboardRegion()` no braço horizontal.
5. **Validar com build, testes e inspeção visual multi-viewport:** executar `npm run check` (`tsc --noEmit`, `vite build` → `dist/braco-vivo.html`, `vitest run`) e auditar visualmente em `360 px`, `390 × 844 px`, `768 px` e `1280 × 800 px` nos temas escuro e claro.

## 9. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| Quebra de IDs esperados pelos 4 módulos ou pela suíte Vitest ao reorganizar `index.html` | alto | médio | Manter integralmente todos os IDs funcionais existentes, apenas movendo-os para a nova hierarquia e validando com `npm run check` após cada etapa |
| Contraste insuficiente em diagramas verticais no tema escuro (`L-02`) ou notas de texto sobre círculos coloridos | médio | baixo | Definir pares explícitos de tokens `--diagram-*` com verificação matemática de contraste `>= 4,5:1` nos temas escuro e claro |
| Dock fixo de áudio + barra inferior cobrirem a última seção (tablaturas/rodapé) em telas pequenas | médio | médio | Reservar `--mobile-bottom-offset` explícito no `padding-bottom` do contêiner principal no mobile considerando `env(safe-area-inset-bottom)` |
| Estouro horizontal acidental (`> 0 px` na página inteira) em `360 px` por botões longos ou tablaturas | médio | médio | Aplicar `min-width: 0` em itens de grid/flex, isolar rolagem lateral em `.key-strip`, `.degree-strip`, `.fretboard-scroll` e `.tab-box`, e validar em viewport `360 px` |
| Dessincronização entre o botão `Pad` / `Mudo` / `BPM` da barra móvel fixa e os controles dentro do painel **"Ajustes"** | médio | baixo | Fonte única de verdade nos objetos de estado das abas + chamada centralizada `syncMobileAudioDock()` após toda mutação de áudio/aba |

## 10. Critério de pronto

- [ ] Todas as ações do `actions.md` marcadas `[X]`
- [ ] `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`) passando com 0 erros e `100%` dos testes aprovados (incluindo novos testes da feature `004`)
- [ ] `dist/braco-vivo.html` validado como arquivo único offline (`0` CDNs externas, `0` `fetch()`) e `archive/` intacto (`28` arquivos)
- [ ] Verificação visual e funcional concluída em `360 px`, `390 × 844 px`, `768 px` e `1280 × 800 px` nos temas escuro e claro (zero overflow horizontal de página, alvos `>= 44 × 44 px`, foco automático no braço, barra fixa de áudio e painel **"Ajustes"** operacionais)
- [ ] `cross-check.md` (se executado) sem CRITICAL nem HIGH
- [ ] `regression-watch.md` gerado e entrega convergida via `/reversa-sync`

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-plan` | reversa |
