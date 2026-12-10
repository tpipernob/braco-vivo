import type { MainTabId } from "./types";

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

let audioCtx: AudioContext | null = null;
let playbackTimers: ReturnType<typeof setTimeout>[] = [];

let activeTabResolver: () => MainTabId = () => "penta";
const muteResolvers = new Map<MainTabId, () => boolean>();

export function setActiveTabResolver(resolver: () => MainTabId): void {
  activeTabResolver = resolver;
}

export function registerTabMuteResolver(tabId: MainTabId, resolver: () => boolean): void {
  muteResolvers.set(tabId, resolver);
}

export function getAudioContext(): AudioContext | null {
  return audioCtx;
}

export function resetAudioContextForTests(ctx: AudioContext | null = null): void {
  audioCtx = ctx;
}

export function ensureAudio(): AudioContext {
  if (!audioCtx) {
    const AudioContextCtor = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
    if (!AudioContextCtor) {
      throw new Error("Web Audio API não disponível neste navegador.");
    }
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function isAudioMuted(): boolean {
  const currentTab = activeTabResolver();
  const resolver = muteResolvers.get(currentTab);
  return resolver ? Boolean(resolver()) : false;
}

export function addPlaybackTimer(timer: ReturnType<typeof setTimeout>): void {
  playbackTimers.push(timer);
}

export function playMidiNote(midi: number, duration = 0.75, delaySec = 0): void {
  if (isAudioMuted()) return;
  const ctx = ensureAudio();
  const now = ctx.currentTime + delaySec;
  const freq = 440 * Math.pow(2, (midi - 69) / 12);

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = "triangle";
  osc2.type = "sawtooth";
  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * 1.0015, now);

  const osc2Gain = ctx.createGain();
  osc2Gain.gain.setValueAtTime(0.22, now);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(Math.min(freq * 5.8, 3200), now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.4, 380), now + duration * 0.85);
  filter.Q.setValueAtTime(1.5, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.21, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

  osc1.connect(filter);
  osc2.connect(osc2Gain);
  osc2Gain.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.05);
  osc2.stop(now + duration + 0.05);
}

export function stopAudio(): void {
  playbackTimers.forEach((t) => clearTimeout(t));
  playbackTimers = [];
  document.querySelectorAll(".note-group.playing").forEach((el) => el.classList.remove("playing"));
  document.querySelectorAll(".prog-chord-card.playing-chord").forEach((el) => el.classList.remove("playing-chord"));
}
