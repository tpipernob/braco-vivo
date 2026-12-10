# Onboarding de Teste: Redesign Mobile-First do Estúdio Braço Vivo

> Identificador: `004-redesign-mobile-first`
> Data: `2026-12-10`

Este guia mostra como construir, validar automaticamente e testar manualmente o novo layout mobile-first do **Braço Vivo** em celular, tablet e computador.

## 1. Pré-requisitos e build local

No diretório raiz do projeto (`/Users/tiagobonetti/Desktop/braco-vivo`):

1. Execute a validação completa (tipagem, build do arquivo único offline e suíte automatizada):
   ```bash
   npm run check
   ```
2. Confirme que:
   - `tsc --noEmit` encerra com `0` erros.
   - `dist/braco-vivo.html` é gerado com sucesso (sem criar `dist/pentatonica.html`).
   - Todos os testes em `tests/` passam (`100%`).
3. Para inspecionar interativamente no navegador com recarregamento instantâneo:
   ```bash
   npm run dev
   ```
   Ou abra `dist/braco-vivo.html` diretamente no navegador (`file://`) para validar o modo 100% offline.

## 2. Roteiro de verificação em smartphone (`360 × 740` e `390 × 844`)

1. **Navegação e primeira dobra (`RF-01`, `RF-02`):**
   - Abra o app em emulação mobile (`390 × 844 px` e `360 × 740 px`).
   - Confirme que a barra inferior exibe 4 abas fixas (`Pentatônica`, `Acordes`, `Worship`, `Cifra`) com alvos `>= 44 × 44 px`.
   - Confirme que o cabeçalho compacto exibe **Braço Vivo** e o alternador de tema, e que o seletor de tonalidade + braço da guitarra já aparecem sem rolar por múltiplos blocos de filtros.
   - Confirme `0 px` de rolagem horizontal na página inteira (`document.documentElement.scrollWidth <= window.innerWidth`).
2. **Painel "Ajustes" recolhível (`RF-02`, `RN-02`):**
   - Toque em **"Ajustes"** na Aba 1 e verifique a expansão de Rótulo, Blue Note, Mapa Fantasma, Oitava e Mudo; toque novamente para recolher.
3. **Braço horizontal com foco automático e toque (`RF-03`):**
   - Na Aba 1, selecione tonalidade `A` e mude entre Shapes `1`, `3` e `5` (ou Células Geométricas).
   - Confirme que o braço desliza automaticamente para centralizar as casas ativas e que o indicador exibe a região visível.
   - Toque diretamente em uma nota no braço e confirme som (com áudio ligado), destaque das oitavas e atualização do visor de nota/corda/casa/intervalo.
4. **Barra fixa de áudio e Ambient Pad (`RF-05`, `RN-04`):**
   - Role até as tablaturas na Aba 1 e confirme que a barra fixa de áudio continua acessível acima da barra inferior (`Ouvir`, `Parar`, `Mudo`, `BPM`).
   - Vá para a aba **Worship**, ligue o **Pad** pela barra fixa de áudio e troque para a aba **Pentatônica**: o som do Pad deve parar imediatamente e o botão voltar a `OFF` ao retornar para **Worship**.
5. **Diagramas verticais no tema escuro e claro (`RF-07`, `RF-09`):**
   - Nas abas **Acordes**, **Worship** (incluindo `Comparar A → B` e `Todos os 7`) e **Cifra**, confirme que os diagramas verticais usam superfície grafite escura suave no tema escuro (sem fundo branco ofuscante) e superfície clara nítida ao alternar para o tema claro.
   - Verifique que os marcadores `X` de cordas abafadas permanecem visíveis com o som ligado (`Mudo: OFF`).
6. **Fluxo do Montador de Cifra (`RF-08`):**
   - Na aba **Cifra**, toque em **"Editar Cifra"**, carregue um exemplo ou cole uma cifra em português, toque em **"Montar Cifra Agora"** e confirme o recolhimento do editor liberando os acordes, diagrama e braço.
   - Limpe o campo de cifra e confirme que aparece mensagem clara de estado vazio sem erro nem quebra visual.

## 3. Roteiro de verificação em tablet e computador (`768 px` e `1280 × 800`)

1. Em `1280 × 800 px`, confirme que a navegação aparece no topo (sem barra inferior nem `#mobileAudioDock`), os controles ficam visíveis de forma organizada, o braço inteiro de 19 casas cabe sem barra de rolagem horizontal forçada e a grade de 7 acordes exibe `3` ou `4` colunas.
2. Teste ampliação de zoom do navegador até `200%` e navegação por teclado (`Tab` / `Enter`) verificando foco visível e ausência de bloqueio de zoom.
