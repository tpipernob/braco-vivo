# Onboarding de Teste: Posicionamento CAGED e Condução na Aba de Cifras

> Identificador: `007-cifra-caged-conducao`
> Data: `2026-12-10`

## 1. Preparação do ambiente

1. No diretório raiz do projeto (`/Users/tiagobonetti/Desktop/braco-vivo`), execute a verificação completa de tipos, build e testes:
   ```bash
   npm run check
   ```
   **Esperado:** `0` erros TypeScript, `dist/braco-vivo.html` gerado como único arquivo em `dist/` e `100%` dos testes Vitest aprovados.
2. Suba o servidor de prévia local (ou abra `dist/braco-vivo.html` diretamente no navegador):
   ```bash
   npm run preview
   ```
3. Acesse a URL local exibida no terminal e clique na aba **Cifras** (`Montador de Cifra CAGED`).

## 2. Roteiro de validação funcional (Desktop e Mobile `360 px`)

### Teste 1 — Separação de controles e visibilidade imediata (`RF-01`, `RF-02`, `RF-06`)
1. Sem abrir o painel **Ajustes**, observe a faixa principal da aba **Cifras**.
2. **Verifique:** logo abaixo de **Estilo Musical**, aparece o bloco **Posicionamento no Braço (CAGED)** com os modos **Menor salto** (ativo por padrão) e **Só Shape C / A / G / E / D**, a linha **Região** (`Início (c.1–4)`, `Meio (c.5–8)`, `Agudo (c.9–12)`) e uma legenda curta explicando a opção ativa.
3. Clique em **Ajustes** (`⚙ Ajustes`).
4. **Verifique:** o bloco interno agora é exclusivo de **Visualização da Cifra** (*Destaque + Braço*, *Todos Lado a Lado*, *Sem Repetição*), sem nenhuma opção de shape CAGED misturada. Alternar entre *Todos Lado a Lado* e *Destaque + Braço* não muda o posicionamento CAGED selecionado.

### Teste 2 — Condução automática nas 3 regiões do braço (`RF-04`, `RF-03`)
1. Com a cifra padrão Worship (`G · D/F# · Em7 · C`) e modo **Menor salto** ativo:
   - Em **Início (c.1–4)**: confira que os acordes ficam próximos das casas iniciais (com cordas soltas onde aplicável).
   - Clique em **Meio (c.5–8)**: confira que a legenda atualiza imediatamente e os acordes se deslocam para a região média do braço (aprox. casas 5–8), com o braço horizontal centralizando automaticamente na região.
   - Clique em **Agudo (c.9–12)**: confira que os acordes se concentram na região aguda (aprox. casas 9–12), mantendo abertura confortável (`<= 4` casas) e áudio coerente ao tocar.
2. Toque no segundo acorde (`D/F#`) no trilho de acordes.
3. **Verifique:** o bloco explicativo no painel de detalhes explica claramente o formato escolhido, a região ativa e o deslocamento em casas em relação ao acorde anterior (`G`), sem códigos técnicos crus soltos.

### Teste 3 — Modo treino de formato fixo (`RF-02`, `RF-03`)
1. Clique em **Só Shape A** na faixa principal.
2. **Verifique:**
   - A linha de **Região** desaparece (pois o formato agora é fixo para treino).
   - A legenda explica imediatamente que todos os acordes da cifra estão fixados no Shape A para memorização desse formato ao longo do braço.
   - Todos os cartões do trilho exibem `Shape A` e o painel de detalhes confirma o modo treino.
3. Volte para **Menor salto**. A linha de **Região** reaparece preservando a última região selecionada.

### Teste 4 — Troca individual de formato por acorde e retorno ao automático (`RF-05`)
1. Selecione o terceiro acorde (`Em7`) no trilho.
2. No palco de detalhes, localize o seletor **Shape deste acorde** exibindo os 5 formatos (`C`, `A`, `G`, `E`, `D`) com a faixa real de casas de cada um (ex.: `E · Solta–2`, `A · c.7–9`).
3. Clique em um shape diferente do atual.
4. **Verifique:**
   - Apenas o 3º acorde muda no diagrama vertical, no braço horizontal, no cartão do trilho (sinalizado como `manual`), na visão **Todos Lado a Lado**, na tablatura e no áudio reproduzido.
   - O botão **Voltar ao automático** aparece ao lado do título do seletor individual.
5. Clique em **Voltar ao automático** e confirme que o acorde volta exatamente ao shape sugerido originalmente.
6. Faça um novo ajuste manual e em seguida edite a cifra (ou clique em **Exemplo MPB** / **Sem Repetição**): confirme que o ajuste manual é limpo sem erro.

### Teste 5 — Casos negativos e responsividade (`RF-06`)
1. Clique em **Editar Cifra** → **Limpar**.
2. **Verifique:** o seletor individual de shape é ocultado, nenhuma mensagem de deslocamento inválido aparece e alternar modos/regiões na faixa principal continua atualizando a legenda sem erros no console.
3. Digite apenas `G` e clique em **Montar Cifra Agora**: confirme que o detalhe explica a posição inicial sem mencionar acorde anterior inexistente.
4. Redimensione a viewport para `360×740` e alterne entre tema **Escuro** e **Claro**: confirme contraste legível, botões tocáveis (`>= 44 px`) e `0 px` de rolagem horizontal na página.
