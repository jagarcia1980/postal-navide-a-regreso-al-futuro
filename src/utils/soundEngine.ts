export const MEDIA_URLS = {
  splash: 'https://thanosweb.eu/recursos/mision.png',
  musicIntro: 'https://thanosweb.eu/recursos/musica.mp3',
  musicFinal: 'https://thanosweb.eu/recursos/final.mp3',
  leftBg: 'https://thanosweb.eu/recursos/fondo.png',
  docRight: 'https://thanosweb.eu/recursos/doc.png',
  crashVideo: 'https://thanosweb.eu/recursos/accidente.mp4',
  postcard: 'https://thanosweb.eu/recursos/postal.jpeg',
} as const;

class RetroSoundEngine {
  private bgmAudio: HTMLAudioElement | null = null;
  private currentTrack: string | null = null;
  private audioCtx: AudioContext | null = null;
  private isMuted = false;

  private ensureAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.bgmAudio) {
      this.bgmAudio.muted = muted;
    }
  }

  public async playTrack(url: string, loop = true): Promise<boolean> {
    try {
      if (this.bgmAudio && this.currentTrack === url) {
        this.bgmAudio.muted = this.isMuted;
        if (this.bgmAudio.paused) {
          await this.bgmAudio.play();
        }
        return true;
      }

      this.stopMusic();

      const audio = new Audio(url);
      audio.loop = loop;
      audio.volume = 0.72;
      audio.muted = this.isMuted;
      audio.preload = 'auto';

      this.bgmAudio = audio;
      this.currentTrack = url;

      await audio.play();
      return true;
    } catch {
      return false;
    }
  }

  public async resumeIfNeeded(): Promise<boolean> {
    if (!this.bgmAudio) return false;
    if (!this.bgmAudio.paused) return true;
    try {
      this.bgmAudio.muted = this.isMuted;
      await this.bgmAudio.play();
      return true;
    } catch {
      return false;
    }
  }

  public stopMusic(): void {
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio.currentTime = 0;
      this.bgmAudio = null;
    }
    this.currentTrack = null;
  }

  public playKeypadBeep(freq = 920): void {
    if (this.isMuted) return;
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.15, now + 0.045);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playAcceptChime(): void {
    if (this.isMuted) return;
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const start = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  }

  public playDeloreanAcceleration(durationSec = 3.6): void {
    if (this.isMuted) return;
    const ctx = this.ensureAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Deep V6 / DeLorean engine rumble & rev sweep
    const engineOsc1 = ctx.createOscillator();
    const engineOsc2 = ctx.createOscillator();
    const engineFilter = ctx.createBiquadFilter();
    const engineGain = ctx.createGain();

    engineOsc1.type = 'sawtooth';
    engineOsc2.type = 'triangle';

    engineOsc1.frequency.setValueAtTime(42, now);
    engineOsc1.frequency.exponentialRampToValueAtTime(95, now + 1.0);
    engineOsc1.frequency.exponentialRampToValueAtTime(165, now + 2.2);
    engineOsc1.frequency.exponentialRampToValueAtTime(245, now + durationSec - 0.35);

    engineOsc2.frequency.setValueAtTime(84, now);
    engineOsc2.frequency.exponentialRampToValueAtTime(190, now + 1.0);
    engineOsc2.frequency.exponentialRampToValueAtTime(330, now + 2.2);
    engineOsc2.frequency.exponentialRampToValueAtTime(490, now + durationSec - 0.35);

    engineFilter.type = 'lowpass';
    engineFilter.frequency.setValueAtTime(280, now);
    engineFilter.frequency.exponentialRampToValueAtTime(1850, now + durationSec - 0.4);
    engineFilter.Q.value = 3.5;

    engineGain.gain.setValueAtTime(0.01, now);
    engineGain.gain.linearRampToValueAtTime(0.24, now + 0.25);
    engineGain.gain.setValueAtTime(0.24, now + durationSec - 0.5);
    engineGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    engineOsc1.connect(engineFilter);
    engineOsc2.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(ctx.destination);

    engineOsc1.start(now);
    engineOsc2.start(now);
    engineOsc1.stop(now + durationSec);
    engineOsc2.stop(now + durationSec);

    // 2. Flux capacitor rising turbine whine
    const fluxOsc = ctx.createOscillator();
    const fluxGain = ctx.createGain();
    fluxOsc.type = 'sine';
    fluxOsc.frequency.setValueAtTime(220, now + 0.3);
    fluxOsc.frequency.exponentialRampToValueAtTime(2100, now + durationSec - 0.25);

    fluxGain.gain.setValueAtTime(0.001, now);
    fluxGain.gain.linearRampToValueAtTime(0.09, now + 1.6);
    fluxGain.gain.linearRampToValueAtTime(0.16, now + durationSec - 0.35);
    fluxGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    fluxOsc.connect(fluxGain);
    fluxGain.connect(ctx.destination);
    fluxOsc.start(now + 0.2);
    fluxOsc.stop(now + durationSec);

    // 3. Electric lightning crackles & final 88 MPH sonic boom
    const bufferSize = Math.floor(ctx.sampleRate * 0.8);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const zapTimes = [1.15, 1.75, 2.25, 2.7, 3.15];
    zapTimes.forEach((t) => {
      const zap = ctx.createBufferSource();
      zap.buffer = noiseBuffer;
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.value = 2400 + Math.random() * 1400;
      bandpass.Q.value = 2.0;

      const zapGain = ctx.createGain();
      zapGain.gain.setValueAtTime(0.16, now + t);
      zapGain.gain.exponentialRampToValueAtTime(0.001, now + t + 0.16);

      zap.connect(bandpass);
      bandpass.connect(zapGain);
      zapGain.connect(ctx.destination);
      zap.start(now + t);
      zap.stop(now + t + 0.17);
    });

    // Sonic boom at 88 MPH jump
    const boomTime = now + durationSec - 0.38;
    const boomOsc = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(160, boomTime);
    boomOsc.frequency.exponentialRampToValueAtTime(28, boomTime + 0.45);
    boomGain.gain.setValueAtTime(0.35, boomTime);
    boomGain.gain.exponentialRampToValueAtTime(0.001, boomTime + 0.48);

    boomOsc.connect(boomGain);
    boomGain.connect(ctx.destination);
    boomOsc.start(boomTime);
    boomOsc.stop(boomTime + 0.5);
  }
}

export const soundEngine = new RetroSoundEngine();
