/**
 * AudioSystem - Procedural Web Audio API synthesizer for fantasy music & crisp game SFX.
 * Requires no external audio files and honors volume/mute settings.
 */
window.G1694 = window.G1694 || {};

window.G1694.AudioSystem = (function () {
  let ctx = null;
  let musicGain = null;
  let sfxGain = null;
  let currentTrack = null;
  let musicTimer = null;
  let stepIndex = 0;
  let isPaused = false;

  // Pentatonic & Dorian scales for atmospheric jade fantasy music
  const TRACKS = {
    menu: {
      tempoMs: 360,
      wave: "triangle",
      bassWave: "sine",
      notes: [329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 440.0, 329.63, 293.66, 392.0, 440.0, 523.25, 493.88, 392.0, 329.63, 0],
      bass:  [164.81, 0, 164.81, 0, 146.83, 0, 146.83, 0, 130.81, 0, 130.81, 0, 146.83, 0, 164.81, 0]
    },
    forest: {
      tempoMs: 280,
      wave: "triangle",
      bassWave: "sine",
      notes: [392.0, 440.0, 493.88, 587.33, 659.25, 587.33, 493.88, 440.0, 392.0, 493.88, 587.33, 783.99, 659.25, 587.33, 493.88, 392.0],
      bass:  [196.0, 0, 196.0, 246.94, 220.0, 0, 220.0, 196.0, 164.81, 0, 196.0, 0, 146.83, 0, 196.0, 0]
    },
    cave: {
      tempoMs: 340,
      wave: "sine",
      bassWave: "triangle",
      notes: [293.66, 0, 349.23, 440.0, 523.25, 0, 440.0, 349.23, 329.63, 0, 392.0, 493.88, 440.0, 0, 349.23, 293.66],
      bass:  [146.83, 0, 146.83, 0, 130.81, 0, 130.81, 0, 110.0, 0, 110.0, 0, 130.81, 0, 146.83, 0]
    },
    ruins: {
      tempoMs: 300,
      wave: "triangle",
      bassWave: "triangle",
      notes: [329.63, 392.0, 440.0, 493.88, 523.25, 493.88, 440.0, 329.63, 293.66, 329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 0],
      bass:  [164.81, 0, 196.0, 0, 146.83, 0, 164.81, 0, 130.81, 0, 146.83, 0, 164.81, 0, 123.47, 0]
    },
    temple: {
      tempoMs: 250,
      wave: "square",
      bassWave: "triangle",
      notes: [329.63, 440.0, 493.88, 659.25, 587.33, 493.88, 440.0, 392.0, 329.63, 440.0, 523.25, 659.25, 783.99, 659.25, 587.33, 493.88],
      bass:  [164.81, 164.81, 220.0, 0, 196.0, 196.0, 146.83, 0, 130.81, 130.81, 164.81, 0, 196.0, 0, 164.81, 0]
    },
    core: {
      tempoMs: 225,
      wave: "triangle",
      bassWave: "sawtooth",
      notes: [440.0, 523.25, 659.25, 880.0, 783.99, 659.25, 587.33, 523.25, 440.0, 587.33, 659.25, 987.77, 880.0, 783.99, 659.25, 523.25],
      bass:  [110.0, 0, 110.0, 164.81, 130.81, 0, 146.83, 0, 110.0, 0, 146.83, 0, 164.81, 0, 130.81, 0]
    }
  };

  function ensureContext() {
    if (!ctx || ctx.state === "closed") {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        ctx = new AudioCtx();
      } catch (err) {
        return null;
      }
      musicGain = ctx.createGain();
      sfxGain = ctx.createGain();
      musicGain.connect(ctx.destination);
      sfxGain.connect(ctx.destination);
      applyVolumes();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function applyVolumes() {
    if (!ctx || !musicGain || !sfxGain) return;
    const settings = window.G1694.SaveManager.getSettings();
    const muted = !!settings.muted;
    const duck = isPaused ? (window.G1694.CONFIG.AUDIO ? window.G1694.CONFIG.AUDIO.PAUSE_DUCK_FACTOR : 0.35) : 1;
    const now = ctx.currentTime;
    musicGain.gain.setTargetAtTime(muted ? 0 : settings.musicVolume * 0.18 * duck, now, 0.04);
    sfxGain.gain.setTargetAtTime(muted ? 0 : settings.sfxVolume * 0.35, now, 0.02);
  }

  function setPaused(paused) {
    isPaused = !!paused;
    applyVolumes();
  }

  function playTone(freq, duration, type, targetGain, delay = 0, slideTo = null, volScale = 1) {
    const audio = ensureContext();
    if (!audio) return;
    const settings = window.G1694.SaveManager.getSettings();
    if (settings.muted) return;

    const start = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const env = audio.createGain();

    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    }

    env.gain.setValueAtTime(0.001, start);
    env.gain.linearRampToValueAtTime(0.28 * volScale, start + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(env);
    env.connect(targetGain);

    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  function startMusic(trackName) {
    if (currentTrack === trackName && musicTimer) return;
    stopMusic();
    currentTrack = trackName;
    const track = TRACKS[trackName] || TRACKS.forest;
    stepIndex = 0;

    musicTimer = window.setInterval(() => {
      if (!ctx || ctx.state !== "running") return;
      const settings = window.G1694.SaveManager.getSettings();
      if (settings.muted || settings.musicVolume <= 0.01) return;

      const idx = stepIndex % track.notes.length;
      const note = track.notes[idx];
      const bass = track.bass[idx];

      if (note > 0) {
        const waveScale = track.wave === "square" ? 0.35 : 0.75;
        playTone(note, (track.tempoMs / 1000) * 0.85, track.wave, musicGain, 0, null, waveScale);
      }
      if (bass > 0) {
        const bassScale = track.bassWave === "sawtooth" ? 0.28 : 0.55;
        playTone(bass, (track.tempoMs / 1000) * 1.35, track.bassWave, musicGain, 0, null, bassScale);
      }
      stepIndex++;
    }, track.tempoMs);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    currentTrack = null;
  }

  function unlock() {
    ensureContext();
    applyVolumes();
  }

  function playSFX(name) {
    const audio = ensureContext();
    if (!audio) return;
    const settings = window.G1694.SaveManager.getSettings();
    if (settings.muted || settings.sfxVolume <= 0.01) return;

    switch (name) {
      case "uiClick":
        playTone(620, 0.07, "triangle", sfxGain, 0, 780, 0.7);
        break;
      case "jump":
        playTone(260, 0.15, "triangle", sfxGain, 0, 520, 0.9);
        break;
      case "doubleJump":
        playTone(380, 0.16, "sine", sfxGain, 0, 760, 0.95);
        playTone(570, 0.12, "triangle", sfxGain, 0.04, 880, 0.6);
        break;
      case "land":
        playTone(130, 0.06, "triangle", sfxGain, 0, 80, 0.32);
        break;
      case "pause":
        playTone(440, 0.07, "sine", sfxGain, 0, 330, 0.55);
        break;
      case "resume":
        playTone(330, 0.07, "sine", sfxGain, 0, 440, 0.55);
        break;
      case "crystal":
        playTone(740, 0.1, "sine", sfxGain, 0, 987, 0.9);
        playTone(1174, 0.16, "triangle", sfxGain, 0.05, null, 0.8);
        break;
      case "relic":
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
          playTone(f, 0.18, "triangle", sfxGain, i * 0.06, null, 0.9);
        });
        break;
      case "key":
        playTone(659.25, 0.12, "triangle", sfxGain, 0, null, 0.9);
        playTone(987.77, 0.22, "sine", sfxGain, 0.08, null, 0.9);
        break;
      case "switch":
        playTone(220, 0.12, "square", sfxGain, 0, 330, 0.45);
        playTone(440, 0.22, "triangle", sfxGain, 0.08, 554.37, 0.8);
        break;
      case "door":
        playTone(146.83, 0.25, "sawtooth", sfxGain, 0, 220, 0.45);
        playTone(440, 0.28, "triangle", sfxGain, 0.12, 659.25, 0.8);
        break;
      case "checkpoint":
        playTone(440, 0.12, "sine", sfxGain, 0, null, 0.85);
        playTone(554.37, 0.14, "sine", sfxGain, 0.08, null, 0.85);
        playTone(659.25, 0.26, "triangle", sfxGain, 0.16, null, 0.9);
        break;
      case "enemyDefeat":
        playTone(320, 0.1, "square", sfxGain, 0, 140, 0.55);
        playTone(587.33, 0.14, "triangle", sfxGain, 0.05, 880, 0.8);
        break;
      case "hit":
        playTone(170, 0.18, "sawtooth", sfxGain, 0, 75, 0.7);
        break;
      case "levelComplete":
        [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
          playTone(f, 0.24, "triangle", sfxGain, i * 0.1, null, 0.95);
        });
        break;
      case "victory":
        [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => {
          playTone(f, 0.32, "triangle", sfxGain, i * 0.09, null, 1.0);
        });
        break;
      case "gameOver":
        [392.0, 349.23, 311.13, 261.63].forEach((f, i) => {
          playTone(f, 0.28, "triangle", sfxGain, i * 0.14, null, 0.85);
        });
        break;
      default:
        break;
    }
  }

  function playCrystal(multiplier = 1) {
    const audio = ensureContext();
    if (!audio) return;
    const settings = window.G1694.SaveManager.getSettings();
    if (settings.muted || settings.sfxVolume <= 0.01) return;
    const pitchBoost = Math.pow(1.08, Math.max(0, Math.min(6, multiplier - 1)));
    playTone(740 * pitchBoost, 0.1, "sine", sfxGain, 0, 987 * pitchBoost, 0.9);
    playTone(1174 * pitchBoost, 0.16, "triangle", sfxGain, 0.05, null, 0.8);
  }

  return {
    unlock,
    applyVolumes,
    setPaused,
    startMusic,
    stopMusic,
    playCrystal,
    playSFX
  };
})();
