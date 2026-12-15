// audio.js — every Twin Lanterns sound is synthesized with WebAudio: find
// chimes that rise with the combo, a low buzz for misses, a hint sparkle,
// win/lose jingles and a last-seconds tick. No audio files, and nothing
// plays until the first user gesture unlocks the context.

let audioCtx = null;
let unlocked = false;

export function unlockAudio() {
  if (unlocked) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    unlocked = true;
  } catch {
    audioCtx = null;
  }
}

function tone(freq, delay, duration, type = 'sine', gain = 0.16) {
  if (!audioCtx) return;
  const t0 = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playSound(name, world) {
  if (!audioCtx || (world && world.muted)) return;
  switch (name) {
    case 'find': {
      // The chime climbs a step with each combo level, so a hot streak
      // literally sounds higher than a lone find.
      const lift = Math.min(5, (world && world.combo) || 1) - 1;
      tone(880 + lift * 70, 0, 0.16, 'sine', 0.18);
      tone(1318 + lift * 90, 0.07, 0.22, 'sine', 0.14);
      break;
    }
    case 'combo': {
      const lift = Math.min(6, (world && world.combo) || 3);
      tone(880 + lift * 60, 0, 0.14, 'triangle', 0.18);
      tone(1174 + lift * 70, 0.06, 0.16, 'triangle', 0.16);
      tone(1568 + lift * 80, 0.12, 0.26, 'sine', 0.15);
      break;
    }
    case 'wrong':
      tone(160, 0, 0.22, 'sawtooth', 0.1);
      tone(120, 0.05, 0.24, 'sawtooth', 0.08);
      break;
    case 'hint':
      tone(1568, 0, 0.12, 'sine', 0.12);
      tone(2093, 0.08, 0.18, 'sine', 0.1);
      break;
    case 'denied':
      tone(220, 0, 0.12, 'square', 0.06);
      break;
    case 'click':
      tone(660, 0, 0.07, 'triangle', 0.1);
      break;
    case 'tick':
      tone(1046, 0, 0.06, 'square', 0.05);
      break;
    case 'win':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.16));
      tone(1318, 0.48, 0.5, 'sine', 0.12);
      break;
    case 'lose':
      [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.32, 'triangle', 0.13));
      break;
    default:
      break;
  }
}
