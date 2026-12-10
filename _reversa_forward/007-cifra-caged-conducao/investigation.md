# Investigation: Posicionamento CAGED e Condução na Aba de Cifras

> Identificador: `007-cifra-caged-conducao`
> Data: `2026-12-10`

## 1. Diagnóstico do comportamento atual no legado

A inspeção direta de `index.html` (`L852–L870`), `src/modules/montador-cifra/data.ts`, `src/modules/montador-cifra/parser.ts` (`L187–L308`) e `src/modules/montador-cifra/index.ts` (`L241–L486`) confirmou quatro causas raízes da confusão relatada pelo usuário:

1. **Agrupamento híbrido sem fronteira semântica:** o bloco `"Filtro de Shape CAGED & Visualização"` dentro de `#settingsPanel_cifra` colocava duas fileiras de botões de domínios completamente diferentes (`#cfShapeFilterButtons` e `#cfViewButtons`) sob um único título.
2. **Rótulo abstrato sem legenda imediata:** o botão `"Auto (Condução)"` não explica o que conduz nem qual benefício traz ao guitarrista; diferente de `"Estilo Musical"` (que tem `#cfStyleDesc` ao lado do rótulo), o controle CAGED não possui descrição imediata — a explicação só aparecia no rodapé da tablatura (`#cfTabDesc`).
3. **Rigidez da condução automática na região inicial:** `resolveVoicingsForChords()` iniciava sempre em `targetCenterFret = 2.5` (região aberta) e substituía `targetCenterFret = best.avgFret` a cada passo, impossibilitando escolher a região média (`c.5–8`) ou aguda (`c.9–12`) e permitindo deriva gradual em cifras longas.
4. **Falta de transparência e autonomia por acorde:** `#cfStyleAdaptation` exibia apenas `Shape CAGED "${vData.shapeName}" (${vData.effQuality}) • Notas: ...` (incluindo códigos crus como `add9` ou `dom7`), sem informar por que aquele formato foi escolhido, qual o deslocamento em casas a partir do acorde anterior, nem oferecer opção para experimentar/trocar o formato apenas daquele acorde.

## 2. Análise matemática das 3 regiões sobre os 60 templates CAGED

Verificou-se a distribuição real dos 5 shapes (`C`, `A`, `G`, `E`, `D`) de `CAGED_TEMPLATES` (`src/modules/montador-cifra/data.ts:109-214`) para as 12 tonalidades:

- Cada acorde possui 5 posições distintas cujas casas médias cobrem continuamente o intervalo das casas `0` a `13` (por exemplo, em `G`: `G = 0–3`, `E = 3–5`, `D = 5–8`, `C = 7–10`, `A = 10–12`; em `C`: `C = 0–3`, `A = 3–5`, `G = 5–8`, `E = 8–10`, `D = 10–13`; em `Em7`: `E = 0–2`, `D = 2–5`, `C = 5–7`, `A = 7–9`, `G = 9–12`).
- Todos os 60 templates têm abertura verificada `<= 4` casas e mantêm `maxFret <= 19` sem exigir deslocamento forçado de `+12` casas (que empurraria vários templates para além da 19ª casa).

### Alternativas avaliadas para a heurística de condução por região

| Alternativa | Descrição | Prós | Contras | Decisão |
|-------------|-----------|------|---------|---------|
| **A. Apenas trocar o `targetCenterFret` inicial (`2.5`, `6.5`, `10.5`)** | Mantém `targetCenterFret = best.avgFret` nos acordes seguintes. | Mudança mínima em 3 linhas. | Em cifras com 8+ acordes, o algoritmo deriva gradualmente para fora da região escolhida e o bônus `-0.6` de corda solta puxa acordes da região `mid` para o nut. | Descartada |
| **B. Custo balanceado (`0.55 * distPrev + 0.45 * distRegion`) + bônus/penalização contextual de corda solta** | No 1º acorde usa distância para `regionCenter`; nos demais combina continuidade com o acorde anterior (`0.55`) e atração pela região alvo (`0.45`); bônus `-0.6` para corda solta só em `open`, penalidade suave em `mid` (`+1.5`) e `high` (`+2.5`). | Mantém a mão realmente concentrada na região escolhida em cifras longas, preserva 100% do comportamento de conforto em `open` e evita saltos bruscos. | Requer 1 mapa estático `CIFRA_REGIONS` e testes cobrindo as 3 regiões. | **Escolhida (D-02)** |
| **C. Programação dinâmica global (Viterbi) em toda a cifra** | Minimiza custo global da sequência inteira de acordes. | Ótimo global teórico. | Comportamento menos previsível ao trocar manualmente 1 acorde (pode mudar acordes anteriores inesperadamente) e complexidade desnecessária para 5 estados por passo. | Descartada |

## 3. Alternativas avaliadas para UX dos controles e seletor individual

| Ponto de UX | Alternativa escolhida | Alternativa descartada | Justificativa |
|-------------|-----------------------|------------------------|---------------|
| Rótulos de modo global | `Menor salto` + `Só Shape C`, `Só Shape A`, `Só Shape G`, `Só Shape E`, `Só Shape D` | `Auto (Condução)` + `Shape C..D` | A palavra `"Só"` deixa imediatamente claro que clicar em `C/A/G/E/D` fixa **todos** os acordes da cifra naquele único formato para treino, em contraste direto com `"Menor salto"`. |
| Seletor das 3 regiões | Linha compacta `#cfRegionGroup` logo abaixo do modo (`Início (c.1–4)`, `Meio (c.5–8)`, `Agudo (c.9–12)`), exibida apenas quando `shapeFilter === "auto"` | Dropdown `<select>` nativo ou manter regiões visíveis no modo shape fixo | Botões segmentados permitem troca com 1 toque (alinhado ao resto do estúdio) e ocultar no modo shape fixo evita estado inoperante confuso. |
| Seletor individual por acorde | Barra `#cfChordShapePicker` no palco de detalhes com 5 botões mostrando `Shape + casas` (ex.: `G · Solta–3`) + marcação discreta da sugestão automática + botão `Voltar ao automático` quando personalizado | Modal ou menu suspenso oculto | O guitarrista compara de relance onde cada um dos 5 shapes cai no braço para aquele acorde específico e alterna com 1 clique ouvindo o resultado na hora. |

## 4. Padrões do código reutilizados

- Faixa compacta responsiva `.essential-strip` e `.control-block` de `src/styles/main.css` (Adendo `004`).
- Tokens cromáticos da Aba 4 (`--accent-cifra`, `--accent-cifra-soft`, `--diagram-*`) compatíveis com temas escuro e claro.
- Foco automático no braço horizontal via `focusFretboardRegion("cfFretboardSvg", ...)` já integrado em `renderCfDetail()`.
- Ponte global tipada `WINDOW_ACTIONS` em `src/ui/window-actions.ts` (`window.__BRACO_VIVO_API__`).
