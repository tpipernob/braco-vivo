# Relatório de Confiança — Pentatonica

> Gerado pelo **Revisor** (`reversa-reviewer` v1.1.0) em 2026-12-10 (`doc_level: essencial`, versão simplificada)
> Revisão cruzada externa: não realizada (`doc_level = essencial`)

---

## Resumo Geral

| Nível | Quantidade | Percentual |
|-------|-----------|------------|
| 🟢 CONFIRMADO | 274 | 97% |
| 🟡 INFERIDO   | 8 | 3% |
| 🔴 LACUNA     | 0 | 0% |
| **Total**     | **282** | **100%** |

**Confiança geral:** **99%** (`98,6%` — fórmula `(274 + 8 × 0,5) / 282`)

---

## Por Spec (15 arquivos em 5 units)

| Spec | 🟢 | 🟡 | 🔴 | Confiança |
|------|----|----|-----|-----------|
| `core-audio-theme/requirements.md` | 34 | 0 | 0 | 100% |
| `core-audio-theme/design.md` | 21 | 2 | 0 | 96% |
| `core-audio-theme/tasks.md` | 6 | 0 | 0 | 100% |
| `pentatonica/requirements.md` | 32 | 0 | 0 | 100% |
| `pentatonica/design.md` | 16 | 2 | 0 | 94% |
| `pentatonica/tasks.md` | 5 | 0 | 0 | 100% |
| `matrizes-caged-triades/requirements.md` | 27 | 0 | 0 | 100% |
| `matrizes-caged-triades/design.md` | 14 | 2 | 0 | 94% |
| `matrizes-caged-triades/tasks.md` | 6 | 0 | 0 | 100% |
| `worship-studio/requirements.md` | 29 | 0 | 0 | 100% |
| `worship-studio/design.md` | 18 | 2 | 0 | 95% |
| `worship-studio/tasks.md` | 6 | 0 | 0 | 100% |
| `montador-cifra/requirements.md` | 32 | 0 | 0 | 100% |
| `montador-cifra/design.md` | 21 | 0 | 0 | 100% |
| `montador-cifra/tasks.md` | 7 | 0 | 0 | 100% |

---

## Lacunas Pendentes 🔴

Nenhuma lacuna pendente (ver [`gaps.md`](./gaps.md)).

---

## Recomendações

- [ ] **`worship-studio`:** corrigir condição de corrida no `setTimeout(400ms)` de `stopWorshipPad()` (`L5835`) e desligar o Ambient Pad automaticamente em `switchMainTab()` (`L2142`).
- [ ] **`matrizes-caged-triades` e `worship-studio`:** desacoplar a exibição dos marcadores `X` de cordas abafadas do botão de mudo de áudio (`muteEnabled`), alinhando ao comportamento da Aba 4.
- [ ] **`montador-cifra`:** restaurar `topPad = 42 / 34` em `buildCfVerticalSvg()` (`L7295`) para eliminar o corte de 2–2,5 px no anel de corda solta no topo do viewBox.
- [ ] **Qualidade & Manutenção:** inicializar repositório Git, arquivar os 26 snapshots históricos (`v1`–`v29`) e adicionar testes unitários para o parser PT-BR de cifras, motor de tríades e busca de células geométricas.

---

## Histórico de Reclassificações

| De | Para | Afirmação | Evidência |
|----|------|-----------|-----------|
| 🔴 | 🟢 | Corte de 2–2,5 px no anel de corda solta em `buildCfVerticalSvg` (`v30`) | Cálculo direto em `sistema-estudo-guitarra-v30.html:7295, 7379, 7394` (`13 - 15.5 = -2.5`) |
| 🔴 / 🟡 | 🟢 | `switchMainTab()` deve desligar o Ambient Pad automaticamente ao sair da Aba 3 | Validação humana (`questions.md#pergunta-1`) |
| 🔴 / 🟡 | 🟢 | Marcadores `X` de cordas abafadas devem aparecer sempre nas Abas 2 e 3 (desacoplados do botão Mudo) | Validação humana (`questions.md#pergunta-2`) |
| 🔴 / 🟡 | 🟢 | Estilo `bass_slash` mantém foco em barras explícitas (`/X`) e tônica no baixo, sem inversões automáticas | Validação humana (`questions.md#pergunta-3`) |
