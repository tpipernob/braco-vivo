# Roadmap: Correções e Melhorias Mapeadas nas Specs (v30 → v31)

> Identificador: `001-correcoes-specs-v30`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/001-correcoes-specs-v30/requirements.md`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA

## 1. Resumo da abordagem

A entrega consiste em um delta cirúrgico sobre `sistema-estudo-guitarra-v30.html`, materializado em um novo arquivo autônomo `sistema-estudo-guitarra-v31.html` (preservando a `v30` intocada como histórico). Quatro pontos específicos de JavaScript serão ajustados: captura local de referência de nós em `stopWorshipPad()`, desligamento automático do Ambient Pad em `switchMainTab()`, remoção do acoplamento de `muteEnabled` na lógica de desenho dos marcadores `X` nas Abas 2 e 3 (inclusive Matriz Base), e restauração do `topPad` / `bottomPad` de `buildCfVerticalSvg()` na Aba 4. A validação será garantida por uma suíte automatizada zero-dependências em Node.js (`_reversa_forward/001-correcoes-specs-v30/verify-v31.mjs`) que executa o código real da `v31` contra mocks leves de `AudioContext` e DOM/SVG.

## 2. Princípios aplicados

| Princípio | Como a feature se relaciona | Status |
|-----------|------------------------------|--------|
| `.reversa/principles.md` ausente | Nenhum arquivo de princípios customizados configurado no projeto; a entrega respeita integralmente a política `allowLegacyEdits` de `AGENTS.md` e as decisões fundadoras de `_reversa_sdd/soul.md`. | respeita |

## 3. Decisões técnicas

| ID | Decisão | Justificativa | Alternativas descartadas | Confidência |
|----|---------|----------------|--------------------------|-------------|
| D-01 | Gerar `sistema-estudo-guitarra-v31.html` como cópia corrigida de `v30`, preservando `v30` intacta | Escolha explícita do usuário (`requirements.md#9-esclarecimentos`, Q1), mantendo compatibilidade com o histórico manual do repositório. | Editar `v30` in-place; editar ambos `v30` e `v31` | 🟢 |
| D-02 | Capturar `const nodesToStop = worshipPadNodes; worshipPadNodes = null;` imediatamente em `stopWorshipPad()` antes do `setTimeout(400ms)` | Elimina condição de corrida em trocas de tom rápidas (< 400 ms) sem alterar a curva de fade-out suave (`setTargetAtTime(0.0001, now, 0.15)`). | Usar `clearTimeout` único (deixaria osciladores anteriores sem `stop()` vazando CPU/áudio em trocas rápidas) | 🟢 |
| D-03 | Invocar `stopWorshipPad()` em `switchMainTab()` quando `tabName !== "worship"` (ou sempre em `switchMainTab()`, já que é idempotente) | Garante `RF-02` e mantém o botão `#btnWsPad` sincronizado em estado OFF ao sair da Aba 3, sem efeito colateral quando o pad já está desligado. | Chamar `stopWorshipPad()` dentro de `stopAudio()` (errado: tocar um acorde na própria Aba 3 chama `stopAudio()` e desligaria o pad que deveria acompanhar o acorde!) | 🟢 |
| D-04 | Remover a condição `mcState.muteEnabled &&` / `wsState.muteEnabled &&` do cálculo de cordas abafadas em `buildVerticalMatrixSvg`, `buildVerticalTriadSvg` e `buildVerticalWorshipSvg` | Desacopla totalmente sinalização visual de abafamento (sempre visível, inclusive na Matriz Base) do controle de silenciamento de áudio (`isAudioMuted()`), igualando Abas 2 e 3 à Aba 4. | Criar segunda flag de UI para ocultar/mostrar `X` (complexidade desnecessária, rejeitada em Q2) | 🟢 |
| D-05 | Ajustar `topPad = isMini ? 34 : 42` e `bottomPad = isMini ? 26 : 30` em `buildCfVerticalSvg()` | Restaura exatamente o espaçamento comprovado na `v29`, mantendo `cy - (r + 3.5) = +5,5 px` (normal) e `+4 px` (mini), todos `>= 1` dentro do `viewBox`. | Reduzir raio dos círculos `O` (prejudicaria legibilidade) | 🟢 |
| D-06 | Criar script de verificação automatizada `_reversa_forward/001-correcoes-specs-v30/verify-v31.mjs` usando Node.js nativo (`vm`) sem pacotes npm | Entrega `RF-05` 100% offline e determinística, mantendo `sistema-estudo-guitarra-v31.html` livre de código de teste e sem exigir `package.json`. | Instalar Jest/Playwright (exigiria `node_modules` e rede) | 🟢 |

## 4. Premissas

Nenhuma premissa em aberto (`requirements.md` possui 0 marcadores `[DÚVIDA]`).

## 5. Delta arquitetural

| Componente | Arquivo de origem no legado | Tipo de mudança | Resumo |
|------------|------------------------------|-----------------|--------|
| `core-audio-theme` | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | regra-alterada | `switchMainTab()` passa a desligar o Ambient Pad (`stopWorshipPad()`) ao navegar para abas diferentes de `"worship"`. |
| `matrizes-caged-triades` | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | regra-alterada | `buildVerticalMatrixSvg()` e `buildVerticalTriadSvg()` exibem `X` e linha tracejada sempre para cordas fora da matriz ou do acorde, sem depender de `mcState.muteEnabled`. |
| `worship-studio` | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | regra-alterada | `stopWorshipPad()` isola referência local dos nós no fade-out de 400 ms; `buildVerticalWorshipSvg()` exibe `X` sempre sem depender de `wsState.muteEnabled`. |
| `montador-cifra` | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | regra-alterada | `buildCfVerticalSvg()` ajusta `topPad` (`42/34`) e `bottomPad` (`30/26`) eliminando recorte superior de cordas soltas e anel de topo. |

## 6. Delta no modelo de dados

- Resumo das mudanças: Nenhuma estrutura de dados, chave `localStorage` ou formato de arquivo é criada ou removida; apenas a semântica de uso das flags booleanas `mcState.muteEnabled` e `wsState.muteEnabled` passa a ser estritamente de controle de áudio.
- Detalhe completo em: `_reversa_forward/001-correcoes-specs-v30/data-delta.md`

## 7. Delta de contratos externos

n/a — A aplicação não consome nem expõe contratos HTTP, filas, gRPC ou GraphQL (`_reversa_sdd/c4-context.md`). Diretório `interfaces/` omitido conforme diretriz do `/reversa-plan`.

## 8. Plano de migração

1. Antes de executar `/reversa-coding`, o usuário libera a criação de `sistema-estudo-guitarra-v31.html` em `.reversa/reversa-config.json` (ex.: `"allowLegacyEdits": true` com `"allowedPaths": ["sistema-estudo-guitarra-v31.html"]`).
2. Copiar `sistema-estudo-guitarra-v30.html` integralmente para `sistema-estudo-guitarra-v31.html` (mantendo a `v30` inalterada).
3. Aplicar os 4 deltas cirúrgicos em `sistema-estudo-guitarra-v31.html`.
4. Executar `_reversa_forward/001-correcoes-specs-v30/verify-v31.mjs` e confirmar 100% de aprovação.

## 9. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| Chamar `stopWorshipPad()` dentro de `stopAudio()` por engano desligaria o pad ao clicar em acordes da própria Aba 3 | alto | baixa | Chamar `stopWorshipPad()` exclusivamente em `switchMainTab()` quando `tabName !== "worship"` (D-03) e cobrir com teste automatizado. |
| Trocas rápidas de tonalidade (< 400 ms) acumularem múltiplos `AudioNode` ativos se `stop()` falhar | médio | baixa | Capturar `nodesToStop` localmente, zerar `worshipPadNodes = null` antes do `setTimeout` e desconectar/parar cada oscilador individualmente dentro de `try/catch`. |
| Política `.reversa/reversa-config.json` bloquear escrita de `sistema-estudo-guitarra-v31.html` durante `/reversa-coding` | médio | alta (estado atual `allowLegacyEdits: false`) | Documentar instrução exata de liberação restrita (`allowedPaths: ["sistema-estudo-guitarra-v31.html"]`) no `onboarding.md` e alertar antes do `/reversa-coding`. |
| Em `buildVerticalMatrixSvg`, mudar `showMuteX` expor `X` preto vs âmbar na Matriz Base em contraste inesperado | baixo | baixa | Preservar a paleta existente (`#0f172a` para corda mutada pela matriz; `#d97706` para corda não usada pelo acorde ativo), validando no teste SVG. |

## 10. Critério de pronto

- [ ] Todas as ações do `actions.md` marcadas `[X]`
- [ ] `sistema-estudo-guitarra-v30.html` permanece bit-a-bit inalterada (verificado por SHA-256)
- [ ] `sistema-estudo-guitarra-v31.html` criada e aprovada em 100% dos testes automatizados de `verify-v31.mjs` (RF-01 a RF-05)
- [ ] `legacy-impact.md` e `regression-watch.md` gerados pelo `/reversa-coding`
- [ ] Adendo convergido em `_reversa_sdd/addenda/` via `/reversa-sync`

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-plan` | reversa |
