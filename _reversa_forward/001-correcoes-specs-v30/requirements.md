# Requirements: Correções e Melhorias Mapeadas nas Specs (v30)

> Identificador: `001-correcoes-specs-v30`
> Data: `2026-12-10`
> Pasta da extração reversa: `_reversa_sdd/`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA / DÚVIDA

## 1. Resumo executivo

Esta entrega corrige quatro comportamentos defeituosos ou inconsistentes identificados na revisão técnica do Estúdio de Guitarra Pentatonica para guitarristas estudantes e músicos práticos, gerando a nova versão `sistema-estudo-guitarra-v31.html` (preservando a `v30` intacta) acompanhada de verificação automatizada. A feature garante transição limpa do tapete sonoro contínuo (Ambient Pad) ao trocar de tonalidade, desligamento automático desse som ao sair da aba Worship Studio, exibição permanente dos marcadores visuais `X` de cordas abafadas nos diagramas das Abas 2 e 3 (inclusive na Matriz Base) independentemente do botão de mudo de áudio, e eliminação do corte superior nos diagramas verticais da Aba 4 (Montador de Cifra).

## 2. Contexto a partir do legado

| Fonte | Trecho relevante | Confidência |
|-------|------------------|-------------|
| `_reversa_sdd/architecture.md#4-dividas-tecnicas-identificadas` | Dívidas técnicas DT-03 (acoplamento de mudo com marcadores `X` nas Abas 2 e 3) e DT-04 (condição de corrida no encerramento do Ambient Pad). | 🟢 |
| `_reversa_sdd/domain.md#5-anomalias-de-dominio-e-lacunas-para-validacao` | Registro detalhado da condição de corrida de 400 ms no Ambient Pad, do acoplamento visual de cordas abafadas e da regressão de margem superior entre as versões v29 e v30. | 🟢 |
| `_reversa_sdd/questions.md#pergunta-1` | Validação humana definindo que o Ambient Pad deve ser desligado automaticamente ao sair da Aba 3 (Worship Studio). | 🟢 |
| `_reversa_sdd/questions.md#pergunta-2` | Validação humana definindo que os marcadores `X` de cordas abafadas devem aparecer sempre nas Abas 2 e 3, desacoplados do silenciamento de áudio. | 🟢 |
| `_reversa_sdd/confidence-report.md#recomendacoes` | Consolidação das quatro correções priorizadas e prova matemática do corte de 2 a 2,5 pixels no topo dos diagramas verticais da Aba 4. | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-1-core-audio-theme` | Comportamento atual da navegação entre abas (interrompe sequências de notas mas mantém o Ambient Pad ativo). | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-3-matrizes-caged-triades` | Renderização dos diagramas verticais de matrizes CAGED (sistema de formas C, A, G, E e D) e tríades acoplada à flag de mudo de áudio. | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-4-worship-studio` | Encerramento assíncrono do Ambient Pad após 400 ms usando referência compartilhada e acoplamento dos marcadores `X`. | 🟢 |
| `_reversa_sdd/code-analysis.md#modulo-5-montador-cifra` | Margem superior atual de 34 px (normal) e 28 px (mini) no diagrama vertical SVG (Scalable Vector Graphics) provocando recorte de cordas soltas com anel de nota do topo. | 🟢 |

## 3. Personas e cenários de uso

| Persona | Objetivo | Cenário-chave |
|---------|----------|---------------|
| Guitarrista estudante / músico prático | Praticar acordes Worship, matrizes CAGED, tríades e cifras com retorno visual e auditivo confiável em qualquer navegador offline. | O músico ativa o Ambient Pad na Aba 3, muda o tom durante o estudo, alterna para a Aba 1 (Pentatônica), consulta quais cordas abafar com som ativo na Aba 2 (inclusive na Matriz Base) e lê diagramas com cordas soltas sem cortes na Aba 4. |

## 4. Regras de negócio novas ou alteradas

1. **RN-01 — Isolamento de ciclo de vida do Ambient Pad na troca de tom:** Quando o usuário altera a tonalidade na Aba 3 (Worship Studio) enquanto o Ambient Pad está ativo, o encerramento gradual de 400 ms do som anterior não deve interromper nem anular o novo Ambient Pad iniciado na tonalidade recém-selecionada. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#5-anomalias-de-dominio-e-lacunas-para-validacao`
   - Tipo: alterada
2. **RN-02 — Desligamento automático do Ambient Pad ao trocar de aba:** Quando o usuário navega da Aba 3 (Worship Studio) para qualquer outra aba do estúdio (Pentatônica, Matrizes CAGED e Tríades, ou Montador de Cifra), o sistema deve interromper automaticamente o Ambient Pad e atualizar o botão de estado do pad para desligado. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (RN-04 alterada após `_reversa_sdd/questions.md#pergunta-1`)
   - Tipo: alterada
3. **RN-03 — Exibição permanente dos marcadores `X` de cordas abafadas nas Abas 2 e 3 (inclusive Matriz Base):** Os diagramas verticais de Matrizes CAGED (Aba 2), Tríades (Aba 2) e Worship Studio (Aba 3) devem exibir continuamente o marcador visual `X` e o traço tracejado sobre todas as cordas não tocadas do acorde e sobre as cordas estruturalmente fora da matriz na visão "Matriz Base (Tônicas)" (por exemplo: 6ª corda nas matrizes de 5 cordas; 6ª e 5ª cordas na matriz aguda de 4 cordas), independentemente de o áudio estar ativo ou silenciado (alinhado ao comportamento já vigente na Aba 4). 🟢
   - Origem no legado: `_reversa_sdd/domain.md#5-anomalias-de-dominio-e-lacunas-para-validacao`, `_reversa_sdd/questions.md#pergunta-2` e Sessão de Esclarecimentos 2026-12-10 (Q2)
   - Tipo: alterada
4. **RN-04 — Integridade visual acima da pestana (nut) na Aba 4:** Os diagramas verticais do Montador de Cifra (Aba 4), tanto no tamanho principal quanto nos cartões reduzidos da grade, devem possuir margem superior suficiente (42 px no tamanho principal e 34 px no tamanho reduzido) para conter integralmente marcadores `X`, círculos de cordas soltas (`O`) e o anel verde de nota melódica do topo sem recorte na borda superior da área vetorial. 🟢
   - Origem no legado: `_reversa_sdd/domain.md#5-anomalias-de-dominio-e-lacunas-para-validacao` e `_reversa_sdd/confidence-report.md#historico-de-reclassificacoes`
   - Tipo: alterada
5. **RN-05 — Alvo de entrega em nova versão (`v31`) preservando a `v30`:** Todas as correções desta feature devem ser entregues em um novo arquivo `sistema-estudo-guitarra-v31.html` derivado de `sistema-estudo-guitarra-v30.html`, preservando a versão `v30` intacta como histórico. A escrita do arquivo na raiz do projeto dependerá de liberação prévia da política em `.reversa/reversa-config.json` pelo usuário antes da etapa `/reversa-coding`. 🟢
   - Origem no legado: `_reversa_sdd/inventory.md#2-estrutura-de-diretorios` e Sessão de Esclarecimentos 2026-12-10 (Q1)
   - Tipo: nova

## 5. Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de aceite | Confidência |
|----|-----------|------------|--------------------|-------------|
| RF-01 | Preservar o Ambient Pad ativo após troca de tonalidade na Aba 3, inclusive em trocas rápidas sucessivas dentro da janela de 400 ms. | Must | Ao ativar o Ambient Pad em Sol (G), trocar para Dó (C) e aguardar 600 ms, o pad permanece contínuo em Dó (C) com o botão indicando estado ligado, sem silenciamento inesperado e sem sobreposição de tons antigos. | 🟢 |
| RF-02 | Encerrar automaticamente o Ambient Pad e cancelar sequências de áudio ao navegar para fora da Aba 3. | Must | Ao ativar o Ambient Pad na Aba 3 e clicar na Aba 1, Aba 2 ou Aba 4, o som contínuo cessa em até 400 ms e o indicador visual do pad na Aba 3 retorna ao estado desligado. | 🟢 |
| RF-03 | Exibir sempre os marcadores `X` nas cordas abafadas nos diagramas verticais da Aba 2 (Matriz Base, acordes da Matriz e Tríades) e da Aba 3 (Worship Studio), mantendo o botão de mudo restrito ao controle de áudio. | Must | Com o som ativo (mudo desligado), a Matriz Base exibe `X` nas cordas estruturalmente ausentes e acordes de 3 ou 4 cordas nas Abas 2 e 3 exibem `X` sobre as cordas não tocadas; ativar ou desativar o mudo altera apenas a saída sonora sem ocultar nem alterar os `X`. | 🟢 |
| RF-04 | Ajustar o espaçamento superior dos diagramas verticais da Aba 4 (normal e reduzido) para 42 px e 34 px, respectivamente, impedindo recorte de elementos acima da pestana. | Must | Em acordes com corda solta na 1ª corda (nota melódica do topo, ex.: `G`, `C`, `Em7`), toda a geometria do anel verde, do círculo `O` e dos marcadores `X` permanece com coordenada vertical `y >= 1` dentro do `viewBox` SVG tanto na visão individual quanto na grade. | 🟢 |
| RF-05 | Fornecer verificação automatizada (checagem sintática e testes automatizados das 4 regras em ambiente simulado) para validar `sistema-estudo-guitarra-v31.html` sem alterar o funcionamento offline da página. | Must | Execução do script de verificação passa 100% dos cenários automatizados de RF-01, RF-02, RF-03 e RF-04 com código de saída 0 e confirma ausência de erros de sintaxe e ausência de dependências externas no HTML final. | 🟢 |

## 6. Requisitos Não Funcionais

| Tipo | Requisito | Evidência ou justificativa | Confidência |
|------|-----------|----------------------------|-------------|
| Confiabilidade | O encerramento de um Ambient Pad anterior nunca pode interferir em instâncias iniciadas posteriormente, mesmo sob cliques rápidos (< 400 ms entre trocas de tom). | Evita condição de corrida observada em `_reversa_sdd/code-analysis.md#modulo-4-worship-studio`. | 🟢 |
| Portabilidade / Offline | A aplicação resultante (`sistema-estudo-guitarra-v31.html`) deve continuar funcionando integralmente via abertura local (`file://`) em navegador moderno, sem dependências externas ou rede. | Decisão fundadora D1 em `_reversa_sdd/soul.md#3-decisoes-fundadoras`. | 🟢 |
| Segurança | Não introduzir chamadas de rede, carregamento remoto de scripts ou armazenamento de dados sensíveis; manter apenas a preferência visual de tema no armazenamento local do navegador. | `_reversa_sdd/dependencies.md#1-gerenciador-de-pacotes-e-dependencias-externas`. | 🟢 |
| Observabilidade | Manter o tratamento visual de falhas já existente na Aba 4 e garantir que o estado visual dos botões (Pad ON/OFF e Mudo ON/OFF) reflita fielmente o estado real do áudio. | `_reversa_sdd/montador-cifra/design.md#observabilidade`. | 🟢 |
| Verificabilidade | A suíte automatizada de verificação deve executar localmente de forma determinística, sem depender de acesso à internet. | Sessão de Esclarecimentos 2026-12-10 (Q3). | 🟢 |

## 7. Critérios de Aceitação

```gherkin
Cenário: Troca de tonalidade com Ambient Pad ligado sem interrupção indevida (RF-01)
  Dado que o usuário está na Aba 3 (Worship Studio) com o Ambient Pad ligado em Sol Maior (G)
  Quando o usuário seleciona a tonalidade Dó Maior (C) e aguarda 600 ms
  Então o Ambient Pad anterior em Sol encerra suavemente, o novo Ambient Pad em Dó permanece tocando continuamente e o botão exibe estado ligado

Cenário: Trocas rápidas sucessivas de tonalidade com Ambient Pad ligado (RF-01 — caso extremo)
  Dado que o usuário está na Aba 3 com o Ambient Pad ligado em Sol (G)
  Quando o usuário clica em Ré (D), depois em Lá (A) e depois em Mi (E) em intervalos menores que 200 ms e aguarda 600 ms
  Então apenas o Ambient Pad da última tonalidade (Mi) permanece audível e nenhum oscilador órfão das tonalidades anteriores continua soando

Cenário: Desligamento automático do Ambient Pad ao sair da Aba 3 (RF-02)
  Dado que o usuário está na Aba 3 com o Ambient Pad ligado
  Quando o usuário navega para a Aba 1 (Pentatônica)
  Então o Ambient Pad é encerrado suavemente em até 400 ms e, ao retornar à Aba 3, o botão do pad aparece desligado

Cenário: Navegação entre abas com Ambient Pad já desligado (RF-02 — caso negativo/estado nulo)
  Dado que o usuário está na Aba 3 com o Ambient Pad desligado
  Quando o usuário navega para a Aba 2 (Matrizes CAGED e Tríades)
  Então a troca de aba ocorre normalmente sem erros de execução nem alterações indevidas de áudio

Cenário: Exibição de cordas abafadas com áudio ativo nas Abas 2 e 3, incluindo Matriz Base (RF-03)
  Dado que o áudio está ativo (botão Mudo desligado) na Aba 2 e na Aba 3
  Quando o usuário visualiza a Matriz Base de 5 cordas (ex.: am_c) ou um acorde de 4 cordas na Aba 2 ou Aba 3
  Então as cordas estruturalmente fora da matriz ou não utilizadas pelo acorde exibem marcador X acima da pestana e linha tracejada, mantendo o áudio ativo

Cenário: Alternância de mudo não remove nem adiciona marcadores X (RF-03 — caso negativo)
  Dado que o usuário visualiza um acorde de 3 cordas em Tríades na Aba 2 com os 3 marcadores X visíveis
  Quando o usuário ativa o botão Mudo e em seguida o desativa
  Então o som é silenciado enquanto o mudo está ativo e restaurado ao desativar, enquanto os 3 marcadores X permanecem visíveis em ambos os estados

Cenário: Renderização sem corte de corda solta e nota do topo na Aba 4 (RF-04)
  Dado que o usuário está na Aba 4 (Montador de Cifra) com o acorde "Em7" contendo corda solta na 1ª corda (nota melódica do topo)
  Quando o diagrama vertical é renderizado tanto no modo individual quanto na grade de mini-diagramas
  Então o círculo da corda solta, o anel verde de nota do topo e os marcadores X permanecem integralmente visíveis dentro dos limites superiores do diagrama (y >= 1)

Cenário: Acorde sem cordas soltas na Aba 4 mantém proporção equilibrada (RF-04 — caso de borda)
  Dado que o usuário visualiza um acorde com pestana fechada sem cordas soltas na Aba 4
  Quando o diagrama vertical é renderizado nos modos individual e grade
  Então todas as casas, números de casa, nomes das cordas na base e eventuais marcadores X permanecem alinhados e dentro dos limites do diagrama sem sobreposição

Cenário: Execução da suíte automatizada de verificação sobre a v31 (RF-05)
  Dado que o arquivo sistema-estudo-guitarra-v31.html foi gerado preservando a v30 inalterada
  Quando a verificação automatizada é executada localmente
  Então todos os casos de teste de RF-01 a RF-04 passam com código de saída 0 e nenhum erro de sintaxe ou dependência externa é reportado
```

## 8. Prioridade MoSCoW

| Item | MoSCoW | Justificativa |
|------|--------|---------------|
| RF-01 | Must | Corrige bug de concorrência que silencia o Ambient Pad logo após a troca de tonalidade. |
| RF-02 | Must | Atende decisão explícita do usuário validada na revisão das specs (`questions.md#pergunta-1`). |
| RF-03 | Must | Corrige inconsistência didática nas Abas 2 e 3 (inclusive Matriz Base) validada pelo usuário. |
| RF-04 | Must | Corrige recorte vetorial matematicamente confirmado (2 a 2,5 px) na versão v30. |
| RF-05 | Must | Garante validação objetiva e repetível das 4 correções conforme definido no esclarecimento (Q3). |
| RNF de Confiabilidade e Portabilidade | Must | Preserva o funcionamento offline e estável que define o produto. |

## 9. Esclarecimentos

### Sessão 2026-12-10

- **Q:** Onde as 4 correções devem ser aplicadas (`RN-05`, arquivo destino)?
  **R:** Opção b — Criar um novo arquivo `sistema-estudo-guitarra-v31.html` (copiando a v30 com as correções aplicadas e preservando `sistema-estudo-guitarra-v30.html` intacta como histórico).
- **Q:** Na Aba 2, quando o usuário seleciona a visão "Matriz Base (Tônicas)" (sem acorde específico escolhido), como os marcadores `X` devem aparecer (`RF-03`)?
  **R:** Opção a — Exibir `X` nas cordas estruturalmente fora da matriz (ex.: 6ª corda em `am_c`/`cm_eb`; 6ª e 5ª em `dm_f`) sempre, independente do botão Mudo.
- **Q:** Qual nível de verificação você quer incluir nesta entrega durante o `/reversa-coding`?
  **R:** Opção a — Verificação automatizada (validação sintática + testes automatizados das 4 regras em Node/DOM simulado, sem alterar o funcionamento offline da página).

## 10. Lacunas

Nenhuma lacuna em aberto.

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-requirements` | reversa |
| 2026-12-10 | Sessão de esclarecimentos concluída via `/reversa-clarify` (3 respostas integradas, zero dúvidas restantes) | reversa |
