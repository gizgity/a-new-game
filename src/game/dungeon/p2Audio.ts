import { clamp } from './geometry.js';
import { DungeonP2AudioCues, p2AudioCue, type P2AudioCue } from './p2AudioCues.js';

type Clip = [offset: number, duration: number];
type Pack = Record<P2AudioCue, [Clip, Clip, Clip]>;
type Voice = { cue: P2AudioCue; source: AudioBufferSourceNode; gain: GainNode };
type Sound = { context: AudioContext; attacks: GainNode; input: GainNode };

const voiceLimit = 8;
const renderLimit = 5;
const normalLimit = 3;
const pcmScale = 2;
const duckGain = 0.46;
const duckAttack = 0.008;
const duckHoldEnd = 0.170;
const duckWindow = 0.270;

export class DungeonP2Audio {
  private readonly cues = new DungeonP2AudioCues();
  private readonly fetches = new AbortController();
  private readonly pack: Promise<{ pcm: ArrayBuffer; clips: Pack } | null>;
  private sound: Sound | undefined;
  private samples: { buffer: AudioBuffer; clips: Pack } | undefined;
  private pending: P2AudioCue[] = [];
  private voices = new Set<Voice>();
  private lastPlayed = new Map<P2AudioCue, number>();
  private variants = new Map<P2AudioCue, number>();
  private duck: { time: number; from: number } | undefined;
  private volume = 1;
  private muted = false;

  constructor(assetUrl: (path: string) => string) {
    const load = async (file: string) => {
      const response = await fetch(assetUrl(`assets/dungeon/p2/audio/${file}`), { signal: this.fetches.signal });
      if (!response.ok) throw new Error('Dungeon audio asset unavailable');
      return response;
    };
    this.pack = Promise.all([
      load('combat-rev2.wav').then(response => response.arrayBuffer()),
      load('combat-rev2.json').then(response => response.json() as Promise<Pack>),
    ]).then(([pcm, clips]) => ({ pcm, clips })).catch(() => null);
  }

  unlock() {
    if (document.hidden || this.fetches.signal.aborted) return;
    try {
      if (!this.sound) this.open();
      const context = this.sound!.context;
      if (context.state !== 'running') void context.resume().catch(() => {});
    } catch {
      // Audio permission and device availability do not gate simulation.
    }
  }

  private open() {
    const context = new AudioContext();
    const attacks = context.createGain();
    const input = context.createGain();
    const limiter = context.createWaveShaper();
    // Apply the audition's master curve after mixing. The pre-gain gives all eight PCM voices headroom.
    input.gain.value = (this.muted ? 0 : this.volume) / voiceLimit;
    limiter.curve = Float32Array.from({ length: 8193 }, (_, index) => {
      const value = index / 4096 - 1;
      return 0.84 * Math.tanh(value * voiceLimit * pcmScale * 1.22);
    });
    attacks.connect(input);
    input.connect(limiter);
    limiter.connect(context.destination);
    this.sound = { context, attacks, input };
    context.addEventListener('statechange', () => { if (context.state !== 'running') this.silence(); });
    void this.pack.then(async pack => {
      if (!pack || this.fetches.signal.aborted) return;
      const buffer = await context.decodeAudioData(pack.pcm);
      if (!this.fetches.signal.aborted) this.samples = { buffer, clips: pack.clips };
    }).catch(() => {});
  }

  setVolume(volume: number): void {
    this.volume = Number.isFinite(volume) ? clamp(volume, 0, 1) : 0;
    this.applyMasterGain();
  }

  setMuted(muted: boolean): void {
    this.muted = Boolean(muted);
    if (this.muted) this.pending.length = 0;
    this.applyMasterGain();
  }

  private applyMasterGain(): void {
    if (!this.sound) return;
    this.sound.input.gain.value = (this.muted ? 0 : this.volume) / voiceLimit;
  }

  reset(token?: string) {
    this.silence();
    this.cues.reset(token);
    this.lastPlayed.clear();
    this.variants.clear();
  }

  collect(...args: Parameters<DungeonP2AudioCues['read']>) {
    if (args[0].entry) this.silence();
    this.pending.push(...this.cues.read(...args));
  }

  flush() {
    const cues = this.pending;
    this.pending = [];
    const sound = this.sound, samples = this.samples;
    if (this.muted || !cues.length || !sound || !samples || sound.context.state !== 'running' || document.hidden) return;
    const now = sound.context.currentTime;
    let sent = 0, ordinary = 0;
    // Stable sort preserves tick and event order within each priority across the entire render.
    cues.sort((a, b) => p2AudioCue[a].priority - p2AudioCue[b].priority);
    for (const cue of cues) {
      if (sent >= renderLimit) break;
      if (cue !== 'hurt' && ordinary >= normalLimit) continue;
      const config = p2AudioCue[cue];
      if ((this.lastPlayed.get(cue) ?? -Infinity) + config.cooldown / 1000 > now) continue;
      const clips = samples.clips[cue], variant = this.variants.get(cue) ?? 0;
      const clip = clips?.[variant];
      if (!clip) continue;
      if (this.voices.size >= voiceLimit && cue === 'hurt') {
        const replace = [...this.voices].find(voice => voice.cue !== 'hurt');
        if (replace) this.stopVoice(replace);
      }
      if (this.voices.size >= voiceLimit) continue;
      const source = sound.context.createBufferSource(), gain = sound.context.createGain();
      const voice = { cue, source, gain };
      source.buffer = samples.buffer;
      gain.gain.value = 'gain' in config ? config.gain : 1;
      source.connect(gain);
      gain.connect(cue === 'hurt' ? sound.input : sound.attacks);
      source.onended = () => this.releaseVoice(voice);
      source.start(now, ...clip);
      this.voices.add(voice);
      this.variants.set(cue, (variant + 1) % clips.length);
      this.lastPlayed.set(cue, now);
      sent++;
      if (cue === 'hurt') this.duckAttacks(sound.attacks.gain, now);
      else ordinary++;
    }
  }

  silence() {
    this.pending.length = 0;
    for (const voice of this.voices) this.stopVoice(voice);
    this.duck = undefined;
    if (this.sound) {
      const now = this.sound.context.currentTime, gain = this.sound.attacks.gain;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(1, now);
    }
  }

  destroy() {
    this.reset();
    this.fetches.abort();
    this.samples = undefined;
    if (this.sound) void this.sound.context.close().catch(() => {});
    this.sound = undefined;
  }

  private stopVoice(voice: Voice) {
    voice.source.stop();
    this.releaseVoice(voice);
  }

  private releaseVoice(voice: Voice) {
    this.voices.delete(voice);
    voice.source.onended = null;
    voice.source.disconnect();
    voice.gain.disconnect();
  }

  private duckAttacks(gain: AudioParam, now: number) {
    const previous = this.duck, age = previous ? now - previous.time : duckWindow;
    const from = age >= duckWindow ? 1
      : age > duckHoldEnd ? duckGain + (1 - duckGain) * (age - duckHoldEnd) / (duckWindow - duckHoldEnd)
      : age < duckAttack && previous ? previous.from + (duckGain - previous.from) * age / duckAttack
      : duckGain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(from, now);
    gain.linearRampToValueAtTime(duckGain, now + duckAttack);
    gain.setValueAtTime(duckGain, now + duckHoldEnd);
    gain.linearRampToValueAtTime(1, now + duckWindow);
    this.duck = { time: now, from };
  }
}
