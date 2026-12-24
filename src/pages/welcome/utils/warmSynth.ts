// 柔和冬日钢琴和弦氛围合成器（零外部音频资源，纯 Web Audio API）
const CHORD_SEQUENCE: number[][] = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0], // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 329.63], // G6
];

class WarmAmbientSynth {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private chordIdx = 0;

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public start(): void {
    if (this.isPlaying) return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.isPlaying = true;
    this.scheduleChord();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  private playSoftNote(freq: number, delaySec: number, durationSec: number): void {
    if (!this.ctx) return;
    const startAt = this.ctx.currentTime + delaySec;

    const osc = this.ctx.createOscillator();
    const shimmer = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const shimmerGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startAt);

    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(freq * 2, startAt);

    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(0.032, startAt + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0005, startAt + durationSec);

    shimmerGain.gain.setValueAtTime(0.0001, startAt);
    shimmerGain.gain.linearRampToValueAtTime(0.007, startAt + 0.12);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0002, startAt + durationSec * 0.7);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startAt);
    shimmer.start(startAt);
    osc.stop(startAt + durationSec + 0.08);
    shimmer.stop(startAt + durationSec + 0.08);
  }

  private scheduleChord(): void {
    if (!this.isPlaying) return;
    const chord = CHORD_SEQUENCE[this.chordIdx];
    chord.forEach((freq, idx) => {
      this.playSoftNote(freq, idx * 0.28, 3.1);
    });
    this.chordIdx = (this.chordIdx + 1) % CHORD_SEQUENCE.length;
    this.timerId = window.setTimeout(() => this.scheduleChord(), 2800);
  }
}

export const warmSynth = new WarmAmbientSynth();
