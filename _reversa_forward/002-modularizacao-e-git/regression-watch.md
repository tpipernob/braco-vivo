# Regression Watch: Modularização do Projeto e Versionamento com Git

> Identificador: `002-modularizacao-e-git`
> Data: `2026-12-10`

## Regras sob vigilância

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|---|---|---|---|---|
| W001 | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | O código-fonte ativo reside em módulos TypeScript estrito sob `src/` (`core/`, `modules/`, `ui/`, `styles/`) sem erros em `tsc --noEmit`. | presença | Código de produção voltar a ser editado em monólito HTML na raiz ou `npm run typecheck` falhar. |
| W002 | `_reversa_sdd/soul.md#3-decisoes-fundadoras` (D1) e `_reversa_sdd/dependencies.md#1-gerenciador-de-pacotes-e-dependencias-externas` | `npm run build` gera `dist/pentatonica.html` autocontido com CSS/JS inline, `0` `<script src=...>`, `0` `<link href="http...">` e `0` `fetch()`, inicializando as 4 abas offline via `file://`. | presença | `dist/pentatonica.html` depender de CDN/arquivos externos ou falhar ao abrir via `file://`. |
| W003 | `_reversa_sdd/architecture.md#4-dividas-tecnicas-identificadas` (DT-05) | Não existe importação cruzada direta entre abas (`src/modules/A` → `src/modules/B`) nem ciclo `src/core/` → `src/modules/`; tabelas compartilhadas vivem em `src/core/music-theory.ts`. | ausência | Qualquer import de `src/modules/` dentro de `src/core/` ou entre módulos irmãos em `src/modules/`. |
| W004 | `_reversa_sdd/inventory.md#2-estrutura-de-diretorios` | Os 28 snapshots históricos (`v1`–`v31`) permanecem íntegros em `archive/` e nenhum `sistema-estudo-*.html` volta a ficar solto na raiz. | presença | Arquivo `sistema-estudo-*.html` solto na raiz ou contagem em `archive/` diferente de 28. |
| W005 | `_reversa_sdd/inventory.md#5-pontos-de-entrada-infraestrutura-e-testes` | Repositório Git ativo na branch `main` ignorando `.DS_Store`, `node_modules/`, `dist/` e `.reversa/config.user.toml`. | presença | `git status` expor `.DS_Store`, `node_modules/` ou `.reversa/config.user.toml` como rastreáveis. |
| W006 | `_reversa_sdd/addenda/001-correcoes-specs-v30.md` | Todas as 4 regras vigiadas da feature `001` (`W001`–`W004` e `O001`) continuam cobertas e aprovadas por `npm test` (`tests/regression-v31.test.ts`). | presença | Falha em qualquer teste de `tests/regression-v31.test.ts` ou remoção da cobertura. |

## Observações

- **O001** *(origem: premissa operacional `D-07` em `roadmap.md` — 🟡)*: `dist/` está listado no `.gitignore` como artefato regenerável via `npm run build`. Caso o usuário opte no futuro por distribuir `dist/pentatonica.html` diretamente via Git, basta remover `dist/` do `.gitignore`.

## Histórico de re-extrações

*(Vazio — será preenchido automaticamente quando `/reversa` for reexecutado sobre o projeto.)*

## Arquivadas

*(Nenhuma regra arquivada.)*
