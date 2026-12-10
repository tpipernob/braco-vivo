# Requirements: Validador Ergonômico de Acordes e Alocação Real de Dedos

> Identificador: `008-validador-ergonomico`
> Data: `2026-12-10`
> Pasta da extração reversa: `_reversa_sdd/`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA / DÚVIDA

## 1. Resumo executivo

Esta funcionalidade elimina a geração e a exibição de acordes humanamente impossíveis de executar na guitarra — como digitações que exigem mais de 4 dedos, pestanas que atravessam cordas soltas (como no exemplo `G` em Shape G com a corda Ré solta entre duas notas na casa 2) ou pestanas que atravessam casas menores no meio (como no exemplo `D/F#` em Shape G com a casa 7 entre duas notas na casa 9). Um motor biomecânico compartilhado baseado em Problema de Satisfação de Restrições (CSP) passa a validar e atribuir dedos reais (`1–4` e `0`) nas Abas 2, 3 e 4, corrige templates problemáticos, adapta automaticamente combinações inviáveis (como baixos invertidos) preservando as notas harmônicas essenciais e renderiza uma barra visual discreta para pestanas reais válidas nos diagramas verticais.

## 2. Contexto a partir do legado

| Fonte | Trecho relevante | Confidência |
|-------|------------------|-------------|
| `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` | Estabelece guitarra de 6 cordas em afinação padrão (`E–A–D–G–B–e`) e braço de 19 casas (`RN-01`), restrição de abertura `<= 4` casas em tríades (`RN-10`), adaptação estilística (`RN-14`) e injeção de baixo invertido (*slash chords*, `RN-15`). | 🟢 |
| `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` | Documenta os 60 formatos CAGED (cinco formatos móveis C, A, G, E e D para 12 qualidades) com abertura `<= 4` casas (`RN-04`), adaptação por estilo (`RN-05`), baixo invertido nas cordas 6 ou 5 (`RN-06`) e condução automática (`RN-07`). | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-5-montador-cifra` | Descreve a montagem de acordes na Aba 4 (aplicação de template, recorte Worship e injeção de baixo invertido), onde a atribuição de dedos ainda não possui validação anatômica nem detecção de obstrução de pestana. | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-3-matrizes-caged-triades` | Descreve o gerador de tríades e inversões na Aba 2, que valida apenas abertura `<= 4` casas e numera dedos por distância simples até a menor casa. | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-4-worship-studio` | Descreve os voicings dinâmicos do Worship Studio na Aba 3, que também utilizam numeração simplificada de dedos baseada na diferença relativa para a menor casa. | 🟢 |
| `_reversa_sdd/addenda/007-cifra-caged-conducao.md#impacto-por-artefato-da-extracao` | Documenta a evolução recente da Aba 4 com condução automática nas 3 regiões do braço (Início, Meio e Agudo), seletor individual de shape por acorde e explicações musicais claras. | 🟢 |
| `_reversa_sdd/architecture.md#3-integracoes-externas` | Confirma operação 100% offline no navegador sem bibliotecas externas nem serviços de rede. | 🟢 |

## 3. Personas e cenários de uso

| Persona | Objetivo | Cenário-chave |
|---------|----------|---------------|
| Guitarrista que estuda cifras no Braço Vivo | Confiar que todo acorde sugerido na tela pode ser tocado com uma mão esquerda humana real (4 dedos e pestanas fisicamente possíveis). | O músico cola `"G D/F# Em7 C"` em qualquer estilo ou região, ativa o modo de exibição por dedos (`1–4`) e recebe apenas digitações fisicamente executáveis sem falsas pestanas sobre cordas soltas ou casas menores. |
| Guitarrista iniciante a intermediário | Aprender a digitação correta (`1`, `2`, `3`, `4` e `0` para corda solta) e reconhecer imediatamente quando um acorde usa pestana real. | O músico consulta o diagrama vertical nas Abas 2, 3 ou 4 e vê tanto os números corretos de dedos quanto uma barra visual discreta conectando as cordas da pestana real validada. |
| Guitarrista explorando regiões médias/agudas ou baixos invertidos | Tocar acordes com baixo na barra (como `D/F#`, `G/B`, `C/E`) e extensões (`add9`, `maj7`, `m9`) em qualquer tonalidade sem esbarrar em acordes quebrados. | O músico alterna entre as 12 tonalidades, os 5 formatos CAGED e as 3 regiões do braço sem jamais receber um acorde impraticável ou com numeração contraditória de dedos. |

## 4. Regras de negócio novas ou alteradas

1. **RN-01 — Limite anatômico estrito de 4 dedos (`1` a `4`) e corda solta (`0`):** Todo acorde exibido pelo estúdio deve possuir pelo menos uma digitação válida atribuindo a cada nota pressionada (`casa >= 1`) um dedo entre `1` (indicador), `2` (médio), `3` (anelar) e `4` (mínimo), reservando `0` exclusivamente para cordas soltas (`casa === 0`). Nenhum acorde pode exigir 5 dedos independentes. 🟢
   - Origem no legado: `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-04`)
   - Tipo: nova

2. **RN-02 — Regra física de pestana válida (proibição de obstrução):** Um mesmo dedo só pode pressionar duas ou mais cordas simultaneamente (pestana) quando todas essas notas estiverem na mesma casa `F` e nenhuma corda ativa posicionada entre a corda mais grave e a corda mais aguda dessa pestana soar em casa menor que `F` — proibindo expressamente pestana atravessando corda solta (`0 < F`) ou nota pressionada em casa anterior (`0 < casa < F`). Meias-pestanas auxiliares (com dedo `3` ou `4`) restringem-se a cordas adjacentes sem interferência de cordas mais agudas em casas menores. 🟢
   - Origem no legado: `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-04`)
   - Tipo: nova

3. **RN-03 — Ordem física dos dedos e abertura ergonômica realista:** A atribuição de dedos deve respeitar a ordem anatômica da mão esquerda (dedo de número menor em casa menor ou igual à de dedo de número maior, sem cruzamentos invertidos impossíveis), manter a abertura total das casas pressionadas em no máximo 4 casas e respeitar limites de estiramento realistas entre pares de dedos conforme a região do braço. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-10`) e `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-04`)
   - Tipo: alterada

4. **RN-04 — Integridade dos 60 formatos CAGED e da injeção de baixo invertido:** Nenhum dos 60 formatos base do Sistema CAGED — nem o resultado combinado após adaptação de estilo musical e inserção de baixo invertido (*slash chord*) — pode produzir voicing que falhe nas regras `RN-01`, `RN-02` e `RN-03` em qualquer uma das 12 tonalidades. Formatos base inviáveis (como `G` em `add9` com 5 notas pressionadas e corda Ré solta intermediária) devem ser corrigidos preservando a identidade harmônica do acorde (tônica/baixo, terça e extensão característica). 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-14`, `RN-15`) e `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-04`, `RN-05`, `RN-06`)
   - Tipo: alterada

5. **RN-05 — Motor compartilhado nas Abas 2, 3 e 4, recuperação automática por simplificação e barra visual de pestana:** O motor biomecânico de validação e alocação real de dedos deve ser compartilhado no núcleo do estúdio, substituindo a fórmula simplificada de dedos nas Abas 2 (Tríades e Matrizes), 3 (Worship Studio) e 4 (Montador de Cifra). Quando uma combinação dinâmica na Aba 4 (como baixo invertido ou estilo) resultar em acorde inviável, o sistema deve primeiro simplificar automaticamente o acorde dentro do mesmo shape removendo notas dobradas/menos essenciais (preservando nota mais grave/baixo, terça e cor/extensão) até obter uma digitação aprovada, recorrendo a outro shape executável apenas se nenhuma simplificação válida existir. Sempre que o alocador detectar pestana real válida, os diagramas verticais devem renderizar uma barra visual discreta conectando as cordas da pestana em ambos os temas (escuro e claro), preservando `X` sempre visíveis, operação 100% offline e margem segura no topo. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-01`), `_reversa_sdd/addenda/001-correcoes-specs-v30.md` e `_reversa_sdd/addenda/007-cifra-caged-conducao.md`
   - Tipo: nova

## 5. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de aceite | Confidência |
|----|-----------|------------|--------------------|-------------|
| RF-01 | Implementar um validador ergonômico e alocador real de dedos (`1` a `4`, mais `0` para corda solta) compartilhado no núcleo do estúdio, baseado em busca com restrições biomecânicas (CSP) que avalia qualquer conjunto de notas no braço e retorna ou a digitação ótima válida (incluindo os segmentos de pestana real) ou a indicação explícita de que o acorde é inexequível. | Must | Para o caso `G` (`E3, A2, D0, G2, B3, e3`) e o caso `D/F#` (`A9, D7, G9, B10, e10`), o validador rejeita qualquer pestana atravessando `D0` ou `D7` e classifica configurações sem digitação válida de 4 dedos como inexequíveis; para acordes válidos (abertos, pestanas clássicas e meias-pestanas), retorna dedos `1–4` anatomicamente corretos e descritor explícito de pestana. | 🟢 |
| RF-02 | Auditar e corrigir todos os templates da biblioteca CAGED (5 formatos × 12 qualidades × 12 tonalidades) para que cada combinação gere exclusivamente voicings aprovados pelo validador ergonômico, preservando as notas harmônicas essenciais de cada qualidade. | Must | Uma varredura automatizada sobre todas as 720 combinações base (12 tonalidades × 12 qualidades × 5 formatos CAGED) nos 5 estilos musicais aprova 100% dos acordes gerados no validador ergonômico com abertura `<= 4` casas e todas as notas entre as casas `0` e `19`. | 🟢 |
| RF-03 | Integrar o validador ergonômico ao fluxo de montagem com baixo invertido (*slash chords*) e adaptação estilística na Aba 4: ao detectar inviabilidade, simplificar automaticamente o acorde dentro do mesmo shape removendo notas dobradas/menos essenciais (preservando nota de baixo, terça e extensão) até passar no validador, recorrendo ao shape executável mais próximo apenas se nenhuma simplificação válida existir. | Must | Para progressões com baixos invertidos comuns (`D/F#`, `G/B`, `C/E`, `A/C#`, `E/G#`, `F/A`) em qualquer formato CAGED, estilo e região, 100% dos voicings resultantes passam no validador ergonômico mantendo a nota do baixo na corda mais grave do acorde e sem falsas pestanas. | 🟢 |
| RF-04 | Substituir a numeração simplificada de dedos pela digitação real calculada pelo alocador ergonômico compartilhado nas Abas 2 (Tríades e Matrizes CAGED), 3 (Worship Studio) e 4 (Montador de Cifra). | Must | Em todas as abas de acordes no modo de visualização por dedos (`1–4`), nenhuma bolinha exibe o mesmo número de dedo em duas cordas separadas por uma corda solta ou por uma casa menor, e nenhum acorde exige mais de 4 dedos diferentes. | 🟢 |
| RF-05 | Considerar o custo ergonômico do resolvedor na condução automática por região da Aba 4, priorizando entre formatos igualmente próximos aquele de execução mais confortável (menor tensão de pestana e abertura). | Should | No modo **Menor salto**, quando dois formatos CAGED estiverem a distância semelhante na região selecionada, o motor prefere o formato com menor custo biomecânico sem violar a concentração na região escolhida. | 🟢 |
| RF-06 | Renderizar uma barra visual discreta de pestana nos diagramas verticais (Abas 2, 3 e 4) sempre que o alocador ergonômico identificar uma pestana real válida, conectando as cordas cobertas por aquele dedo com contraste adequado nos temas escuro e claro e sem cortar cordas soltas ou marcadores `X`. | Must | Para acordes com pestana real validada (como F maior casa 1 ou Shape A fechado), o diagrama vertical exibe uma barra contínua discreta ligando exatamente as cordas da pestana na casa correspondente; para acordes sem pestana real (como acordes abertos ou notas independentes), nenhuma barra de pestana é desenhada. | 🟢 |

## 6. Requisitos Não Funcionais

| Tipo | Requisito | Evidência ou justificativa | Confidência |
|------|-----------|----------------------------|-------------|
| Desempenho | A validação biomecânica e alocação de dedos de um acorde individual deve concluir em menos de 2 milissegundos, e a resolução completa de uma cifra de até 64 acordes em menos de 100 milissegundos no navegador. | O número máximo de notas simultâneas é 6 cordas e 4 dedos (`<= 4^6` estados antes de poda imediata), garantindo resposta instantânea na troca de estilos, regiões e acordes (`_reversa_sdd/addenda/007-cifra-caged-conducao.md`). | 🟢 |
| Determinismo e Auditabilidade | O resolvedor ergonômico deve ser 100% determinístico (mesma entrada sempre gera exatamente a mesma digitação e pontuação) e coberto por testes automatizados exaustivos sobre todas as tonalidades, qualidades, formatos e baixos invertidos. | Evita regressões silenciosas em combinações raras de tonalidade e estilo que passariam despercebidas em testes manuais. | 🟢 |
| Portabilidade Offline | Todo o algoritmo deve rodar localmente no navegador sem adicionar bibliotecas externas de runtime nem chamadas de rede (`0` requisições externas), preservando o arquivo único autônomo. | Continuidade obrigatória de `_reversa_sdd/architecture.md#3-integracoes-externas`. | 🟢 |
| Acessibilidade e Consistência Visual | A barra visual de pestana e a numeração real de dedos nos diagramas verticais devem preservar contraste nos temas escuro e claro, marcadores de corda abafada (`X`) sempre visíveis, margem superior segura para cordas soltas e `0 px` de transbordamento horizontal a partir de 360 pixels. | Continuidade das garantias dos adendos `001`, `004` e `007` em `_reversa_sdd/addenda/`. | 🟢 |

## 7. Critérios de Aceitação

```gherkin
Cenário: Bloqueio de pestana atravessando corda solta — caso real G Shape G (RF-01, RF-02)
  Dado que o guitarrista monta o acorde "G" no estilo Worship Moderno no formato Shape G
  Quando o sistema gera o voicing e calcula a digitação de dedos (1–4)
  Então o acorde resultante não exige o dedo 1 simultaneamente na 5ª e 3ª cordas com a 4ª corda solta (D0) no meio
  E todas as notas pressionadas possuem uma digitação anatomicamente executável validada pelo motor ergonômico

Cenário: Bloqueio de pestana atravessando casa menor — caso real D/F# Shape G (RF-01, RF-03)
  Dado que o guitarrista monta o acorde "D/F#" no estilo Worship Moderno no formato Shape G
  Quando o motor injeta o baixo invertido F# e aplica a validação e simplificação ergonômica
  Então o acorde resultante não atribui o mesmo dedo (como dedo 3) às cordas A9 e G9 atravessando a corda D7 no meio
  E o voicing final é 100% executável por uma mão esquerda real preservando F# como nota mais grave

Cenário: Validação exaustiva de todas as combinações CAGED nas 12 tonalidades (RF-02, RF-03)
  Dado o conjunto completo das 12 tonalidades, 12 qualidades de acorde e 5 formatos CAGED nos 5 estilos musicais, além de baixos invertidos comuns
  Quando o gerador de acordes produz cada combinação
  Então 100% dos acordes resultantes são aprovados pelo validador ergonômico com abertura de no máximo 4 casas e todas as notas entre as casas 0 e 19

Cenário: Alocação real de dedos compartilhada nas Abas 2, 3 e 4 (RF-04)
  Dado qualquer acorde ou tríade renderizado nas Abas 2 (Matrizes/Tríades), 3 (Worship Studio) ou 4 (Montador de Cifra)
  Quando o usuário visualiza o diagrama no modo "Bolinhas: Dedos (1–4)"
  Então a numeração atribuída corresponde a uma digitação fisicamente executável de no máximo 4 dedos sem falsas pestanas sobre cordas soltas ou casas menores

Cenário: Preferência ergonômica na condução automática por região (RF-05)
  Dado que o guitarrista utiliza o modo "Menor salto" em qualquer uma das 3 regiões do braço
  Quando dois formatos CAGED candidatos ficam próximos na mesma região
  Então o algoritmo favorece o formato com menor custo ergonômico mantendo a mão concentrada na região escolhida

Cenário: Barra visual discreta de pestana real no diagrama vertical (RF-06)
  Dado um acorde com pestana real válida (como F maior na casa 1 com dedo 1 cobrindo as 6 cordas) e um acorde aberto sem pestana (como G aberto)
  Quando os diagramas verticais são renderizados nos temas escuro e claro
  Então o acorde com pestana real exibe uma barra visual discreta ligando as cordas da pestana na casa correta sem obstruir os rótulos nem cortar cordas soltas ou marcadores X
  E o acorde aberto sem pestana não exibe nenhuma barra de pestana

Cenário: Caso negativo — conjunto artificial de notas fisicamente impossível (RF-01)
  Dado um conjunto de notas exigindo 5 dedos independentes em casas distintas ou duas notas na mesma casa separadas por uma corda solta com outros 3 dedos já ocupados
  Quando esse conjunto é submetido diretamente ao validador ergonômico
  Então o validador retorna resultado explícito de inexequibilidade sem fabricar numeração falsa de dedos

Cenário: Caso negativo — acorde com apenas 1 ou 2 notas ou todas as cordas soltas (RF-01, RF-04)
  Dado um acorde reduzido (como power chord de 2 ou 3 notas ou voicing com cordas soltas)
  Quando o alocador calcula a digitação
  Então o algoritmo atribui dedos válidos de forma determinística e sem erro mesmo com menos de 4 notas
```

## 8. Prioridade MoSCoW

| Item | MoSCoW | Justificativa |
|------|--------|---------------|
| RF-01 | Must | O validador/alocador biomecânico compartilhado (CSP) é o núcleo que impede definitivamente acordes impossíveis e falsas pestanas. |
| RF-02 | Must | Corrigir os templates CAGED problemáticos elimina a raiz dos acordes impossíveis já na origem. |
| RF-03 | Must | Simplificação automática preservando baixo, terça e cor resolve o bug do `D/F#` e qualquer *slash chord* mantendo o shape desejado (confirmado em `2a`). |
| RF-04 | Must | Aplicar o alocador real de dedos nas Abas 2, 3 e 4 garante coerência pedagógica em todo o estúdio (confirmado em `1a`). |
| RF-06 | Must | Exibir a barra visual discreta de pestana real nos diagramas verticais torna evidente para o guitarrista quando há pestana válida (confirmado em `3a`). |
| RNF de Desempenho, Determinismo, Portabilidade Offline e Acessibilidade | Must | Mantém fluidez instantânea, testes exaustivos contra regressão, contraste em ambos os temas e operação 100% offline. |
| RF-05 | Should | Incorporar o custo ergonômico no desempate da condução automática melhora ainda mais o conforto real das sugestões. |

## 9. Esclarecimentos

### Sessão 2026-12-10

- **Q:** Onde o validador biomecânico e o alocador real de dedos (`1–4`) devem atuar?
  **R:** Como motor compartilhado no núcleo para todo o estúdio (`1a`) — corrigindo e atribuindo dedos reais (`1–4`) na Aba 4 (Montador de Cifra), nas Tríades/Matrizes (Aba 2) e nos Voicings dinâmicos do Worship Studio (Aba 3), aposentando a fórmula antiga em todas as abas.
- **Q:** Quando um shape CAGED combinado com estilo ou baixo invertido (como `D/F#` no `Shape G`) resultar em posição fisicamente impossível, como o sistema deve se recuperar?
  **R:** Corrigir os templates base problemáticos e, em combinações dinâmicas (como baixo invertido), simplificar automaticamente o acorde no mesmo shape removendo notas dobradas/redundantes (preservando baixo, terça e cor/extensão) até ficar 100% executável — usando outro shape executável apenas como último recurso se nenhuma poda válida existir (`2a`).
- **Q:** Quando o algoritmo detectar uma pestana real válida (ex.: dedo `1` cobrindo cordas contínuas na mesma casa sem obstrução), como exibi-la no diagrama vertical?
  **R:** Desenhar uma barra visual discreta de pestana conectando as cordas pressionadas por aquele dedo (além dos números corretos `1–4` no modo "Dedos"), deixando evidente quando há pestana de verdade (`3a`).

## 10. Lacunas

Nenhuma lacuna em aberto após a sessão de esclarecimentos de 2026-12-10.

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-requirements` | reversa |
| 2026-12-10 | Sessão de esclarecimentos (`1a`, `2a`, `3a`) integrada via `/reversa-clarify`; 3 lacunas fechadas | reversa |
