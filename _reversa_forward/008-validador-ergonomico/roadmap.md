# Roadmap: Validador Ergonômico de Acordes e Alocação Real de Dedos

> Identificador: `008-validador-ergonomico`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/008-validador-ergonomico/requirements.md`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA

## 1. Resumo da abordagem

A feature introduz um módulo compartilhado no núcleo do estúdio (`src/core/ergonomics.ts`) implementando um **resolvedor biomecânico CSP com backtracking** (`solveChordFingering`) para mão esquerda de guitarra (dedos `1–4` e corda solta `0`), acompanhado de um reparador determinístico de voicings (`repairChordVoicing`) e de um renderizador compartilhado de barra visual discreta de pestana (`renderVerticalBarreSvg`). Esse motor substitui a fórmula simplificada `fret - minFret + 1` nas Abas 2 (`matrizes-caged-triades`), 3 (`worship-studio`) e 4 (`montador-cifra`), audita e corrige templates inviáveis em `CAGED_TEMPLATES`, garante simplificação automática preservando baixo, terça e extensão em combinações dinâmicas (como *slash chords* `D/F#`), incorpora desempate ergonômico suave na condução automática por região da Aba 4 e adiciona tokens CSS `--diagram-barre-*` compatíveis com os temas escuro e claro. Uma suíte exaustiva em Vitest valida todas as combinações de 12 tonalidades × 12 qualidades × 5 shapes × 5 estilos e baixos invertidos comuns.

## 2. Princípios aplicados

> `n/a` — O arquivo `.reversa/principles.md` não existe neste projeto. Abaixo constam as diretrizes estruturais vigentes dos adendos de `_reversa_sdd/addenda/` respeitadas pela feature:

| Princípio / Diretriz Vigente | Como a feature se relaciona | Status |
|------------------------------|-----------------------------|--------|
| Operação 100% offline em arquivo único (`dist/braco-vivo.html`, Adendos `002`/`003`/`005`) | Solver CSP escrito em TypeScript puro sem bibliotecas externas; `0` CDNs e `0` `fetch()`. | respeita |
| Marcadores `X` sempre visíveis e `topPad = 42/34` na Aba 4 (Adendo `001`, `W002`–`W004`) | A barra visual de pestana é desenhada apenas nas casas pressionadas abaixo do nut, preservando intactos `X`, cordas soltas e margens superiores. | respeita |
| Ergonomia mobile-first e tokens `var(--diagram-*)` nos temas escuro/claro (Adendo `004`) | Novos tokens `--diagram-barre-fill` e `--diagram-barre-stroke` definidos para `:root` e `[data-theme="light"]`, sem adicionar overflow nem alterar alvos de toque. | respeita |
| Condução por 3 regiões e seletor individual na Aba 4 (Adendo `007`) | O custo ergonômico atua apenas como critério secundário de desempate/qualidade, preservando 100% da separação de regiões e overrides individuais. | respeita |

## 3. Decisões técnicas

| ID | Decisão | Justificativa | Alternativas descartadas | Confidência |
|----|---------|---------------|--------------------------|-------------|
| D-01 | Criar módulo compartilhado `src/core/ergonomics.ts` com solver CSP + backtracking sobre dedos `1..4` e regras físicas explícitas de pestana (`solveChordFingering`) | Atende diretamente à decisão `1a`, centraliza a verdade anatômica em um único módulo testável e evita duplicar heurísticas divergentes entre as Abas 2, 3 e 4 (`DT-02`). | Corrigir apenas `parser.ts` da Aba 4 ou usar tabela fixa de lookup sem validar combinações dinâmicas como *slash chords*. | 🟢 |
| D-02 | Modelar restrições rígidas do CSP: (a) máximo 4 dedos (`1–4`), `0` apenas para corda solta; (b) pestana de dedo `1` somente na menor casa pressionada (`minF`) sem nenhuma corda ativa intermediária com casa `< F_b` (bloqueia corda solta `0` e casa anterior); (c) meia-pestana auxiliar permitida apenas com dedo `3` em 2–3 cordas estritamente adjacentes com `span <= 2` e sem obstrução; (d) dedos `2` e `4` nunca fazem pestana; (e) ordem monotônica de casas (`f_a < f_b => F_a <= F_b`) e limites realistas de abertura (`maxF - minF <= 4`, pares adjacentes `<= 2` ou `<= 3` no registro agudo) | Reproduz fielmente a biomecânica real de mão esquerda descrita na literatura (Sayegh / Radicioni / Tuohy & Potter), bloqueia com 100% de precisão os dois casos reportados (`G` atravessando `D0` e `D/F#` atravessando `D7`) e aprova todos os acordes reais (abertos, pestanas E/A/C/G e tríades). | Permitir pestana com qualquer dedo (`1–4`) ou ignorar cordas soltas intermediárias. | 🟢 |
| D-03 | Implementar reparador determinístico em camadas (`repairChordVoicing`) na Aba 4: (1) auditar e corrigir templates inviáveis em `CAGED_TEMPLATES` (especialmente variações fechadas do `Shape G` e `G.add9`); (2) se após estilo + *slash bass* o voicing falhar no solver, buscar o melhor subconjunto executável (`>= 3` notas, ou `>= 2` em `power`) preservando obrigatoriamente a nota mais grave (baixo) e maximizando classes de altura essenciais (`1`, `3/b3`, extensão/7ª, `5`); (3) apenas como último recurso, recorrer ao shape CAGED executável mais próximo | Atende exatamente à decisão `2a`, garante 100% de acordes executáveis em todas as 3.600+ combinações de tonalidade/qualidade/shape/estilo/barra mantendo o shape escolhido pelo usuário sempre que possível. | Descartar silenciosamente o baixo invertido ou ocultar o shape inteiro do seletor individual. | 🟢 |
| D-04 | Integrar o custo ergonômico com peso moderado (`+ 0.12 * ergonomicCost`) na função de custo de `resolveVoicingsForChords()` no modo `auto` | Atende ao `RF-05`: desempatar candidatos igualmente próximos a favor do mais confortável sem deslocar a progressão para fora da região escolhida (`open`, `mid`, `high`). | Dar peso dominante ao custo ergonômico (poderia puxar acordes da região `mid`/`high` para posições abertas). | 🟢 |
| D-05 | Renderizar barra visual discreta de pestana (`renderVerticalBarreSvg`) como cápsula `<rect class="barre-bar">` posicionada abaixo dos `.note-group` nos 4 renderizadores verticais SVG (`buildCfVerticalSvg`, `buildVerticalMatrixSvg`, `buildVerticalTriadSvg`, `buildVerticalWorshipSvg`) usando tokens `--diagram-barre-fill` e `--diagram-barre-stroke` | Atende à decisão `3a` de forma consistente em todo o estúdio, sem cobrir rótulos de graus/dedos/notas e preservando contraste nos temas escuro e claro. | Desenhar arco curvo acima das cordas (colidiria com marcadores `O`/`X` e `topPad`) ou limitar a barra apenas à Aba 4. | 🟢 |

## 4. Premissas

> Nenhuma premissa em aberto: todas as 3 lacunas `[DÚVIDA]` de `requirements.md` foram resolvidas na Sessão de Esclarecimentos de 2026-12-10 (`1a`, `2a`, `3a`).

| Premissa | Origem (`requirements.md` seção) | Risco se errada |
|----------|----------------------------------|-----------------|
| `n/a` | `n/a` | `n/a` |

## 5. Delta arquitetural

| Componente | Arquivo de origem no legado | Tipo de mudança | Resumo |
|------------|-----------------------------|-----------------|--------|
| `core-audio-theme` (`src/core/ergonomics.ts`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (Adendo `002`) | `componente-novo` | Novo módulo puro de biomecânica de mão esquerda (`solveChordFingering`, `repairChordVoicing`, `renderVerticalBarreSvg`, tipos `BarreSpan`, `ErgonomicSolution`). |
| `montador-cifra` (`data.ts`, `parser.ts`) | `_reversa_sdd/code-analysis.md#modulo-5-montador-cifra` (Adendo `007`) | `regra-alterada` | Corrige templates inviáveis em `CAGED_TEMPLATES`, aplica `solveChordFingering` + `repairChordVoicing` em `buildAccurateChordVoicing()`, adiciona `barres` e `ergonomicCost` em `CfVoicing`, usa desempate ergonômico em `resolveVoicingsForChords()` e desenha barra de pestana em `buildCfVerticalSvg()`. |
| `matrizes-caged-triades` (`engine.ts`) | `_reversa_sdd/code-analysis.md#modulo-3-matrizes-caged-triades` | `regra-alterada` | Substitui a numeração simplificada de dedos nas tríades (`getTriadInversionsForState`) e acordes de matriz (`getMatrixChordDataForState`) por `solveChordFingering()`, anexa `barres` e desenha barra de pestana em `buildVerticalMatrixSvg()` e `buildVerticalTriadSvg()`. |
| `worship-studio` (`engine.ts`) | `_reversa_sdd/code-analysis.md#modulo-4-worship-studio` | `regra-alterada` | Substitui `Math.max(1, p.fret - minFret + 1)` em `getWorshipChordDataForState()` por `solveChordFingering()`, anexa `barres` em `WorshipChordData` e desenha barra de pestana em `buildVerticalWorshipSvg()`. |
| Camada de Temas (`src/styles/main.css`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (Adendo `004`) | `regra-alterada` | Define tokens `--diagram-barre-fill` e `--diagram-barre-stroke` para os temas escuro e claro. |
| Suíte de Testes (`tests/ergonomics.test.ts`, `tests/theory-and-parser.test.ts`) | `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` | `componente-novo` | Nova suíte dedicada cobrindo o solver CSP, casos negativos (`G` com `D0`, `D/F#` com `D7`), varredura exaustiva das 12 tonalidades × 12 qualidades × 5 shapes × 5 estilos + *slash chords*, tríades/worship e renderização de `.barre-bar`. |

## 6. Delta no modelo de dados

- **Resumo das mudanças:** Zero alterações em banco de dados ou `localStorage`. Em memória, acrescentam-se `BarreSpan` e `ErgonomicSolution` em `src/core/ergonomics.ts`, `barres: BarreSpan[]` e `ergonomicCost: number` em `CfVoicing`, `barres: BarreSpan[]` em `MatrixChordData`, `TriadOccurrence` e `WorshipChordData`.
- **Detalhe completo em:** `_reversa_forward/008-validador-ergonomico/data-delta.md`

## 7. Delta de contratos externos

> `n/a` — Aplicação 100% client-side e offline; diretório `interfaces/` omitido.

## 8. Plano de migração

> `n/a` — Sem migração de dados persistidos. Todos os estados iniciais e APIs públicas existentes permanecem retrocompatíveis.

## 9. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| Restrições excessivamente rígidas no CSP rejeitarem um acorde real válido das Abas 2 ou 3 (ex.: tríade aberta ou voicing worship de 4 casas) | alto | média | Testar exaustivamente todos os acordes de todas as 5 matrizes CAGED, todas as inversões de tríades (fechadas e *spread*) e todos os templates Worship nas 12 tonalidades durante os testes automatizados (`tests/ergonomics.test.ts`). |
| Simplificação automática de um *slash chord* remover a terça ou a 9ª deixando apenas um bicorde pobre | médio | baixa | Pontuar subconjuntos priorizando: (1) preservação estrita da nota mais grave (baixo), (2) máxima cobertura de classes de altura distintas (`1`, `3/b3`, `7/9/4/b5`, `5`), (3) maior número de notas executáveis e (4) menor custo ergonômico. |
| Peso ergonômico na condução automática alterar o teste de separação das 3 regiões (`open < mid < high`) | médio | baixa | Manter o peso ergonômico pequeno (`0.12 * cost`, típico `<= 0.8` casa equivalente) para atuar como desempate sem sobrepor a distância de região (`4` casas entre regiões) e verificar na suíte `tests/theory-and-parser.test.ts`. |
| Barra de pestana reduzir legibilidade dos números dentro das bolinhas nos diagramas mini (`215×255`) | médio | baixa | Renderizar `.barre-bar` no layer inferior (antes dos círculos `.note-group`), com preenchimento translúcido suave (`rgba`) e borda fina, validando visualmente nos temas escuro e claro em desktop e mobile. |

## 10. Critério de pronto

- [ ] Todas as ações do `actions.md` marcadas `[X]`
- [ ] Varredura exaustiva das 12 tonalidades × 12 qualidades × 5 shapes × 5 estilos + *slash chords* + Abas 2 e 3 100% aprovada pelo validador ergonômico
- [ ] `npm run check` aprovado com `0` erros TypeScript, `100%` dos testes Vitest passando e artefato único `dist/braco-vivo.html` (`0` CDNs, `0` `fetch()`)
- [ ] Conferência visual em navegador real confirmando `G` (Shape G), `D/F#` (Shape G), modo "Dedos (1–4)" e barra visual discreta de pestana nos temas escuro e claro sem erros de console
- [ ] `legacy-impact.md` e `regression-watch.md` gerados ao final do `/reversa-coding`

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-plan` | reversa |
