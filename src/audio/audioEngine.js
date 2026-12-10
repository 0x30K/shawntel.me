const FADE_IN_SEC = 1.5;
const FADE_OUT_SEC = 2.0;
const DEFAULT_CLIP_DURATION = 30;

export class AudioEngine {
  constructor({ onTrackChange, onStateChange, onMetrics }) {
    this.audio = new Audio();
    this.audio.crossOrigin = 'anonymous';
    this.audio.preload = 'metadata';

    this.ctx = null;
    this.analyser = null;
    this.masterGain = null;
    this.source = null;
    this.freqData = null;
    this.timeData = null;

    this.tracks = [];
    this.currentIndex = 0;
    this.isPlaying = false;
    this.advancing = false;

    this.onTrackChange = onTrackChange || (() => {});
    this.onStateChange = onStateChange || (() => {});
    this.onMetrics = onMetrics || (() => {});

    this.audio.addEventListener('ended', () => {
      if (!this.advancing) {
        this.advancing = true;
        this.next();
      }
    });
    this.audio.addEventListener('play', () => {
      this.isPlaying = true;
      this.advancing = false;
      this.onStateChange(true);
    });
    this.audio.addEventListener('pause', () => {
      this.isPlaying = false;
      this.onStateChange(false);
    });

    this.loopMetrics();
  }

  getClipWindow(track = this.tracks[this.currentIndex]) {
    const start = Math.max(0, Number(track?.clipStart) || 0);
    const duration = Math.max(5, Number(track?.clipDuration) || DEFAULT_CLIP_DURATION);
    return { start, duration };
  }

  initContext() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 1;

    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.8;

    this.source = this.ctx.createMediaElementSource(this.audio);
    this.source.connect(this.masterGain);
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
    this.timeData = new Uint8Array(this.analyser.fftSize);
  }

  loadPlaylist(tracks, initialIndex = 0) {
    this.tracks = tracks;
    this.currentIndex = Math.min(initialIndex, Math.max(0, tracks.length - 1));
    const track = this.tracks[this.currentIndex];
    if (track) {
      this.audio.src = track.audioSrc;
      this.onTrackChange(track, this.currentIndex);
    }
  }

  seekToClipStart(track) {
    const { start } = this.getClipWindow(track);
    const applySeek = () => {
      const maxStart = this.audio.duration ? Math.max(0, this.audio.duration - 2) : start;
      this.audio.currentTime = Math.min(start, maxStart);
    };

    if (this.audio.readyState >= 1) {
      applySeek();
    } else {
      this.audio.addEventListener('loadedmetadata', applySeek, { once: true });
    }
  }

  async playTrack(index) {
    if (index < 0 || index >= this.tracks.length) return;
    this.initContext();
    this.advancing = false;

    const isSame = index === this.currentIndex && this.audio.src;
    this.currentIndex = index;
    const track = this.tracks[index];

    if (!isSame) {
      this.playAnalogClick();
      this.audio.src = track.audioSrc;
      this.onTrackChange(track, index);
    }

    this.seekToClipStart(track);

    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    }

    try {
      await this.audio.play();
    } catch (err) {
      console.warn('Audio playback blocked until user interaction:', err);
    }
  }

  async togglePlay() {
    this.initContext();
    if (this.isPlaying) {
      this.audio.pause();
    } else {
      const track = this.tracks[this.currentIndex];
      if (!this.audio.src && track) {
        this.audio.src = track.audioSrc;
        this.seekToClipStart(track);
      } else if (track) {
        const { start, duration } = this.getClipWindow(track);
        if (this.audio.currentTime < start || this.audio.currentTime >= start + duration - 0.2) {
          this.seekToClipStart(track);
        }
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      }
      try {
        await this.audio.play();
      } catch (err) {
        console.warn('Audio playback blocked:', err);
      }
    }
  }

  next() {
    if (!this.tracks.length) return;
    const nextIdx = (this.currentIndex + 1) % this.tracks.length;
    this.playTrack(nextIdx);
  }

  prev() {
    if (!this.tracks.length) return;
    const prevIdx = (this.currentIndex - 1 + this.tracks.length) % this.tracks.length;
    this.playTrack(prevIdx);
  }

  seek(progress01) {
    const { start, duration } = this.getClipWindow();
    const clamped = Math.max(0, Math.min(1, progress01));
    const targetTime = start + clamped * duration;
    if (this.audio.duration && !Number.isNaN(this.audio.duration)) {
      this.audio.currentTime = Math.min(targetTime, Math.max(0, this.audio.duration - 0.5));
    }
  }

  getProgress() {
    const { start, duration } = this.getClipWindow();
    const rawElapsed = Math.max(0, (this.audio.currentTime || start) - start);
    const current = Math.min(duration, rawElapsed);
    return {
      current,
      duration,
      ratio: duration > 0 ? current / duration : 0,
    };
  }

  playAnalogClick() {
    if (!this.ctx) return;
    try {
      const length = Math.floor(this.ctx.sampleRate * 0.08);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.25));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 1.4;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.09;

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start();
    } catch {
      // Ignore if audio context not unlocked yet
    }
  }

  loopMetrics() {
    requestAnimationFrame(() => this.loopMetrics());

    let bass = 0;
    let level = 0;
    const progress = this.getProgress();

    if (this.isPlaying && this.masterGain && this.ctx) {
      const elapsed = progress.current;
      const clipDur = progress.duration;

      // Smooth fade-in and fade-out envelope
      let env = 1.0;
      if (elapsed < FADE_IN_SEC) {
        env = Math.max(0.001, elapsed / FADE_IN_SEC);
      } else if (elapsed > clipDur - FADE_OUT_SEC) {
        env = Math.max(0, (clipDur - elapsed) / FADE_OUT_SEC);
      }
      this.masterGain.gain.setTargetAtTime(env, this.ctx.currentTime, 0.04);

      // Auto-advance to the next track in order after 30s preview
      if (elapsed >= clipDur - 0.05 && !this.advancing) {
        this.advancing = true;
        this.next();
      }
    }

    if (this.analyser && this.isPlaying) {
      this.analyser.getByteFrequencyData(this.freqData);
      this.analyser.getByteTimeDomainData(this.timeData);

      let bassSum = 0;
      for (let i = 0; i < 8; i++) bassSum += this.freqData[i];
      bass = bassSum / (8 * 255);

      let totalSum = 0;
      for (let i = 0; i < this.freqData.length; i++) totalSum += this.freqData[i];
      level = totalSum / (this.freqData.length * 255);
    }

    this.onMetrics({
      bass,
      level,
      timeData: this.timeData,
      isPlaying: this.isPlaying,
      progress,
    });
  }
}

export function formatTime(sec) {
  if (!sec || Number.isNaN(sec)) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
