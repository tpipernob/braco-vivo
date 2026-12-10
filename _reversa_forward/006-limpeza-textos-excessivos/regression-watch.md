# Regression Watch: Remoção de Textos Excessivos e Técnicos da Interface

> Identificador: `006-limpeza-textos-excessivos`
> Data: `2026-12-10`

## Itens sob vigilância

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|---|---|---|---|---|
| W001 | `_reversa_sdd/soul.md#3-decisoes-fundadoras` (D1) e `_reversa_sdd/addenda/003-renomeacao-braco-vivo.md` | `<footer>` em `index.html` e `dist/braco-vivo.html` exibe estritamente `"Braço Vivo — Estúdio Interativo de Guitarra"`, com `0` ocorrências de `"Arquivo autônomo HTML5 + Web Audio API"` e `"Funciona offline em computadores, tablets e smartphones"`. | ausência | Reintrodução das frases técnicas no rodapé ou alteração não aprovada da assinatura de `<footer>`. |
| W002 | `_reversa_sdd/architecture.md#1-visao-geral-arquitetural` (atualizado por `004-redesign-mobile-first`) | `index.html`, `src/styles/main.css` e `dist/braco-vivo.html` contêm `0` elementos ou regras `.stage-desc`, mantendo preservados `.nav-brand-tagline` (`Estúdio Interativo de Guitarra`) e as dicas instrucionais internas das 4 abas. | ausência | Reintrodução de parágrafos `.stage-desc` ou remoção acidental de `.nav-brand-tagline` / readouts de toque. |

## Observações

- Nenhuma observação adicional registrada.

## Histórico de re-extrações

<!-- Preenchido automaticamente pelo agente reverso quando `/reversa` rodar novamente sobre o código evoluído. -->

## Arquivadas

<!-- Itens arquivados após estabilização em re-extrações futuras. -->
