import { ensureAudio, getAudioContext } from "../../core/audio";

export interface WorshipPadNodes {
  oscs: OscillatorNode[];
  masterGain: GainNode;
}

let worshipPadNodes: WorshipPadNodes | null = null;
let padStateListener: ((on: boolean) => void) | null = null;

export function setPadStateListener(listener: (on: boolean) => void): void {
  padStateListener = listener;
}

export function getWorshipPadNodes(): WorshipPadNodes | null {
  return worshipPadNodes;
}

function updatePadButton(on: boolean): void {
  const btn = document.getElementById("btnWsPad");
  if (btn) {
    btn.innerHTML = on ? "&#9729;&#65039; Pad: ON" : "&#9729;&#65039; Pad: OFF";
    btn.classList.toggle("active-worship", on);
  }
  padStateListener?.(on);
}

/**
 * W001: Captura referência local `nodesToStop` e zera `worshipPadNodes` de forma síncrona
 * antes do fade-out de 400ms, evitando que o timer encerre um pad recém-iniciado ao trocar de tom.
 */
export function stopWorshipPad(): void {
  if (worshipPadNodes) {
    const nodesToStop = worshipPadNodes;
    worshipPadNodes = null;
    try {
      const ctx = getAudioContext();
      const now = ctx ? ctx.currentTime : 0;
      nodesToStop.masterGain.gain.setTargetAtTime(0.0001, now, 0.15);
      setTimeout(() => {
        nodesToStop.oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // Oscillator já encerrado
          }
        });
        try {
          nodesToStop.masterGain.disconnect();
        } catch {
          // GainNode já desconectado
        }
      }, 400);
    } catch {
      nodesToStop.oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // Oscillator já encerrado
        }
      });
    }
  }
  updatePadButton(false);
}

export function startWorshipPad(keyPc: number): void {
  stopWorshipPad();
  const ctx = ensureAudio();
  const now = ctx.currentTime;
  const rootMidi = 48 + keyPc;
  const fifthMidi = rootMidi + 7;
  const octaveMidi = rootMidi + 12;

  const masterGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(520, now);
  filter.Q.setValueAtTime(0.8, now);

  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(0.11, now + 0.8);

  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  const oscs: OscillatorNode[] = [];
  [rootMidi, fifthMidi, octaveMidi].forEach((m, idx) => {
    const freq = 440 * Math.pow(2, (m - 69) / 12);
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    o1.type = "sine";
    o2.type = "triangle";
    o1.frequency.setValueAtTime(freq, now);
    o2.frequency.setValueAtTime(freq * (idx % 2 === 0 ? 1.002 : 0.998), now);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.28, now);

    o1.connect(filter);
    o2.connect(g2);
    g2.connect(filter);
    o1.start(now);
    o2.start(now);
    oscs.push(o1, o2);
  });

  worshipPadNodes = { oscs, masterGain };
  updatePadButton(true);
}
