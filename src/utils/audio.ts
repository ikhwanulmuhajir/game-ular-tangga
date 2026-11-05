// Web Audio API Synthesizer for tactile game feedback and procedural Background Music (BGM)

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;
  public bgmEnabled: boolean = true;
  public bgmVolume: number = 0.3;

  private bgmGainNode: GainNode | null = null;
  private sfxGainNode: GainNode | null = null;
  private isPlayingBgm: boolean = false;
  private bgmInterval: number | null = null;
  private currentStep: number = 0;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();

        // Ensure safe, finite volume
        const safeBgmVol =
          typeof this.bgmVolume === 'number' && Number.isFinite(this.bgmVolume)
            ? Math.max(0, Math.min(1, this.bgmVolume))
            : 0.35;
        this.bgmVolume = safeBgmVol;

        // Create master gain nodes
        this.bgmGainNode = this.ctx.createGain();
        this.bgmGainNode.gain.setValueAtTime(safeBgmVol, this.ctx.currentTime);
        this.bgmGainNode.connect(this.ctx.destination);

        this.sfxGainNode = this.ctx.createGain();
        this.sfxGainNode.gain.setValueAtTime(0.7, this.ctx.currentTime);
        this.sfxGainNode.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // ==========================================
  // BACKGROUND MUSIC (BGM) ENGINE
  // ==========================================

  public startBGM() {
    if (this.isPlayingBgm || !this.bgmEnabled) return;
    this.initCtx();
    if (!this.ctx || !this.bgmGainNode) return;

    this.isPlayingBgm = true;
    this.currentStep = 0;

    // Chord progression in C Major / A Minor: C -> G -> Am -> F
    // 16 steps per loop (tempo: 124 BPM -> ~120ms per 16th note)
    const stepDurationMs = 125;

    // Melody frequencies (Hz) for an upbeat adventure motif
    // C4=261.6, D4=293.7, E4=329.6, G4=392.0, A4=440.0, C5=523.3, D5=587.3, E5=659.3, G5=784.0
    const melodyPattern = [
      523.25, // C5
      0,
      659.25, // E5
      783.99, // G5
      0,
      659.25, // E5
      587.33, // D5
      523.25, // C5
      440.0,  // A4
      523.25, // C5
      0,
      659.25, // E5
      587.33, // D5
      0,
      523.25, // C5
      392.0,  // G4
    ];

    // Bassline roots for C -> G -> Am -> F
    const bassPattern = [
      130.81, 0, 130.81, 0,  // C3
      98.00,  0, 98.00,  0,  // G2
      110.00, 0, 110.00, 0,  // A2
      87.31,  0, 87.31,  0,  // F2
    ];

    // Harmony arp notes
    const arpChords = [
      [261.63, 329.63, 392.00], // C maj
      [196.00, 246.94, 293.66], // G maj
      [220.00, 261.63, 329.63], // A min
      [174.61, 220.00, 261.63], // F maj
    ];

    this.bgmInterval = window.setInterval(() => {
      if (!this.isPlayingBgm || !this.ctx || !this.bgmGainNode) return;

      const step = this.currentStep % 16;
      const measure = Math.floor(step / 4); // 0, 1, 2, 3
      const now = this.ctx.currentTime;

      // 1. Play Lead Melody Note
      const melFreq = melodyPattern[step];
      if (melFreq > 0) {
        const osc = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(melFreq, now);

        noteGain.gain.setValueAtTime(0.12, now);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

        osc.connect(noteGain);
        noteGain.connect(this.bgmGainNode);

        osc.start(now);
        osc.stop(now + 0.18);
      }

      // 2. Play Bass Note
      const bassFreq = bassPattern[step];
      if (bassFreq > 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();

        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(bassFreq, now);

        bassGain.gain.setValueAtTime(0.2, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

        bassOsc.connect(bassGain);
        bassGain.connect(this.bgmGainNode);

        bassOsc.start(now);
        bassOsc.stop(now + 0.24);
      }

      // 3. Play Soft Arpeggio / Chime
      const chord = arpChords[measure];
      const arpNote = chord[step % chord.length];
      const arpOsc = this.ctx.createOscillator();
      const arpGain = this.ctx.createGain();

      arpOsc.type = 'sine';
      arpOsc.frequency.setValueAtTime(arpNote * 1.5, now);

      arpGain.gain.setValueAtTime(0.04, now);
      arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      arpOsc.connect(arpGain);
      arpGain.connect(this.bgmGainNode);

      arpOsc.start(now);
      arpOsc.stop(now + 0.13);

      // 4. Soft Percussive Hi-hat pulse on every 2nd step
      if (step % 2 === 0) {
        this.playNoiseHat(now);
      }

      this.currentStep++;
    }, stepDurationMs);
  }

  private playNoiseHat(now: number) {
    if (!this.ctx || !this.bgmGainNode) return;
    // Generate soft burst of white noise for hi-hat tick
    const bufferSize = this.ctx.sampleRate * 0.025; // 25ms
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.08;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6000, now);

    const hatGain = this.ctx.createGain();
    hatGain.gain.setValueAtTime(0.06, now);
    hatGain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);

    noise.connect(filter);
    filter.connect(hatGain);
    hatGain.connect(this.bgmGainNode);

    noise.start(now);
    noise.stop(now + 0.025);
  }

  public stopBGM() {
    this.isPlayingBgm = false;
    if (this.bgmInterval !== null) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
  }

  public toggleBGM(): boolean {
    if (this.isPlayingBgm) {
      this.stopBGM();
      this.bgmEnabled = false;
      return false;
    } else {
      this.bgmEnabled = true;
      this.startBGM();
      return true;
    }
  }

  public setBGMVolume(volume: number | undefined | null) {
    const safeVol =
      typeof volume === 'number' && Number.isFinite(volume)
        ? Math.max(0, Math.min(1, volume))
        : 0.35;
    this.bgmVolume = safeVol;
    if (this.bgmGainNode && this.ctx && Number.isFinite(this.ctx.currentTime)) {
      try {
        this.bgmGainNode.gain.setValueAtTime(safeVol, this.ctx.currentTime);
      } catch (e) {
        // Safe fallback
      }
    }
  }

  public duckBGM(isDucked: boolean) {
    if (!this.bgmGainNode || !this.ctx || !Number.isFinite(this.ctx.currentTime)) return;
    const baseVol =
      typeof this.bgmVolume === 'number' && Number.isFinite(this.bgmVolume)
        ? this.bgmVolume
        : 0.35;
    const target = isDucked ? baseVol * 0.35 : baseVol;
    try {
      this.bgmGainNode.gain.setTargetAtTime(target, this.ctx.currentTime, 0.2);
    } catch (e) {
      // Safe fallback
    }
  }

  public isBGMActive(): boolean {
    return this.isPlayingBgm;
  }

  // ==========================================
  // SOUND EFFECTS (SFX)
  // ==========================================

  playDiceRoll() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGainNode) return;

    for (let i = 0; i < 4; i++) {
      const timeOffset = i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120 + Math.random() * 80, this.ctx.currentTime + timeOffset);
      osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + timeOffset + 0.05);

      gain.gain.setValueAtTime(0.25, this.ctx.currentTime + timeOffset);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + timeOffset + 0.05);

      osc.connect(gain);
      gain.connect(this.sfxGainNode);

      osc.start(this.ctx.currentTime + timeOffset);
      osc.stop(this.ctx.currentTime + timeOffset + 0.06);
    }
  }

  playStep() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(220, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.09);
  }

  playLadder() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGainNode) return;

    const notes = [330, 392, 494, 587, 659];
    notes.forEach((freq, idx) => {
      const time = this.ctx!.currentTime + idx * 0.09;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.25, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

      osc.connect(gain);
      gain.connect(this.sfxGainNode!);

      osc.start(time);
      osc.stop(time + 0.16);
    });
  }

  playSnake() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(140, this.ctx.currentTime + 0.45);

    gain.gain.setValueAtTime(0.22, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.45);

    osc.connect(gain);
    gain.connect(this.sfxGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.46);
  }

  playCorrect() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGainNode) return;

    const freqs = [523.25, 659.25, 783.99, 1046.5];
    freqs.forEach((freq, idx) => {
      const time = this.ctx!.currentTime + idx * 0.07;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.28, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

      osc.connect(gain);
      gain.connect(this.sfxGainNode!);

      osc.start(time);
      osc.stop(time + 0.36);
    });
  }

  playWrong() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, this.ctx.currentTime);
    osc.frequency.setValueAtTime(140, this.ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.28);

    osc.connect(gain);
    gain.connect(this.sfxGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  playVictory() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGainNode) return;

    const notes = [
      { f: 523.25, d: 0.15 },
      { f: 659.25, d: 0.15 },
      { f: 783.99, d: 0.15 },
      { f: 1046.5, d: 0.45 },
    ];

    let t = this.ctx.currentTime;
    notes.forEach((n) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f, t);

      gain.gain.setValueAtTime(0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + n.d);

      osc.connect(gain);
      gain.connect(this.sfxGainNode!);

      osc.start(t);
      osc.stop(t + n.d);
      t += n.d;
    });
  }

  playBounce() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGainNode) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(110, this.ctx.currentTime + 0.18);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGainNode);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.19);
  }

  playBonus() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx || !this.sfxGainNode) return;

    const notes = [587.33, 880];
    notes.forEach((freq, idx) => {
      const time = this.ctx!.currentTime + idx * 0.1;
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);

      gain.gain.setValueAtTime(0.25, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

      osc.connect(gain);
      gain.connect(this.sfxGainNode!);

      osc.start(time);
      osc.stop(time + 0.18);
    });
  }
}

export const sound = new SoundEngine();
