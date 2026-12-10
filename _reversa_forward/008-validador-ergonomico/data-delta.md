# Data Delta: Validador Ergonômico de Acordes e Alocação Real de Dedos

> Identificador: `008-validador-ergonomico`
> Data: `2026-12-10`
> Base no legado: `_reversa_sdd/architecture.md#2-modelo-conceitual-de-dados-erd-em-memoria` e `_reversa_sdd/addenda/007-cifra-caged-conducao.md`

## 1. Persistência (Banco de Dados / `localStorage`)

- **Nenhuma alteração em armazenamento persistente.** Apenas `"braco_vivo_theme"` segue em `localStorage`.

## 2. Novos tipos compartilhados (`src/core/ergonomics.ts`)

| Símbolo | Tipo | Campos | Finalidade |
|---------|------|--------|------------|
| `FretPoint` | Interface | `{ stringIdx: number; fret: number }` | Entrada mínima de nota no braço para o solver ergonômico. |
| `BarreSpan` | Interface | `{ finger: 1 \| 2 \| 3 \| 4; fret: number; fromString: number; toString: number; strings: number[] }` | Descreve cada pestana real validada (dedo, casa, corda mais grave, corda mais aguda e lista de cordas pressionadas). |
| `ErgonomicSolution` | Interface | `{ playable: true; fingersByString: Record<number, string>; barres: BarreSpan[]; cost: number }` | Resultado determinístico do solver CSP contendo a digitação real (`"0"` ou `"1".."4"`), as pestanas válidas e o custo biomecânico. |
| `RepairableNote` | Interface | `{ stringIdx: number; fret: number; pc: number; interval: number; isBass?: boolean }` | Entrada enriquecida usada por `repairChordVoicing()` para preservar baixo/tônica, terça e extensões ao simplificar acordes inviáveis. |
| `RepairedVoicingResult` | Interface | `{ points: RepairableNote[]; solution: ErgonomicSolution; wasRepaired: boolean }` | Saída garantidamente executável do reparador determinístico. |

## 3. Diff nas estruturas em memória dos módulos

| Estrutura / Arquivo | Campos adicionados | Impacto em campos existentes |
|---|---|---|
| `CfVoicing` (`src/modules/montador-cifra/parser.ts`) | `barres: BarreSpan[]`, `ergonomicCost: number` | `notes[].finger` passa a vir de `ErgonomicSolution.fingersByString`; demais campos inalterados. |
| `MatrixChordData` (`src/modules/matrizes-caged-triades/engine.ts`) | `barres: BarreSpan[]` | `activeNotes[].finger` validado por `solveChordFingering()` com fallback seguro. |
| `TriadOccurrence` (`src/modules/matrizes-caged-triades/engine.ts`) | `barres: BarreSpan[]` | `points[].finger` passa a usar `solveChordFingering()` em vez de `p.fret - minF + 1`. |
| `WorshipChordData` (`src/modules/worship-studio/engine.ts`) | `barres: BarreSpan[]` | `notes[].finger` passa a usar `solveChordFingering()` em vez de `Math.max(1, p.fret - minFret + 1)`. |

## 4. Novos tokens CSS de apresentação (`src/styles/main.css`)

| Token | Tema Escuro (`:root`) | Tema Claro (`[data-theme="light"]`) | Uso |
|---|---|---|---|
| `--diagram-barre-fill` | `rgba(155, 124, 232, 0.28)` | `rgba(109, 72, 204, 0.20)` | Preenchimento discreto da cápsula `.barre-bar` nos diagramas verticais |
| `--diagram-barre-stroke` | `rgba(196, 181, 253, 0.65)` | `rgba(109, 72, 204, 0.55)` | Contorno sutil da cápsula `.barre-bar` |

## 5. Migrações necessárias

- **Nenhuma.** Todas as novas estruturas são calculadas em memória em tempo de execução.
