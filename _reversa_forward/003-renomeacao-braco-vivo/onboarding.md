# Onboarding de Teste: Braço Vivo — Estúdio Interativo de Guitarra

> Identificador: `003-renomeacao-braco-vivo`
> Data: `2026-12-10`

Siga os passos abaixo para validar manualmente e automaticamente que a renomeação para **Braço Vivo** foi efetivada por completo.

## 1. Validação automatizada completa

No diretório raiz do projeto, execute:

```bash
npm run check
```

Resultado esperado:
- Checagem estática de tipos conclui com `0` erros.
- O build gera apenas `dist/braco-vivo.html` (sem `dist/pentatonica.html`).
- Todas as suítes de testes passam com `100%` de aprovação (incluindo `tests/branding-and-theme.test.ts`, `tests/singlefile-bundle.test.ts`, `tests/theory-and-parser.test.ts` e `tests/regression-v31.test.ts`).

## 2. Teste visual e interativo offline (`file://`)

1. Abra `dist/braco-vivo.html` diretamente no navegador (duplo clique ou `open dist/braco-vivo.html`).
2. Confirme na aba do navegador que o título exibe **Braço Vivo — Estúdio Interativo de Guitarra**.
3. Confirme na barra superior a marca **Braço Vivo • Estúdio Interativo de Guitarra** com o ícone de braço/trastes e o botão **Tema Claro / Tema Escuro**.
4. Alterne entre Tema Claro e Tema Escuro e verifique o contraste da marca, das 4 abas e do rodapé.
5. Navegue pelas 4 abas (Escala Pentatônica, Matrizes CAGED & Tríades, Worship Studio e Cifra CAGED por Estilo) e toque ao menos uma nota ou acorde em cada aba para confirmar paridade sonora e visual.

## 3. Teste de migração retrocompatível de tema

1. No DevTools do navegador (aba *Application → Local Storage*), apague `braco_vivo_theme` e crie manualmente `pentatonica_theme` com valor `light`.
2. Recarregue a página `dist/braco-vivo.html`.
3. Confirme que o aplicativo abre automaticamente no **Tema Claro** e passa a salvar a preferência em `braco_vivo_theme`.

## 4. Verificação do mini-site de documentação e Git

1. Abra `_reversa_docs/index.html` no navegador e confirme que o cabeçalho, `<title>` e selo exibem **Braço Vivo**.
2. Clique no card/link **Aba 1: Pentatônica e Células Geométricas** (`features/pentatonica.html`) e confirme que a navegação continua funcionando sem links quebrados.
3. No terminal, execute `git status` e `git log -n 2` para confirmar branch `main` limpa com o commit da renomeação.
