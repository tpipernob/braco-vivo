# Plano de Exploração — Pentatonica

> Criado pelo Reversa em 2026-12-10
> Marque cada tarefa com ✅ quando concluída.
> Você pode editar este plano antes de iniciar: adicione, remova ou reordene tarefas conforme necessário.

---

## Fase 1: Reconhecimento 🔍

- [x] ✅ **Scout** — Mapeamento de estrutura de pastas e tecnologias
- [x] ✅ **Scout** — Análise de dependências e gerenciadores de pacotes
- [x] ✅ **Scout** — Identificação de entry points, CI/CD e configurações

## Decisão de organização das specs 🗂️

> Entre o Scout e o Arqueólogo, o Reversa pergunta como você quer organizar as specs (por módulo, caso de uso, endpoint, híbrida, por features ou customizada). A escolha fica persistida em `.reversa/config.toml` na seção `[specs]` e não será reperguntada em execuções futuras. Para reapresentar o menu, remova manualmente a seção.

## Alma do projeto (opcional) 🫀

> Logo após o Scout e a decisão de organização, o Reversa oferece rodar o `/reversa-extract-soul`, que gera `soul.md` com propósito, entidades centrais e decisões fundadoras. É leve, não substitui o Arqueólogo e não precisa ser marcado neste plano.

## Fase 2: Escavação 🏗️

- [x] ✅ **Arqueólogo** — Análise do módulo `core-audio-theme`
- [x] ✅ **Arqueólogo** — Análise do módulo `pentatonica`
- [x] ✅ **Arqueólogo** — Análise do módulo `matrizes-caged-triades`
- [x] ✅ **Arqueólogo** — Análise do módulo `worship-studio`
- [x] ✅ **Arqueólogo** — Análise do módulo `montador-cifra`

## Fase 3: Interpretação 🧠

- [x] ✅ **Detetive** — Arqueologia Git e ADRs retroativos
- [x] ✅ **Detetive** — Regras de negócio implícitas e máquinas de estado
- [x] ✅ **Detetive** — Matriz de permissões (RBAC/ACL)
- [x] ✅ **Arquiteto** — Diagramas C4 (Contexto, Containers, Componentes)
- [x] ✅ **Arquiteto** — ERD completo e integrações externas
- [x] ✅ **Arquiteto** — Spec Impact Matrix

## Fase 4: Geração 📝

- [x] ✅ **Redator** — Specs SDD por componente
- [x] ✅ **Redator** — OpenAPI (não aplicável — sem API HTTP / `doc_level: essencial`)
- [x] ✅ **Redator** — User Stories (pulado — `doc_level: essencial`)
- [x] ✅ **Redator** — Code/Spec Matrix (pulado — `doc_level: essencial`)

## Fase 5: Revisão ✅

- [x] ✅ **Revisor** — Revisão cruzada de specs (pulado Codex por `doc_level: essencial`; revisão interna concluída)
- [x] ✅ **Revisor** — Resolução de lacunas com o usuário (3/3 respondidas)
- [x] ✅ **Revisor** — Relatório de confiança final (99% — 0 lacunas)

---

## Agentes Independentes

> Execute estes agentes quando os recursos estiverem disponíveis — podem rodar em qualquer fase.

- [ ] **Visor** — Análise de interface via screenshots
- [ ] **Data Master** — Análise completa do banco de dados
- [ ] **Design System** — Extração de tokens de design

---

## Próximo passo

Após o Time de Descoberta concluir e o `_reversa_sdd/` estar populado, você pode disparar um dos fluxos seguintes:

- `/reversa-migrate`: orquestrador do **Time de Migração** (Paradigm Advisor → Curator → Strategist → Designer → Screen Translator → Inspector). Gera as specs do sistema novo. Saída em `_reversa_sdd/migration/` e `_reversa_sdd/screens/`.
- `/reversa-reconstructor`: gera plano bottom-up para reimplementar o software a partir das specs do legado (uma tarefa por sessão).
