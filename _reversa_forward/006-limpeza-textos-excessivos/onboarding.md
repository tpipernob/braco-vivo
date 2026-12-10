# Onboarding de Verificação: Limpeza de Textos Excessivos

> Identificador: `006-limpeza-textos-excessivos`
> Data: `2026-12-10`

## 1. Verificação automatizada

Na raiz `/Users/tiagobonetti/Desktop/braco-vivo`, execute:

```bash
npm run check
```

Confirme:
1. `tsc --noEmit` encerra com `0` erros.
2. `vite build` gera exclusivamente `dist/braco-vivo.html`.
3. `vitest run` aprova `100%` dos testes, incluindo:
   - `0` ocorrências de `"Arquivo autônomo HTML5 + Web Audio API"` e `"Funciona offline em computadores, tablets e smartphones"` em `index.html` e `dist/braco-vivo.html`;
   - `<footer>` contendo exatamente `"Braço Vivo — Estúdio Interativo de Guitarra"`;
   - `0` elementos `.stage-desc` no HTML;
   - preservação de `.nav-brand-tagline` e das dicas instrucionais internas;
   - preservação dos `3` ícones embutidos offline e dos `28` arquivos em `archive/`.

## 2. Conferência visual no navegador

1. Inicie `npm run dev` e abra a URL exibida no navegador (ou abra diretamente `dist/braco-vivo.html` via `file://`).
2. Navegue pelas 4 abas (`Pentatônica`, `Acordes`, `Worship`, `Cifra`) nos temas **Escuro** e **Claro**:
   - O cabeçalho mantém **Braço Vivo • Estúdio Interativo de Guitarra**.
   - Os títulos das 4 abas aparecem limpos, sem os parágrafos descritivos `.stage-desc`.
   - As dicas internas (`• Arraste para explorar`, `Mute (X) sempre visível`, instruções de sequência e readouts ao toque) permanecem visíveis e funcionais.
   - O rodapé exibe exclusivamente `Braço Vivo — Estúdio Interativo de Guitarra`, sem erros no console e com `0` px de transbordamento horizontal.
