'use strict';
/* Kleine Chiptune-Soundeffekte per WebAudio – keine Audiodateien nötig. */

SSF.sfx = (() => {
  let ctx = null, master = null;
  let muted = localStorage.getItem('ssf-muted') === '1';

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.18; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(type, f0, f1, dur, vol = 1, delay = 0) {
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = 1, freq = 1200, delay = 0) {
    const t = ctx.currentTime + delay, n = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const SOUNDS = {
    get: () => { tone('square', 880, 1320, 0.07, 0.5); },
    res: () => { tone('triangle', 660, 990, 0.08, 0.6); },
    toc: () => { noise(0.025, 0.5, 3000); },
    fly: () => { tone('sine', 300, 900, 0.18, 0.6); },
    build: () => { noise(0.12, 0.9, 600); tone('square', 220, 110, 0.15, 0.4, 0.02); tone('square', 330, 330, 0.08, 0.3, 0.12); },
    plow: () => { noise(0.25, 0.8, 400); },
    death: () => { tone('square', 440, 110, 0.5, 0.5); },
    birth: () => { [523, 659, 784, 1046].forEach((f, i) => tone('square', f, f, 0.08, 0.35, i * 0.07)); },
    jingle: () => { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone('triangle', f, f, 0.12, 0.6, i * 0.09)); },
    boum: () => { noise(0.6, 1.2, 300); tone('sine', 120, 40, 0.5, 0.8); },
    menu: () => { tone('square', 523, 1046, 0.1, 0.4); },
    select: () => { [392, 523, 659, 784].forEach((f, i) => tone('square', f, f, 0.1, 0.35, i * 0.06)); },
    win: () => { [523, 659, 784, 659, 784, 1046].forEach((f, i) => tone('square', f, f, 0.16, 0.4, i * 0.14)); },
    lose: () => { [392, 370, 349, 330].forEach((f, i) => tone('triangle', f, f * 0.98, 0.3, 0.5, i * 0.25)); },
  };
  return {
    unlock() { ensure(); },
    play(name) { if (muted || !SOUNDS[name]) return; if (!ensure()) return; try { SOUNDS[name](); } catch (e) { /* ignorieren */ } },
    get muted() { return muted; },
    toggle() { muted = !muted; localStorage.setItem('ssf-muted', muted ? '1' : '0'); return muted; },
  };
})();
