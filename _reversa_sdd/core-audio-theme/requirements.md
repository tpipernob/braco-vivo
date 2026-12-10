# core-audio-theme

> Especificação de requisitos da unit `core-audio-theme` (Reversa Writer v1.2.0 — `doc_level: essencial`).

## Visão Geral
Fornece a fundação transversal do Estúdio Pentatonica: constantes musicais da guitarra (12 notas, afinação padrão de 6 cordas, 19 casas), gerenciamento de tema claro/escuro com persistência local, navegação entre as 4 abas principais, motor de síntese de áudio via Web Audio API, renderização base do braço horizontal em SVG e utilitário de tablatura ASCII (🟢 CONFIRMADO).

## Responsabilidades
- Manter constantes globais de teoria musical (`NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `MAX_FRET`, `INLAY_FRETS`) consumidas pelas 4 abas (🟢 CONFIRMADO).
- Gerenciar a troca entre tema escuro e tema claro persistindo a escolha em `localStorage["pentatonica_theme"]` (🟢 CONFIRMADO).
- Orquestrar a navegação entre as 4 abas (`penta`, `chords`, `worship`, `cifra`), interrompendo timers de reprodução ativos ao trocar de aba (🟢 CONFIRMADO).
- Sintetizar notas MIDI de guitarra em tempo real via Web Audio API respeitando o estado de mudo da aba ativa (🟢 CONFIRMADO).
- Renderizar a grade base do braço horizontal de 6 cordas × 19 casas em SVG com marcações de casas, nut e destaque opcional de corda âncora (🟢 CONFIRMADO).
- Formatar linhas de tablatura ASCII alinhadas por coluna para todos os módulos de prática e sequenciadores (🟢 CONFIRMADO).
- Inicializar o estúdio (`init()`) criando os seletores de tonalidade e disparando a primeira renderização das 4 abas (🟢 CONFIRMADO).

## Regras de Negócio
- **RN-01:** Todo cálculo musical utiliza afinação padrão `E–A–D–G–B–e` (`STRINGS`: corda 1 = `e` MIDI 64 até corda 6 = `E` MIDI 40) e extensão fixa de `0` a `19` casas (`MAX_FRET = 19`) (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2107-2117`).
- **RN-02:** O tema padrão é `"dark"`; falhas de acesso ao `localStorage` (ex.: modo privado restrito) devem ser ignoradas silenciosamente mantendo o aplicativo funcional (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2133-2135, 7830-7833`).
- **RN-03:** `isAudioMuted()` consulta a flag de mudo específica da aba ativa (`state.pentaMute`, `mcState.muteEnabled`, `wsState.muteEnabled`, `cfState.muteEnabled`); quando verdadeiro, `playMidiNote()` retorna sem agendar som (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2192-2210`).
- **RN-04:** No legado, `switchMainTab()` chama apenas `stopAudio()` sem encerrar o Ambient Pad (`L2142`); porém, conforme decisão validada pelo usuário (`questions.md#pergunta-1`), o comportamento esperado é **desligar o Ambient Pad automaticamente ao sair da Aba 3** (🟢 CONFIRMADO [Validado pelo usuário]).
- **RN-05:** Casas marcadas por inlays são fixas em `[3, 5, 7, 9, 12, 15, 17, 19]`, com marcação dupla exclusivamente na casa `12` (🟢 CONFIRMADO — `sistema-estudo-guitarra-v30.html:2117, 2305-2318`).

## Requisitos Funcionais

| ID | Requisito | Prioridade | Critério de Aceite |
|----|-----------|-----------|-------------------|
| RF-01 | Aplicar e alternar tema claro/escuro persistindo em `localStorage` | Should | Alterar tema atualiza atributo `data-theme`, texto do botão e grava `"pentatonica_theme"` (🟢) |
| RF-02 | Alternar entre as 4 abas principais exibindo apenas a view ativa | Must | Ao clicar em uma aba, `stopAudio()` executa, as outras 3 views recebem `.hidden` e a aba alvo é re-renderizada (🟢) |
| RF-03 | Sintetizar nota MIDI em frequência temperada (`A4 = 440 Hz`) com timbre de corda pinçada | Must | `playMidiNote(69)` gera onda em 440 Hz via `AudioContext` com filtro `lowpass` e envelope, respeitando `isAudioMuted()` (🟢) |
| RF-04 | Cancelar qualquer sequência de áudio e animação em curso (`stopAudio`) | Must | Todos os `setTimeout` em `playbackTimers` são limpos e classes `.playing` / `.playing-chord` removidas do DOM (🟢) |
| RF-05 | Renderizar a base SVG do braço horizontal (`1240×270`, 6 cordas × 20 posições) | Must | SVG gerado contém colunas `Solta` + `1..19`, inlays corretos, nut espesso e 6 cordas, retornando funções `getCx`/`getCy` (🟢) |
| RF-06 | Formatar linha de tablatura ASCII (`formatTabLine`) | Must | Retorna `"<corda> |<tracos_e_eventos>|"` com largura `totalCols` (padrão 38) e eventos posicionados em `col` (🟢) |
| RF-07 | Inicializar botões das 12 tonalidades e estado inicial das 4 abas (`init`) | Must | Ao carregar a página, 12 botões são populados em `#keyButtons`, `#mcKeyButtons`, `#wsKeyButtons` e as 4 abas renderizam sem erro (🟢) |

## Requisitos Não Funcionais

| Tipo | Requisito inferido | Evidência no código | Confiança |
|------|--------------------|---------------------|-----------|
| Portabilidade / Offline | Execução 100% offline sem dependências externas ou rede | `sistema-estudo-guitarra-v30.html:2091` (0 `<script src>` / `fetch`) | 🟢 |
| Resiliência de Storage | Tolerar indisponibilidade de `localStorage` sem interromper boot | `sistema-estudo-guitarra-v30.html:2133-2135, 7831-7833` (`try/catch`) | 🟢 |
| Compatibilidade de Áudio | Suportar `AudioContext` padrão e legado `webkitAudioContext`, retomando contexto suspenso por política de autoplay | `sistema-estudo-guitarra-v30.html:2182-2190` | 🟢 |

> Inferido diretamente do código.

## Critérios de Aceitação

```gherkin
Dado que a aplicação é aberta pela primeira vez com localStorage vazio
Quando init() executa no carregamento da página
Então o tema escuro ("dark") é aplicado, os 12 botões de tonalidade são criados nas Abas 1, 2 e 3, e a Aba 1 (Pentatônica) é exibida ativa

Dado que o usuário está na Aba 1 com uma sequência sendo reproduzida
Quando aciona switchMainTab('chords')
Então stopAudio() cancela todos os playbackTimers ativos, #viewPenta recebe a classe hidden, #viewChords fica visível e refreshTab2() é executado

Dado que a aba ativa está com mudo desativado e o AudioContext está suspenso
Quando playMidiNote(64, 0.75, 0) é invocado
Então ensureAudio() retoma o AudioContext e sintetiza a nota Mi (329.63 Hz) com dois osciladores, filtro lowpass e envelope de ganho

Dado que a aba ativa está com mudo ativado (isAudioMuted() retorna true)
Quando playMidiNote(64, 0.75, 0) é invocado
Então nenhum oscilador é criado e nenhum som é emitido

Dado que o localStorage lança SecurityError ao gravar a preferência de tema
Quando toggleTheme() é acionado
Então o tema é alternado visualmente no DOM sem lançar exceção não tratada
```

## Prioridade (MoSCoW)

| Requisito | MoSCoW | Justificativa |
|-----------|--------|---------------|
| Constantes musicais (`NOTES`, `STRINGS`, `MAX_FRET`) e `init()` | Must | Base obrigatória consumida por todas as 4 abas (🟢) |
| Motor de áudio (`ensureAudio`, `playMidiNote`, `stopAudio`, `isAudioMuted`) | Must | Caminho crítico compartilhado por todos os players e cliques de notas (🟢) |
| Navegação entre abas (`switchMainTab`) | Must | Único mecanismo de acesso às 4 áreas do estúdio (🟢) |
| Renderização base do braço (`buildFretboardBase`) e `formatTabLine` | Must | Usados pelas Abas 1, 2, 3 e 4 para braço SVG e tablaturas (🟢) |
| Alternância e persistência de tema (`applyTheme`, `toggleTheme`) | Should | Melhora usabilidade visual mas possui fallback seguro `"dark"` (🟢) |

> Prioridade inferida por frequência de chamada e posição na cadeia de dependências.

## Rastreabilidade de Código

| Arquivo | Função / Constante | Cobertura |
|---------|--------------------|-----------|
| `sistema-estudo-guitarra-v30.html:2100-2122` | `NOTES`, `NOTE_NAMES_PT`, `STRINGS`, `MAX_FRET`, `INLAY_FRETS`, variáveis globais | 🟢 |
| `sistema-estudo-guitarra-v30.html:2124-2140` | `applyTheme`, `toggleTheme` | 🟢 |
| `sistema-estudo-guitarra-v30.html:2142-2180` | `switchMainTab` | 🟢 |
| `sistema-estudo-guitarra-v30.html:2182-2254` | `ensureAudio`, `isAudioMuted`, `togglePentaMute`, `playMidiNote`, `stopAudio` | 🟢 |
| `sistema-estudo-guitarra-v30.html:2256-2369` | `buildFretboardBase`, `formatTabLine` | 🟢 |
| `sistema-estudo-guitarra-v30.html:7829-7869` | `init` | 🟢 |
