// sound.js — tiny WebAudio bleeps, synthesized in code (no sound files).
// Silent until the player first interacts, so a headless render stays quiet.
let ctx = null;

function audio() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, ms, when = 0, type = 'sine') {
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.12, ac.currentTime + when);
  gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + ms / 1000);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + ms / 1000);
}

export const sounds = {
  pick() { tone(520, 60); },
  brew() { tone(392, 120); tone(523, 120, 0.09); tone(659, 200, 0.18); },
  valid() { tone(330, 100); tone(262, 140, 0.08); },
  reject() { tone(180, 120, 0, 'square'); },
  lost() { tone(220, 200, 0, 'triangle'); tone(165, 300, 0.15, 'triangle'); },
};
