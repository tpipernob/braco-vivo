# Onboarding: Como Testar a Feature `002-modularizacao-e-git`

> Identificador: `002-modularizacao-e-git`
> Pré-requisitos: Node.js (`>= 20`, verificado `v26.15.0`), npm (`11.21.3`), Git (`2.54.0`) e navegador moderno.

## 0. Pré-requisito antes do `/reversa-coding` (Política do Reversa)

Atualmente `.reversa/reversa-config.json` restringe escritas fora das pastas do Reversa apenas a `sistema-estudo-guitarra-v31.html`. Como esta feature cria a nova estrutura modular (`src/`, `tests/`, `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `README.md`, `.gitignore`), gera `dist/pentatonica.html`, inicializa `.git/` e move os 28 HTMLs históricos para `archive/`, o usuário deve atualizar manualmente `.reversa/reversa-config.json` antes de rodar `/reversa-coding`.

**Opção recomendada (liberação do projeto):**
```json
{
  "version": 1,
  "allowLegacyEdits": true,
  "allowedPaths": []
}
```

*(Ou, se preferir manter lista explícita de caminhos, inclua: `"package.json"`, `"package-lock.json"`, `"tsconfig.json"`, `"vite.config.ts"`, `"index.html"`, `".gitignore"`, `"README.md"`, `"src/**"`, `"tests/**"`, `"dist/**"`, `"archive/**"`, `"sistema-estudo-*.html"`.)*

---

## 1. Instalação e Checagem Estática de Tipos

No diretório raiz `/Users/tiagobonetti/Desktop/Pentatonica`:

```bash
npm install
npm run typecheck
```

**Resultado esperado:** `tsc --noEmit` conclui sem erros (código de saída `0`).

## 2. Executar a Suíte Automatizada de Testes

```bash
npm test
```

**Resultado esperado:**
- Todos os testes em `tests/` passam (exit code `0`), cobrindo:
  - `W001`: `stopWorshipPad()` sem condição de corrida ao alternar tom com pad ativo.
  - `W002` / `W003`: Marcadores `X` sempre visíveis nas Abas 2 (inclusive Matriz Base) e 3 independentemente de `muteEnabled`.
  - `W004`: Margens `topPad = 42 / 34` e `bottomPad = 30 / 26` na Aba 4 (`buildCfVerticalSvg`).
  - `O001`: Desligamento automático do Ambient Pad ao trocar para fora da Aba 3, preservando-o em ações internas da Aba 3.
  - Algoritmos musicais centrais (relativas, células geométricas, inversões de tríades, pivôs worship e parser PT-BR de cifras).

## 3. Gerar e Validar o Artefato Único Offline (`dist/pentatonica.html`)

```bash
npm run build
```

**Validação manual no navegador (duplo clique offline):**
1. Abra `dist/pentatonica.html` diretamente no navegador (duplo clique no Finder ou `open dist/pentatonica.html`, protocolo `file://`).
2. Verifique o console do navegador: **zero erros**.
3. Teste as 4 abas:
   - **Aba 1 (Pentatônica):** alterne tonalidade, modo Maior/Menor, células geométricas e toque uma escala.
   - **Aba 2 (Matrizes CAGED & Tríades):** confira `X` nas cordas abafadas inclusive na Matriz Base e alterne entre Matriz e Tríades.
   - **Aba 3 (Worship Studio):** ligue o Ambient Pad, troque de tonalidade (o pad deve continuar estável na nova tonalidade) e navegue para a Aba 1 (o pad deve desligar automaticamente).
   - **Aba 4 (Montador de Cifra):** carregue um exemplo e confirme que cordas soltas/anéis no topo do diagrama não ficam cortados.
   - **Tema:** alterne Claro/Escuro e recarregue a página — o tema escolhido deve persistir.

## 4. Modo Desenvolvimento (Opcional)

```bash
npm run dev
```

Abre o estúdio com recarregamento instantâneo (HMR) editando arquivos diretamente em `src/`.

## 5. Verificar Arquivamento e Repositório Git

```bash
ls -1 *.html
ls -1 archive/*.html | wc -l
git branch --show-current
git status
git log -n 1 --stat
```

**Resultados esperados:**
- Na raiz, existe apenas `index.html` (nenhum `sistema-estudo-*.html` solto).
- `archive/` contém exatamente **28** arquivos `.html`.
- `git branch --show-current` retorna `main`.
- `git status` indica `nothing to commit, working tree clean`.
- `.DS_Store`, `node_modules/` e `.reversa/config.user.toml` não aparecem como arquivos rastreados ou não rastreados.
