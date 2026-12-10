# Regression Watch: Correções e Melhorias Mapeadas nas Specs (v30 → v31)

> Identificador: `001-correcoes-specs-v30`
> Data: `2026-12-10`

## Watch Items

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|---|---|---|---|---|
| W001 | `_reversa_sdd/code-analysis.md#modulo-4-worship-studio` | `stopWorshipPad()` captura referência local dos nós antes do `setTimeout(400ms)` e zera `worshipPadNodes = null` sincronamente, impedindo silenciamento de novo pad em troca de tom. | `presença` | Reaparecimento de condição de corrida lendo `worshipPadNodes` global dentro do `setTimeout`. |
| W002 | `_reversa_sdd/code-analysis.md#modulo-3-matrizes-caged-triades` | `buildVerticalMatrixSvg()` (incluindo Matriz Base) e `buildVerticalTriadSvg()` exibem marcadores `X` sempre para cordas não tocadas/mutadas pela matriz, sem depender de `mcState.muteEnabled`. | `presença` | Reintrodução de acoplamento `mcState.muteEnabled &&` na renderização de `X` da Aba 2. |
| W003 | `_reversa_sdd/code-analysis.md#modulo-4-worship-studio` | `buildVerticalWorshipSvg()` exibe marcadores `X` sempre para cordas não tocadas, sem depender de `wsState.muteEnabled`. | `presença` | Reintrodução de acoplamento `wsState.muteEnabled &&` na renderização de `X` da Aba 3. |
| W004 | `_reversa_sdd/montador-cifra/design.md#riscos-e-lacunas` | `buildCfVerticalSvg()` usa `topPad = 42` (normal) / `34` (mini) e `bottomPad = 30` / `26`, evitando recorte superior de cordas soltas e anel de nota do topo. | `presença` | Retorno de `topPad = 34/28` causando coordenada vertical negativa (`y < 0`) no topo do diagrama. |

## Observações

- **O001 (origem originalmente 🟡 em `_reversa_sdd/domain.md#2` RN-04, confirmada 🟢 em `_reversa_sdd/questions.md#pergunta-1`):** `switchMainTab(tabName)` agora chama `stopWorshipPad()` quando `tabName !== "worship"`. Após confirmação como regra estável em futura re-extração, pode ser promovida ao watch principal.

## Histórico de re-extrações

*(Vazio — será preenchido automaticamente pelo `/reversa` em futuras re-extrações.)*

## Arquivadas

*(Nenhuma regra arquivada.)*
