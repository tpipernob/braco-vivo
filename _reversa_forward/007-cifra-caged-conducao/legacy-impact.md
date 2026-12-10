# Legacy Impact: Melhoria do Posicionamento CAGED e Condução na Aba de Cifras

> Identificador: `007-cifra-caged-conducao`
> Data: `2026-12-10`
> Cenário: `legado` (âncora: `_reversa_sdd/architecture.md` + `_reversa_sdd/domain.md` + adendos `001`–`006`)
> Política de edição do legado: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto)

## Tabela de arquivos afetados

| Arquivo afetado | Componente (`_reversa_sdd/`) | Tipo | Severidade | Justificativa |
|---|---|---|---|---|
| `src/modules/montador-cifra/data.ts` | `montador-cifra` (`_reversa_sdd/code-analysis.md#modulo-5-montador-cifra`) | `delta-de-dados` | MEDIUM | Adiciona `CfRegionId`, `CfSelectionReason`, `CfRegionDef`, `CfShapeCandidateSummary`, `CIFRA_REGIONS`, `CHORD_QUALITY_LABELS_PT` e os campos `region` e `shapeOverrides` em `CfState`. |
| `src/modules/montador-cifra/parser.ts` | `montador-cifra` (`_reversa_sdd/code-analysis.md#modulo-5-montador-cifra`) | `regra-alterada` | MEDIUM | Evolui `resolveVoicingsForChords()` para suportar condução por 3 regiões (`open`, `mid`, `high`) com custo balanceado contra deriva, overrides pontuais por acorde, metadados de decisão em `CfVoicing` e exporta `getChordShapeCandidates()` + `formatCompactFretRange()`. |
| `src/modules/montador-cifra/index.ts` | `montador-cifra` (`_reversa_sdd/code-analysis.md#modulo-5-montador-cifra`) | `regra-alterada` | MEDIUM | Adiciona `setCfRegion`, `setCfChordShapeOverride` e `resetCfChordShapeOverride`, limpa `shapeOverrides` em mudanças de cifra/modo/região/`Sem Repetição`, atualiza legenda dinâmica `#cfPositionDesc`, renderiza seletor individual `#cfChordShapePicker` e exibe explicação musical humanizada em `#cfStyleAdaptation` e `#cfTabDesc`. |
| `src/ui/window-actions.ts` | Ponte de Interface (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `contrato-alterado` | LOW | Expõe `setCfRegion`, `setCfChordShapeOverride` e `resetCfChordShapeOverride` em `WINDOW_ACTIONS` (`BracoVivoWindowApi`, passando de 90 para 93 ações preservando as 90 anteriores). |
| `index.html` | Apresentação (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | MEDIUM | Separa o antigo bloco `"Filtro de Shape CAGED & Visualização"`: promove `#cfPositionBlock` para `section.stage-quick-bar` abaixo de `Estilo Musical`, isola **Visualização da Cifra** em `#settingsPanel_cifra` e insere `#cfChordShapePicker` em `#cfSingleSection`. |
| `src/styles/main.css` | Apresentação & Temas (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Estiliza `#cfPositionBlock`, `#cfRegionGroup`, `#cfPositionDesc`, `#cfChordShapePicker`, selo manual dos cartões, garante alvos `>= 44 px` no mobile e preserva contraste de `:hover` em `.active-cifra` e `.btn-play-cifra` nos temas escuro e claro. |
| `tests/theory-and-parser.test.ts` | Suíte de Testes (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `regra-nova` | LOW | Acrescenta 2 testes unitários cobrindo condução nas 3 regiões (`open`, `mid`, `high`), limites `0..19` / abertura `<= 4`, `getChordShapeCandidates()`, override pontual e modo treino fixo. |
| `tests/mobile-layout.test.ts` | Suíte de Testes (`_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes`) | `regra-nova` | LOW | Acrescenta teste de estrutura da Aba 4 validando separação de controles, ausência de `"Auto (Condução)"` / `"Filtro de Shape CAGED & Visualização"`, presença de `#cfPositionBlock`, `#cfRegionButtons`, `#cfChordShapePicker` e preservação da ausência de `.stage-desc`. |
| `dist/braco-vivo.html` | Artefato Único Offline (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `regra-alterada` | LOW | Recompilado em arquivo único offline (`281,53 kB`, `0` CDNs, `0` `fetch()`, 3 ícones offline preservados). |

## Diff conceitual por componente

- **`montador-cifra`:** A resolução de voicings deixa de ser uma condução automática fixa apenas perto da casa `2.5` sem transparência e passa a oferecer condução por **3 regiões práticas do braço** (`open`: casas 1–4, `mid`: casas 5–8, `high`: casas 9–12) ancorada contra deriva (`0.55` proximidade do acorde anterior + `0.45` atração pela região), além de **substituição manual pontual por acorde** (`shapeOverrides`) sem perturbar o restante da progressão e com retorno rápido ao automático. Cada `CfVoicing` carrega metadados de decisão (`selectionReason`, `fretDeltaFromPrev`, `autoSuggestedShape`, `isManualOverride`) que alimentam uma explicação em português natural no palco de detalhes e um resumo limpo na tablatura.
- **Apresentação (`index.html`, `src/styles/main.css`) e Ponte (`src/ui/window-actions.ts`):** Elimina-se o bloco híbrido `"Filtro de Shape CAGED & Visualização"` e o rótulo opaco `"Auto (Condução)"`. O controle **Posicionamento no Braço (CAGED)** (`Menor salto` vs. `Só Shape C/A/G/E/D`, linha de regiões e legenda dinâmica) fica diretamente visível na faixa principal da Aba 4 abaixo de **Estilo Musical**, enquanto **Visualização da Cifra** (`Destaque + Braço`, `Todos Lado a Lado`, `Sem Repetição`) permanece isolado em **Ajustes**. No palco de detalhes, surge o seletor **Shape deste acorde** exibindo os 5 formatos e suas faixas reais de casas.

## Preservadas

Regras 🟢 de `_reversa_sdd/domain.md` e `_reversa_sdd/montador-cifra/requirements.md` mantidas 100% intactas:
- `RN-01` (`_reversa_sdd/domain.md`): afinação padrão `E–A–D–G–B–e` e braço de 19 casas (`MAX_FRET = 19`).
- `RN-03` (`_reversa_sdd/domain.md` + Adendo `003`): persistência exclusiva do tema claro/escuro em `localStorage["braco_vivo_theme"]` (fallback `"pentatonica_theme"`).
- `RN-04` (`_reversa_sdd/montador-cifra/requirements.md`): os 60 `CAGED_TEMPLATES` verificados (12 qualidades × 5 shapes) com abertura máxima `<= 4` casas.
- `RN-13`, `RN-14`, `RN-15` (`_reversa_sdd/domain.md`): parser PT-BR com `PT_STOPWORDS`, adaptação estilística (`rock`, `neosoul`, `worship`, `caged_classic`, `bass_slash`) e injeção de baixo invertido (*slash chords*).
- `RN-08` (`_reversa_sdd/montador-cifra/requirements.md`) e `W004` (Adendo `001`): marcadores `X` sempre visíveis e `topPad = 42/34` na Aba 4.
- Regras dos adendos `002`–`006`: artefato único offline `dist/braco-vivo.html` (`0` CDNs, `0` `fetch()`), `28` snapshots históricos intactos em `archive/`, ausência de `.stage-desc`, rodapé enxuto, alvos `>= 44 × 44 px` e `0 px` de overflow horizontal.

## Modificadas

Regras 🟢 alteradas em relação à extração original:
1. **`_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-07` — Modo automático `shapeFilter === "auto"`):** Antes iniciava sempre em `targetCenterFret = 2.5` acompanhando apenas `best.avgFret`; agora suporta 3 regiões configuráveis (`open` `2.5`, `mid` `6.5`, `high` `10.5`) com custo balanceado (`0.55` proximidade + `0.45` região), bônus de corda solta exclusivo de `open` e suporte a `shapeOverrides` pontuais por acorde sem perturbar a trilha automática dos demais acordes.
2. **`_reversa_sdd/montador-cifra/requirements.md#requisitos-funcionais` (`RF-03` — Filtro de shape CAGED):** Antes agrupado com visualização dentro de `#settingsPanel_cifra` sob o título `"Filtro de Shape CAGED & Visualização"` e rótulo `"Auto (Condução)"`; agora promovido como bloco independente `#cfPositionBlock` na faixa principal abaixo de **Estilo Musical**, com rótulos **Menor salto** e **Só Shape C/A/G/E/D**, seletor de 3 regiões (`#cfRegionButtons`), legenda dinâmica `#cfPositionDesc` e seletor individual por acorde `#cfChordShapePicker` com retorno ao automático.
3. **`_reversa_sdd/addenda/004-redesign-mobile-first.md` (`#settingsPanel_cifra`):** O painel recolhível **Ajustes** da Aba 4 passa a conter exclusivamente **Visualização da Cifra** (`#cfViewButtons`) e **Rótulo, Mudo & Áudio**, enquanto o posicionamento CAGED reside na faixa principal (`section.stage-quick-bar`) mantendo alvos `>= 44 px` e `0 px` de overflow horizontal.
