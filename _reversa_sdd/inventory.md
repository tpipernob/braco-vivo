# Inventário do Projeto — Pentatonica

> Gerado pelo **Scout** (Reversa v1.3.7) em 2026-12-10
> Confiança geral: 🟢 **CONFIRMADO** (extraído diretamente dos arquivos do repositório)

---

## 1. Visão Geral

O projeto **Pentatonica** ("Estúdio de Guitarra — Pentatônica, Matrizes CAGED & Tríades") é uma aplicação web **Single-Page Application (SPA) monolítica e autocontida** em um único arquivo HTML, sem etapa de build, sem backend e sem dependências externas de runtime.

O diretório raiz contém **27 arquivos `.html`** que representam a evolução iterativa manual da mesma aplicação (não há repositório `.git`), desde a versão inicial (`sistema-estudo-pentatonica.html`, 1.561 linhas) até a versão mais recente e canônica: **`sistema-estudo-guitarra-v30.html`** (7.872 linhas, 353.600 bytes).

---

## 2. Estrutura de Diretórios

*(Excluindo `.reversa/`, `.agents/` e `_reversa_sdd/`)*

```text
Pentatonica/
├── AGENTS.md                              (criado pelo Reversa)
├── sistema-estudo-pentatonica.html        (v1 — 1.561 linhas / 54,1 KB)
├── sistema-estudo-pentatonica (1).html    (cópia/variante inicial — 1.538 linhas / 52,8 KB)
├── sistema-estudo-pentatonica-v3.html     (1.693 linhas / 58,5 KB)
├── sistema-estudo-pentatonica-v5.html     (2.052 linhas / 72,7 KB)
├── sistema-estudo-pentatonica-v6.html     (2.470 linhas / 91,2 KB)
├── sistema-estudo-pentatonica-v7.html     (2.717 linhas / 100,5 KB)
├── sistema-estudo-guitarra-v8.html        (3.555 linhas / 140,0 KB — introduz Aba 2)
├── sistema-estudo-guitarra-v9.html        (3.743 linhas / 151,3 KB)
├── sistema-estudo-guitarra-v11.html       (3.947 linhas / 150,9 KB)
├── sistema-estudo-guitarra-v12.html       (4.706 linhas / 186,7 KB — introduz Tríades)
├── sistema-estudo-guitarra-v13.html       (4.801 linhas / 191,6 KB)
├── sistema-estudo-guitarra-v14.html       (4.819 linhas / 192,4 KB)
├── sistema-estudo-guitarra-v15.html       (8.291 linhas / 325,1 KB)
├── sistema-estudo-guitarra-v16.html       (9.408 linhas / 379,9 KB — introduz Aba 3 Worship)
├── sistema-estudo-guitarra-v17.html       (12.081 linhas / 489,7 KB — pico de linhas antes de refatoração)
├── sistema-estudo-guitarra-v18.html       (6.329 linhas / 287,5 KB — consolidação/redução)
├── sistema-estudo-guitarra-v19.html       (6.328 linhas / 287,5 KB)
├── sistema-estudo-guitarra-v20.html       (6.502 linhas / 293,7 KB)
├── sistema-estudo-guitarra-v21.html       (7.381 linhas / 329,4 KB — introduz Aba 4 Cifra)
├── sistema-estudo-guitarra-v22.html       (7.451 linhas / 333,1 KB)
├── sistema-estudo-guitarra-v23.html       (7.517 linhas / 336,7 KB)
├── sistema-estudo-guitarra-v25.html       (7.582 linhas / 339,0 KB)
├── sistema-estudo-guitarra-v26.html       (7.591 linhas / 340,0 KB)
├── sistema-estudo-guitarra-v27.html       (7.637 linhas / 342,0 KB)
├── sistema-estudo-guitarra-v28.html       (7.714 linhas / 346,2 KB)
├── sistema-estudo-guitarra-v29.html       (7.714 linhas / 346,2 KB — hash distinto da v28)
└── sistema-estudo-guitarra-v30.html       (7.872 linhas / 353,6 KB — versão canônica atual) 🟢
```

> 🟡 **INFERIDO:** As versões `v2`, `v4`, `v10` e `v24` não estão presentes na pasta (provavelmente descartadas ou sobrescritas durante a iteração manual). O arquivo `sistema-estudo-guitarra-v30.html` é o ponto de entrada canônico atual (mais recente por numeração e timestamp: `2026-12-09 20:40`).

---

## 3. Linguagens e Composição Técnica

| Linguagem / Camada | Arquivos | Composição em `sistema-estudo-guitarra-v30.html` |
|---|---|---|
| **JavaScript (ES6+ Vanilla, inline)** | 27 (embutido nos `.html`) | 5.775 linhas (`L2096–L7870`) — 73,4% do arquivo |
| **CSS3 (Vanilla + Custom Properties, inline)** | 27 (embutido nos `.html`) | 1.231 linhas (`L10–L1240`) — 15,6% do arquivo |
| **HTML5 + SVG inline** | 27 (`.html`) | 854 linhas de body markup (`L1242–L2095`) — 10,8% do arquivo |

- **Linguagem principal:** JavaScript (ES6+ Vanilla) embutido em HTML5 🟢 **CONFIRMADO**
- **Frameworks / Bibliotecas externas:** Nenhum (0 dependências CDN ou npm) 🟢 **CONFIRMADO**
- **Gerenciador de pacotes (app):** Nenhum (`package.json` ausente) 🟢 **CONFIRMADO**

---

## 4. Módulos Identificados em `sistema-estudo-guitarra-v30.html`

O código JavaScript da versão `v30` é explicitamente organizado por banners em **5 blocos modulares** (núcleo compartilhado + 4 abas principais):

| # | Módulo | Faixa de Linhas (JS) | Aba / Container HTML | Responsabilidade Principal |
|---|---|---|---|---|
| 1 | `core-audio-theme` | `L2097–L2370` e `L7826–L7870` | `nav.main-nav` / `init()` | Constantes musicais (`NOTES`, `NOTE_NAMES_PT`), tema claro/escuro (`localStorage`), troca de abas, sintetizador Web Audio API (`playMidiNote`, `stopAudio`), renderização base do braço SVG (`buildFretboardBase`) e formatação de tablatura |
| 2 | `pentatonica` | `L2371–L3928` | `#viewPenta` (`navTabPenta`) | Escala Pentatônica (Maior/Menor), 5 shapes CAGED, âncoras, células geométricas, modo todo o braço, blue note, mapa fantasma, oitava, diagnósticos interativos e módulo de prática (padrões de digitação e licks transpostos com áudio) |
| 3 | `matrizes-caged-triades` | `L3929–L5702` | `#viewChords` (`navTabChords`) | 5 matrizes CAGED de acordes, motor de Tríades e 3 inversões por conjunto de cordas (todos os 7 graus do campo harmônico), diagramas verticais SVG, player de acordes e sequenciador de músicas/progressões com presets |
| 4 | `worship-studio` | `L5703–L6850` | `#viewWorship` (`navTabWorship`) | Estúdio Worship com pad contínuo sintetizado (`startWorshipPad`/`stopWorshipPad`), voicings modernos, CAGED Worship, acordes pivô, modo de comparação A/B com transição sonora e sequenciador Worship |
| 5 | `montador-cifra` | `L6851–L7825` | `#viewCifra` (`navTabCifra`) | Parser de cifras em texto livre (`parseCifraText`), detecção de acordes/qualidades, biblioteca com 60 templates verificados por estilo (Worship, MPB, etc.), filtro por formato CAGED, renderização de diagramas verticais + mapa no braço + tablatura e reprodução da cifra |

---

## 5. Pontos de Entrada, Infraestrutura e Testes

- **Entry point principal:** `sistema-estudo-guitarra-v30.html` (abertura direta via navegador `file://` ou qualquer servidor HTTP estático) 🟢 **CONFIRMADO**
- **Arquivos de configuração do app:** Nenhum (`.env`, `tsconfig`, bundlers ausentes) 🟢 **CONFIRMADO**
- **CI/CD e Docker:** Ausentes 🟢 **CONFIRMADO**
- **Controle de versão (Git):** Ausente (sem pasta `.git`) 🟢 **CONFIRMADO**
- **Banco de dados / Persistência:** Ausente (sem DDL, migrations ou ORM). Apenas `localStorage` no navegador para a chave `"pentatonica_theme"` (`"dark"` / `"light"`). 🟢 **CONFIRMADO**
- **Integrações externas:** Nenhuma chamada de rede (`fetch`, `XHR`, `WebSocket`, CDNs externas ausentes). Única URI no código é o namespace padrão SVG `http://www.w3.org/2000/svg`. 🟢 **CONFIRMADO**
- **Testes automatizados:** Nenhum framework de teste e `0` arquivos `*.test.*` / `*.spec.*`. 🟢 **CONFIRMADO**

---

## 6. Sugestão de Organização das Specs

- **Granularidade sugerida:** `feature`
- **Motivo:** O projeto é uma SPA monolítica autocontida em arquivo HTML único (sem pastas de domínio, roteador externo ou suíte BDD), dividida internamente em 5 blocos funcionais claros (`core-audio-theme`, `pentatonica`, `matrizes-caged-triades`, `worship-studio`, `montador-cifra`).
