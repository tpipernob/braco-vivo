# Arquitetura do Sistema — Pentatonica

> Gerado pelo **Arquiteto** (`reversa-architect` v1.1.0) em 2026-12-10 (`doc_level: essencial`)
> Base: `inventory.md`, `dependencies.md`, `code-analysis.md`, `domain.md`, `.reversa/context/surface.json` e `.reversa/context/modules.json`.

---

## 1. Visão Geral Arquitetural

O **Pentatonica** adota uma arquitetura **Client-Side Monolithic SPA em Arquivo Único** (`sistema-estudo-guitarra-v30.html`, 7.872 linhas), executada 100% localmente no navegador sem servidor de aplicação, banco de dados remoto ou pipeline de build. 🟢 CONFIRMADO

### Topologia Interna de Camadas (em `sistema-estudo-guitarra-v30.html`)

| Camada | Localização | Responsabilidade |
|---|---|---|
| **Apresentação & Temas (CSS3)** | `L10–L1240` | CSS Custom Properties (`dark`/`light`), layout responsivo (`Grid`/`Flexbox`), animações `.playing` |
| **Estrutura de Views (HTML5 + SVG)** | `L1242–L2095` | Barra de navegação (`nav.main-nav`) + 4 containers de aba (`#viewPenta`, `#viewChords`, `#viewWorship`, `#viewCifra`) |
| **Núcleo Compartilhado (`core-audio-theme`)** | `L2097–L2370`, `L7826–L7870` | Constantes musicais, motor Web Audio API, `buildFretboardBase`, `formatTabLine`, tema (`localStorage`), `switchMainTab`, `init()` |
| **Módulos de Domínio (4 Abas)** | `L2371–L7825` | Estado isolado em memória (`state`, `mcState`, `wsState`, `cfState`), cálculo harmônico/geométrico, renderização SVG e sequenciamento rítmico |

### Diagrama de Contexto e Dependências Internas

```mermaid
flowchart LR
    U["Guitarrista (Navegador)"] --> UI["Estúdio Pentatonica (SPA HTML5 Monolítica)"]
    UI --> Core["core-audio-theme (Web Audio + SVG Base + Tema)"]
    UI --> M1["pentatonica (Aba 1)"]
    UI --> M2["matrizes-caged-triades (Aba 2)"]
    UI --> M3["worship-studio (Aba 3)"]
    UI --> M4["montador-cifra (Aba 4)"]

    M1 --> Core
    M2 --> Core
    M3 --> Core
    M3 -->|"reusa HARMONIC_FIELDS"| M2
    M4 --> Core
    M4 -->|"reusa WORSHIP_INTERVAL_NAMES"| M3

    Core --> WebAudio["Web Audio API (Síntese MIDI e Pad)"]
    Core --> LS["localStorage (pentatonica_theme)"]
```

*(Diagrama C4 Contexto dedicado disponível em [`c4-context.md`](./c4-context.md).)*

---

## 2. Modelo Conceitual de Dados (ERD em Memória)

Não existe banco de dados relacional ou NoSQL; o modelo abaixo representa as estruturas de dados em memória que sustentam os 5 módulos (🟢 CONFIRMADO):

```mermaid
erDiagram
    HARMONIC_FIELD ||--o{ DEGREE : contem
    CAGED_MATRIX ||--o{ CHORD_VARIANT : define
    DEGREE ||--o{ CHORD_VARIANT : mapeia
    GUITAR_STRING ||--o{ NOTE_POSITION : localiza
    CHORD_VARIANT ||--|{ NOTE_POSITION : composta_por
    SONG_PROGRESSION ||--|{ DEGREE : referencia
    CIFRA_INPUT ||--o{ PARSED_CHORD : extrai
    PARSED_CHORD }o--|| CAGED_TEMPLATE : resolve_em
    CAGED_TEMPLATE ||--|{ NOTE_POSITION : gera
```

- **Persistência efetiva:** apenas `localStorage["pentatonica_theme"]` (`"dark"` | `"light"`). 🟢 CONFIRMADO

---

## 3. Integrações Externas

- **APIs REST / GraphQL / Webhooks / Filas / Bancos remotos:** **Nenhuma** (0 integrações de rede; aplicação 100% offline-first). 🟢 CONFIRMADO
- **Dependências de Plataforma do Navegador:** Web Audio API (`AudioContext`), SVG DOM (`http://www.w3.org/2000/svg`) e Web Storage API (`localStorage`). 🟢 CONFIRMADO

---

## 4. Dívidas Técnicas Identificadas

| ID | Categoria | Descrição | Localização | Severidade |
|---|---|---|---|---|
| **DT-01** | Monólito & Versionamento | 7.872 linhas em arquivo único + 26 snapshots manuais (`v1`–`v29`) sem Git, bundler ou separação física de módulos ES. | Raiz / `sistema-estudo-guitarra-v30.html` | Alta |
| **DT-02** | Código Duplicado | Quatro renderizadores quase paralelos de diagrama vertical SVG (`buildVerticalMatrixSvg`, `buildVerticalTriadSvg`, `buildVerticalWorshipSvg`, `buildCfVerticalSvg`) e 3 sequenciadores de áudio similares (`playMcSong`, `playWsSong`, `playCfAllChords`). | `L4298`, `L4560`, `L6067`, `L7284` | Média |
| **DT-03** | Padrão Inconsistente | Flag `muteEnabled` acopla silenciamento de áudio + exibição visual de `X` nas Abas 2 e 3 (`L4363`, `L4620`, `L6124`), mas é desacoplada na Aba 4 (`L7341`). | Abas 2, 3 e 4 | Média |
| **DT-04** | Bug / Concorrência | Condição de corrida em `stopWorshipPad()` (`setTimeout` de 400 ms zera referência global `worshipPadNodes` já recriada ao trocar de tom com o pad ligado). | `L5835` | Média |
| **DT-05** | Acoplamento Implícito | Dependência direta entre abas por variáveis globais (`worship-studio → HARMONIC_FIELDS`; `montador-cifra → WORSHIP_INTERVAL_NAMES`) e ausência de fronteira de erro (`try/catch`) nas Abas 1–3. | `L5932`, `L7228` | Baixa |
| **DT-06** | Ausência de Testes | 0 testes automatizados para algoritmos críticos (parser PT-BR de cifras, gerador de inversões de tríades, busca de células geométricas e voice-leading). | Todo o projeto | Alta |
| **DT-07** | Estado Volátil | Progressões montadas e cifras digitadas pelo usuário são perdidas ao recarregar o navegador (apenas o tema é persistido). | `L2134`, `L7829` | Baixa |
