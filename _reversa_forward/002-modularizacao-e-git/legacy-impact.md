# Legacy Impact: Modularização do Projeto e Versionamento com Git

> Identificador: `002-modularizacao-e-git`
> Data: `2026-12-10`
> Cenário: `legado` (âncora: `_reversa_sdd/architecture.md` + `_reversa_sdd/domain.md` + adendo vigente `_reversa_sdd/addenda/001-correcoes-specs-v30.md`)
> Política de edição do legado no momento da execução: `allowLegacyEdits: true`, `allowedPaths: []` (liberação irrestrita do projeto definida pelo usuário em `.reversa/reversa-config.json`).

## 1. Mapa de Arquivos Afetados

| Arquivo afetado | Componente | Tipo | Severidade | Justificativa |
|---|---|---|---|---|
| `sistema-estudo-*.html` (28 arquivos) → `archive/` | Monólito raiz (`_reversa_sdd/inventory.md#2-estrutura-de-diretorios`) | `componente-extinto` (arquivado) | HIGH | Todos os 28 snapshots históricos (`v1`–`v31`) saíram da raiz para `archive/` preservando SHA-256 bit-a-bit e permanecendo versionados no Git (`RF-03`, `RN-04`). |
| `index.html`, `src/styles/main.css` | Camada de Apresentação & Views (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural`) | `componente-novo` | MEDIUM | Separação física de CSS3 (`L10–L1240` da `v31`) e markup HTML5 das 4 abas (`L1242–L2095` da `v31`), carregando `src/main.ts`. |
| `src/core/{types,music-theory,theme,audio,fretboard-svg,tab-format,navigation}.ts` | `core-audio-theme` | `regra-alterada` | HIGH | Decomposição tipada do núcleo; promoção de `HARMONIC_FIELDS` e `WORSHIP_INTERVAL_NAMES` para `music-theory.ts` e quebra de dependência circular core ↔ abas via `registerMainTab()` (`DT-05`). |
| `src/modules/pentatonica/{data,engine,index}.ts` | `pentatonica` | `regra-alterada` | MEDIUM | Extração tipada em TypeScript estrito com estado `state` encapsulado e zero globais implícitas (`RF-01`). |
| `src/modules/matrizes-caged-triades/{data,engine,index}.ts` | `matrizes-caged-triades` | `regra-alterada` | MEDIUM | Extração tipada com estado `mcState` encapsulado, reutilizando `HARMONIC_FIELDS` do núcleo e preservando `W002`/`W003`. |
| `src/modules/worship-studio/{data,pad,engine,index}.ts` | `worship-studio` | `regra-alterada` | MEDIUM | Extração tipada com motor dedicado `pad.ts` preservando captura local `nodesToStop` (`W001`), `X` permanente (`W003`) e hook `onLeave` (`O001`). |
| `src/modules/montador-cifra/{data,parser,index}.ts` | `montador-cifra` | `regra-alterada` | MEDIUM | Extração tipada do parser PT-BR, 60 templates CAGED, slash-bass e `buildCfVerticalSvg()` preservando `W004` (`topPad = 42/34`). |
| `src/ui/window-actions.ts`, `src/main.ts` | Ponte UI & Bootstrap | `componente-novo` | MEDIUM | Registro único e tipado das 81 funções acionadas por handlers inline (`onclick`/`oninput`) e inicialização segura via `DOMContentLoaded`. |
| `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `dist/pentatonica.html` | Build & Toolchain (`_reversa_sdd/dependencies.md#3-dependencias-de-desenvolvimento-ferramental`) | `componente-novo` | HIGH | Pipeline Vite + TypeScript `strict` + `vite-plugin-singlefile` gerando artefato único offline `dist/pentatonica.html` (`RF-02`, `RN-05`). |
| `tests/{regression-v31,theory-and-parser,singlefile-bundle}.test.ts`, `tests/node-env.d.ts` | Suíte de Testes (`DT-06`) | `componente-novo` | MEDIUM | Cobertura automatizada (Vitest + JSDOM, 14/14 testes) para algoritmos musicais, regras `W001`–`W004`/`O001` e execução real do bundle `dist/pentatonica.html`. |
| `.git/`, `.gitignore`, `README.md` | Controle de Versão & Documentação | `componente-novo` | HIGH | Repositório Git inicializado na branch `main` com `.gitignore`, `README.md` e commit inicial limpo (`RF-04`, `RF-06`). |

## 2. Diff Conceitual por Componente

- **`core-audio-theme`:** Deixou de acessar diretamente variáveis globais das 4 abas (`state`, `mcState`, `wsState`, `cfState`, `stopWorshipPad`, `refresh*`). Passou a operar por inversão de controle (`registerMainTab` com `onEnter`, `onLeave` e `isMuted`), tornando o grafo de imports um DAG acíclico.
- **Módulos das 4 abas (`pentatonica`, `matrizes-caged-triades`, `worship-studio`, `montador-cifra`):** Separados em arquivos físicos de dados (`data.ts`), motor (`engine.ts` / `parser.ts` / `pad.ts`) e controlador/UI (`index.ts`), com checagem estática TypeScript (`strict: true`). O acoplamento cruzado entre abas (`worship-studio → HARMONIC_FIELDS` e `montador-cifra → WORSHIP_INTERVAL_NAMES`) foi eliminado com a promoção dessas tabelas para `src/core/music-theory.ts`.
- **Distribuição & Build:** O modelo deixa de ser edição direta em um HTML monolítico e passa a ser **híbrido**: desenvolvimento modular em `src/` + empacotamento via `npm run build` gerando `dist/pentatonica.html` 100% offline e abrível via `file://`.
- **Histórico & Versionamento:** Os 28 snapshots manuais (`v1`–`v31`) foram preservados intactos em `archive/` sob controle de versão Git na branch `main`, resolvendo definitivamente `DT-01`, `DT-05` e `DT-06`.

## 3. Preservadas

Todas as regras musicais, visuais e sonoras 🟢 de `_reversa_sdd/domain.md` e do adendo `_reversa_sdd/addenda/001-correcoes-specs-v30.md` permanecem integralmente preservadas:
- **Execução 100% offline em arquivo único** (Decisão D1 de `_reversa_sdd/soul.md`, agora materializada via `dist/pentatonica.html`).
- **Persistência de tema** em `localStorage["pentatonica_theme"]` com fallback `"dark"` em `try/catch`.
- **Teoria musical e motores das 4 abas:** relativas maior/menor (`(minorRoot + 3) % 12`), 5 shapes CAGED e 7 células geométricas na Aba 1; 5 matrizes de 4 casas e 3 inversões de tríades (fechadas e *spread*) com voice-leading na Aba 2; 5 categorias Worship, detecção de dedos pivô, comparador A/B e Ambient Pad na Aba 3; parser PT-BR com filtro `PT_STOPWORDS`, 60 templates CAGED, adaptação por estilo e injeção de slash-bass na Aba 4.
- **Regras vigiadas da feature `001` (`W001`–`W004` e `O001`):** captura local `nodesToStop` em `stopWorshipPad()`, desligamento automático do Ambient Pad ao sair da Aba 3 preservando-o em `stopAudio()` interno, marcadores `X` permanentes nas Abas 2 (inclusive Matriz Base) e 3, e `topPad = 42/34` / `bottomPad = 30/26` na Aba 4.

## 4. Modificadas

- **Estrutura de código-fonte (`_reversa_sdd/architecture.md#1-visao-geral-arquitetural` e `DT-01`):** substituída de arquivo único monolítico (`sistema-estudo-guitarra-v31.html`) para arquitetura modular em TypeScript (`src/`) com artefato único gerado por build (`dist/pentatonica.html`).
- **Acoplamento interno (`_reversa_sdd/architecture.md#4-dividas-tecnicas-identificadas` — `DT-05`):** acoplamento implícito global eliminado; `HARMONIC_FIELDS` e `WORSHIP_INTERVAL_NAMES` centralizados em `src/core/music-theory.ts` e navegação desacoplada via `registerMainTab()`.
- **Ferramental de desenvolvimento e testes (`_reversa_sdd/dependencies.md#3-dependencias-de-desenvolvimento-ferramental` e `DT-06`):** introduzidos Vite, TypeScript (`strict`), `vite-plugin-singlefile` e Vitest (`devDependencies` apenas; `0` dependências de runtime).
- **Organização da raiz e controle de versão (`_reversa_sdd/inventory.md#2-estrutura-de-diretorios`):** os 28 HTMLs históricos foram movidos para `archive/` e o projeto passou a ser versionado no Git na branch `main`.
