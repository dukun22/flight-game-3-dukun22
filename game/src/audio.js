// Synthesised WebAudio: engine hum, wind rush, ring chimes, radio blips.
// No audio files, no network. Starts on the first user gesture only.
export function createAudio() {
  let ctx = null, engine = null, engineGain = null, wind = null, windGain = null;
  let muted = false;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 72;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      engineGain = ctx.createGain(); engineGain.gain.value = 0.0;
      engine.connect(lp).connect(engineGain).connect(ctx.destination); engine.start();
      const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      wind = ctx.createBufferSource(); wind.buffer = buf; wind.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900;
      windGain = ctx.createGain(); windGain.gain.value = 0.0;
      wind.connect(bp).connect(windGain).connect(ctx.destination); wind.start();
    } catch { ctx = null; }
  }
  function tone(freq, dur, type = 'sine', vol = 0.12, when = 0) {
    if (!ctx || muted) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  return {
    ensure,
    get muted() { return muted; },
    toggleMute() { muted = !muted; if (engineGain) engineGain.gain.value = 0; if (windGain) windGain.gain.value = 0; return muted; },
    update(speedKt, flying) {
      if (!ctx || muted) return;
      const t = ctx.currentTime;
      engine.frequency.setTargetAtTime(58 + speedKt * 0.42, t, 0.1);
      engineGain.gain.setTargetAtTime(flying ? 0.045 : 0.0, t, 0.15);
      windGain.gain.setTargetAtTime(flying ? Math.min(0.05, speedKt / 4200) : 0.0, t, 0.2);
    },
    chime(combo) { tone(880 + combo * 60, 0.35, 'sine', 0.14); tone(1320 + combo * 60, 0.45, 'sine', 0.09, 0.07); },
    centre() { [1046, 1318, 1568].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, i * 0.08)); },
    thud() { tone(92, 0.28, 'triangle', 0.2); },
    blip() { tone(1560, 0.07, 'square', 0.035); },
    fanfare() { [784, 988, 1175, 1568, 2093].forEach((f, i) => tone(f, 0.55, 'triangle', 0.13, i * 0.12)); },
  };
}
