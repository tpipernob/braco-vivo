# Regression Watch: Redesign Mobile-First do Estúdio Braço Vivo

> Identificador: `004-redesign-mobile-first`
> Data: `2026-12-10`

## Watch Principal

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|----|-------------------------|-----------------------------|---------------------|-------------------|
| W001 | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (`index.html`, `src/styles/main.css`) | A página não bloqueia zoom acessível no `<meta viewport>` e mantém `0 px` de overflow horizontal em telas de `360 px` a `1440 px` com navegação inferior fixa (`< 768 px`) e painel "Ajustes" recolhido por padrão no mobile | `presença` | Reaparecimento de `user-scalable=no` ou `maximum-scale=1.0` em `index.html`, ou `scrollWidth > clientWidth` na raiz da página em `360 px` / `390 px` |
| W002 | `_reversa_sdd/code-analysis.md#modulo-3-matrizes-caged-triades`, `#modulo-4-worship-studio`, `#modulo-5-montador-cifra` | Os quatro renderizadores verticais SVG (`buildVerticalMatrixSvg`, `buildVerticalTriadSvg`, `buildVerticalWorshipSvg`, `buildCfVerticalSvg`) usam tokens `var(--diagram-*)` adaptados aos temas escuro e claro, preservando marcadores `X` sempre visíveis e `topPad = 42/34` na Aba 4 | `presença` | Retorno de `.vertical-box-frame` branco fixo no tema escuro, strokes `#0f172a` hardcoded nos SVGs verticais ou ocultação de `X` quando áudio está ligado |
| W003 | `_reversa_sdd/addenda/001-correcoes-specs-v30.md#impacto-por-artefato-da-extracao` (`src/core/navigation.ts`, `src/ui/mobile-studio.ts`) | A barra rápida fixa `#mobileAudioDock` exibe o botão `Pad` exclusivamente na Aba 3 (`Worship`) e toda troca de aba encerra imediatamente o Ambient Pad e oculta o botão `Pad` no dock | `presença` | Botão `#dockPadBtn` visível fora da Aba 3 ou Ambient Pad permanecendo ativo após trocar de aba pela barra inferior |
| W004 | `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md#impacto-por-artefato-da-extracao` (`src/ui/window-actions.ts`, `dist/braco-vivo.html`) | Todas as ações inline de `index.html` e `src/` (incluindo as 9 novas ações mobile) permanecem registradas em `WINDOW_ACTIONS` (`window.__BRACO_VIVO_API__`), preservando `dist/braco-vivo.html` 100% offline (`0` CDNs, `0` `fetch()`) e os `28` snapshots de `archive/` intactos | `presença` | Handler inline sem registro em `WINDOW_ACTIONS`, inclusão de script/fonte remota no bundle ou ausência/alteração de arquivos em `archive/` |
| W005 | `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme` (`src/core/theme.ts`) | `applyTheme()` continua gravando em `localStorage["braco_vivo_theme"]` com migração retrocompatível de `"pentatonica_theme"` e sincronizando `<meta name="theme-color">` (`#111214` / `#f5f2eb`) sem lançar exceção quando o armazenamento está bloqueado | `presença` | Quebra da migração `pentatonica_theme` → `braco_vivo_theme` ou exceção não tratada em `loadSavedTheme()` / `applyTheme()` |

## Observações

- `O001`: O foco automático do braço horizontal (`focusFretboardRegion`) grava o atributo `data-focused-range` em `.fretboard-scroll` e respeita `prefers-reduced-motion`; alterações futuras em `MAX_FRET` ou nas margens SVG de `buildFretboardBase()` devem manter `computeFretScrollLeft()` alinhado.

## Histórico de re-extrações

*(Vazio — será preenchido automaticamente quando `/reversa` executar nova extração sobre o código atualizado.)*

## Arquivadas

*(Nenhuma regra arquivada.)*
