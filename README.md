# Braço Vivo — Estúdio Interativo de Guitarra

Aplicação interativa **100% offline** para estudo de guitarra (Escala Pentatônica & Células Geométricas, Matrizes CAGED & Tríades, Worship Studio com Ambient Pad e Montador de Cifra PT-BR), organizada em módulos **TypeScript** com build em arquivo único autônomo (`dist/braco-vivo.html`).

## Estrutura do Projeto

```text
braco-vivo/
├── index.html                        # Markup HTML5 das 4 abas + entrypoint src/main.ts
├── src/
│   ├── main.ts                       # Bootstrap e registro das 4 abas
│   ├── styles/main.css               # Folha de estilos CSS3 (temas dark/light)
│   ├── core/                         # Constantes musicais, áudio Web Audio, SVG base, tema, navegação
│   ├── ui/window-actions.ts          # Ponte tipada para eventos da interface
│   └── modules/
│       ├── pentatonica/              # Aba 1: Shapes CAGED, pivô na Corda A e 7 células geométricas
│       ├── matrizes-caged-triades/   # Aba 2: 5 Matrizes CAGED, tríades/inversões e sequenciador
│       ├── worship-studio/           # Aba 3: Voicings worship, pivôs, comparador A/B e Ambient Pad
│       └── montador-cifra/           # Aba 4: Parser PT-BR de cifras, 60 templates CAGED e slash-bass
├── tests/                            # Suíte automatizada (Vitest + regressões v31 + bundle offline)
├── dist/                             # Artefato gerado pelo build (dist/braco-vivo.html)
├── archive/                          # 28 snapshots históricos HTML (v1–v31) preservados
├── package.json                      # Scripts npm e devDependencies (zero deps em runtime)
├── tsconfig.json                     # TypeScript em modo strict
└── vite.config.ts                    # Empacotamento single-file offline (vite-plugin-singlefile)
```

## Comandos Principais

Pré-requisito: **Node.js 20+** e **npm**.

```bash
# 1. Instalar dependências de desenvolvimento (apenas na primeira vez)
npm install

# 2. Validar tipos, gerar dist/braco-vivo.html e rodar todos os testes
npm run check
```

Outros comandos úteis:

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia servidor local de desenvolvimento com recarregamento instantâneo (HMR) |
| `npm run typecheck` | Executa checagem estática de tipos (`tsc --noEmit`) |
| `npm test` | Executa a suíte automatizada (`Vitest`) sobre módulos TS e bundle final |
| `npm run build` | Checa tipos e gera o arquivo único offline `dist/braco-vivo.html` |

## Uso Offline (Arquivo Único)

Após executar `npm run build`, abra `dist/braco-vivo.html` diretamente no navegador (duplo clique no Finder ou `open dist/braco-vivo.html`). O arquivo é 100% autônomo (`file://`, sem servidor, sem CDNs e sem chamadas de rede).

## Fluxo Git

- Branch principal: `main`
- Arquivos ignorados automaticamente pelo `.gitignore`: `node_modules/`, `dist/`, `.DS_Store`, `.reversa/config.user.toml` e temporários.
- Os 28 snapshots históricos (`v1`–`v31`) ficam preservados e versionados em `archive/`.

## Publicação Automática (GitHub Pages)

- Todo `push` na branch `main` aciona o workflow `.github/workflows/deploy-pages.yml`, que executa `npm run check` (tipagem, build e testes) e publica `dist/braco-vivo.html` como `index.html` no GitHub Pages: https://tpipernob.github.io/braco-vivo/
