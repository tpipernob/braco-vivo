# Dependências — Pentatonica

> Gerado pelo **Scout** (Reversa v1.3.7) em 2026-12-10
> Confiança: 🟢 **CONFIRMADO**

---

## 1. Gerenciador de Pacotes e Dependências Externas

- **Gerenciador de pacotes da aplicação:** Nenhum (`package.json`, `requirements.txt`, `pom.xml`, `go.mod`, `Cargo.toml`, `composer.json` e `Gemfile` não existem no projeto).
- **Dependências npm / bibliotecas terceiras:** **0**
- **Dependências via CDN (`<script src>` / `<link href>`):** **0**
- **Chamadas de rede / APIs externas:** **0** (execução 100% offline-first no navegador).

> 🟢 **CONFIRMADO:** Todos os 27 arquivos `.html` do diretório raiz foram inspecionados e nenhum possui `<script src=...>` ou `<link href=...>` externos.

---

## 2. APIs Nativas da Plataforma Web (Runtime Dependencies)

Em vez de bibliotecas externas, `sistema-estudo-guitarra-v30.html` depende exclusivamente de APIs padrão do navegador:

| API / Padrão Web | Uso no Projeto | Locais em `v30` | Criticidade |
|---|---|---|---|
| **Web Audio API** (`AudioContext` / `webkitAudioContext`) | Síntese sonora em tempo real de notas MIDI da guitarra, arpejos, progressões de acordes e Ambient Pad Worship | `L2182–L2255`, `L5830–L5910` | Alta (toda reprodução de áudio depende dela) |
| **SVG DOM API** (`http://www.w3.org/2000/svg`) | Desenho dinâmico do braço da guitarra horizontal, diagramas verticais de acordes/tríades/cifras e conectores geométricos | `L2256–L2360`, `L3060–L3250`, `L4298–L4700`, `L6067–L6269`, `L7284–L7438` | Alta (visualização principal do estúdio) |
| **Web Storage API** (`localStorage`) | Persistência do tema claro/escuro sob a chave `"pentatonica_theme"` | `L2134`, `L7832` | Baixa (fallback seguro em `try/catch` para `"dark"`) |
| **CSS3 Custom Properties** (`--var`) | Sistema de temas (`data-theme="light"` / padrão escuro) e layout responsivo (`CSS Grid` / `Flexbox`) | `L10–L1240` | Média |
| **HTML5 / ES6+ Vanilla JS** | Estado em memória, manipulação direta do DOM, `setTimeout` para sequenciamento rítmico por BPM | `L2096–L7870` | Alta |

---

## 3. Dependências de Desenvolvimento / Ferramental

- **Bundler / Transpiler:** Nenhum
- **Linter / Formatter:** Nenhum
- **Framework de Testes:** Nenhum
- **Ambiente alvo mínimo:** Navegador moderno com suporte a ES6+, CSS Custom Properties, SVG e Web Audio API (Chrome, Safari, Firefox, Edge).
