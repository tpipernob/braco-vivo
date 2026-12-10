# Actions: Redesign Mobile-First do Estúdio Braço Vivo

> Identificador: `004-redesign-mobile-first`
> Data: `2026-12-10`
> Roadmap: `_reversa_forward/004-redesign-mobile-first/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 15 |
| Paralelizáveis (`[//]`) | 10 |
| Maior cadeia de dependência | 5 (`T005 → T006 → T011 → T014 → T015`) |

## Fase 1, Preparação

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T001 | Criar o coordenador `src/ui/mobile-studio.ts` com `MobileUiState`, controle dos painéis recolhíveis "Ajustes" e editor de cifra, projeção de `MobileAudioContext` no `#mobileAudioDock` e utilitário `focusFretboardRegion()` para centralização proporcional do braço SVG | - | `[//]` | `src/ui/mobile-studio.ts` | 🟢 | [X] |
| `[//]` T002 | Atualizar `src/core/theme.ts` para sincronizar `<meta name="theme-color">` com a paleta Luthiaria Sóbria (`#111214` escuro / `#f5f2eb` claro) preservando intacta a migração `braco_vivo_theme` ← `pentatonica_theme` | - | `[//]` | `src/core/theme.ts` | 🟢 | [X] |

## Fase 2, Testes

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T003 | Criar `tests/mobile-layout.test.ts` validando `<meta viewport>` acessível, painel "Ajustes" recolhido por padrão, `#mobileAudioDock` sincronizado entre abas, editor recolhível na Aba 4, tokens `--diagram-*` nos SVGs verticais e `focusFretboardRegion()` | T001 | `[//]` | `tests/mobile-layout.test.ts` | 🟢 | [X] |
| `[//]` T004 | Estender `tests/singlefile-bundle.test.ts` para validar que as novas ações mobile registradas em `WINDOW_ACTIONS` são expostas no runtime de `dist/braco-vivo.html` mantendo `0` CDNs e `0` `fetch()` | T001 | `[//]` | `tests/singlefile-bundle.test.ts` | 🟢 | [X] |

## Fase 3, Núcleo

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T005 | Reescrever `src/styles/main.css` em arquitetura mobile-first com design system **Estúdio Moderno / Luthiaria Sóbria** (`dark` grafite quente + rosewood; `light` marfim suave + maple), tokens `--diagram-*`, barra inferior fixa (`< 768 px`), `#mobileAudioDock`, alvos `>= 44 × 44 px` e drawer "Ajustes" | - | - | `src/styles/main.css` | 🟢 | [X] |
| T006 | Reestruturar `index.html` com `<meta viewport>` acessível, cabeçalho compacto **Braço Vivo**, ícones SVG na barra de 4 abas, hierarquia "palco primeiro" com painéis "Ajustes" recolhíveis nas 4 abas, editor recolhível na Aba 4 e `#mobileAudioDock`, preservando todos os IDs funcionais existentes | T005 | - | `index.html` | 🟢 | [X] |
| `[//]` T007 | Migrar cores fixas de `buildVerticalMatrixSvg()` e `buildVerticalTriadSvg()` para tokens `var(--diagram-*)` preservando contraste `>= 4,5:1` nos dois temas e marcadores `X` sempre visíveis | T005 | `[//]` | `src/modules/matrizes-caged-triades/engine.ts` | 🟢 | [X] |
| `[//]` T008 | Migrar cores fixas de `buildVerticalWorshipSvg()` para tokens `var(--diagram-*)` preservando anel de Dedo Pivô, destaque de comparação `A → B` e marcadores `X` sempre visíveis | T005 | `[//]` | `src/modules/worship-studio/engine.ts` | 🟢 | [X] |
| `[//]` T009 | Migrar cores fixas de `buildCfVerticalSvg()` para tokens `var(--diagram-*)` preservando `topPad = 42/34`, cordas soltas acima do nut e marcadores `X` sempre visíveis | T005 | `[//]` | `src/modules/montador-cifra/parser.ts` | 🟢 | [X] |
| `[//]` T010 | Refinar `src/core/fretboard-svg.ts` com tokens visuais de madeira/trastes da Luthiaria Sóbria e suporte à marcação de região ativa para centralização no mobile | T005 | `[//]` | `src/core/fretboard-svg.ts` | 🟢 | [X] |

## Fase 4, Integração

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T011 | Registrar as novas ações mobile em `src/ui/window-actions.ts` e integrar sincronização do `#mobileAudioDock` e fechamento de popovers em `src/core/navigation.ts` e `src/main.ts` | T001, T006 | - | `src/ui/window-actions.ts`, `src/core/navigation.ts`, `src/main.ts` | 🟢 | [X] |
| `[//]` T012 | Integrar `focusFretboardRegion()`, `syncMobileAudioDock()` e getters de estado/BPM nos módulos `pentatonica` e `matrizes-caged-triades` | T001, T007, T010 | `[//]` | `src/modules/pentatonica/index.ts`, `src/modules/matrizes-caged-triades/index.ts` | 🟢 | [X] |
| `[//]` T013 | Integrar `focusFretboardRegion()`, `syncMobileAudioDock()` e recolhimento automático/manual do editor de cifra nos módulos `worship-studio` e `montador-cifra` | T001, T008, T009, T010 | `[//]` | `src/modules/worship-studio/index.ts`, `src/modules/montador-cifra/index.ts` | 🟢 | [X] |

## Fase 5, Polimento

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T014 | Executar `npm run check` (`tsc --noEmit`, `vite build` gerando `dist/braco-vivo.html`, `vitest run`) validando `0` erros TypeScript, `100%` dos testes aprovados, `archive/` intacto (`28` arquivos) e ausência de `dist/pentatonica.html` | T002, T003, T004, T011, T012, T013 | - | `dist/braco-vivo.html` | 🟢 | [X] |
| T015 | Realizar verificação visual e funcional multi-viewport (`360 × 740`, `390 × 844`, `768 × 1024`, `1280 × 800`) nos temas escuro e claro confirmando `0 px` de overflow horizontal, alvos `>= 44 × 44 px`, foco no braço e ajuste fino de acabamento | T014 | - | `index.html`, `src/styles/main.css` | 🟢 | [X] |

## Notas de execução

- Política verificada em `.reversa/reversa-config.json`: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário).
- `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`): `0` erros TypeScript (`strict: true`), artefato único offline `dist/braco-vivo.html` gerado (`260,45 kB`, gzip `66,71 kB`, `0` CDNs, `0` `fetch()`, sem `dist/pentatonica.html`) e **30/30 testes aprovados** em 5 suítes (`tests/branding-and-theme.test.ts`, `tests/mobile-layout.test.ts`, `tests/singlefile-bundle.test.ts`, `tests/theory-and-parser.test.ts`, `tests/regression-v31.test.ts`).
- Auditoria em navegador real (`http://localhost:4173/`) nas resoluções `360×740`, `390×844`, `768×1024` e `1280×800` nos temas escuro e claro detectou e validou a correção de 3 ajustes de acabamento (quebra de `.stage-actions-right`, especificidade de `:where(button):hover` sobre botões ativos no tema escuro e `color-scheme`/`scrollbar-color` em `.anchor-bar`), encerrando com `0` erros de console e `0 px` de overflow horizontal em todas as 4 abas.

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-to-do` | reversa |
| 2026-12-10 | Todas as 15 ações (T001–T015) concluídas via `/reversa-coding` | reversa |
