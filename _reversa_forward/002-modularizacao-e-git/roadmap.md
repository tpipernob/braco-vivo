# Roadmap: Modularização do Projeto e Versionamento com Git

> Identificador: `002-modularizacao-e-git`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/002-modularizacao-e-git/requirements.md`
> Confidência: 🟢 CONFIRMADO, 🟡 INFERIDO, 🔴 LACUNA

## 1. Resumo da abordagem

A partir da versão canônica vigente `sistema-estudo-guitarra-v31.html` (7.877 linhas, definida em `_reversa_sdd/addenda/001-correcoes-specs-v30.md`), extrairemos estilos (`src/styles/main.css`), marcação base (`index.html`) e os 5 domínios lógicos em módulos **TypeScript estrito** sob `src/core/` e `src/modules/`. O acoplamento implícito global (`HARMONIC_FIELDS`, `WORSHIP_INTERVAL_NAMES` e chamadas de `core-audio-theme` para as abas) será substituído por importações explícitas, uma camada compartilhada de teoria musical (`src/core/music-theory.ts`), um coordenador de abas tipado (`src/core/navigation.ts`) e uma ponte única e auditável de ações da interface (`src/ui/window-actions.ts`) para preservar 100% de compatibilidade com os 104 handlers inline estáticos e ~30 handlers dinâmicos. O build via **Vite + `vite-plugin-singlefile`** gerará o artefato único offline `dist/pentatonica.html` abrível por duplo clique (`file://`). Os 28 arquivos `.html` históricos (`v1`–`v31`) serão movidos intactos para `archive/`, a verificação automatizada (`Vitest` + checagem do bundle single-file + regras `W001`–`W004` e `O001`) será executada e o repositório Git será inicializado na branch `main` com `.gitignore` e commit inicial limpo.

## 2. Princípios aplicados

> Nota: `.reversa/principles.md` não está configurado neste projeto; registramos abaixo a conformidade com as decisões fundadoras de `_reversa_sdd/soul.md` e com a política de proteção de legado de `AGENTS.md`.

| Princípio | Como a feature se relaciona | Status |
|-----------|------------------------------|--------|
| D1 — Execução 100% offline em arquivo único (`_reversa_sdd/soul.md#3-decisoes-fundadoras`) | Preservado pelo modelo híbrido: build gera `dist/pentatonica.html` autocontido (`0` CDNs, `0` `fetch()`, abrível via `file://`). | respeita |
| D3 — Separação lógica em núcleo + 4 abas (`_reversa_sdd/soul.md#3-decisoes-fundadoras`) | Materializado fisicamente em `src/core/` e 4 pastas dedicadas em `src/modules/`. | respeita |
| Política de legado (`AGENTS.md` / `.reversa/reversa-config.json`) | Escritas fora das pastas do Reversa e movimentação dos 28 `.html` só ocorrem após liberação explícita do usuário em `.reversa/reversa-config.json` e confirmação da lista de arquivos movidos. | respeita |

## 3. Decisões técnicas

| ID | Decisão | Justificativa | Alternativas descartadas | Confidência |
|----|---------|----------------|--------------------------|-------------|
| D-01 | Adotar **Vite + TypeScript (`strict: true`) + `vite-plugin-singlefile`** com hook de renomeação de saída para `dist/pentatonica.html`. | Entrega dev server com HMR via `index.html`, checagem estática rigorosa (`tsc --noEmit`) e bundle único inline abrível por `file://` sem servidor HTTP; `devDependencies` ficam restritas ao tempo de build (`0` deps de runtime). | `esbuild` puro com script customizado de injeção HTML; Webpack + `html-inline-script-webpack-plugin`; ES Modules puros sem build (quebram em `file://` por CORS). | 🟢 |
| D-02 | Extrair constantes compartilhadas entre abas (`HARMONIC_FIELDS`, `WORSHIP_INTERVAL_NAMES`, `NOTES`, `NOTE_NAMES_PT`, `STRINGS`) para `src/core/music-theory.ts` e tipos de domínio para `src/core/types.ts`. | Elimina o acoplamento cruzado `worship-studio → matrizes-caged-triades` e `montador-cifra → worship-studio` (DT-05) sem duplicar tabelas harmônicas. | Manter importações transversais entre abas; duplicar tabelas em cada módulo. | 🟢 |
| D-03 | Quebrar a dependência circular `core-audio-theme ↔ abas` usando um coordenador/registro tipado em `src/core/navigation.ts` e callbacks de mute por aba em `src/core/audio.ts`. | No legado, `switchMainTab()` e `isAudioMuted()` acessam variáveis globais `state`, `mcState`, `wsState`, `cfState` e funções `stopWorshipPad`/`refresh*`. Com registro explícito na inicialização (`src/main.ts`), o grafo de dependências torna-se um DAG estrito (acíclico). | Importar os 4 módulos diretamente dentro de `core-audio-theme` (manteria ciclo); manter variáveis em `globalThis`. | 🟢 |
| D-04 | Isolar a exposição dos handlers de eventos inline em uma única ponte tipada `src/ui/window-actions.ts` (`Window` tipado), mantendo todo estado mutável encapsulado nos módulos. | `v31` possui 104 atributos `onclick`/`oninput` estáticos no HTML + ~30 handlers gerados em template strings. Uma ponte tipada garante 100% de paridade funcional e zero regressões nesta entrega, deixando eventual migração para `addEventListener` desacoplada para evolução futura. | Reescrever todos os ~134 handlers HTML/template nesta mesma entrega (alto risco de botão quebrado sem ganho funcional imediato). | 🟢 |
| D-05 | Adotar **Vitest** (com ambiente Node/jsdom ou DOM leve) + teste de integridade do artefato `dist/pentatonica.html` cobrindo as 4 abas e todos os itens de vigilância (`W001`–`W004` e `O001`). | Executa testes TypeScript nativamente sobre os módulos `src/` sem transpilação manual, roda em poucos segundos e permite validar tanto funções puras/controladores quanto o HTML final empacotado. | Manter apenas `node:test` + `vm` sobre o bundle final (não testaria módulos TS isoladamente); Playwright/Cypress pesado (excesso de infraestrutura offline). | 🟢 |
| D-06 | Preservar `v31` como base exata da extração e mover todos os 28 arquivos `sistema-estudo-*.html` da raiz para `archive/` verificando SHA-256 antes/depois, versionando `archive/` no Git. | Atende integralmente `RN-04` / `RF-03` sem perda de histórico e limpa a raiz do repositório. | Deletar snapshots antigos; ignorar `archive/` no `.gitignore`. | 🟢 |
| D-07 | Inicializar Git local na branch `main` (`git init -b main`), versionar `src/`, `tests/`, `archive/`, `index.html`, `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`, `README.md`, `_reversa_sdd/`, `_reversa_forward/`, `_reversa_docs/`, `.reversa/` (exceto `config.user.toml`) e ignorar `node_modules/`, `.DS_Store`, `.reversa/config.user.toml`, logs/temporários. Decisão sobre `dist/`: manter `dist/` ignorado no `.gitignore` ou versionado — adotar **`dist/` ignorado no `.gitignore`** (regenerável deterministicamente via `npm run build`), mantendo `archive/sistema-estudo-guitarra-v31.html` versionado como snapshot canônico. | Prática padrão em repositórios TypeScript/Vite: evita diffs gigantes de bundle minificado a cada commit, enquanto `npm run build` gera `dist/pentatonica.html` localmente em < 2s. | Versionar `dist/pentatonica.html` em todo commit (polui histórico de diffs). | 🟡 |

## 4. Premissas

> Zero marcadores `[DÚVIDA]` pendentes em `requirements.md`. Premissas operacionais registradas abaixo:

| Premissa | Origem (`requirements.md` seção) | Risco se errada |
|----------|----------------------------------|-----------------|
| `dist/` é tratado como artefato de build regenerável (ignorado no `.gitignore`), enquanto `npm run build` o gera localmente pronto para duplo clique. | `RF-02`, `RF-04` (não especificou se `dist/pentatonica.html` deveria ser commitado ou ignorado). | Baixo — se Tiago preferir versionar `dist/pentatonica.html` no Git para compartilhar direto via repositório, basta remover `dist/` do `.gitignore`. |
| A primeira execução de `npm install` durante `/reversa-coding` terá acesso temporário à rede para instalar `devDependencies` (`vite`, `typescript`, `vite-plugin-singlefile`, `vitest`, `jsdom`); o runtime final (`dist/pentatonica.html`) permanece 100% offline. | `RF-02`, RNF Portabilidade / Offline. | Médio — sem acesso de rede para `npm install`, não será possível baixar Vite/TypeScript. |

## 5. Delta arquitetural

| Componente | Arquivo de origem no legado | Tipo de mudança | Resumo |
|------------|------------------------------|-----------------|--------|
| Monólito raiz (`sistema-estudo-guitarra-v31.html` + 27 snapshots) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` e `_reversa_sdd/addenda/001-correcoes-specs-v30.md` | componente-extinto (movido para `archive/`) | Os 28 arquivos HTML saem da raiz para `archive/` e deixam de ser o código-fonte ativo de edição. |
| Camada de Entrada e Estilos (`index.html`, `src/styles/main.css`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (`L10–L2095`) | componente-novo | CSS3 extraído para `src/styles/main.css` e estrutura HTML5 das 4 views extraída para `index.html`, carregando `src/main.ts`. |
| `core-audio-theme` → `src/core/*` | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (`L2097–L2370`, `L7831–L7875`) | regra-alterada | Decomposto em `types.ts`, `music-theory.ts`, `theme.ts`, `audio.ts`, `fretboard-svg.ts`, `tab-format.ts`, `navigation.ts` sem ciclos de importação. |
| `pentatonica` → `src/modules/pentatonica/*` | `_reversa_sdd/code-analysis.md#modulo-2-pentatonica` | regra-alterada | Dados (`data.ts`), motor geométrico/CAGED (`engine.ts`) e UI/prática (`index.ts`) tipados em TS com estado encapsulado. |
| `matrizes-caged-triades` → `src/modules/matrizes-caged-triades/*` | `_reversa_sdd/code-analysis.md#modulo-3-matrizes-caged-triades` | regra-alterada | Dados (`data.ts`), motor de matrizes/tríades/voice-leading (`engine.ts`) e UI/sequenciador (`index.ts`) tipados; `HARMONIC_FIELDS` movido para `src/core/music-theory.ts`; preservados `W002`/`W003`. |
| `worship-studio` → `src/modules/worship-studio/*` | `_reversa_sdd/code-analysis.md#modulo-4-worship-studio` | regra-alterada | Dados (`data.ts`), Ambient Pad com captura local `nodesToStop` (`pad.ts`), motor/pivôs/A-B (`engine.ts`) e UI (`index.ts`) tipados; `WORSHIP_INTERVAL_NAMES` movido para `src/core/music-theory.ts`; preservados `W001`, `W003` e `O001`. |
| `montador-cifra` → `src/modules/montador-cifra/*` | `_reversa_sdd/code-analysis.md#modulo-5-montador-cifra` | regra-alterada | Dados/60 templates (`data.ts`), parser PT-BR e motor CAGED/slash (`parser.ts`, `engine.ts`) e UI (`index.ts`) tipados; preservado `W004` (`topPad = 42/34`). |
| Ponte UI & Bootstrap (`src/ui/window-actions.ts`, `src/main.ts`) | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` | componente-novo | Registra callbacks de aba/mute no core, expõe API tipada de ações inline no `window` e executa bootstrap `initApp()`. |
| Pipeline de Build & Testes (`vite.config.ts`, `tsconfig.json`, `package.json`, `tests/*`) | `_reversa_sdd/dependencies.md#3-dependencias-de-desenvolvimento-ferramental` | componente-novo | Empacota `dist/pentatonica.html` offline via `vite-plugin-singlefile`, valida tipos com `tsc --noEmit` e roda suíte Vitest. |
| Controle de Versão & Docs (`.git/`, `.gitignore`, `README.md`, `archive/`) | `_reversa_sdd/inventory.md#2-estrutura-de-diretorios` | componente-novo | Inicializa Git na branch `main` com `.gitignore`, `README.md` e os 28 snapshots históricos versionados em `archive/`. |

### Estrutura de Diretórios Alvo

```text
Pentatonica/
├── .git/                             # Repositório Git (branch main)
├── .gitignore                        # Ignora node_modules/, dist/, .DS_Store, .reversa/config.user.toml
├── README.md                         # Documentação de arquitetura, scripts e fluxo Git
├── package.json                      # Scripts: dev, build, typecheck, test, check
├── tsconfig.json                     # TypeScript strict (noEmit: true, target ES2020, DOM)
├── vite.config.ts                    # Vite + vite-plugin-singlefile → dist/pentatonica.html
├── index.html                        # Markup das 4 abas + entrypoint src/main.ts
├── src/
│   ├── main.ts                       # Bootstrap, registro de abas/mute e initApp()
│   ├── styles/
│   │   └── main.css                  # CSS3 extraído de v31 (temas dark/light + layout)
│   ├── core/
│   │   ├── types.ts                  # Interfaces compartilhadas (StringDef, NoteEvent, TabId, etc.)
│   │   ├── music-theory.ts           # NOTES, NOTE_NAMES_PT, STRINGS, MAX_FRET, HARMONIC_FIELDS, WORSHIP_INTERVAL_NAMES
│   │   ├── theme.ts                  # Tema claro/escuro + localStorage["pentatonica_theme"]
│   │   ├── audio.ts                  # Web Audio API (playMidiNote, stopAudio, registro de mute por aba)
│   │   ├── fretboard-svg.ts          # buildFretboardBase, helpers SVG compartilhados
│   │   ├── tab-format.ts             # formatTabLine
│   │   └── navigation.ts             # switchMainTab + hooks de saída/entrada de aba (ex.: O001 stopWorshipPad)
│   ├── ui/
│   │   └── window-actions.ts         # Registro único e tipado das ações chamadas por onclick/oninput
│   └── modules/
│       ├── pentatonica/              # data.ts, engine.ts, index.ts
│       ├── matrizes-caged-triades/   # data.ts, engine.ts, index.ts
│       ├── worship-studio/           # data.ts, pad.ts, engine.ts, index.ts
│       └── montador-cifra/           # data.ts, parser.ts, engine.ts, index.ts
├── tests/
│   ├── regression-v31.test.ts        # Regras vigiadas W001–W004 e O001 nos módulos TS
│   ├── theory-and-parser.test.ts     # Parser PT-BR de cifras, relativas, tríades, pivôs e voice-leading
│   └── singlefile-bundle.test.ts     # Valida dist/pentatonica.html (offline, 0 CDNs, 0 fetch, execução completa)
├── archive/                          # 28 snapshots históricos v1–v31 intactos e versionados
├── dist/                             # Saída de build (ignorado no Git): dist/pentatonica.html
├── _reversa_sdd/                     # Artefatos da extração reversa (intactos)
├── _reversa_forward/                 # Artefatos do ciclo forward
└── _reversa_docs/                    # Mini-site visual offline
```

## 6. Delta no modelo de dados

- Resumo das mudanças: Nenhuma alteração de esquema persistido (`localStorage["pentatonica_theme"]` permanece inalterado). O modelo conceitual em memória ganha tipagem estática em TypeScript (`src/core/types.ts` e tipos locais por módulo), as tabelas transversais `HARMONIC_FIELDS` e `WORSHIP_INTERVAL_NAMES` sobem para `src/core/music-theory.ts` e o estado de cada aba (`state`, `mcState`, `wsState`, `cfState`) passa de variáveis globais implícitas para estado encapsulado de módulo com getters/setters tipados.
- Detalhe completo em: `_reversa_forward/002-modularizacao-e-git/data-delta.md`

## 7. Delta de contratos externos

Nenhum contrato externo (HTTP, fila, gRPC, GraphQL ou API remota) é afetado — o projeto permanece 100% client-side offline. Diretório `interfaces/` omitido conforme diretriz do `/reversa-plan`.

## 8. Plano de migração

1. **Pré-requisito de política (ação manual do usuário):** Antes de executar `/reversa-coding`, atualizar `.reversa/reversa-config.json` para permitir criação dos novos arquivos do projeto e movimentação dos 28 `.html` da raiz para `archive/` (ex.: `"allowedPaths": []` ou lista explícita de globs documentada em `onboarding.md`).
2. **Inicialização da toolchain:** Criar `package.json`, `tsconfig.json`, `vite.config.ts` e instalar `devDependencies` (`vite`, `typescript`, `vite-plugin-singlefile`, `vitest`, `jsdom`).
3. **Extração estruturada a partir de `sistema-estudo-guitarra-v31.html`:** Extrair CSS → `src/styles/main.css`, HTML → `index.html` e cada um dos 5 módulos JS → `src/core/` e `src/modules/*/` com tipagem estrita (`tsc --noEmit` = 0 erros) e ponte `src/ui/window-actions.ts`.
4. **Build e verificação completa:** Executar `npm run typecheck`, `npm run build` (gerando `dist/pentatonica.html`) e `npm test` (validando módulos TS + bundle final offline + regras `W001`–`W004` e `O001`).
5. **Arquivamento íntegro dos 28 snapshots:** Calcular SHA-256 dos 28 arquivos `sistema-estudo-*.html` na raiz, movê-los para `archive/` (após confirmação explícita) e validar que todos os 28 hashes coincidem e nenhum `.html` legado restou na raiz.
6. **Documentação e inicialização do Git:** Criar `README.md` e `.gitignore`, executar `git init -b main`, verificar `git status` (nenhum arquivo pessoal/temporário rastreado) e registrar o commit inicial limpo.

## 9. Riscos e mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|-------|---------|---------------|-----------|
| Handler inline (`onclick`/`oninput`) no HTML ou template string chamar função não registrada em `window` após conversão para ES Modules. | alto | médio | Extrair automaticamente a lista completa de funções referenciadas em `onclick`/`oninput`/`onchange` de `v31` e cruzar 1:1 com a interface `PentatonicaWindowApi` em `src/ui/window-actions.ts` + teste automatizado que verifica a presença de todas as funções no runtime do bundle. |
| Incompatibilidade de `<script type="module">` inline em abertura via `file://` em algum navegador específico. | alto | baixo | Validar que `dist/pentatonica.html` não possui nenhum atributo `src=` externo nem `crossorigin` que dispare CORS local; se necessário, configurar output inline sem atributo CORS (`vite-plugin-singlefile` `removeViteModuleLoader` / inline IIFE) e validar execução em runtime. |
| Erro de tipagem ou conversão acidental de lógica musical durante a migração das ~5.780 linhas de JS para TS. | alto | médio | Extrair preservando fielmente todos os algoritmos e constantes da `v31`, ativar `tsc --noEmit` com `strict: true` e rodar testes de paridade comparando saídas dos algoritmos (parser de cifras, tríades, células geométricas, CAGED, Ambient Pad) contra a `v31`. |
| Bloqueio de escrita por `.reversa/reversa-config.json` restrito apenas a `sistema-estudo-guitarra-v31.html`. | médio | alto | Documentar claramente o JSON exato em `onboarding.md` e solicitar ajuste manual ao usuário antes do início do `/reversa-coding`. |
| Commit inicial incluir arquivos indesejados (`.DS_Store`, `node_modules/`, `.reversa/config.user.toml`). | médio | baixo | Criar e validar `.gitignore` antes de `git add` e inspecionar `git status --ignored` / `git diff --cached --stat` antes do commit. |

## 10. Critério de pronto

- [ ] Todas as ações do `actions.md` marcadas `[X]`
- [ ] `npm run typecheck` (`tsc --noEmit`) concluído com 0 erros
- [ ] `npm run build` gera `dist/pentatonica.html` autocontido (`0` `<script src="http...">`, `0` `<link href="http...">`, `0` `fetch()`, `0` links externos)
- [ ] `npm test` (suíte Vitest + validação do bundle single-file + `W001`–`W004` e `O001`) passa 100% com exit code `0`
- [ ] Todos os 28 arquivos históricos (`v1`–`v31`) movidos para `archive/` com SHA-256 verificado e raiz limpa
- [ ] Repositório Git inicializado na branch `main` com `.gitignore`, `README.md` e commit inicial limpo (`git status` limpo)
- [ ] `legacy-impact.md` e `regression-watch.md` gerados em `_reversa_forward/002-modularizacao-e-git/`

## 11. Histórico de alterações

| Data | Alteração | Autor |
|------|-----------|-------|
| 2026-12-10 | Versão inicial gerada por `/reversa-plan` | reversa |
