# Perguntas para Validação — Pentatonica

> Gerado pelo **Revisor** (`reversa-reviewer` v1.1.0) em 2026-12-10 (`doc_level: essencial`)
> Todas as 3 perguntas foram respondidas por Tiago no chat e incorporadas às specs.

---

## Pergunta 1

**Contexto:** Módulos `core-audio-theme` (`switchMainTab`, `L2142`) e `worship-studio` (`startWorshipPad`, `L5851`)
**Spec afetada:** [`_reversa_sdd/core-audio-theme/design.md`](./core-audio-theme/design.md), [`_reversa_sdd/worship-studio/design.md`](./worship-studio/design.md)
**Pergunta:** Ao trocar da Aba 3 (Worship Studio) para outra aba (Pentatônica, Matrizes ou Cifra), o Ambient Pad contínuo deve **permanecer tocando** (para praticar escalas/acordes sobre o pad) ou deve ser **desligado automaticamente**?
**Impacto:** Define se `switchMainTab()` preserva o comportamento atual (regra intencional 🟢) ou se passa a chamar `stopWorshipPad()` ao sair da Aba 3.

✅ Respondida
**Resposta:** Opção 2 — Desligar o Ambient Pad automaticamente ao sair da Aba 3 (`switchMainTab()` deve encerrar o pad; o comportamento atual no legado é efeito colateral indesejado).

---

## Pergunta 2

**Contexto:** Módulos `matrizes-caged-triades` (`L4363`, `L4620`) e `worship-studio` (`L6124`) vs. `montador-cifra` (`L7341`)
**Spec afetada:** [`_reversa_sdd/matrizes-caged-triades/tasks.md`](./matrizes-caged-triades/tasks.md), [`_reversa_sdd/worship-studio/tasks.md`](./worship-studio/tasks.md)
**Pergunta:** Nas Abas 2 e 3, os marcadores `X` de cordas abafadas só aparecem quando o mudo de áudio (`muteEnabled`) está ligado, enquanto na Aba 4 os `X` aparecem sempre. Qual deve ser o comportamento oficial na spec: **sempre mostrar os `X`** (desacoplado do áudio, como na Aba 4) ou manter o acoplamento atual?
**Impacto:** Define se a reimplementação desacopla `audioMuted` da renderização dos marcadores `X` nas Abas 2 e 3.

✅ Respondida
**Resposta:** Opção 1 — Sempre exibir os marcadores `X` nas cordas abafadas (desacoplado do botão Mudo, igual à Aba 4).

---

## Pergunta 3

**Contexto:** Módulo `montador-cifra` — estilo `"bass_slash"` (`CIFRA_STYLES`, `L6881`; `getEffectiveStyleQuality`, `L7160`; `buildAccurateChordVoicing`, `L7194`)
**Spec afetada:** [`_reversa_sdd/montador-cifra/requirements.md`](./montador-cifra/requirements.md), [`_reversa_sdd/montador-cifra/tasks.md`](./montador-cifra/tasks.md)
**Pergunta:** O estilo "Baixo em Evidência (Inversões)" (`bass_slash`) atualmente só aplica baixo invertido quando a cifra já traz barra explícita (ex.: `D/F#`), comportando-se igual ao "CAGED Clássico" nos demais acordes. Ele deve continuar assim (focado em destacar a nota mais grave / barras explícitas) ou deveria gerar inversões automáticas mesmo em cifras sem barra?
**Impacto:** Define se `bass_slash` é um estilo com lógica própria de inversão automática ou um preset focado na condução de baixo explícita.

✅ Respondida
**Resposta:** Opção 1 — Manter o comportamento atual (respeitar barras explícitas como `D/F#` e tônica no baixo, sem gerar inversões automáticas quando não houver barra).
