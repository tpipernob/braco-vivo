# Data Delta: Correções e Melhorias Mapeadas nas Specs (v30 → v31)

> Identificador: `001-correcoes-specs-v30`
> Data: `2026-12-10`

## 1. Persistência (`localStorage`)
- **Nenhuma alteração.** A única chave persistida permanece `"pentatonica_theme"` (`"dark"` | `"light"`).

## 2. Estado em Memória

| Estrutura / Campo | Estado no Legado (`v30`) | Estado Alvo (`v31`) | Migração |
|---|---|---|---|
| `mcState.muteEnabled` (`L4232`) | Acoplado: silencia áudio **e** habilita/oculta `X` nos diagramas da Aba 2 | Estritamente controle de silenciamento de áudio da Aba 2 (`isAudioMuted()`) | Nenhuma |
| `wsState.muteEnabled` (`L5821`) | Acoplado: silencia áudio **e** habilita/oculta `X` nos diagramas da Aba 3 | Estritamente controle de silenciamento de áudio da Aba 3 (`isAudioMuted()`) | Nenhuma |
| `worshipPadNodes` (`L5828`) | Referência global mutada após `setTimeout(400ms)` causando corrida | Referência global zerada imediatamente em `stopWorshipPad()` enquanto a referência local `nodesToStop` conclui o fade-out | Nenhuma |

## 3. Artefatos em Disco
- **Novo arquivo:** `sistema-estudo-guitarra-v31.html` (cópia de `sistema-estudo-guitarra-v30.html` com os 4 deltas aplicados).
- **Preservado inalterado:** `sistema-estudo-guitarra-v30.html` (SHA-256 `622e6054c381...`).
- **Novo script de verificação (em `_reversa_forward/`):** `_reversa_forward/001-correcoes-specs-v30/verify-v31.mjs`.
