# Braço Vivo — Estúdio Interativo de Guitarra

Estúdio interativo **100% offline** e **mobile-first** para estudo de guitarra — reunindo **Escala Pentatônica & Células Geométricas**, **Matrizes CAGED & Tríades**, **Worship Studio com Ambient Pad** e **Montador de Cifra CAGED (PT-BR)** com condução por região do braço e ajuste individual de shapes — compilado em um único arquivo autônomo (`dist/braco-vivo.html`).

- **Acesso online (GitHub Pages):** https://tpipernob.github.io/braco-vivo/

## Destaques

- **Aba 1 — Pentatônica & Células Geométricas:** 5 shapes CAGED, âncora na corda A, 7 células geométricas sobreponíveis, mapa fantasma, blue note e prática por BPM.
- **Aba 2 — Matrizes CAGED & Tríades:** 5 matrizes CAGED fechadas, 3 inversões de tríades (fechadas e *spread*), diagramas verticais e sequenciador de progressões.
- **Aba 3 — Worship Studio:** voicings modernos, CAGED Worship, detecção automática de dedos pivô, comparador A/B e **Ambient Pad** sintetizado via Web Audio API.
- **Aba 4 — Montador de Cifra CAGED (PT-BR):** parser de cifras misturadas com letras em português, 60 templates CAGED verificados, baixo invertido (*slash chords*), 5 estilos musicais, **Posicionamento no Braço (CAGED)** com modo **Menor salto** em 3 regiões (**Início c.1–4**, **Meio c.5–8**, **Agudo c.9–12**) ou treino em formato fixo (**Só Shape C/A/G/E/D**), **seletor individual de shape por acorde** com retorno ao automático e explicação clara da condução.
- **Ergonomia Musical e Visual:** motor biomecânico compartilhado (`CSP`) garantindo apenas acordes 100% executáveis (dedos `1–4` reais, sem pestanas atravessando cordas soltas ou casas menores, com barra visual discreta de pestana real nos diagramas), interface mobile-first (**Estúdio Moderno / Luthiaria Sóbria**, temas escuro e claro), dock rápido de áudio em smartphones, foco automático no braço horizontal, ícone/favicon oficial embutido offline e `0` chamadas externas.

## Estrutura do Projeto

```text
braco-vivo/
├── index.html                        # Markup HTML5 das 4 abas + entrypoint src/main.ts
├── scripts/generate-icons.mjs        # Gerador determinístico dos ícones PNG offline
├── src/
│   ├── main.ts                       # Bootstrap e registro das 4 abas
│   ├── assets/                       # Ícone vetorial e favicons (SVG + PNG)
│   ├── styles/main.css               # Folha de estilos mobile-first (temas dark/light)
│   ├── core/                         # Constantes musicais, ergonomia CSP (1–4/pestanas), Web Audio, SVG base, tema
│   ├── ui/                           # Ponte tipada (window-actions.ts) e coordenador mobile-studio.ts
│   └── modules/
│       ├── pentatonica/              # Aba 1: Shapes CAGED, pivô na Corda A e 7 células geométricas
│       ├── matrizes-caged-triades/   # Aba 2: 5 Matrizes CAGED, tríades/inversões e sequenciador
│       ├── worship-studio/           # Aba 3: Voicings worship, pivôs, comparador A/B e Ambient Pad
│       └── montador-cifra/           # Aba 4: Parser PT-BR, 60 templates CAGED, regiões e overrides
├── tests/                            # Suíte automatizada Vitest (41 testes em 6 suítes)
├── dist/                             # Artefato único offline gerado pelo build (dist/braco-vivo.html)
├── archive/                          # 28 snapshots históricos HTML (v1–v31) preservados
├── package.json                      # Scripts npm e devDependencies (zero deps em runtime)
├── tsconfig.json                     # TypeScript em modo strict
└── vite.config.ts                    # Empacotamento single-file offline + inlining de ícones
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
| `npm run preview` | Serve localmente o artefato compilado em `dist/` |
| `npm run typecheck` | Executa checagem estática de tipos (`tsc --noEmit`) |
| `npm test` | Executa a suíte automatizada (`Vitest`) sobre módulos TS, layout mobile e bundle offline |
| `npm run build` | Checa tipos e gera o arquivo único offline `dist/braco-vivo.html` |

## Uso Offline (Arquivo Único)

Após executar `npm run build`, abra `dist/braco-vivo.html` diretamente no navegador (duplo clique no Finder ou `open dist/braco-vivo.html`). O arquivo é 100% autônomo (`file://`, sem servidor, sem CDNs e sem chamadas de rede).

## Fluxo Git e Publicação (GitHub Pages)

- Branch principal: `main`
- Arquivos ignorados automaticamente pelo `.gitignore`: `node_modules/`, `dist/`, `.DS_Store`, `.reversa/config.user.toml` e temporários.
- Os 28 snapshots históricos (`v1`–`v31`) ficam preservados e versionados em `archive/`.
- Todo `push` na branch `main` aciona `.github/workflows/deploy-pages.yml`, que executa `npm run check` e publica `dist/braco-vivo.html` como `index.html` no GitHub Pages: https://tpipernob.github.io/braco-vivo/
