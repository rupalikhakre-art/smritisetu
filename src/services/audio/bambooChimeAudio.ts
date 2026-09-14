/**
 * Web Audio API synthesized Bamboo Chime & Calming Tones.
 * Zero external audio files required. Completely offline-capable.
 */
class BambooChimeAudioService {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Resonant acoustic bamboo chime strike (simulates hollow bamboo tube).
   * Two harmonious tones (e.g. F#5 739.99 Hz and C#6 1108.7 Hz) with gentle decay.
   */
  public playBambooChime(success: boolean = true): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;

      // Pentatonic pitch frequencies inspired by North Eastern folk chimes
      const freq1 = success ? 554.37 : 440.0; // C#5 or A4
      const freq2 = success ? 830.61 : 523.25; // G#5 or C5

      // Note 1: Warm bamboo hollow strike
      this.synthesizeBambooNode(ctx, freq1, now, 0.45, 0.25);

      // Note 2: Harmonious resonance chiming 80ms later
      this.synthesizeBambooNode(ctx, freq2, now + 0.08, 0.55, 0.20);
    } catch (e) {
      console.warn('Web Audio bamboo chime playback error:', e);
    }
  }

  /**
   * Gentle, warm reassurance tone played when assistance/guidance is rendered.
   * Low, soothing, warm acoustic hum.
   */
  public playGentleAssistanceTone(): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Gentle soft warm chord (D4 + F#4)
      this.synthesizeWarmHum(ctx, 293.66, now, 0.6, 0.15); // D4
      this.synthesizeWarmHum(ctx, 369.99, now + 0.05, 0.6, 0.12); // F#4
    } catch (e) {
      console.warn('Web Audio assistance tone error:', e);
    }
  }

  /**
   * Traditional Bihu Dhol Drum Strike (wooden acoustic body resonance).
   */
  public playDholDrum(): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      // Low punchy frequency bend (150Hz -> 65Hz)
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.12);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.4, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.28);
    } catch (e) {
      console.warn('Web Audio dhol error:', e);
    }
  }

  /**
   * Traditional Bihu Pepa Buffalo Horn Sound (warm rustic reed vibration).
   */
  public playPepaHorn(): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(466.16, now); // Bb4 folk tonal center

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      filter.Q.setValueAtTime(3.5, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.35);
    } catch (e) {
      console.warn('Web Audio pepa error:', e);
    }
  }

  /**
   * Traditional Jaapi / Bell Chime.
   */
  public playJaapiChime(): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      this.synthesizeBambooNode(ctx, 880, now, 0.45, 0.22); // A5
    } catch (e) {
      console.warn('Web Audio jaapi chime error:', e);
    }
  }

  /**
   * Subtle tactile click tone for buttons and routine checks.
   */
  public playSoftClick(): void {
    try {
      const ctx = this.getContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.04);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch (e) {
      console.warn('Web Audio click error:', e);
    }
  }

  private synthesizeBambooNode(
    ctx: AudioContext,
    frequency: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    // Oscillator 1: Primary hollow tone (Triangle)
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequency, startTime);
    // Slight pitch drop on impact mimicking physical strike
    osc.frequency.exponentialRampToValueAtTime(frequency * 0.98, startTime + duration);

    // Bandpass filter to emulate hollow bamboo chamber resonance
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(frequency, startTime);
    filter.Q.setValueAtTime(4.5, startTime);

    // Exponential decay gain envelope
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.012); // Fast soft attack
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  private synthesizeWarmHum(
    ctx: AudioContext,
    frequency: number,
    startTime: number,
    duration: number,
    volume: number
  ): void {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(frequency, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }
}

export const bambooAudio = new BambooChimeAudioService();
