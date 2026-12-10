# Actions: Melhoria do Posicionamento CAGED e Condução na Aba de Cifras

> Identificador: `007-cifra-caged-conducao`
> Data: `2026-12-10`
> Roadmap: `_reversa_forward/007-cifra-caged-conducao/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 10 |
| Paralelizáveis (`[//]`) | 6 |
| Maior cadeia de dependência | 6 (`T001 → T004 → T005 → T006 → T009 → T010`) |

## Fase 1, Preparação

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T001 | Estender `src/modules/montador-cifra/data.ts` com os tipos `CfRegionId`, `CfSelectionReason`, `CfRegionDef`, `CfShapeCandidateSummary`, os catálogos `CIFRA_REGIONS` e `CHORD_QUALITY_LABELS_PT`, e os campos `region` e `shapeOverrides` em `CfState` | - | `[//]` | `src/modules/montador-cifra/data.ts` | 🟢 | [X] |

## Fase 2, Testes

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T002 | Adicionar testes unitários em `tests/theory-and-parser.test.ts` validando condução automática nas 3 regiões (`open`, `mid`, `high`) dentro de `0..19` casas e abertura `<= 4`, `getChordShapeCandidates()`, overrides manuais pontuais e metadados `selectionReason`/`fretDeltaFromPrev`/`autoSuggestedShape` | T001 | `[//]` | `tests/theory-and-parser.test.ts` | 🟢 | [X] |
| `[//]` T003 | Estender `tests/mobile-layout.test.ts` validando separação entre `#cfPositionBlock` na faixa principal da Aba 4 e bloco exclusivo de visualização em `#settingsPanel_cifra`, presença de `#cfRegionButtons`, `#cfPositionDesc` e `#cfChordShapePicker`, e preservação da ausência de `.stage-desc` | - | `[//]` | `tests/mobile-layout.test.ts` | 🟢 | [X] |

## Fase 3, Núcleo

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T004 | Evoluir `resolveVoicingsForChords()` em `src/modules/montador-cifra/parser.ts` para suportar `region` (`open`, `mid`, `high`) com custo balanceado contra deriva, `shapeOverrides` pontuais, preenchimento dos metadados de decisão em `CfVoicing` e exportação de `getChordShapeCandidates()` | T001 | - | `src/modules/montador-cifra/parser.ts` | 🟢 | [X] |
| T005 | Atualizar `src/modules/montador-cifra/index.ts` com `setCfRegion`, `setCfChordShapeOverride`, `resetCfChordShapeOverride`, reset previsível de `shapeOverrides`, legenda dinâmica `#cfPositionDesc`, seletor individual `#cfChordShapePicker`, explicação musical humanizada em `#cfStyleAdaptation` e resumo atualizado nos cartões e `#cfTabDesc` | T004 | - | `src/modules/montador-cifra/index.ts` | 🟢 | [X] |

## Fase 4, Integração

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| `[//]` T006 | Expor `setCfRegion`, `setCfChordShapeOverride` e `resetCfChordShapeOverride` em `WINDOW_ACTIONS` (`BracoVivoWindowApi`) mantendo as 90 ações existentes intactas | T005 | `[//]` | `src/ui/window-actions.ts` | 🟢 | [X] |
| `[//]` T007 | Reestruturar a Aba 4 em `index.html` promovendo `#cfPositionBlock` (modos *Menor salto* e *Só Shape C..D*, seletor das 3 regiões e legenda `#cfPositionDesc`) para `section.stage-quick-bar` abaixo de `Estilo Musical`, isolando **Visualização da Cifra** em `#settingsPanel_cifra` e inserindo `#cfChordShapePicker` em `#cfSingleSection` | - | `[//]` | `index.html` | 🟢 | [X] |
| `[//]` T008 | Adicionar estilos mobile-first em `src/styles/main.css` para `#cfPositionBlock`, `#cfRegionGroup`, `#cfPositionDesc`, `#cfChordShapePicker` e selo manual dos cartões, assegurando contraste nos temas escuro e claro, alvos `>= 44 × 44 px` e `0 px` de overflow horizontal | - | `[//]` | `src/styles/main.css` | 🟢 | [X] |

## Fase 5, Polimento

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T009 | Executar `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`) validando `0` erros TypeScript, `100%` dos testes aprovados, `dist/braco-vivo.html` como único artefato offline (`0` CDNs, `0` `fetch()`) e preservação dos `28` arquivos em `archive/` | T002, T003, T006, T007, T008 | - | `dist/braco-vivo.html` | 🟢 | [X] |
| T010 | Realizar conferência visual e funcional em navegador real (desktop `1280×800` e mobile `360×740`, temas escuro e claro) executando os 5 roteiros de `onboarding.md` com `0 px` de overflow horizontal e `0` erros de console | T009 | - | `index.html`, `dist/braco-vivo.html` | 🟢 | [X] |

## Notas de execução

- Política verificada em `.reversa/reversa-config.json`: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto pelo usuário).
- Motor harmônico (`src/modules/montador-cifra/{data,parser,index}.ts`), ponte de ações (`src/ui/window-actions.ts`, 93 ações), marcação HTML da Aba 4 (`index.html`) e folha mobile-first (`src/styles/main.css`) implementados conforme esclarecimentos `1a`, `2a`, `3a`.
- `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`): `0` erros TypeScript, artefato único offline `dist/braco-vivo.html` (`281,53 kB`, gzip `77,99 kB`, único arquivo em `dist/`, `0` CDNs, `0` `fetch()`) e **35/35 testes aprovados** em 5 suítes.
- Conferência visual e interativa em navegador real (`http://localhost:4173/braco-vivo.html`): validados todos os 5 roteiros de `onboarding.md` em desktop (`1280×800`) e mobile (`360×740`) nos temas escuro e claro; corrigidos em rodada de refinamento dois desvios detectados pelo verificador (altura dos botões `.anchor-btn` em `#cfPositionBlock` elevada de `40 px` para `44 px` e especificidade de `:hover` sobre `.active-cifra`/`.btn-play-cifra` no tema claro), fechando com `0 px` de overflow horizontal, alvos `>= 44 px` e `0` erros de console.

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-to-do` | reversa |
| 2026-12-10 | Todas as 10 ações (`T001`–`T010`) concluídas via `/reversa-coding` | reversa |
