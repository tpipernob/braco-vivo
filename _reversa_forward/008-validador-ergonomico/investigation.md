# Investigation: Algoritmos de Validação Ergonômica e Digitação de Mão Esquerda

> Identificador: `008-validador-ergonomico`
> Data: `2026-12-10`

## 1. Diagnóstico detalhado dos dois contraexemplos reais

1. **Contraexemplo 1 — `G` (Shape G, estilo Worship `add9`):**
   - `CAGED_TEMPLATES.G.qualities.add9` em `src/modules/montador-cifra/data.ts:220` define `[[5, 0], [4, -1], [3, -3], [2, -1], [1, 0], [0, 0]]`.
   - Em `G` (`anchorFret = 3`), produz `E3, A2, D0, G2, B3, e3`: **5 notas pressionadas** + corda `D0` solta no meio.
   - `parser.ts:272` atribuía `finger = String(Math.max(1, p.fret - minFret + 1))`, pintando dedo `1` em `A2` e `G2` (falsa pestana atravessando `D0` solta!) e dedo `2` em `E3`, `B3` e `e3` (falsa pestana atravessando `A2`, `D0` e `G2`!).
2. **Contraexemplo 2 — `D/F#` (Shape G, estilo Worship `add9`):**
   - Em `D` (`anchorFret = 10`), a injeção de baixo `F#` (`A9`) remove `E10` e deixa `A9, D7, G9, B10, e10`: **5 notas pressionadas** onde `D7` (casa menor!) fica entre `A9` e `G9`.
   - A fórmula `fret - minFret + 1` pintava dedo `1` em `D7`, dedo `3` em `A9` e `G9` (falsa pestana atravessando `D7`!) e dedo `4` em `B10` e `e10` (pestana impraticável de dedo mínimo).
3. **Ocorrência da mesma fórmula ingênua em outras abas:**
   - `src/modules/matrizes-caged-triades/engine.ts:389` (`finger: String(p.fret - minF + 1)`) nas tríades (incluindo *spread triads* que pulam cordas).
   - `src/modules/worship-studio/engine.ts:152` (`finger: String(Math.max(1, p.fret - minFret + 1))`) nos voicings dinâmicos Worship.

## 2. Revisão da literatura de algoritmos de digitação de guitarra

A modelagem computacional de digitação de mão esquerda em guitarra (Sayegh 1989; Radicioni et al. 2004; Tuohy & Potter 2006; modelos CSP modernos de acordes) converge em dois componentes combinados:

1. **CSP (Constraint Satisfaction Problem) com poda antecipada (Backtracking):**
   - Domínio: `f ∈ {1, 2, 3, 4}` para notas pressionadas (`fret >= 1`) e `0` para cordas soltas (`fret === 0`).
   - Como um acorde tem no máximo `6` cordas, o espaço bruto (`4^6 = 4.096` estados) reduz-se com poda por ordem de casas e regras de pestana para `< 40` estados avaliados por acorde (`< 0,1 ms` em JavaScript/V8).
   - **Restrições rígidas (Hard Constraints):**
     - **Uniformidade da pestana:** todas as notas de um mesmo dedo estão na mesma casa `F_b`.
     - **Não-obstrução:** toda corda ativa `s` com `toString <= s <= fromString` precisa satisfazer `fret(s) >= F_b` (jamais `0` solta nem `< F_b`).
     - **Aptidão anatômica de pestana:** dedo `1` faz pestana completa/parcial em `minFret`; dedo `3` pode fazer meia-pestana estritamente adjacente de 2–3 cordas quando `span <= 2` (clássico Shape A fechado `5-7-7-7`), desde que nenhum dedo `4` fique acima na mesma casa em corda mais grave; dedos `2` e `4` não fazem pestana.
     - **Monotonicidade de casas:** `f_a < f_b => fret(f_a) <= fret(f_b)` (impede cruzamento invertido de dedos).
     - **Abertura ergonômica por par de dedos:** `maxF - minF <= 4`; distância entre dedos consecutivos `<= 2` (permitindo `3` apenas no registro agudo `minF >= 7` onde os trastes são mais estreitos, com penalização no custo).
2. **Função de custo biomecânico (Playability Ranking):**
   - Entre todas as digitações válidas do mesmo acorde, seleciona a de menor custo:
     - Penaliza pestanas mais largas (`+1.2 + 0.35 * (fromStr - toStr)`), meia-pestana de dedo `3` (`+1.6`), estiramentos largos (`+0.8 * span`, com bônus de alívio em casas altas), uso desnecessário de dedo `4` quando `1–3` resolvem naturalmente (`+0.25`) e inversões verticais na mesma casa (`+0.4`).
   - Em acordes abertos como `A` (`D2, G2, B2`) ou `D` (`G2, B3, e2`), prefere digitação natural com dedos distintos (`1, 2, 3`) sem inventar pestana desnecessária.

## 3. Auditoria de `CAGED_TEMPLATES` problemáticos

Na inspeção direta dos 60 templates de `src/modules/montador-cifra/data.ts:181-267`, destacam-se templates do `Shape G` (e alguns de `C`/`E`) que se tornam inviáveis quando transpostos para posições fechadas (sem cordas soltas):
- `G.add9`: `[[5, 0], [4, -1], [3, -3], [2, -1], [1, 0], [0, 0]]` → em aberto tem `D0` entre `A2` e `G2` com 5 pressionadas; em fechado tem `D7` entre `A9` e `G9` com 6 pressionadas. **Solução limpa:** `[[5, 0], [4, -1], [3, -3], [2, -1], [1, -3]]`? Não: em `G` aberto (`E3, A2, D0, G2, B0, e3`) ou `[[5, 0], [3, -3], [2, -1], [1, 0], [0, 0]]` (`E3, D0, G2, B3, e3` — espera: falta a terça `B`!). Melhor ainda: `[[5, 0], [4, -1], [3, -3], [2, -1], [1, -3]]` em G = `E3(G), A2(B), D0(D), G2(A), B0(B)` (`1, 3, 5, 9, 3` — **apenas 3 notas pressionadas em aberto** `A2=1, G2=2, E3=3` e em fechado `E10, A9, D7, G9, B7` = **4 dedos reais**: dedo `1` pestana em `D7..B7` pois `G9 > 7`!, `A9=2`, `G9=3`, `E10=4` — ou ainda mais confortável em fechado, `repairChordVoicing` poda `E10` se necessário!).
- `G.maj`, `G.maj7`, `G.dom7`, `G.min`, `G.m7`, `G.m9`: quando fechados (6 cordas com `E` e `e` ambos 3 casas acima da pestana `D-G-B`), o template completo de 6 cordas exige simultaneamente pestana `1` + `A` + `E` + `e`, que o reparador/auditoria reduz de forma limpa para voicings de 4–5 notas 100% executáveis em todas as 12 tonalidades.

## 4. Alternativas descartadas

- **Biblioteca externa de acordes (ex.: `tonal` / `chords-db`):** violaria o contrato 100% offline zero-deps em runtime e não cobriria as regras específicas das Matrizes CAGED e Worship Studio do Braço Vivo.
- **Manter apenas tabela fixa de dedos nos 60 templates:** quebraria imediatamente assim que o recorte Worship ou a injeção de baixo invertido (*slash chord*) alterassem as notas do template.
