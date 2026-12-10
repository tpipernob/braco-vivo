# Onboarding de Teste: Validador Ergonômico de Acordes e Alocação Real de Dedos

> Identificador: `008-validador-ergonomico`
> Data: `2026-12-10`

## 1. Verificação automatizada exaustiva

1. No diretório raiz (`/Users/tiagobonetti/Desktop/braco-vivo`), execute:
   ```bash
   npm run check
   ```
   **Esperado:** `0` erros TypeScript, `dist/braco-vivo.html` compilado como único artefato offline e `100%` dos testes Vitest aprovados (incluindo a varredura exaustiva das 12 tonalidades × 12 qualidades × 5 shapes × 5 estilos + *slash chords* + Abas 2 e 3).

## 2. Roteiro de validação visual em navegador real

1. Inicie `npm run preview` e abra `http://localhost:4173/braco-vivo.html`.
2. **Teste 1 — Contraexemplo `G` (Shape G, Worship Moderno) no modo Dedos:**
   - Vá à aba **Cifras** (`Exemplo Worship` já contém `G D/F# Em7 C`).
   - Abra **Ajustes** e clique em **Bolinhas: Graus** até ficar **Bolinhas: Dedos (1–4)**.
   - Clique em **Todos Lado a Lado** ou inspecione o acorde `1. G` no palco de detalhes.
   - **Verifique:** não existe dedo `1` duplicado atravessando a corda `D0` solta nem dedo `2` triplicado atravessando cordas mais graves/soltas; todos os dedos exibidos (`1–4` e `O` na solta) formam uma digitação 100% tocável.
3. **Teste 2 — Contraexemplo `D/F#` (Shape G, Worship Moderno):**
   - Clique em **Só Shape G** (ou selecione `D/F#` e escolha **Shape G** no seletor individual).
   - **Verifique:** não existe dedo `3` atravessando `D7` nem pestana impossível de dedo `4`; a nota mais grave continua sendo `F#` e a digitação é anatomicamente executável.
4. **Teste 3 — Barra visual discreta de pestana real (Abas 2, 3 e 4):**
   - Na aba **Cifras**, alterne para **Meio (c.5–8)** ou digite `F Bm C#m G` e observe os acordes fechados com pestana de dedo `1` (como `F` na casa 1 ou `Bm` na casa 2).
   - **Verifique:** aparece uma barra visual discreta (`.barre-bar`) conectando as cordas da pestana na casa correta, sem obstruir os números das bolinhas nem cortar `X` ou `O` no topo; acordes abertos sem pestana (como `Em7` ou `C` abertos) não exibem barra de pestana.
   - Alterne para as abas **Matrizes & Tríades** e **Worship Studio** no modo **Bolinhas: Dedos (1–4)** e confirme digitações válidas e barras de pestana coerentes.
5. **Teste 4 — Temas Escuro e Claro + Mobile (`360×740`):**
   - Alterne entre tema escuro e tema claro e verifique contraste legível da barra de pestana, dos números dos dedos e `0 px` de overflow horizontal sem erros de console.
