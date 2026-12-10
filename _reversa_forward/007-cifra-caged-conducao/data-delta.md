# Data Delta: Melhoria do Posicionamento CAGED e Condução na Aba de Cifras

> Identificador: `007-cifra-caged-conducao`
> Data: `2026-12-10`
> Base no legado: `_reversa_sdd/architecture.md#2-modelo-conceitual-de-dados-erd-em-memoria` e `_reversa_sdd/code-analysis.md#tabela-resumida-de-dados-montador-cifra`

## 1. Persistência (Banco de Dados / `localStorage`)

- **Nenhuma alteração em armazenamento persistente.**
- Mantém-se intacta a regra `RN-03` (Adendo `003`): apenas a preferência de tema claro/escuro persiste em `localStorage["braco_vivo_theme"]` (com fallback de leitura em `"pentatonica_theme"`).
- Todas as estruturas abaixo vivem exclusivamente em memória durante a sessão da Aba 4 (`montador-cifra`).

## 2. Novos tipos e catálogos estáticos (`src/modules/montador-cifra/data.ts`)

| Símbolo | Tipo | Valores / Estrutura | Finalidade |
|---------|------|---------------------|------------|
| `CfRegionId` | Union type | `"open" \| "mid" \| "high"` | Identifica as 3 regiões práticas do braço no modo `Menor salto`. |
| `CfSelectionReason` | Union type | `"auto_initial" \| "auto_voice_leading" \| "fixed_shape" \| "manual_override"` | Classifica o motivo da escolha do shape CAGED de cada acorde resolvido. |
| `CfRegionDef` | Interface | `{ id: CfRegionId; shortLabel: string; label: string; rangeLabel: string; targetFret: number; openBonus: number; desc: string }` | Metadados musicais e parâmetros de condução das 3 regiões (`Início (c.1–4)`, `Meio (c.5–8)`, `Agudo (c.9–12)`). |
| `CIFRA_REGIONS` | `Record<CfRegionId, CfRegionDef>` | `open` (`targetFret: 2.5`, `openBonus: -0.6`), `mid` (`targetFret: 6.5`, `openBonus: 1.5`), `high` (`targetFret: 10.5`, `openBonus: 2.5`) | Catálogo único das regiões alvo de condução automática. |
| `CHORD_QUALITY_LABELS_PT` | `Record<ChordQuality, string>` | Rótulos legíveis em PT-BR (ex.: `add9 → "maior com 9ª"`, `maj7 → "maior com 7ª maior"`, `power → "power chord (1ª e 5ª)"`, `m7b5 → "meio-diminuto"`) | Substitui códigos crus (`effQuality`) na explicação musical exibida ao guitarrista (`RF-03`). |

## 3. Diff no estado em memória `CfState`

| Campo | Antes | Depois | Valor padrão | Regra de ciclo de vida |
|-------|-------|--------|--------------|------------------------|
| `rawText` | `string` | inalterado | `CIFRA_SAMPLES.worship` | Alterar limpa `shapeOverrides` |
| `parsedChords` | `ParsedChord[]` | inalterado | `[]` | Recalculado por `parseCifraText()` |
| `uniqueOnly` | `boolean` | inalterado | `false` | Alternar limpa `shapeOverrides` |
| `selectedIdx` | `number` | inalterado | `0` | Limitado a `[0, list.length - 1]` |
| `style` | `CfStyleId` | inalterado | `"worship"` | Preservado ao trocar shape/região |
| `shapeFilter` | `CfShapeFilter` (`"auto" \| CagedShapeId`) | inalterado | `"auto"` | Alterar limpa `shapeOverrides` |
| `region` | *(novo)* | `CfRegionId` | `"open"` | Aplicado quando `shapeFilter === "auto"`; alterar limpa `shapeOverrides` |
| `shapeOverrides` | *(novo)* | `Partial<Record<number, CagedShapeId>>` | `{}` | Mapeia índice do acorde na cifra para shape escolhido manualmente (`RF-05`) |
| `viewMode` | `CfViewMode` | inalterado | `"single"` | Independente de `shapeFilter`, `region` e `shapeOverrides` (`RF-01`) |
| `dotLabel` / `muteEnabled` / `bpm` | inalterados | inalterados | `"degree"` / `false` / `78` | Sem impacto |

## 4. Diff no objeto derivado `CfVoicing` (`src/modules/montador-cifra/parser.ts`)

| Campo | Tipo | Descrição |
|-------|------|-----------|
| *(campos existentes)* | `chordIdx`, `chordObj`, `shapeName`, `styleKey`, `effQuality`, `minFret`, `maxFret`, `hasOpen`, `avgFret`, `notes` | 100% preservados sem alteração de semântica. |
| `selectionReason` *(novo)* | `CfSelectionReason` | Indica se o acorde foi escolhido como partida automática, por condução automática a partir do acorde anterior, por modo treino fixo ou por override manual. |
| `fretDeltaFromPrev` *(novo)* | `number \| null` | Diferença arredondada de casa média em relação ao acorde anterior (`Math.round(avgFret - prevAvgFret)`); `null` para o primeiro acorde (`idx === 0`). |
| `autoSuggestedShape` *(novo)* | `CagedShapeId` | Shape que o motor calculou sem override manual (permite destacar a sugestão original no seletor individual e identificar retorno ao padrão). |
| `isManualOverride` *(novo)* | `boolean` | `true` quando o acorde ativo usa escolha manual pontual via `shapeOverrides[idx]`. |

## 5. Novo tipo auxiliar para o seletor individual

```ts
export interface CfShapeCandidateSummary {
  shapeName: CagedShapeId;
  minFret: number;
  maxFret: number;
  hasOpen: boolean;
  rangeLabel: string; // ex.: "Solta–3" ou "c.5–8"
  avgFret: number;
}
```

## 6. Migrações necessárias

- **Nenhuma.** Não existem registros persistidos que precisem ser migrados.
