// Pure Web Audio API procedural sound synthesizer including Magna-Flux hum and Citadel breach effects.
export function createAudioEngine() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted || typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, endFreq, duration, type = 'triangle', gainPeak = 0.09, delay = 0) {
    const ac = ensureContext();
    if (!ac) return;
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  return {
    unlock() {
      ensureContext();
    },
    setMuted(next) {
      muted = Boolean(next);
    },
    isMuted() {
      return muted;
    },
    play(kind) {
      if (muted) return;
      switch (kind) {
        case 'flipper':
          tone(185, 92, 0.055, 'square', 0.055);
          break;
        case 'launch':
          tone(130, 540, 0.22, 'sawtooth', 0.08);
          break;
        case 'bumper':
          tone(440, 210, 0.11, 'triangle', 0.12);
          tone(880, 620, 0.07, 'sine', 0.06);
          break;
        case 'slingshot':
          tone(310, 140, 0.09, 'sawtooth', 0.085);
          break;
        case 'rollover':
          tone(660, 880, 0.09, 'sine', 0.07);
          break;
        case 'drop':
          tone(520, 260, 0.12, 'square', 0.07);
          break;
        case 'standup':
          tone(580, 740, 0.09, 'triangle', 0.07);
          break;
        case 'spinner':
          tone(980, 1180, 0.035, 'square', 0.035);
          break;
        case 'shield':
          tone(760, 240, 0.16, 'sawtooth', 0.1);
          break;
        case 'breach':
          tone(220, 880, 0.35, 'sawtooth', 0.11, 0);
          tone(660, 1175, 0.28, 'triangle', 0.09, 0.1);
          break;
        case 'magna':
          tone(210, 420, 0.18, 'sine', 0.09);
          tone(640, 320, 0.18, 'triangle', 0.05, 0.04);
          break;
        case 'ramp':
          tone(392, 523, 0.14, 'triangle', 0.09, 0);
          tone(523, 784, 0.18, 'triangle', 0.09, 0.08);
          break;
        case 'saucer':
          tone(280, 640, 0.2, 'sine', 0.09);
          break;
        case 'powerup':
          tone(523, 523, 0.1, 'triangle', 0.09, 0);
          tone(659, 659, 0.1, 'triangle', 0.09, 0.07);
          tone(784, 1046, 0.18, 'triangle', 0.1, 0.14);
          break;
        case 'jackpot':
        case 'multiball':
          tone(523, 523, 0.12, 'sawtooth', 0.09, 0);
          tone(659, 659, 0.12, 'sawtooth', 0.09, 0.08);
          tone(784, 784, 0.12, 'sawtooth', 0.09, 0.16);
          tone(1046, 1175, 0.28, 'triangle', 0.11, 0.24);
          break;
        case 'nudge':
          tone(95, 55, 0.1, 'sawtooth', 0.09);
          break;
        case 'tilt':
        case 'drain':
          tone(260, 75, 0.35, 'sawtooth', 0.09);
          break;
        default:
          break;
      }
    },
  };
}
