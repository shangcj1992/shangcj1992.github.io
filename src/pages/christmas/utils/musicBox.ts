// Web Audio API 八音盒风格圣诞旋律合成器（零外部音频依赖）
const NOTE_FREQ: Record<string, number> = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00,
};

// 《We Wish You a Merry Christmas》八音盒简谱 [音符, 拍数]
const MELODY: Array<[string | null, number]> = [
  ['D4', 0.5],
  ['G4', 0.5], ['G4', 0.25], ['A4', 0.25], ['G4', 0.25], ['F4', 0.25],
  ['E4', 0.5], ['E4', 0.5], ['E4', 0.5],
  ['A4', 0.5], ['A4', 0.25], ['B4', 0.25], ['A4', 0.25], ['G4', 0.25],
  ['F4', 0.5], ['D4', 0.5], ['D4', 0.5],
  ['B4', 0.5], ['B4', 0.25], ['C5', 0.25], ['B4', 0.25], ['A4', 0.25],
  ['G4', 0.5], ['E4', 0.5], ['D4', 0.25], ['D4', 0.25],
  ['E4', 0.5], ['A4', 0.5], ['F4', 0.5],
  ['G4', 1.2], [null, 0.3],
  // Jingle Bells chorus
  ['E5', 0.35], ['E5', 0.35], ['E5', 0.7],
  ['E5', 0.35], ['E5', 0.35], ['E5', 0.7],
  ['E5', 0.35], ['G5', 0.35], ['C5', 0.5], ['D5', 0.25], ['E5', 1.0],
  ['F5', 0.35], ['F5', 0.35], ['F5', 0.5], ['F5', 0.25],
  ['F5', 0.35], ['E5', 0.35], ['E5', 0.35], ['E5', 0.25],
  ['E5', 0.35], ['D5', 0.35], ['D5', 0.35], ['E5', 0.35], ['D5', 0.7], ['G5', 0.7],
  [null, 0.6],
];

class MusicBoxPlayer {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private stepIndex = 0;

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    } else {
      this.start();
      return true;
    }
  }

  public start(): void {
    if (this.isPlaying) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.isPlaying = true;
    this.scheduleNext();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private playBellNote(freq: number, durationSec: number): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec * 1.6);

    overtoneGain.gain.setValueAtTime(0.001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.02, now + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0005, now + durationSec * 0.8);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec * 1.7);
    overtone.stop(now + durationSec * 1.7);
  }

  private scheduleNext(): void {
    if (!this.isPlaying) return;
    const [note, beats] = MELODY[this.stepIndex];
    const beatMs = 560;
    const durMs = beats * beatMs;

    if (note && NOTE_FREQ[note]) {
      this.playBellNote(NOTE_FREQ[note], (durMs / 1000) * 1.1);
    }

    this.stepIndex = (this.stepIndex + 1) % MELODY.length;
    this.timerId = window.setTimeout(() => this.scheduleNext(), durMs);
  }
}

export const musicBox = new MusicBoxPlayer();
