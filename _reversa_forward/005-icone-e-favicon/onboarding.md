# Onboarding de Verificação: Ícone Oficial e Favicon do Braço Vivo

> Identificador: `005-icone-e-favicon`
> Data: `2026-12-10`

Este guia permite que qualquer pessoa valide localmente o ícone oficial, o favicon, o ícone de atalho móvel e a autonomia offline após a conclusão da implementação.

## 1. Pré-requisitos

- Node.js instalado na máquina e dependências de desenvolvimento já presentes (`node_modules/`).
- Estar na raiz do repositório `/Users/tiagobonetti/Desktop/braco-vivo`.

## 2. Verificação automatizada completa

Execute o comando padrão do projeto:

```bash
npm run check
```

Verifique na saída:
1. `tsc --noEmit` encerra com `0` erros TypeScript.
2. `vite build` gera **exclusivamente** `dist/braco-vivo.html` (sem arquivos `.svg` ou `.png` soltos em `dist/` e sem `dist/pentatonica.html`).
3. `vitest run` aprova `100%` dos testes, incluindo:
   - presença dos 3 vínculos de ícone (`svg`, `png 32×32`, `apple-touch-icon 180×180`) em `index.html` e em `dist/braco-vivo.html`;
   - incorporação offline via `data:` URIs em `dist/braco-vivo.html` (`0` URLs externas);
   - segurança do SVG (`0` `<script>`, `0` atributos `on*`, `0` referências externas);
   - acréscimo de peso `<= 25 KB`;
   - preservação integral dos `28` arquivos em `archive/`.

## 3. Conferência visual no navegador (modo desenvolvimento)

1. Inicie o servidor local:
   ```bash
   npm run dev
   ```
2. Abra a URL exibida no navegador.
3. Confirme:
   - Na **aba do navegador**, o medalhão escuro do **Braço Vivo** aparece nítido em `16 × 16` px (sem ícone genérico).
   - No **cabeçalho da aplicação**, `.nav-brand-mark` exibe exatamente o mesmo medalhão de braço + notas.
   - Alterne entre os temas **Escuro** e **Claro** pelo botão no canto superior direito: o medalhão no cabeçalho e o favicon na aba permanecem legíveis e com alto contraste, com `0` erros no console.

## 4. Conferência offline do artefato único (`file://`)

1. Abra diretamente `dist/braco-vivo.html` no navegador (duplo clique ou arrastando o arquivo para uma aba).
2. Desconecte a rede (ou ative o modo Offline no DevTools) e recarregue a página.
3. Confirme:
   - A aba exibe o favicon do **Braço Vivo** normalmente.
   - A aba **Network** do DevTools registra `0` requisições externas.
   - O **Console** registra `0` erros.

## 5. Regeneração determinística dos PNGs (quando o SVG for editado)

Se `src/assets/favicon.svg` passar por ajuste futuro, execute:

```bash
node scripts/generate-icons.mjs
```

Em seguida rode `npm run check` para reconstruir `dist/braco-vivo.html` e validar todos os contratos.
