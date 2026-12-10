# Diagrama C4 — Contexto do Sistema (Nível 1)

> Gerado pelo **Arquiteto** (`reversa-architect` v1.1.0) em 2026-12-10 (`doc_level: essencial`)
> Confiança: 🟢 **CONFIRMADO**

```mermaid
flowchart TD
    User["Guitarrista / Estudante<br/>(Persona Principal)<br/>Estuda escalas, CAGED, tríades,<br/>voicings worship e cifras"]

    System["Estúdio Pentatonica<br/>(Sistema de Software — SPA HTML5 Offline)<br/>Visualização interativa no braço, síntese<br/>de áudio, sequenciador e montador de cifras"]

    WebAudio["Web Audio API<br/>(Runtime do Navegador)<br/>Síntese MIDI em tempo real e Ambient Pad"]

    Storage["Web Storage API<br/>(localStorage do Navegador)<br/>Persistência do tema claro/escuro"]

    User -->|"Interage via mouse/toque<br/>(HTML5 / SVG / DOM)"| System
    System -->|"Sintetiza notas, arpejos<br/>e pad contínuo (AudioContext)"| WebAudio
    WebAudio -->|"Saída de áudio<br/>(Alto-falantes / Fones)"| User
    System -->|"Lê e salva 'pentatonica_theme'<br/>(Chave/Valor local)"| Storage
```

## Resumo de Limites

- **Fronteira do Sistema:** `sistema-estudo-guitarra-v30.html` executado diretamente no navegador do usuário (desktop, tablet ou smartphone). 🟢
- **Sistemas Externos:** Nenhum servidor, API ou serviço remoto. As únicas fronteiras externas ao código da aplicação são as APIs nativas do navegador (`Web Audio API` e `localStorage`). 🟢
