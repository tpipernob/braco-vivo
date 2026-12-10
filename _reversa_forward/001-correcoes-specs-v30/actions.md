# Actions: Correções e Melhorias Mapeadas nas Specs (v30 → v31)

> Identificador: `001-correcoes-specs-v30`
> Data: `2026-12-10`
> Roadmap: `_reversa_forward/001-correcoes-specs-v30/roadmap.md`

## Resumo

| Métrica | Valor |
|---------|-------|
| Total de ações | 9 |
| Paralelizáveis (`[//]`) | 1 |
| Maior cadeia de dependência | 8 |

## Fase 1, Preparação

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T001 | Criar `sistema-estudo-guitarra-v31.html` como cópia fiel de `sistema-estudo-guitarra-v30.html` preservando a `v30` intacta | - | - | `sistema-estudo-guitarra-v31.html` | 🟢 | [X] |

## Fase 2, Testes

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| [//] T002 | Criar suíte automatizada zero-dependências em Node.js validando `RF-01` a `RF-04`, sintaxe JS, 0 dependências externas e hash SHA-256 intacto da `v30` | T001 | `[//]` | `_reversa_forward/001-correcoes-specs-v30/verify-v31.mjs` | 🟢 | [X] |

## Fase 3, Núcleo

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T003 | Isolar referência local `nodesToStop` em `stopWorshipPad()` zerando `worshipPadNodes = null` antes do `setTimeout(400ms)` (`RF-01`, `D-02`) | T001 | - | `sistema-estudo-guitarra-v31.html` | 🟢 | [X] |
| T004 | Desacoplar `mcState.muteEnabled` dos marcadores `X` em `buildVerticalMatrixSvg()` (inclusive Matriz Base) e `buildVerticalTriadSvg()` (`RF-03`, `D-04`) | T003 | - | `sistema-estudo-guitarra-v31.html` | 🟢 | [X] |
| T005 | Desacoplar `wsState.muteEnabled` dos marcadores `X` em `buildVerticalWorshipSvg()` (`RF-03`, `D-04`) | T004 | - | `sistema-estudo-guitarra-v31.html` | 🟢 | [X] |
| T006 | Ajustar `topPad = isMini ? 34 : 42` e `bottomPad = isMini ? 26 : 30` em `buildCfVerticalSvg()` na Aba 4 (`RF-04`, `D-05`) | T005 | - | `sistema-estudo-guitarra-v31.html` | 🟢 | [X] |

## Fase 4, Integração

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T007 | Chamar `stopWorshipPad()` em `switchMainTab(tabName)` quando `tabName !== "worship"` preservando o pad durante ações internas da Aba 3 (`RF-02`, `D-03`) | T003, T006 | - | `sistema-estudo-guitarra-v31.html` | 🟢 | [X] |

## Fase 5, Polimento

| ID | Descrição | Dependências | Paralelismo | Arquivo alvo | Confidência | Status |
|----|-----------|--------------|-------------|--------------|-------------|--------|
| T008 | Executar `node _reversa_forward/001-correcoes-specs-v30/verify-v31.mjs` confirmando 100% de aprovação (código de saída 0) e integridade bit-a-bit da `v30` (`RF-05`) | T002, T007 | - | `_reversa_forward/001-correcoes-specs-v30/verify-v31.mjs` | 🟢 | [X] |
| T009 | Registrar resumo de verificação nas notas de execução e confirmar aderência offline (`0` CDNs / `0` `fetch()`) na `v31` | T008 | - | `_reversa_forward/001-correcoes-specs-v30/actions.md` | 🟢 | [X] |

## Notas de execução

- Execução concluída em 2026-12-10: `9/9` ações executadas com sucesso.
- Suíte automatizada `node _reversa_forward/001-correcoes-specs-v30/verify-v31.mjs`: **9/9 testes aprovados** (exit code 0).
- Integridade da `v30` preservada bit-a-bit (`SHA-256: 622e6054c3811b36...`).
- Novo arquivo entregue: `sistema-estudo-guitarra-v31.html` (`SHA-256: 48ea3a693528e407...`), `0` CDNs externas, `0` `fetch()`.

## Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-to-do` | reversa |
| 2026-12-10 | Todas as 9 ações concluídas e validadas por `/reversa-coding` | reversa |
