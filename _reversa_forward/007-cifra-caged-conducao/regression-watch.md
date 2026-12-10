# Regression Watch: Melhoria do Posicionamento CAGED e Condução na Aba de Cifras

> Identificador: `007-cifra-caged-conducao`
> Data: `2026-12-10`

## Itens sob vigilância

| ID | Origem (arquivo, seção) | Regra esperada após mudança | Tipo de verificação | Sinal de violação |
|----|-------------------------|-----------------------------|---------------------|-------------------|
| W001 | `_reversa_sdd/montador-cifra/requirements.md#regras-de-negocio` (`RN-07`) | No modo `shapeFilter === "auto"`, `resolveVoicingsForChords()` suporta as 3 regiões (`open`, `mid`, `high`) com custo balanceado contra deriva (`0.55` proximidade + `0.45` região), bônus de corda solta apenas em `open`, `maxFret <= 19`, abertura `<= 4` casas e `shapeOverrides` pontuais sem perturbar demais acordes. | `redação` | Extração descrever `targetCenterFret = 2.5` único sem regiões ou sem suporte a overrides pontuais, ou violar abertura `<= 4` / casa `<= 19`. |
| W002 | `_reversa_sdd/montador-cifra/requirements.md#requisitos-funcionais` (`RF-03`) | A Aba 4 separa **Posicionamento no Braço (CAGED)** (`#cfPositionBlock` na faixa principal, com **Menor salto**, **Só Shape C/A/G/E/D**, 3 regiões e legenda dinâmica `#cfPositionDesc`) de **Visualização da Cifra** (em `#settingsPanel_cifra`) e oferece seletor individual `#cfChordShapePicker` com retorno ao automático. | `presença` | Reaparecimento do rótulo `"Filtro de Shape CAGED & Visualização"` ou `"Auto (Condução)"`, ou ausência de `#cfPositionBlock`, `#cfRegionButtons` ou `#cfChordShapePicker`. |
| W003 | `_reversa_sdd/addenda/004-redesign-mobile-first.md` (`RN-05` / Aba 4) | Os controles promovidos para a faixa principal da Aba 4 (`#cfPositionBlock`) e o seletor individual (`#cfChordShapePicker`) mantêm alvos mínimos de toque `>= 44 × 44 px` no mobile (`360 px`), `0 px` de overflow horizontal, ausência de `.stage-desc` e contraste preservado no estado `:hover` em ambos os temas. | `presença` | Botões de `#cfPositionBlock` ou `#cfChordShapePicker` abaixo de `44 px` em mobile, overflow horizontal `> 0 px`, retorno de `.stage-desc` ou perda de contraste em `.active-cifra:hover` / `.btn-play-cifra:hover`. |

## Observações

> Nenhuma observação de baixa confidência (`🟡` ou `🔴`) nesta entrega; todas as alterações derivam de regras `🟢` confirmadas na extração e nas decisões `1a`, `2a`, `3a` da Sessão de Esclarecimentos.

## Histórico de re-extrações

*(Vazio — será preenchido automaticamente quando `/reversa` for executado novamente.)*

## Arquivadas

*(Vazio)*
