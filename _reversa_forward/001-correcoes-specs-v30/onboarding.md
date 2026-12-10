# Onboarding de Teste: Correções e Melhorias (v31)

> Identificador: `001-correcoes-specs-v30`
> Data: `2026-12-10`

## Pré-requisito antes do `/reversa-coding`
Como `sistema-estudo-guitarra-v31.html` fica na raiz do projeto (fora das pastas próprias do Reversa), antes de rodar `/reversa-coding` edite `.reversa/reversa-config.json` para liberar apenas esse caminho:

```json
{
  "version": 1,
  "allowLegacyEdits": true,
  "allowedPaths": [
    "sistema-estudo-guitarra-v31.html"
  ]
}
```

## 1. Teste Automatizado (RF-05)
Após `/reversa-coding` gerar a `v31` e o verificador, rode na raiz do projeto:

```bash
node _reversa_forward/001-correcoes-specs-v30/verify-v31.mjs
```

Resultado esperado: todos os testes de `RF-01` a `RF-04`, integridade de `v30` e validação offline passam com código de saída `0`.

## 2. Teste Manual no Navegador (`file://`)
Abra `sistema-estudo-guitarra-v31.html` com duplo clique (ou `open sistema-estudo-guitarra-v31.html` no macOS):

1. **RF-01 (Troca de tom com Ambient Pad):** vá na Aba 3 (`Worship Studio`), clique em `Pad: OFF` → `Pad: ON` em Sol (G). Clique rapidamente em `C`, `D` e `E` e aguarde 2 segundos. Confirme que o pad continua soando limpo apenas em `E` com o botão `Pad: ON`.
2. **RF-02 (Troca de aba desliga o Pad):** com o pad tocando na Aba 3, clique na Aba 1 (`Pentatônica`). Confirme que o pad silencia suavemente (< 0,5 s) e, ao voltar para a Aba 3, o botão mostra `Pad: OFF`.
3. **RF-03 (Marcadores `X` sempre visíveis):**
   - Na Aba 2 (`Matrizes CAGED`), deixe o som **ATIVO** (`Mudo: OFF`). Na `Matriz Base`, confirme o `X` na 6ª corda (E) na Matriz 1 (`am_c`). Clique em qualquer grau (ex.: `I`) e confirme `X` nas cordas não tocadas. Alterne para `Tríades` e confirme 3 marcadores `X` com som ativo.
   - Na Aba 3 (`Worship Studio`), com `Mudo: OFF`, confirme `X` nas cordas não usadas do acorde.
   - Ligue e desligue o botão `Mudo` em ambas as abas e confirme que apenas o som muda, nunca os `X`.
4. **RF-04 (Diagramas da Aba 4 sem corte no topo):** na Aba 4 (`Montador de Cifra`), carregue a cifra exemplo Worship (`G`, `D/F#`, `Em7`, `C`). Selecione `Em7` no modo individual e depois alterne para `Todos os Acordes Lado a Lado`. Confirme que os círculos `O` de corda solta e o anel verde na 1ª corda ficam inteiramente visíveis sem corte no topo.
