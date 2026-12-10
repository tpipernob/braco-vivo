# Data Delta: Modularização do Projeto e Versionamento com Git

> Identificador: `002-modularizacao-e-git`
> Data: `2026-12-10`
> Base no legado: `_reversa_sdd/architecture.md#2-modelo-conceitual-de-dados-erd-em-memoria` e tabelas de dados em `_reversa_sdd/code-analysis.md`.

## 1. Persistência Local (`localStorage`)

| Chave | Antes (`v31`) | Depois (`002`) | Migração necessária |
|---|---|---|---|
| `localStorage["pentatonica_theme"]` | `"dark"` \| `"light"` (lido/gravado em `applyTheme`/`init` com `try/catch`) | **Inalterada** — encapsulada em `src/core/theme.ts` mantendo exatamente a mesma chave, valores e fallback `"dark"`. | Nenhuma |

## 2. Mudanças no Modelo em Memória (Refatoração de Propriedade e Tipagem)

Não há criação nem remoção de campos semânticos de domínio — todas as estruturas musicais preservam 100% de paridade com `v31`. O delta consiste em **tipagem estática estrita (TypeScript)**, **promoção de tabelas compartilhadas ao núcleo** e **encapsulamento do estado mutável por módulo**:

### 2.1. Entidades Promovidas para `src/core/music-theory.ts`

| Entidade | Origem no legado | Novo local | Motivo |
|---|---|---|---|
| `NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `MAX_FRET`, `INLAY_FRETS` | `core-audio-theme` (`L2100–L2116`) | `src/core/music-theory.ts` | Constantes musicais puras sem dependência de DOM ou áudio. |
| `HARMONIC_FIELDS` | `matrizes-caged-triades` (`L4181`) | `src/core/music-theory.ts` | Eliminada dependência cruzada `worship-studio → matrizes-caged-triades` (DT-05). |
| `WORSHIP_INTERVAL_NAMES` | `worship-studio` (`L5706`) | `src/core/music-theory.ts` | Eliminada dependência cruzada `montador-cifra → worship-studio` (DT-05). |

### 2.2. Contratos de Tipos Novos (`src/core/types.ts`)

| Tipo / Interface | Descrição | Módulos consumidores |
|---|---|---|
| `MainTabId` | `"penta" \| "chords" \| "worship" \| "cifra"` | `navigation.ts`, `audio.ts`, `main.ts` |
| `ThemeMode` | `"dark" \| "light"` | `theme.ts` |
| `StringDef` | `{ num: number; name: string; midi: number; pc: number }` | Todos |
| `HarmonicDegree` | `{ roman: string; offset: number; majorIdx: number; quality: "maj" \| "min" \| "dim"; func: string }` | `matrizes-caged-triades`, `worship-studio` |
| `FretboardBaseContext` | `{ svg: SVGSVGElement; createSvgEl: ...; getCx: (fret: number) => number; getCy: (stringIdx: number) => number }` | Todos os módulos de aba |
| `NoteAudioEvent` | `{ stringIdx?: number; fret?: number; midi: number; col?: number; label?: string; duration?: number }` | `pentatonica`, `audio.ts` |
| `TabRegistration` | `{ onEnter: () => void; onLeave?: () => void; isMuted: () => boolean }` | `navigation.ts`, `audio.ts`, `main.ts` |

### 2.3. Encapsulamento de Estado Mutável

| Objeto de Estado | Antes (`v31`) | Depois (`002`) |
|---|---|---|
| `currentTheme`, `activeMainTab` | Variáveis globais top-level (`L2121`) | Encapsuladas em `src/core/theme.ts` e `src/core/navigation.ts` com getters/setters exportados. |
| `audioCtx`, `playbackTimers` | Variáveis globais top-level (`L2119`) | Encapsuladas em `src/core/audio.ts` com helpers (`schedulePlaybackTimer`, `stopAudio`, `playMidiNote`, `ensureAudio`). |
| `state` (Aba 1) | Variável global (`L2543`) | Encapsulada em `src/modules/pentatonica/index.ts` (tipo `PentaState`), acessível via API tipada para testes. |
| `mcState` (Aba 2) | Variável global (`L4223`) | Encapsulada em `src/modules/matrizes-caged-triades/index.ts` (tipo `McState`). |
| `wsState`, `worshipPadNodes` (Aba 3) | Variáveis globais (`L5809`, `L5828`) | Encapsuladas em `src/modules/worship-studio/index.ts` e `src/modules/worship-studio/pad.ts` (preservando `nodesToStop` local — `W001`). |
| `cfState` (Aba 4) | Variável global (`L6994`) | Encapsulada em `src/modules/montador-cifra/index.ts` (tipo `CfState`). |

## 3. Migrações de Dados

- **Migração de banco/storage:** Nenhuma (`localStorage["pentatonica_theme"]` mantém compatibilidade retroativa 100%).
- **Migração de arquivos no disco:** Movimentação dos 28 arquivos `sistema-estudo-*.html` da raiz para `archive/` preservando hash SHA-256 bit-a-bit.
