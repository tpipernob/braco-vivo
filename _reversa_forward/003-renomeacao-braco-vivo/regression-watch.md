# Regression Watch: Verificação e Efetivação da Renomeação para Braço Vivo

> Identificador: `003-renomeacao-braco-vivo`
> Data: `2026-12-10`

## Watch Principal (Regras 🟢 modificadas)

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|---|---|---|---|---|
| W001 | `_reversa_sdd/domain.md#2-regras-de-negocio-implicitas` (`RN-03`) | Persistência do tema grava em `localStorage["braco_vivo_theme"]`, lê fallback de `localStorage["pentatonica_theme"]` quando ausente e degrada silenciosamente para `"dark"` quando vazio ou bloqueado. | presença | Código volta a gravar em `pentatonica_theme`, remove fallback de leitura ou lança exceção sem `try/catch` em `src/core/theme.ts`. |
| W002 | `_reversa_sdd/soul.md#1-proposito`, `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | Superfície pública (`index.html`, `dist/braco-vivo.html`, `package.json`, `README.md`, `.reversa/`, `_reversa_docs/`) exibe identidade **Braço Vivo — Estúdio Interativo de Guitarra** (`braco-vivo`) e expõe `window.__BRACO_VIVO_API__`. | redação | Reaparecimento de `Estúdio de Guitarra — Pentatônica, Matrizes CAGED`, `name: "pentatonica"`, `__PENTATONICA_API__` ou título `\| Pentatonica` no mini-site. |
| W003 | `_reversa_sdd/addenda/002-modularizacao-e-git.md#impacto-por-artefato-da-extracao` (`RN-05`) | O comando de build gera exclusivamente `dist/braco-vivo.html` autocontido (`0` CDNs externas, `0` `fetch()`) e não gera `dist/pentatonica.html`. | presença / ausência | Build passa a gerar `dist/pentatonica.html`, deixa de gerar `dist/braco-vivo.html` ou introduz dependência externa de rede. |
| W004 | `_reversa_sdd/code-analysis.md#modulo-2-pentatonica`, `_reversa_sdd/addenda/002-modularizacao-e-git.md#resumo-da-entrega` | Identificador de domínio `pentatonica` permanece intacto em `src/modules/pentatonica/` e `_reversa_docs/features/pentatonica.html`, e os 28 snapshots históricos em `archive/` permanecem íntegros. | presença | Renomeação indevida do módulo da Aba 1, quebra de link para `features/pentatonica.html` ou contagem diferente de 28 arquivos `.html` em `archive/`. |

## Observações

- Nenhuma regra originalmente 🟡 ou 🔴 foi modificada nesta entrega; as regras vigiadas anteriores (`W001`–`W006` e `O001` das entregas `001` e `002`) permanecem cobertas pelas suítes `tests/regression-v31.test.ts` e `tests/singlefile-bundle.test.ts`.

## Histórico de re-extrações

<!-- Preenchido automaticamente pelo agente reverso quando /reversa rodar novamente. -->

## Arquivadas

<!-- Watch items arquivados após validação sustentada em re-extrações futuras. -->
