// Kebun Embun — sound.js
// One job: small procedural sounds, made with the Web Audio oscillator — no
// audio files, no network. Plant, water and harvest each get their own pluck.

export function createSound() {
  let context = null;

  function ensure() {
    if (context) return context;
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function pluck(frequency, duration, type, gainValue, when = 0) {
    const audio = ensure();
    if (!audio) return;
    try {
      if (audio.state === 'suspended') void audio.resume();
      const start = audio.currentTime + when;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.05);
    } catch {
      // Sound is garnish: a blocked AudioContext never stops the game.
    }
  }

  return {
    unlock() { ensure(); },
    plant() { pluck(392, 0.16, 'triangle', 0.12); pluck(523, 0.2, 'triangle', 0.1, 0.07); },
    water() { pluck(880, 0.1, 'sine', 0.08); pluck(660, 0.12, 'sine', 0.08, 0.09); pluck(520, 0.14, 'sine', 0.07, 0.18); },
    harvest() { pluck(523, 0.14, 'triangle', 0.12); pluck(659, 0.14, 'triangle', 0.12, 0.08); pluck(784, 0.22, 'triangle', 0.12, 0.16); },
    coins() { pluck(988, 0.12, 'square', 0.05); pluck(1319, 0.2, 'square', 0.05, 0.08); },
    dawn() { pluck(330, 0.25, 'sine', 0.09); pluck(440, 0.3, 'sine', 0.09, 0.12); pluck(554, 0.35, 'sine', 0.08, 0.24); },
    denied() { pluck(180, 0.15, 'sawtooth', 0.05); },
  };
}
