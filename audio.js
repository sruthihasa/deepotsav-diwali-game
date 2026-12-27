// Lightweight Web Audio API Synthesizer for Ambient Indian Pentatonic Plucks & SFX
export class DiwaliAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.notes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33]; // Bhupali Raga (C D E G A C D)
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, type = "sine", duration = 0.25, gainVal = 0.12) {
    if (!this.enabled) return;
    this.init();

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playMirrorPlace() {
    this.playTone(523.25, "triangle", 0.16, 0.14);
  }

  playMirrorRotate() {
    this.playTone(659.25, "sine", 0.12, 0.12);
  }

  playMirrorRemove() {
    this.playTone(329.63, "sine", 0.14, 0.1);
  }

  playDiyaLit(index = 0) {
    const note = this.notes[index % this.notes.length];
    this.playTone(note, "triangle", 0.45, 0.16);
  }

  playRangoli() {
    this.playTone(783.99, "sine", 0.35, 0.15);
    setTimeout(() => this.playTone(1046.5, "sine", 0.4, 0.12), 70);
  }

  playLevelWin() {
    const chord = [261.63, 329.63, 392.00, 523.25, 659.25];
    chord.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, "triangle", 0.6, 0.14), idx * 90);
    });
  }
}
