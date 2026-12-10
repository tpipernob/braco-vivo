# Adendo: Melhoria do Posicionamento CAGED e Condução na Aba de Cifras

> Identificador: `007-cifra-caged-conducao`
> Data: `2026-12-10T19:57:00Z`
> Cenário: `legado`

## Vigência

Vigente desde 2026-12-10.

## Resumo da entrega

Esta entrega redesenhou a experiência e a utilidade musical do antigo controle `"Filtro de Shape CAGED & Visualização"` (`"Auto (Condução)"`) na aba de cifras do **Braço Vivo — Estúdio Interativo de Guitarra**, seguindo integralmente as decisões confirmadas na Sessão de Esclarecimentos (`1a`, `2a`, `3a`): separou **Posicionamento no Braço (CAGED)** — promovido para a faixa principal da Aba 4 logo abaixo de **Estilo Musical** com linguagem direta (**Menor salto** vs. **Só Shape C/A/G/E/D**) e legenda dinâmica imediata — de **Visualização da Cifra** (isolado em **Ajustes**), introduziu condução automática por **3 regiões do braço** (**Início c.1–4**, **Meio c.5–8** e **Agudo c.9–12**) com custo balanceado contra deriva (`0.55` proximidade + `0.45` região), adicionou seletor individual **Shape deste acorde** (`#cfChordShapePicker`) com faixa real de casas por candidato e retorno rápido ao automático, substituiu códigos internos crus por explicações musicais em português claro no detalhe e na tablatura, e preservou 100% das regras musicais, o artefato único offline `dist/braco-vivo.html` (`281,53 kB`, `0` CDNs, `0` `fetch()`), os `28` snapshots em `archive/` e `35/35` testes automatizados em 5 suítes, com validação em navegador real (`1280×800` e `360×740`, temas escuro e claro, `0 px` de overflow horizontal, alvos `>= 44 px` e `0` erros de console). Todas as **10 de 10 ações** (`T001`–`T010`) de `actions.md` foram concluídas.

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| `_reversa_sdd/architecture.md` | `#1-visao-geral-arquitetural` | `regra-alterada` | A camada de apresentação da Aba 4 (`index.html`, `src/styles/main.css`) promove `#cfPositionBlock` para a faixa principal abaixo de **Estilo Musical**, isola **Visualização da Cifra** em `#settingsPanel_cifra`, adiciona o seletor individual `#cfChordShapePicker` em `#cfSingleSection` e expõe `93` ações em `WINDOW_ACTIONS` (`+3`: `setCfRegion`, `setCfChordShapeOverride`, `resetCfChordShapeOverride`), mantendo `dist/braco-vivo.html` (`281,53 kB`) 100% offline; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#2-modelo-conceitual-de-dados-erd-em-memoria` | `delta-de-dados` | O estado em memória `CfState` incorpora `region` (`"open" \| "mid" \| "high"`) e `shapeOverrides` (`Partial<Record<number, CagedShapeId>>`), os catálogos estáticos `CIFRA_REGIONS` e `CHORD_QUALITY_LABELS_PT` passam a integrar `montador-cifra`, e `CfVoicing` inclui metadados de decisão (`selectionReason`, `fretDeltaFromPrev`, `autoSuggestedShape`, `isManualOverride`), sem alterar `localStorage["braco_vivo_theme"]`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/domain.md` | `#2-regras-de-negocio-implicitas` | `regra-alterada` | O posicionamento CAGED na Aba 4 passa a distinguir explicitamente **Menor salto (Mesma região)** em 3 faixas (`open`, `mid`, `high`) de **Treino de formato fixo** (`Só Shape C/A/G/E/D`) e suporta substituição manual pontual por acorde com limpeza previsível em trocas de cifra/modo/região/`Sem Repetição`, mantendo intactas `RN-01`, `RN-03`, `RN-13`–`RN-15` e a abertura máxima `<= 4` casas; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/code-analysis.md` | `#modulo-5-montador-cifra` | `regra-alterada` | `resolveVoicingsForChords()` aplica custo balanceado contra deriva (`0.55` proximidade + `0.45` região) e `shapeOverrides` sem perturbar demais acordes, `getChordShapeCandidates()` expõe os 5 formatos com faixas compactas de casas e `renderCfDetail()` / `refreshCifraTab()` atualizam `#cfPositionDesc`, `#cfRegionGroup`, `#cfChordShapePicker`, explicações em PT-BR e resumo da tablatura; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/inventory.md` | `#5-pontos-de-entrada-infraestrutura-e-testes` | `regra-nova` | Estendidas `tests/theory-and-parser.test.ts` (`+2` testes para 3 regiões, candidatos CAGED e overrides pontuais) e `tests/mobile-layout.test.ts` (`+1` teste para separação de blocos e controles da Aba 4), totalizando `35/35` testes aprovados em 5 suítes; ver `legacy-impact.md` da feature. |

## Regras sob vigilância

- `W001`, `W002`, `W003` — detalhes completos em `_reversa_forward/007-cifra-caged-conducao/regression-watch.md`.

## Fontes

- `_reversa_forward/007-cifra-caged-conducao/requirements.md`
- `_reversa_forward/007-cifra-caged-conducao/legacy-impact.md`
- `_reversa_forward/007-cifra-caged-conducao/regression-watch.md`
- `_reversa_forward/007-cifra-caged-conducao/progress.jsonl`
