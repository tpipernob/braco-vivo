# Investigation: Remoção de Textos Excessivos e Técnicos da Interface

> Identificador: `006-limpeza-textos-excessivos`
> Data: `2026-12-10`
> Requirements: `_reversa_forward/006-limpeza-textos-excessivos/requirements.md`

## 1. Mapeamento exato das ocorrências no código-fonte

### 1.1. Rodapé em `index.html` (linhas 979–981)
```html
<footer>
  Braço Vivo — Estúdio Interativo de Guitarra &bull; Arquivo autônomo HTML5 + Web Audio API &bull; Funciona offline em computadores, tablets e smartphones.
</footer>
```
- Alvo confirmado (`1a`): substituir por:
```html
<footer>
  Braço Vivo — Estúdio Interativo de Guitarra
</footer>
```

### 1.2. Os 4 parágrafos `.stage-desc` em `index.html`
- Linha 135 (`#viewPenta`): `<p class="stage-desc">Shapes CAGED, pivô na 5ª corda (A), 7 Células Geométricas replicáveis e Mapa Fantasma.</p>`
- Linha 305 (`#viewChords`): `<p class="stage-desc">Explore os 7 graus do campo harmônico na mesma caixa de 4 casas ou estude Tríades e Inversões por grupo de cordas.</p>`
- Linha 547 (`#viewWorship`): `<p class="stage-desc">Voicings modernos com banda, 5 Matrizes CAGED Worship, dedos pivô em comum, Pad contínuo e comparação A → B.</p>`
- Linha 804 (`#viewCifra`): `<p class="stage-desc">Cole a cifra com letra, filtre por estilo musical e explore voicings CAGED, diagrama vertical, braço e tablatura.</p>`
- Alvo confirmado (`2b`): remover os 4 elementos.

### 1.3. Regras CSS associadas em `src/styles/main.css`
- Linhas 555–559: `.stage-desc { display: none; font-size: 0.82rem; color: var(--text-muted); }`
- Linhas 1794–1796 (`@media (min-width: 768px)`): `.stage-desc { display: block; }`
- Linhas 1699–1704: `footer { text-align: center; font-size: 0.76rem; color: var(--text-dim); padding: 8px 4px 12px; }` — preservada integralmente para a assinatura enxuta do rodapé.

### 1.4. Dependências em TypeScript e testes
- Busca em `src/` (`grep -rn "stage-desc\|Arquivo autônomo\|Funciona offline\|footer"`): **0 referências** em código TypeScript.
- Busca em `tests/`: `tests/singlefile-bundle.test.ts` (linha 113) verifica `expect(dom.window.document.querySelector("footer")?.textContent).toContain("Braço Vivo — Estúdio Interativo de Guitarra")`, compatível com `1a` e passível de fortalecimento para igualdade exata após `.trim()`.

### 1.5. Textos explicitamente preservados (`2b` e `3a`)
- Cabeçalho: `<span class="nav-brand-tagline">Estúdio Interativo de Guitarra</span>` (`index.html` linha 50).
- Barra do braço horizontal nas 4 abas: `&bull; Arraste para explorar` (`index.html` linhas 220, 476, 676, 949).
- Dica de abafamento na Aba 2: `<span id="mcMuteHint">Mute (X) sempre visível</span>` (`index.html` linha 399).
- Instruções de montagem de progressão nas Abas 2 e 3 (`index.html` linhas 510–512 e 767–769).
- Os 4 readouts de toque (`#hoverReadout`, `#mcHoverReadout`, `#wsHoverReadout`, `#cfHoverReadout`).
