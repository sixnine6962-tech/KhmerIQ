class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeStartupNodes: AudioNode[] = [];
  private activeStartupTimeouts: number[] = [];
  private activePsxAudio: HTMLAudioElement | null = null;
  private activePsxCleanup: (() => void) | null = null;
  public enabled = true;

  private ensureContext(forceCreate = false): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.enabled && !forceCreate) return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.masterGain) {
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.enabled ? 1 : 0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    if (this.activePsxAudio) {
      this.activePsxAudio.muted = !next;
      this.activePsxAudio.volume = next ? 1 : 0;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(next ? 1 : 0, now, 0.03);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || !this.enabled) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  public stopPS1Startup(): void {
    for (const id of this.activeStartupTimeouts) {
      window.clearTimeout(id);
    }
    this.activeStartupTimeouts = [];
    for (const node of this.activeStartupNodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    }
    this.activeStartupNodes = [];
    if (this.activePsxCleanup) {
      this.activePsxCleanup();
      this.activePsxCleanup = null;
    }
    if (this.activePsxAudio) {
      try {
        this.activePsxAudio.pause();
        this.activePsxAudio.currentTime = 0;
      } catch {
        // Ignore audio reset errors
      }
      this.activePsxAudio = null;
    }
  }

  /**
   * Plays the user's uploaded authentic PlayStation 1 startup MP3
   * synced with master mute toggle, real-time progress updates, and immediate completion on end.
   */
  public playPS1AudioFile(
    src: string,
    onComplete?: () => void,
    onProgress?: (progress: number) => void
  ): () => void {
    this.stopPS1Startup();

    if (typeof window === 'undefined') {
      return () => {};
    }

    // Also unlock AudioContext on this user gesture for downstream game SFX
    this.ensureContext(true);

    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.volume = this.enabled ? 1 : 0;
    audio.muted = !this.enabled;
    this.activePsxAudio = audio;

    let finished = false;
    let rafId = 0;

    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (onProgress) onProgress(1);
      this.stopPS1Startup();
      if (onComplete) onComplete();
    };

    const tickProgress = () => {
      if (finished) return;
      if (onProgress && Number.isFinite(audio.duration) && audio.duration > 0) {
        onProgress(Math.min(1, audio.currentTime / audio.duration));
      }
      rafId = window.requestAnimationFrame(tickProgress);
    };

    const onEnded = () => finishOnce();
    const onError = () => {
      // Fallback to synthesized PS1 chime if audio file fails to play
      this.playPS1Startup(onComplete);
    };

    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    this.activePsxCleanup = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          rafId = window.requestAnimationFrame(tickProgress);
        })
        .catch(() => {
          // Fallback if browser blocks element playback
          this.playPS1Startup(onComplete);
        });
    } else {
      rafId = window.requestAnimationFrame(tickProgress);
    }

    return () => this.stopPS1Startup();
  }

  /**
   * Authentic 4.5-second PlayStation 1 Startup Sound built via Web Audio API:
   * - Stage 1 (0.0s - 2.2s): Deep Warm Synth Sweep (F1, C2, F2, G2, C3, E3)
   *   with Low-pass filter sweep & long Stereo Reverb.
   * - Stage 2 (2.0s - 4.5s): Iconic PS1 Crystal Chime Arpeggio
   *   (F5, C6, G5, D6, A5, E6) with Stereo Delay & Echo.
   */
  public playPS1Startup(onComplete?: () => void): () => void {
    this.stopPS1Startup();

    const ctx = this.ensureContext(true);
    if (!ctx || !this.masterGain) {
      if (onComplete) {
        const timer = window.setTimeout(onComplete, 4500);
        this.activeStartupTimeouts.push(timer);
      }
      return () => this.stopPS1Startup();
    }

    const now = ctx.currentTime + 0.03;

    // 1. Lush Stereo Hall Reverb Impulse Response (~2.8s tail)
    const reverbLen = Math.floor(ctx.sampleRate * 2.8);
    const impulse = ctx.createBuffer(2, reverbLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < reverbLen; i++) {
        const env = Math.pow(1 - i / reverbLen, 2.3);
        data[i] = (Math.random() * 2 - 1) * env;
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;

    const reverbWet = ctx.createGain();
    reverbWet.gain.setValueAtTime(0.45, now);
    convolver.connect(reverbWet);
    reverbWet.connect(this.masterGain);

    const startupBus = ctx.createGain();
    startupBus.gain.setValueAtTime(0.9, now);
    startupBus.connect(this.masterGain);
    startupBus.connect(convolver);

    this.activeStartupNodes.push(convolver, reverbWet, startupBus);

    // =========================================================================
    // STAGE 1 (0.0s - 2.2s): Deep Warm Synth Sweep (F1, C2, F2, G2, C3, E3)
    // =========================================================================
    const stage1Filter = ctx.createBiquadFilter();
    stage1Filter.type = 'lowpass';
    stage1Filter.Q.setValueAtTime(3.2, now);
    stage1Filter.frequency.setValueAtTime(120, now);
    stage1Filter.frequency.exponentialRampToValueAtTime(2200, now + 1.85);
    stage1Filter.frequency.exponentialRampToValueAtTime(620, now + 2.75);

    const stage1Gain = ctx.createGain();
    stage1Gain.gain.setValueAtTime(0.0001, now);
    stage1Gain.gain.exponentialRampToValueAtTime(0.28, now + 0.85);
    stage1Gain.gain.setValueAtTime(0.26, now + 1.65);
    stage1Gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.95);

    stage1Filter.connect(stage1Gain);
    stage1Gain.connect(startupBus);
    this.activeStartupNodes.push(stage1Filter, stage1Gain);

    const stage1Notes: Array<{ freq: number; pan: number; amp: number }> = [
      { freq: 43.65, pan: 0.0, amp: 0.34 },  // F1
      { freq: 65.41, pan: -0.25, amp: 0.25 }, // C2
      { freq: 87.31, pan: 0.25, amp: 0.22 },  // F2
      { freq: 98.0, pan: -0.45, amp: 0.16 },  // G2
      { freq: 130.81, pan: 0.45, amp: 0.15 }, // C3
      { freq: 164.81, pan: 0.0, amp: 0.13 },  // E3
    ];

    for (const note of stage1Notes) {
      for (const detune of [-6, 6]) {
        const osc = ctx.createOscillator();
        osc.type = detune < 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(note.freq, now);
        osc.detune.setValueAtTime(detune, now);

        const voiceGain = ctx.createGain();
        voiceGain.gain.setValueAtTime(note.amp * 0.5, now);

        const panner = ctx.createStereoPanner();
        panner.pan.setValueAtTime(note.pan, now);

        osc.connect(voiceGain);
        voiceGain.connect(panner);
        panner.connect(stage1Filter);

        osc.start(now);
        osc.stop(now + 3.05);
        this.activeStartupNodes.push(osc, voiceGain, panner);
      }
    }

    // =========================================================================
    // STAGE 2 (2.0s - 4.5s): Iconic PS1 Crystal Chime (F5, C6, G5, D6, A5, E6)
    // =========================================================================
    const delayL = ctx.createDelay(1.0);
    delayL.delayTime.setValueAtTime(0.21, now);
    const delayR = ctx.createDelay(1.0);
    delayR.delayTime.setValueAtTime(0.32, now);

    const fbL = ctx.createGain();
    fbL.gain.setValueAtTime(0.42, now);
    const fbR = ctx.createGain();
    fbR.gain.setValueAtTime(0.38, now);

    const delayFilter = ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.setValueAtTime(3800, now);

    const panL = ctx.createStereoPanner();
    panL.pan.setValueAtTime(-0.55, now);
    const panR = ctx.createStereoPanner();
    panR.pan.setValueAtTime(0.55, now);

    const echoMix = ctx.createGain();
    echoMix.gain.setValueAtTime(0.46, now);

    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayFilter);
    delayFilter.connect(delayL);

    delayL.connect(panL);
    delayR.connect(panR);
    panL.connect(echoMix);
    panR.connect(echoMix);
    echoMix.connect(startupBus);

    this.activeStartupNodes.push(delayL, delayR, fbL, fbR, delayFilter, panL, panR, echoMix);

    const chimeNotes: Array<{ freq: number; offset: number; pan: number }> = [
      { freq: 698.46, offset: 2.0, pan: -0.35 },  // F5
      { freq: 1046.5, offset: 2.16, pan: 0.35 },  // C6
      { freq: 783.99, offset: 2.33, pan: -0.25 }, // G5
      { freq: 1174.66, offset: 2.5, pan: 0.25 },  // D6
      { freq: 880.0, offset: 2.68, pan: -0.15 },  // A5
      { freq: 1318.51, offset: 2.86, pan: 0.15 }, // E6
    ];

    for (const chime of chimeNotes) {
      const start = now + chime.offset;
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(chime.pan, start);

      const chimeEnv = ctx.createGain();
      chimeEnv.gain.setValueAtTime(0.0001, start);
      chimeEnv.gain.exponentialRampToValueAtTime(0.2, start + 0.012);
      chimeEnv.gain.exponentialRampToValueAtTime(0.045, start + 0.35);
      chimeEnv.gain.exponentialRampToValueAtTime(0.0001, start + 1.55);

      // Fundamental crystal sine + bright bell overtones
      const oscMain = ctx.createOscillator();
      oscMain.type = 'sine';
      oscMain.frequency.setValueAtTime(chime.freq, start);

      const oscSpark = ctx.createOscillator();
      oscSpark.type = 'triangle';
      oscSpark.frequency.setValueAtTime(chime.freq * 2, start);

      const sparkGain = ctx.createGain();
      sparkGain.gain.setValueAtTime(0.32, start);
      sparkGain.gain.exponentialRampToValueAtTime(0.01, start + 0.45);

      const oscShimmer = ctx.createOscillator();
      oscShimmer.type = 'sine';
      oscShimmer.frequency.setValueAtTime(chime.freq * 3, start);

      const shimmerGain = ctx.createGain();
      shimmerGain.gain.setValueAtTime(0.14, start);
      shimmerGain.gain.exponentialRampToValueAtTime(0.005, start + 0.22);

      oscMain.connect(chimeEnv);
      oscSpark.connect(sparkGain);
      sparkGain.connect(chimeEnv);
      oscShimmer.connect(shimmerGain);
      shimmerGain.connect(chimeEnv);

      chimeEnv.connect(panner);
      panner.connect(startupBus);
      panner.connect(delayL);

      oscMain.start(start);
      oscMain.stop(start + 1.65);
      oscSpark.start(start);
      oscSpark.stop(start + 0.5);
      oscShimmer.start(start);
      oscShimmer.stop(start + 0.28);

      this.activeStartupNodes.push(
        panner,
        chimeEnv,
        oscMain,
        oscSpark,
        sparkGain,
        oscShimmer,
        shimmerGain
      );
    }

    if (onComplete) {
      const doneTimer = window.setTimeout(() => {
        onComplete();
      }, 4500);
      this.activeStartupTimeouts.push(doneTimer);
    }

    return () => this.stopPS1Startup();
  }

  public playPlace(): void {
    this.playTone(540, 0.09, 'triangle', 0.07);
    this.playTone(720, 0.08, 'sine', 0.05, 0.03);
  }

  public playRemove(): void {
    this.playTone(440, 0.08, 'sine', 0.055);
    this.playTone(320, 0.09, 'sine', 0.04, 0.025);
  }

  public playReset(): void {
    this.playTone(390, 0.08, 'triangle', 0.06);
    this.playTone(310, 0.1, 'triangle', 0.05, 0.04);
  }

  public playSuccess(): void {
    this.playTone(523.25, 0.16, 'sine', 0.09, 0);
    this.playTone(659.25, 0.16, 'sine', 0.09, 0.08);
    this.playTone(783.99, 0.22, 'sine', 0.1, 0.16);
    this.playTone(1046.5, 0.34, 'triangle', 0.08, 0.24);
  }

  public playError(): void {
    this.playTone(230, 0.16, 'sawtooth', 0.05, 0);
    this.playTone(185, 0.22, 'sawtooth', 0.05, 0.09);
  }

  public playTimeout(): void {
    this.playTone(440, 0.2, 'triangle', 0.09, 0);
    this.playTone(349.23, 0.24, 'triangle', 0.09, 0.18);
    this.playTone(261.63, 0.38, 'triangle', 0.09, 0.36);
  }
}

export const soundEngine = new SoundEngine();
