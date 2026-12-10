# Data Delta: Redesign Mobile-First do Estúdio Braço Vivo

> Identificador: `004-redesign-mobile-first`
> Data: `2026-12-10`
> Base no legado: `_reversa_sdd/architecture.md#2-modelo-conceitual-de-dados-erd-em-memoria`, `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md`

## 1. Resumo do impacto em dados

- **Modelo conceitual musical em memória (`HARMONIC_FIELD`, `CAGED_MATRIX`, `DEGREE`, `CHORD_VARIANT`, `NOTE_POSITION`, `SONG_PROGRESSION`, `CIFRA_INPUT`, `PARSED_CHORD`, `CAGED_TEMPLATE`):** **inalterado** (`0` campos adicionados, alterados ou removidos).
- **Persistência em `localStorage`:** **inalterada** — mantém exclusivamente a chave canônica `"braco_vivo_theme"` (`"dark"` | `"light"`) com leitura retrocompatível de `"pentatonica_theme"`.
- **Novo estado efêmero de UI em memória (`MobileUiState`):** adicionado em `src/ui/mobile-studio.ts` exclusivamente para controle de painéis recolhíveis, popover de andamento no dock móvel e memória da última janela de casas focalizada em cada braço SVG.

## 2. Diff de estruturas de estado em memória

| Estrutura | Origem | Tipo de mudança | Campos / Definição |
|-----------|--------|-----------------|--------------------|
| `MobileUiState` | `src/ui/mobile-studio.ts` | `novo` | `settingsOpen: Record<MainTabId, boolean>` (padrão `false` para todas as abas), `cifraEditorOpen: boolean` (padrão `false` após montagem válida; `true` quando vazia), `bpmPopoverOpen: boolean` (padrão `false`), `lastFretRangeBySvg: Record<string, { min: number; max: number }>` |
| `MobileAudioContext` | `src/ui/mobile-studio.ts` | `novo` (derivado em runtime) | `{ tabId: MainTabId; playLabel: string; bpm: number; bpmMin: number; bpmMax: number; isMuted: boolean; showPad: boolean; padOn: boolean }` — projetado a partir de `state`, `mcState`, `wsState` e `cfState` sem duplicar verdade |
| `BracoVivoWindowApi` (`WINDOW_ACTIONS`) | `src/ui/window-actions.ts` | `estendido` | Mantém todas as 81 ações existentes e adiciona: `toggleMobileSettings`, `toggleCifraEditor`, `mobileDockPlay`, `mobileDockStop`, `mobileDockToggleMute`, `mobileDockToggleBpm`, `mobileDockUpdateBpm`, `centerActiveFretboard` |
| `state` / `mcState` / `wsState` / `cfState` | `src/modules/*/index.ts` | `inalterado` | Nenhum campo de domínio alterado; apenas exportam getters leves (`getPentaBpm`, `getMcBpm`, `getWsAudioStatus`, `getCfBpm`) para projeção no dock móvel |

## 3. Migrações de dados

- **Migração de banco de dados:** Não aplicável (aplicação 100% client-side offline sem banco de dados).
- **Migração de `localStorage`:** Nenhuma migração adicional necessária; preserva integralmente o fluxo `braco_vivo_theme` ← `pentatonica_theme` validado em `tests/branding-and-theme.test.ts`.
