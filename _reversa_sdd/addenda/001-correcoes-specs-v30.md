# Adendo: Correções e Melhorias Mapeadas nas Specs (v30 → v31)

> Identificador: `001-correcoes-specs-v30`
> Data: `2026-12-10T12:58:00Z`
> Cenário: `legado`

## Vigência

Vigente desde 2026-12-10.

## Resumo da entrega

Esta entrega corrige quatro comportamentos mapeados na revisão das specs do Estúdio Pentatonica em um novo arquivo autônomo `sistema-estudo-guitarra-v31.html` (preservando `sistema-estudo-guitarra-v30.html` intacta como histórico), acompanhado de uma suíte automatizada offline em Node.js (`verify-v31.mjs`). Todas as **9 de 9 ações** de `actions.md` foram concluídas (`9/9` testes automatizados aprovados).

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| `_reversa_sdd/inventory.md` | `#2-estrutura-de-diretorios` | `componente-novo` | Novo arquivo canônico `sistema-estudo-guitarra-v31.html` entregue na raiz preservando a `v30` intacta; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/architecture.md` | `#1-visao-geral-arquitetural` | `regra-alterada` | `core-audio-theme` (`switchMainTab`) passa a encerrar o Ambient Pad (`stopWorshipPad`) ao navegar para fora da Aba 3 (`RF-02`). |
| `_reversa_sdd/architecture.md` | `#4-dividas-tecnicas-identificadas` | `regra-alterada` | Dívidas `DT-03` (acoplamento de `muteEnabled` com `X` nas Abas 2 e 3) e `DT-04` (corrida de 400 ms em `stopWorshipPad`) resolvidas na `v31`. |
| `_reversa_sdd/domain.md` | `#2-regras-de-negocio-implicitas` | `regra-alterada` | `RN-04` alterada: o Ambient Pad agora desliga automaticamente ao sair da Aba 3 em vez de permanecer tocando entre abas (`RF-02`). |
| `_reversa_sdd/domain.md` | `#5-anomalias-de-dominio-e-lacunas-para-validacao` | `regra-alterada` | Resolvidas as anomalias de corrida em `stopWorshipPad()` (`RF-01`), acoplamento visual de `X` em Abas 2 e 3 inclusive Matriz Base (`RF-03`) e regressão de `topPad` (`42/34 px`) na Aba 4 (`RF-04`). |
| `_reversa_sdd/code-analysis.md` | `#modulo-3-matrizes-caged-triades` | `regra-alterada` | `buildVerticalMatrixSvg()` (inclusive Matriz Base) e `buildVerticalTriadSvg()` exibem marcadores `X` sempre para cordas não tocadas, desacoplados de `mcState.muteEnabled`. |
| `_reversa_sdd/code-analysis.md` | `#modulo-4-worship-studio` | `regra-alterada` | `stopWorshipPad()` isola referência local `nodesToStop` antes do `setTimeout(400ms)` e `buildVerticalWorshipSvg()` desacopla `X` de `wsState.muteEnabled`. |
| `_reversa_sdd/code-analysis.md` | `#modulo-5-montador-cifra` | `regra-alterada` | `buildCfVerticalSvg()` utiliza `topPad = 42 / 34` e `bottomPad = 30 / 26`, garantindo `y >= 1` para cordas soltas e anel de nota do topo. |
| `_reversa_sdd/dependencies.md` | `#3-dependencias-de-desenvolvimento-ferramental` | `componente-novo` | Adicionada suíte automatizada zero-dependências `_reversa_forward/001-correcoes-specs-v30/verify-v31.mjs` executável localmente via Node.js (`RF-05`). |

## Regras sob vigilância

- `W001`, `W002`, `W003`, `W004` (mais observação `O001`) — detalhes completos em `_reversa_forward/001-correcoes-specs-v30/regression-watch.md`.

## Fontes

- `_reversa_forward/001-correcoes-specs-v30/requirements.md`
- `_reversa_forward/001-correcoes-specs-v30/legacy-impact.md`
- `_reversa_forward/001-correcoes-specs-v30/regression-watch.md`
- `_reversa_forward/001-correcoes-specs-v30/progress.jsonl`
