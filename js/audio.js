// Sonido hecho con el navegador: efectos cortos y una base suave.
(function (root) {
'use strict';
const T = root.TITO; let A = null, out, mus, on = true, step = 0, next = 0, timer = null, mode = 0, noiseB;
let ST = { ally: 'quack', sc: [0, 3, 5, 7, 10], root: [110, 98, 87.31, 116.54, 82.41], sp: .142, wave: 'square' }; // cada tema trae su escala, su ritmo y su timbre
const note = (i, base) => { const n = ST.sc.length; return base * Math.pow(2, (ST.sc[((i % n) + n) % n] + 12 * Math.floor(i / n)) / 12); };
function init() {
  if (A) { if (A.state === 'suspended') A.resume(); return; }
  const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
  try { A = new AC(); } catch (e) { return; }
  out = A.createGain(); out.gain.value = on ? .8 : 0; const c = A.createDynamicsCompressor(); out.connect(c); c.connect(A.destination);
  mus = A.createGain(); mus.gain.value = .5; mus.connect(out);
  noiseB = A.createBuffer(1, A.sampleRate * .5, A.sampleRate); const d = noiseB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  next = A.currentTime + .1; timer = setInterval(tick, 60);
}
function tone(f, t, len, vol, type, to, dest) { const o = A.createOscillator(), g = A.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g); g.connect(dest || out); o.start(t); o.stop(t + len + .02); }
function noise(t, len, vol, f, q, type, dest) { const s = A.createBufferSource(), g = A.createGain(), b = A.createBiquadFilter(); s.buffer = noiseB; b.type = type || 'bandpass'; b.frequency.value = f; b.Q.value = q || 1; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b); b.connect(g); g.connect(dest || out); s.start(t, Math.random() * .2); s.stop(t + len); }
const BASS = [0, null, null, 0, null, null, 2, null, 3, null, null, 3, null, 1, null, null], PL = [5, null, 7, null, null, 8, null, null, 6, null, null, 5, null, null, 9, null];
function tick() {
  if (!A || !on || A.state !== 'running') return; const sp = ST.sp * (mode === 4 ? .84 : mode < 0 ? 1.16 : 1);
  if (next < A.currentTime) next = A.currentTime + .05;
  while (next < A.currentTime + .2) {
    const i = step % 16, bar = Math.floor(step / 16) % 4, r = ST.root[Math.max(0, mode) % 5], sh = [0, 0, -2, 1][bar];
    if (BASS[i] !== null) tone(note(BASS[i] + sh, r / 2), next, .24, .3, 'triangle', 0, mus);
    if (mode >= 0) { if (i % 8 === 0) tone(120, next, .13, .38, 'sine', 45, mus); if (i % 4 === 2) noise(next, .035, .07, 8000, 1, 'highpass', mus); if (i % 8 === 4) noise(next, .09, .12, 1900, .8, 'bandpass', mus); }
    if (PL[i] !== null && (bar % 2 || i < 8)) tone(note(PL[i] + sh, r), next, .2, ST.wave === 'triangle' ? .12 : ST.wave === 'sawtooth' ? .042 : .055, ST.wave, 0, mus);
    next += sp; step++;
  }
}
const FX = {
  tap: t => tone(520, t, .06, .12, 'triangle', 700), aim: t => tone(180, t, .05, .05, 'triangle', 200),
  launch: t => { tone(170, t, .28, .32, 'sawtooth', 720); noise(t, .2, .22, 1400, .7); },
  hit: (t, c) => { const f = note(Math.min(c || 0, 22), 220); tone(f, t, .16, .2, 'triangle', f * .99); tone(f * 2, t, .07, .06, 'square'); noise(t, .03, .12, 2600, .8); },
  peck: (t, c) => tone(note(Math.min(c || 0, 22), 440), t, .08, .075, 'triangle'),
  kill: t => { tone(500, t, .16, .16, 'square', 90); noise(t, .16, .28, 900, .7); }, clank: t => { tone(1250, t, .09, .08, 'square', 1100); tone(1870, t, .07, .05, 'square'); },
  wall: t => tone(150, t, .05, .1, 'sine', 100), take: t => { [0, 4, 7].forEach((s, i) => tone(660 * Math.pow(2, s / 12), t + i * .055, .14, .13, 'triangle')); },
  buzz: t => { tone(230, t, .16, .07, 'sawtooth', 265); tone(236, t, .16, .06, 'sawtooth', 255); }, boing: t => tone(150, t, .17, .15, 'sine', 330), ball: t => { tone(210, t, .09, .17, 'sine', 95); noise(t, .025, .1, 1600, .8); },
  bell: t => { tone(1980, t, .2, .06, 'sine'); tone(2970, t, .13, .035, 'sine'); tone(2230, t + .05, .18, .045, 'sine'); },
  ally: t => FX[ST.ally](t), quack: t => { tone(620, t, .09, .1, 'sawtooth', 380); tone(560, t + .1, .1, .09, 'sawtooth', 330); },
  revert: t => { tone(220, t, .32, .2, 'sawtooth', 1250); tone(330, t + .04, .3, .12, 'square', 1700); }, hop: t => tone(170, t, .07, .09, 'sine', 250),
  crash: t => { tone(200, t, .7, .4, 'sawtooth', 32); noise(t, .6, .5, 500, .5, 'lowpass'); }, alarm: t => { for (let i = 0; i < 3; i++) { tone(740, t + i * .3, .13, .14, 'square'); tone(554, t + i * .3 + .14, .13, .14, 'square'); } },
  pick: t => { [0, 5, 9, 12].forEach((s, i) => tone(392 * Math.pow(2, s / 12), t + i * .07, .24, .13, 'triangle')); }, zap: t => { noise(t, .22, .35, 3200, .5); tone(1400, t, .18, .16, 'sawtooth', 110); },
  win: t => { [0, 4, 7, 12, 7, 12, 16].forEach((s, i) => tone(392 * Math.pow(2, s / 12), t + i * .11, .3, .16, 'triangle')); }, lose: t => { [7, 5, 3, 0].forEach((s, i) => tone(220 * Math.pow(2, s / 12), t + i * .22, .4, .18, 'triangle')); },
  net: t => tone(300, t, .16, .16, 'triangle', 620), button: t => { tone(90, t, .3, .5, 'sine', 40); noise(t, .06, .3, 1200, .8); }
};
let last = {};
T.audio = {
  init, play(n, a) { if (!A || !on || A.state !== 'running') return; const t = A.currentTime; if (t - (last[n] || 0) < .025) return; last[n] = t; FX[n](t, a); },
  set(v) { on = v; if (out) out.gain.value = v ? .8 : 0; }, day(i) { mode = i; }, style(o) { ST = o || ST; }, pause(p) { if (A) { p ? A.suspend() : A.resume(); } }
};
})(window);
