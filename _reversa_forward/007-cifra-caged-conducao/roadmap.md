# Roadmap: Melhoria do Posicionamento CAGED e Condução na Aba de Cifras

> Identificador: `007-cifra-caged-conducao`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/007-cifra-caged-conducao/requirements.md`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA

## 1. Resumo da abordagem

A evolução atua exclusivamente sobre o módulo `montador-cifra` (`src/modules/montador-cifra/{data,parser,index}.ts`), a ponte de ações da interface (`src/ui/window-actions.ts`), a marcação HTML da Aba 4 (`index.html`), a folha de estilos mobile-first (`src/styles/main.css`) e a suíte de testes automatizados (`tests/`), sem adicionar dependências externas nem alterar o contrato de arquivo único offline (`dist/braco-vivo.html`). O antigo bloco único `"Filtro de Shape CAGED & Visualização"` é decomposto em dois controles independentes: **Posicionamento no Braço (CAGED)** promovido para a faixa principal da Aba 4 (logo abaixo de **Estilo Musical**, com seletor de modo *Menor salto* vs. *Treino de shape fixo*, seletor de 3 regiões do braço e legenda dinâmica imediata) e **Visualização da Cifra** isolado em `#settingsPanel_cifra`. No motor harmônico (`parser.ts`), `resolveVoicingsForChords()` passa a aceitar região alvo (`open`, `mid`, `high`) com ancoragem balanceada contra deriva no braço e mapa de substituições pontuais (`shapeOverrides`), retornando metadados de explicação musical (`selectionReason`, `fretDeltaFromPrev`, `autoSuggestedShape`, `isManualOverride`) consumidos no palco de detalhes, no seletor individual de shape por acorde, nos cartões do trilho e na tablatura.

## 2. Princípios aplicados

> `n/a` — O arquivo `.reversa/principles.md` não existe neste projeto. Abaixo constam as diretrizes estruturais vigentes dos adendos de `_reversa_sdd/addenda/` respeitadas pela feature:

| Princípio / Diretriz Vigente | Como a feature se relaciona | Status |
|------------------------------|-----------------------------|--------|
| Operação 100% offline em arquivo único (`dist/braco-vivo.html`, Adendos `002`/`003`/`005`) | Zero novas dependências npm/CDN e zero chamadas de rede; build único preservado. | respeita |
| Ergonomia mobile-first e acessibilidade (`>= 44 × 44 px`, `0 px` overflow, temas claro/escuro, Adendo `004`) | Novos controles na faixa principal e no palco de detalhes usam tokens `--accent-cifra`, `--diagram-*`, alvos `>= 44 px` e layout responsivo sem transbordamento a partir de `360 px`. | respeita |
| Interface limpa sem jargão técnico excessivo e sem `.stage-desc` (Adendo `006`) | Legendas musicais têm 1 frase curta em PT-BR natural; nenhum parágrafo `.stage-desc` é introduzido. | respeita |
| Integridade das regras musicais (`RN-01`..`RN-15`, 60 templates CAGED, abertura `<= 4` casas, `X` sempre visível) | Os 60 `CAGED_TEMPLATES`, o parser PT-BR, o recorte Worship, o slash-bass e `topPad = 42/34` permanecem intactos. | respeita |

## 3. Decisões técnicas

| ID | Decisão | Justificativa | Alternativas descartadas | Confidência |
|----|---------|---------------|--------------------------|-------------|
| D-01 | Evoluir `resolveVoicingsForChords()` com parâmetros opcionais `region: CfRegionId = "open"` e `shapeOverrides: Partial<Record<number, CagedShapeId>> = {}` | Preserva 100% de retrocompatibilidade com chamadas existentes e testes (`tests/theory-and-parser.test.ts`, `tests/mobile-layout.test.ts`), mantendo funções puras e determinísticas. | Criar função paralela duplicada ou acoplar `parser.ts` ao estado global `cfState`. | 🟢 |
| D-02 | Adotar função de custo balanceada para condução por região: `idx === 0` usa `|avgFret - regionCenter|`; `idx > 0` usa `0.55 * |avgFret - prevCenter| + 0.45 * |avgFret - regionCenter|`, com `regionCenter` em `2.5` (`open`), `6.5` (`mid`) e `10.5` (`high`), bônus de corda solta `-0.6` apenas em `open` e penalização suave para cordas soltas em `mid` (`+1.5`) e `high` (`+2.5`) | Os 5 shapes CAGED cobrem naturalmente as casas `0–13` de qualquer tônica sem exigir deslocamentos forçados de oitava que ultrapassam a casa `19`; o peso `0.45` na região evita que progressões longas derivem para fora da região escolhida enquanto o peso `0.55` garante condução suave entre acordes vizinhos. | Usar apenas `prevCenter` (causava deriva para fora da região em músicas longas) ou forçar `+12` casas em todos os templates (geraria casas `> 19` fora do braço). | 🟢 |
| D-03 | Enriquecer `CfVoicing` com metadados explícitos de decisão (`selectionReason`, `fretDeltaFromPrev`, `autoSuggestedShape`, `isManualOverride`) e criar helper puro `getChordShapeCandidates()` | Elimina cálculos duplicados na camada de UI, permite montar o seletor individual de 5 shapes com faixa de casas real (`ex.: G · Solta–3`, `D · c.5–8`) e garante explicação coerente no detalhe e na tablatura. | Recalcular candidatos ad-hoc dentro do DOM de `renderCfDetail()` e inferir motivos por heurística de texto. | 🟢 |
| D-04 | Promover `#cfPositionBlock` (modo *Menor salto* / *Só Shape C..D*, seletor das 3 regiões e legenda dinâmica `#cfPositionDesc`) para `section.stage-quick-bar` abaixo de `Estilo Musical`, deixando `#settingsPanel_cifra` focado em **Visualização da Cifra** e **Rótulo, Mudo & Áudio** | Atende literalmente às decisões `1a` e `3a` da Sessão 2026-12-10, mantendo a faixa principal enxuta com botões compactos em `.essential-strip` e separação total entre posicionamento harmônico e layout de tela. | Manter CAGED recolhido dentro de "Ajustes" ou criar uma barra flutuante adicional que disputaria altura com o palco em mobile. | 🟢 |
| D-05 | Renderizar seletor individual `#cfChordShapePicker` dentro do palco de detalhes (`#cfSingleSection`), com botão `Voltar ao automático` visível quando houver override manual e limpeza automática de `cfState.shapeOverrides` ao mudar texto da cifra, alternar `Sem Repetição`, trocar `shapeFilter` ou trocar `region` | Atende à decisão `2a` com feedback imediato (atualiza diagrama, braço, cartão, grade, tablatura e toca o acorde), evitando índices órfãos ou conflito mental quando o músico troca de cifra ou muda o modo global. | Persistir overrides por símbolo de acorde entre cifras diferentes ou deixar overrides órfãos após editar a cifra. | 🟢 |
| D-06 | Expor 3 novas ações tipadas em `src/ui/window-actions.ts` (`setCfRegion`, `setCfChordShapeOverride`, `resetCfChordShapeOverride`) mantendo todas as 90 ações existentes (`setCfShapeFilter`, `setCfViewMode`, etc.) | Mantém o padrão arquitetural único do projeto (`WINDOW_ACTIONS` / `window.__BRACO_VIVO_API__`) sem quebrar nenhum handler legado. | Usar listeners anônimos desconectados do contrato `BracoVivoWindowApi`. | 🟢 |

## 4. Premissas

> Nenhuma premissa em aberto: todas as 3 lacunas `[DÚVIDA]` de `requirements.md` foram resolvidas na Sessão de Esclarecimentos de 2026-12-10 (`1a`, `2a`, `3a`).

| Premissa | Origem (`requirements.md` seção) | Risco se errada |
|----------|----------------------------------|-----------------|
| `n/a` | `n/a` | `n/a` |

## 5. Delta arquitetural

| Componente | Arquivo de origem no legado | Tipo de mudança | Resumo |
|------------|-----------------------------|-----------------|--------|
| `montador-cifra` (`data.ts`) | `_reversa_sdd/code-analysis.md#modulo-5-montador-cifra` (modularizado no Adendo `002`) | `regra-alterada` | Adiciona tipos `CfRegionId`, `CfSelectionReason`, `CfRegionDef`, mapa `CIFRA_REGIONS`, rótulos legíveis de qualidade `CHORD_QUALITY_LABELS_PT` e campos `region` + `shapeOverrides` em `CfState`. |
| `montador-cifra` (`parser.ts`) | `_reversa_sdd/code-analysis.md#modulo-5-montador-cifra` | `regra-alterada` | Atualiza `resolveVoicingsForChords()` para suportar as 3 regiões alvo (`open`, `mid`, `high`), overrides pontuais e metadados de condução (`selectionReason`, `fretDeltaFromPrev`, `autoSuggestedShape`, `isManualOverride`), além de exportar `getChordShapeCandidates()`. |
| `montador-cifra` (`index.ts`) | `_reversa_sdd/code-analysis.md#modulo-5-montador-cifra` | `regra-alterada` | Adiciona ações `setCfRegion`, `setCfChordShapeOverride`, `resetCfChordShapeOverride`; renderiza legenda dinâmica `#cfPositionDesc`, seletor de regiões `#cfRegionGroup`, seletor individual `#cfChordShapePicker`, explicação musical humanizada em `#cfStyleAdaptation` e resumo atualizado em `#cfTabDesc` e cartões. |
| Camada de Apresentação (`index.html`, `src/styles/main.css`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (Adendos `004` e `006`) | `regra-alterada` | Move posicionamento CAGED para `section.stage-quick-bar` abaixo de `Estilo Musical`, isola **Visualização da Cifra** em `#settingsPanel_cifra`, adiciona `#cfChordShapePicker` em `#cfSingleSection` e estiliza os novos controles em CSS mobile-first nos temas escuro e claro. |
| Ponte de Interface (`src/ui/window-actions.ts`) | `_reversa_sdd/addenda/002-modularizacao-e-git.md` e `004-redesign-mobile-first.md` | `contrato-alterado` | Acrescenta `setCfRegion`, `setCfChordShapeOverride` e `resetCfChordShapeOverride` em `WINDOW_ACTIONS` / `BracoVivoWindowApi` (de 90 para 93 ações). |
| Suíte de Testes (`tests/theory-and-parser.test.ts`, `tests/mobile-layout.test.ts`) | `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` (Adendos `002`–`006`) | `regra-alterada` | Acrescenta testes unitários e de DOM para as 3 regiões do braço, overrides pontuais e reset previsível, explicação musical, separação de blocos na Aba 4 e ergonomia mobile-first. |

## 6. Delta no modelo de dados

- **Resumo das mudanças:** Não há banco de dados nem novas chaves em `localStorage` (preserva-se `RN-03`, apenas `"braco_vivo_theme"`). O delta restringe-se ao estado em memória da Aba 4 (`CfState`) com dois novos campos (`region: CfRegionId` padrão `"open"` e `shapeOverrides: Partial<Record<number, CagedShapeId>>` padrão `{}`), às definições estáticas `CIFRA_REGIONS` e `CHORD_QUALITY_LABELS_PT`, e a 4 novos campos de diagnóstico em `CfVoicing` (`selectionReason`, `fretDeltaFromPrev`, `autoSuggestedShape`, `isManualOverride`).
- **Detalhe completo em:** `_reversa_forward/007-cifra-caged-conducao/data-delta.md`

## 7. Delta de contratos externos

> `n/a` — O aplicativo é 100% client-side e offline (sem APIs HTTP, filas, gRPC, GraphQL ou webhooks). Por isso o diretório `interfaces/` é omitido.

## 8. Plano de migração

> `n/a` — Não há migração de dados persistidos nem alteração de formato de entrada de cifras. O estado inicial da Aba 4 (`shapeFilter: "auto"`, `region: "open"`, `shapeOverrides: {}`) preserva o comportamento musical padrão esperado ao abrir o aplicativo.

## 9. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| Poluição visual ou excesso de altura na faixa principal da Aba 4 em smartphones (`360 px`) ao trazer o controle CAGED para fora de "Ajustes" | médio | média | Utilizar `.essential-strip` compacta com botões de rótulo curto (`Menor salto`, `Só C`..`Só D` ou `Só Shape C`..`D` com flex-wrap controlado), exibir a linha de regiões apenas no modo `auto` e limitar `#cfPositionDesc` a uma frase objetiva; validar em navegador real nas larguras `360×740`, `390×844` e `1280×800`. |
| Acordes na região `Agudo (c.9–12)` ultrapassarem a casa `19` ou terem abertura `> 4` casas em qualidades específicas (ou slash chords) | alto | baixa | Manter os 60 `CAGED_TEMPLATES` com abertura verificada `<= 4`, penalizar candidatos com `maxFret > 19` (`+20`) ou `span > 4` (`+8`), e cobrir com testes parametrizados para as 12 tonalidades e 3 regiões. |
| Override manual pontual ficar dessincronizado após editar a cifra, alternar `Sem Repetição` ou trocar o modo global | médio | média | Limpar `cfState.shapeOverrides = {}` centralizadamente sempre que o texto parseado mudar, `toggleCfUnique()` rodar ou o usuário trocar `shapeFilter`/`region`, além de validar limites `0 <= idx < list.length`. |
| Regressão nos testes existentes (`32/32`) ou no artefato único offline `dist/braco-vivo.html` | alto | baixa | Manter assinaturas retrocompatíveis com valores default, não reintroduzir `.stage-desc`, preservar `topPad = 42/34` e rodar `npm run check` (`tsc --noEmit`, `vite build`, `vitest run`) + inspeção visual real em temas escuro e claro. |

## 10. Critério de pronto

- [ ] Todas as ações do `actions.md` marcadas `[X]`
- [ ] `npm run check` aprovado com `0` erros TypeScript, `100%` dos testes Vitest passando e artefato único `dist/braco-vivo.html` (`0` CDNs, `0` `fetch()`) gerado
- [ ] Conferência visual em navegador real (mobile `360×740` e desktop `1280×800`, temas escuro e claro) com `0 px` de overflow horizontal, alvos `>= 44 × 44 px` e `0` erros de console
- [ ] `legacy-impact.md` e `regression-watch.md` gerados ao final do `/reversa-coding`

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-plan` | reversa |
