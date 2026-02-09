
// Fixed soundService implementation to include missing methods required by App.tsx (unlock, getMutedStatus, toggleMute, playUp, playDown, playReward, playClick)
class SoundService {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = localStorage.getItem('app_sound_muted') === 'true';

  private async init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)({
        latencyHint: 'interactive'
      });
    } catch (e) {
      console.warn("Web Audio API not supported");
    }
  }

  /**
   * Unlock Audio for iOS/Safari on first user interaction
   */
  public async unlock() {
    await this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    if (this.ctx) {
      // Play a silent buffer to fully prime the engine
      const buffer = this.ctx.createBuffer(1, 1, 22050);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(this.ctx.destination);
      source.start(0);
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    localStorage.setItem('app_sound_muted', String(this.isMuted));
    return this.isMuted;
  }

  public getMutedStatus(): boolean {
    return this.isMuted;
  }

  private playTone(freqs: number[], duration: number, type: OscillatorType = 'sine', volume: number = 0.1) {
    if (!this.ctx || this.isMuted) return;
    
    const now = this.ctx.currentTime;
    const masterGain = this.ctx.createGain();
    masterGain.connect(this.ctx.destination);
    
    // Envelope
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(volume, now + 0.01);
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    freqs.forEach((freq) => {
      if (this.ctx) {
        const osc = this.ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        osc.connect(masterGain);
        osc.start(now);
        osc.stop(now + duration);
      }
    });
  }

  // --- Game SFX Library ---

  public playClick() {
    this.playTone([800], 0.05, 'sine', 0.05);
  }

  public playUp() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.exponentialRampToValueAtTime(800, now + 0.1);
    g.gain.setValueAtTime(0.1, now);
    g.gain.linearRampToValueAtTime(0, now + 0.1);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start();
    osc.stop(now + 0.1);
  }

  public playDown() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);
    g.gain.setValueAtTime(0.1, now);
    g.gain.linearRampToValueAtTime(0, now + 0.1);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start();
    osc.stop(now + 0.1);
  }

  public playWin() {
    if (!this.ctx || this.isMuted) return;
    // Ascending arpeggio
    [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => {
      setTimeout(() => this.playTone([f], 0.4, 'triangle', 0.08), i * 100);
    });
  }

  public playLoss() {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    // Low dissonant slide
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.linearRampToValueAtTime(50, now + 0.5);
    g.gain.setValueAtTime(0.05, now);
    g.gain.linearRampToValueAtTime(0, now + 0.5);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start();
    osc.stop(now + 0.5);
  }

  public playReward() {
    this.playTone([1800, 2200], 0.2, 'sine', 0.05);
  }

  public playOrder() {
    this.playTone([440, 880], 0.1, 'sine', 0.1);
  }
}

export const soundService = new SoundService();
