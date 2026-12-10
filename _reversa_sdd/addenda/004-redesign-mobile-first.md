# Adendo: Redesign Mobile-First do Estúdio Braço Vivo

> Identificador: `004-redesign-mobile-first`
> Data: `2026-12-10T17:43:00Z`
> Cenário: `legado`

## Vigência

Vigente desde 2026-12-10.

## Resumo da entrega

Esta entrega reconstruiu integralmente a camada visual, a navegação e a ergonomia do **Braço Vivo — Estúdio Interativo de Guitarra** em abordagem mobile-first na estética **Estúdio Moderno / Luthiaria Sóbria** (grafite/carvão quente no tema escuro e papel marfim suave no tema claro), introduzindo barra de navegação inferior fixa e barra rápida fixa de áudio (`#mobileAudioDock`) em smartphones (`< 768 px`), hierarquia "palco primeiro" com controles secundários recolhidos no painel **"Ajustes"**, editor de cifra recolhível na Aba 4, foco automático proporcional no braço horizontal (`focusFretboardRegion`), liberação de zoom acessível até `200%` e adaptação dinâmica dos quatro renderizadores verticais SVG via tokens `var(--diagram-*)`, preservando 100% das regras musicais, o desligamento automático do Ambient Pad ao sair da Aba 3, o arquivo único offline `dist/braco-vivo.html` (`260,45 kB`, `0` CDNs, `0` `fetch()`), os `28` snapshots históricos em `archive/` e a cobertura automatizada (`30/30` testes aprovados em 5 suítes, além de auditoria em navegador real nas resoluções `360×740`, `390×844`, `768×1024` e `1280×800` com `0 px` de overflow horizontal e `0` erros de console). Todas as **15 de 15 ações** (`T001`–`T015`) de `actions.md` foram concluídas.

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| `_reversa_sdd/architecture.md` | `#1-visao-geral-arquitetural` | `regra-alterada` | A camada de apresentação (`index.html`, `src/styles/main.css`) opera em arquitetura mobile-first (**Estúdio Moderno / Luthiaria Sóbria**, `dark`/`light`), com barra inferior fixa e `#mobileAudioDock` em `< 768 px`, hierarquia palco primeiro e painéis recolhíveis "Ajustes" nas 4 abas; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#1-visao-geral-arquitetural` | `componente-novo` | Introduzido o coordenador `src/ui/mobile-studio.ts` (`MobileUiState`, sincronização contextual do `#mobileAudioDock`, editor recolhível na Aba 4 e foco proporcional do braço horizontal `focusFretboardRegion`) integrado à ponte `window.__BRACO_VIVO_API__` (90 ações em `src/ui/window-actions.ts`); ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#2-modelo-conceitual-de-dados-erd-em-memoria` | `delta-de-dados` | Acrescentado estado efêmero de ergonomia móvel em memória (`MobileUiState` e projeção `MobileAudioContext`), preservando inalterados o modelo musical e a persistência `localStorage["braco_vivo_theme"]` (fallback `pentatonica_theme`); ver `legacy-impact.md` da feature. |
| `_reversa_sdd/domain.md` | `#2-regras-de-negocio-implicitas` | `regra-nova` | Introduzidas as regras de interface mobile-first: hierarquia palco primeiro com controles secundários recolhidos em "Ajustes" no celular (`RN-02`), acessibilidade de zoom até `200%` sem bloqueio no `<meta viewport>` e alvos mínimos de toque de `44 × 44 px` com `0 px` de overflow horizontal (`RN-05`), preservando todas as regras musicais `RN-01`–`RN-15` e o desligamento do Ambient Pad ao sair da Aba 3; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/code-analysis.md` | `#modulo-1-core-audio-theme` | `regra-alterada` | `src/core/theme.ts` sincroniza `<meta name="theme-color">` (`#111214` / `#f5f2eb`) e `aria-pressed`; `src/core/navigation.ts` atualiza `aria-selected` e notifica o dock móvel via `setTabChangeListener()`; `src/core/fretboard-svg.ts` anota `data-fret-count="20"` para cálculo proporcional de foco no braço; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/code-analysis.md` | `#resumo-consolidado-da-escavacao-5-5-modulos` | `regra-alterada` | Os quatro renderizadores verticais SVG (`buildVerticalMatrixSvg`, `buildVerticalTriadSvg`, `buildVerticalWorshipSvg`, `buildCfVerticalSvg`) passam a usar CSS Custom Properties `var(--diagram-*)` adaptadas aos temas escuro e claro e atualizam o readout no toque (`click`), preservando marcadores `X` sempre visíveis e `topPad = 42/34` na Aba 4; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/inventory.md` | `#5-pontos-de-entrada-infraestrutura-e-testes` | `componente-novo` | Adicionada suíte `tests/mobile-layout.test.ts` (`7` novos testes, totalizando `30/30` em 5 arquivos) validando acessibilidade de viewport, tokens `--diagram-*`, painel "Ajustes", `#mobileAudioDock`, editor recolhível na Aba 4 e `focusFretboardRegion()`, com bundle offline `dist/braco-vivo.html` (`260,45 kB`) validado em navegador real (`360×740`, `390×844`, `768×1024`, `1280×800`); ver `legacy-impact.md` da feature. |

## Regras sob vigilância

- `W001`, `W002`, `W003`, `W004`, `W005` (mais observação `O001`) — detalhes completos em `_reversa_forward/004-redesign-mobile-first/regression-watch.md`.

## Fontes

- `_reversa_forward/004-redesign-mobile-first/requirements.md`
- `_reversa_forward/004-redesign-mobile-first/legacy-impact.md`
- `_reversa_forward/004-redesign-mobile-first/regression-watch.md`
- `_reversa_forward/004-redesign-mobile-first/progress.jsonl`
