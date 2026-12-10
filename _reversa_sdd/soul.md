# Alma do Sistema — Pentatonica

> Síntese executiva do projeto, gerada por `reversa-extract-soul` em 2026-12-10 (`doc_level: essencial`).
> Base: `.reversa/context/surface.json` + amostragem leve de `sistema-estudo-guitarra-v30.html`.

## 1. Propósito

O **Pentatonica** ("Estúdio de Guitarra — Pentatônica, Matrizes CAGED & Tríades") é uma aplicação web interativa e offline para estudo prático de guitarra que visualiza escalas, matrizes CAGED, tríades, voicings worship e cifras transpostas diretamente no braço do instrumento com síntese de áudio e tablaturas em tempo real (🟢 CONFIRMADO). Destina-se a guitarristas estudantes e músicos práticos — especialmente em contextos de solo/improviso, harmonia CAGED, MPB e guitarra Worship (🟡 INFERIDO pelo conteúdo das abas e presets). Resolve a dificuldade de conectar teoria musical, digitação geométrica nas 5 regiões do braço e percepção auditiva sem depender de internet, DAW ou aplicativos pagos (🟡 INFERIDO).

## 2. Entidades centrais

1. **Tonalidade / Campo Harmônico (`NOTES`, `HARMONIC_FIELDS`)** — Define o tom ativo (12 notas), o modo (Maior/Menor) e os 7 graus harmônicos que parametrizam cálculos de notas e intervalos nos módulos de estudo. Relaciona-se com Shapes CAGED (1:N) e Voicings/Acordes (1:N). 🟢 CONFIRMADO
2. **Braço da Guitarra (`STRINGS`, posição corda × casa × MIDI)** — Representa a grade física de 6 cordas e casas que converte intervalos musicais em coordenadas visuais SVG e frequências MIDI para áudio. Relaciona-se com Voicings/Acordes (1:N) e Shapes CAGED (1:N). 🟢 CONFIRMADO
3. **Shape / Matriz CAGED (`SHAPE_OFFSETS`, `MATRIX_DEFS`, `WORSHIP_CAGED_MATRICES`, `CAGED_TEMPLATES`)** — Modela os 5 formatos regionais (C, A, G, E, D) usados como eixo comum para localizar pentatônicas, acordes, voicings worship e cifras no braço. Relaciona-se com Voicings/Acordes (1:N) e Tonalidade (N:1). 🟢 CONFIRMADO
4. **Voicing / Acorde / Tríade (`GEOMETRIC_CELLS`, `TRIAD_STRING_SETS`, `WORSHIP_TEMPLATES`)** — Agrupamento concreto de notas tocáveis (corda, casa, intervalo, tônica/baixo) renderizado em diagramas verticais, comparado em transições A/B e reproduzido pelo motor de áudio. Relaciona-se com Braço da Guitarra (N:M) e Progressão/Cifra (N:M). 🟢 CONFIRMADO
5. **Progressão / Cifra (`SONG_PRESETS`, `WORSHIP_PRESETS`, `cfState`)** — Sequência ordenada de graus ou acordes extraídos de texto livre (`parseCifraText`) que dirige o sequenciador rítmico por BPM e a geração de tablaturas. Relaciona-se com Voicings/Acordes (1:N) e Tonalidade (N:1). 🟢 CONFIRMADO

### Relações (formato lista)

- `Tonalidade/CampoHarmônico --1:N--> Shape/MatrizCAGED`
- `Tonalidade/CampoHarmônico --1:N--> Voicing/Acorde/Tríade`
- `Shape/MatrizCAGED --1:N--> Voicing/Acorde/Tríade`
- `Voicing/Acorde/Tríade --N:M--> BraçoDaGuitarra(Posição)`
- `Progressão/Cifra --1:N--> Voicing/Acorde/Tríade`

## 3. Decisões fundadoras

### D1. Entregar a aplicação como arquivo HTML único autônomo (zero build, zero dependências)
- **Evidência:** `sistema-estudo-guitarra-v30.html` (rodapé `L2091`: *"Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones"* e 0 imports/CDNs).
- **Implicação:** Permite distribuição e execução offline imediata em qualquer navegador, mas concentra 7.872 linhas em um único arquivo monolítico sem bundler, testes automatizados ou versionamento Git.
- **Confiança:** 🟢 CONFIRMADO

### D2. Gerar todo o áudio via Web Audio API e todos os diagramas via SVG dinâmico
- **Evidência:** `sistema-estudo-guitarra-v30.html` (`L2182–L2360` motor MIDI/SVG base; `L5830–L5910` Ambient Pad Worship).
- **Implicação:** Elimina completamente assets estáticos (MP3/PNG), viabilizando transposição instantânea em 12 tonalidades e qualquer BPM, ao custo de depender dos osciladores nativos do navegador para o timbre.
- **Confiança:** 🟢 CONFIRMADO

### D3. Organizar o estúdio em 4 abas funcionais sobre o eixo CAGED com estado volátil em memória
- **Evidência:** `sistema-estudo-guitarra-v30.html` (`state`, `mcState`, `wsState`, `cfState` em `L2543`, `L4223`, `L5809`, `L6994`; `localStorage` apenas para `"pentatonica_theme"` em `L2134`).
- **Implicação:** Mantém cada módulo independente e sem necessidade de backend ou banco de dados, porém cifras digitadas, progressões montadas e ajustes de estudo não persistem entre sessões.
- **Confiança:** 🟢 CONFIRMADO

## 4. Lacunas

- 🔴 **LACUNA — Histórico e retenção dos 26 arquivos anteriores (`v1`–`v29`):** Não há repositório Git nem README explicando se alguma versão anterior (como a `v17` de 12.081 linhas) contém funcionalidades removidas que ainda precisam ser preservadas ou se apenas a `v30` é fonte de verdade. *Pergunta sugerida: "A `sistema-estudo-guitarra-v30.html` é a única versão oficial a documentar, ou algum recurso da `v17`/anteriores deve ser resgatado?"*
- 🔴 **LACUNA — Público-alvo e modelo de uso:** Não há documentação indicando se o aplicativo é uma ferramenta de estudo pessoal ou um produto/material didático distribuído a alunos. *Pergunta sugerida: "O Pentatonica é voltado para uso pessoal ou para distribuição a outros guitarristas/alunos?"*

## 5. Como ler esse documento

Esse `soul.md` é uma síntese, não substitui:
- `inventory.md` (Scout) para mapeamento de superfície
- `code-analysis.md` (Archaeologist) para detalhes módulo a módulo
- `domain.md` (Detective) para regras de negócio implícitas
- `architecture.md` (Architect) para diagramas C4 e ERD completo
