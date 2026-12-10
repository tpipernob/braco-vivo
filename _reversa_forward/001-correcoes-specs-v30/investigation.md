# Investigation: Correções e Melhorias Mapeadas nas Specs (v30 → v31)

> Identificador: `001-correcoes-specs-v30`
> Data: `2026-12-10`

## 1. Análise de Causa Raiz no Código Legado (`sistema-estudo-guitarra-v30.html`)

### 1.1 Condição de corrida em `stopWorshipPad()` (`L5830-L5849`)
- **Código atual:**
  ```javascript
  if (worshipPadNodes) {
    try {
      const now = audioCtx ? audioCtx.currentTime : 0;
      worshipPadNodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.15);
      setTimeout(() => {
        worshipPadNodes.oscs.forEach(o => { try { o.stop(); } catch (e) {} });
        worshipPadNodes = null;
      }, 400);
    } catch (e) {
      worshipPadNodes = null;
    }
  }
  ```
- **Causa raiz:** `startWorshipPad()` (`L5851`) invoca `stopWorshipPad()` e imediatamente atribui novos nós à variável global `worshipPadNodes = { oscs, masterGain }` (`L5892`). Quando o `setTimeout` agendado 400 ms antes dispara, ele lê a variável global já sobrescrita, chama `o.stop()` nos **novos** osciladores (silenciando o pad recém-iniciado) e deixa os osciladores antigos sem `stop()` explícito (apenas com ganho em `0.0001`).
- **Correção exata:** capturar `const nodesToStop = worshipPadNodes; worshipPadNodes = null;` de forma síncrona antes do `setTimeout`, operando exclusivamente sobre `nodesToStop` no callback de 400 ms (incluindo `disconnect()` seguro no `masterGain` se disponível).

### 1.2 Desligamento do Ambient Pad em `switchMainTab()` (`L2142-L2180`)
- **Código atual:** `switchMainTab(tabName)` chama apenas `stopAudio()` (`L2143`).
- **Cuidado crítico:** `stopAudio()` (`L2249`) é chamado ao clicar em acordes e trocar variações **dentro** da própria Aba 3 (`refreshWorshipTab`, `playActiveWorshipChord`), onde o Ambient Pad deve continuar soando como acompanhamento. Portanto, `stopWorshipPad()` **não** deve ser colocado dentro de `stopAudio()`, e sim em `switchMainTab(tabName)` quando `tabName !== "worship"` (com guarda `if (typeof stopWorshipPad === "function") stopWorshipPad();`).

### 1.3 Acoplamento de `muteEnabled` nos marcadores `X` das Abas 2 e 3
- **Aba 2 — Matriz (`buildVerticalMatrixSvg`, `L4362-L4364`):**
  - Atual:
    ```javascript
    const isMutedByMatrix = matDef.mutedStrings.includes(sIdx);
    const isMutedByChord = mcState.muteEnabled && activeChordData && !usedStringsSet.has(sIdx);
    const showMuteX = mcState.muteEnabled && (isMutedByMatrix || isMutedByChord);
    ```
  - Novo:
    ```javascript
    const isMutedByMatrix = matDef.mutedStrings.includes(sIdx);
    const isMutedByChord = Boolean(activeChordData && !usedStringsSet.has(sIdx));
    const showMuteX = isMutedByMatrix || isMutedByChord;
    ```
  - Efeito: na Matriz Base (`activeChordData === null`), apenas `isMutedByMatrix` acende (cor `#0f172a`); em acordes selecionados, cordas fora da matriz (`#0f172a`) e cordas não tocadas pelo acorde (`#d97706`) exibem `X` e linha tracejada sempre, independente de `mcState.muteEnabled`.
- **Aba 2 — Tríades (`buildVerticalTriadSvg`, `L4620`):**
  - Atual: `const isMuted = mcState.muteEnabled && !activeStrings.has(sIdx);`
  - Novo: `const isMuted = !activeStrings.has(sIdx);`
- **Aba 3 — Worship (`buildVerticalWorshipSvg`, `L6124`):**
  - Atual: `const isMuted = wsState.muteEnabled && !activeStrings.has(sIdx);`
  - Novo: `const isMuted = !activeStrings.has(sIdx);`

### 1.4 Recorte superior em `buildCfVerticalSvg()` (`L7295-L7296`)
- **Prova geométrica atual (`v30`):**
  - Normal (`isMini = false`): `topPad = 34`, `cy (open) = 34 - 21 = 13`, `dotRadius = 14`, anel verde `isTopNote` tem raio `(14 - 2) + 3.5 = 15.5` → topo em `13 - 15.5 = -2.5 px` (corta fora do `viewBox="0 0 250 295"`).
  - Mini (`isMini = true`): `topPad = 28`, `cy (open) = 28 - 17 = 11`, `dotRadius = 11.5`, anel verde tem raio `(11.5 - 2) + 3.5 = 13` → topo em `11 - 13 = -2.0 px`.
- **Prova geométrica corrigida (`v29` restaurado na `v31`):**
  - `topPad = isMini ? 34 : 42`, `bottomPad = isMini ? 26 : 30`.
  - Normal: `cy = 42 - 21 = 21`, topo do anel = `21 - 15.5 = +5.5 px` (stroke `2px` → margem real `+4.5 px >= 1`).
  - Mini: `cy = 34 - 17 = 17`, topo do anel = `17 - 13 = +4.0 px` (stroke `2px` → margem real `+3.0 px >= 1`).
  - Altura útil da grade (`gridH`): normal `295 - 42 - 30 = 223 px` (`rowStep = 55.75`), mini `255 - 34 - 26 = 195 px` (`rowStep = 48.75`), mantendo rótulos das cordas (`y = height - 10` / `height - 8`) bem separados da grade.

## 2. Estratégia de Verificação Automatizada (`RF-05`)
- Extrair o bloco `<script>` de `sistema-estudo-guitarra-v31.html` em Node.js (`vm.runInNewContext`) fornecendo um harness determinístico leve:
  - Mock de `document` (elementos mínimos com `setAttribute`, `appendChild`, `classList`, `querySelector*`, `getElementById`) que grava a árvore SVG real criada via `createElementNS`.
  - Mock de `AudioContext` que registra cada oscilador criado (`started`, `stopped`, `frequency`) e timers controlados para simular saltos de tempo (`200 ms`, `400 ms`, `600 ms`) sem depender de sleeps reais longos.
  - Validação de hash SHA-256 de `sistema-estudo-guitarra-v30.html` garantindo preservação intacta, e verificação de 0 URLs externas em `v31`.
