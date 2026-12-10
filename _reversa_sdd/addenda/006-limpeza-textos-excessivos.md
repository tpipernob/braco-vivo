# Adendo: Remoção de Textos Excessivos e Técnicos da Interface

> Identificador: `006-limpeza-textos-excessivos`
> Data: `2026-12-10T18:49:00Z`
> Cenário: `legado`

## Vigência

Vigente desde 2026-12-10.

## Resumo da entrega

Esta entrega removeu textos técnicos e descritivos excessivos da interface pública do **Braço Vivo — Estúdio Interativo de Guitarra** conforme as decisões confirmadas na Sessão de Esclarecimentos (`1a`, `2b`, `3a`): reduziu o elemento `<footer>` em `index.html` para exibir estritamente `Braço Vivo — Estúdio Interativo de Guitarra` (retirando `"• Arquivo autônomo HTML5 + Web Audio API • Funciona offline em computadores, tablets e smartphones."`), removeu os 4 parágrafos descritivos `<p class="stage-desc">` dos cabeçalhos das abas e podou as duas regras CSS órfãs `.stage-desc` em `src/styles/main.css`, mantendo intactos o subtítulo `.nav-brand-tagline`, todas as dicas instrucionais internas das 4 abas, o pacote completo de `3` ícones offline no artefato único `dist/braco-vivo.html` (`271,83 kB`, `0` CDNs, `0` `fetch()`), os `28` snapshots históricos em `archive/` e `100%` dos testes automatizados (`32/32` aprovados em 5 suítes), com validação visual em navegador real (`0` erros de console e `0 px` de overflow horizontal nos temas escuro e claro). Todas as **6 de 6 ações** (`T001`–`T006`) de `actions.md` foram concluídas.

## Impacto por artefato da extração

| Artefato | Seção | Tipo de impacto | Delta |
|---|---|---|---|
| `_reversa_sdd/architecture.md` | `#1-visao-geral-arquitetural` | `regra-alterada` | `index.html` e `src/styles/main.css` passam a exibir `<footer>` enxuto (`Braço Vivo — Estúdio Interativo de Guitarra`, sem jargão técnico) e removem os 4 parágrafos `.stage-desc` e suas 2 regras CSS órfãs, mantendo `.nav-brand-tagline` e as dicas instrucionais internas; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/domain.md` | `#2-regras-de-negocio-implicitas` | `regra-alterada` | Formalizadas as regras de interface limpa (`RN-01` rodapé sem jargão de infraestrutura e `RN-02` ausência de `.stage-desc` preservando dicas internas e `.nav-brand-tagline`), mantendo inalteradas todas as regras musicais, o tema `braco_vivo_theme` e a autonomia 100% offline de `dist/braco-vivo.html`; ver `legacy-impact.md` da feature. |
| `_reversa_sdd/inventory.md` | `#5-pontos-de-entrada-infraestrutura-e-testes` | `regra-alterada` | Estendidas `tests/branding-and-theme.test.ts` e `tests/singlefile-bundle.test.ts` (`32/32` testes aprovados em 5 suítes) garantindo ausência dos textos técnicos removidos e de `.stage-desc`, assinatura exata de `<footer>` e preservação de `dist/braco-vivo.html` (`271,83 kB`) e dos `28` arquivos em `archive/`; ver `legacy-impact.md` da feature. |

## Regras sob vigilância

- `W001`, `W002` — detalhes completos em `_reversa_forward/006-limpeza-textos-excessivos/regression-watch.md`.

## Fontes

- `_reversa_forward/006-limpeza-textos-excessivos/requirements.md`
- `_reversa_forward/006-limpeza-textos-excessivos/legacy-impact.md`
- `_reversa_forward/006-limpeza-textos-excessivos/regression-watch.md`
- `_reversa_forward/006-limpeza-textos-excessivos/progress.jsonl`
