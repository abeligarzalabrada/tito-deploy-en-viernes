// Arranque: espera la fuente, conecta los toques y el teclado, y pone el juego en marcha.
(function () {
'use strict';
const $ = i => document.getElementById(i), fail = () => { $('msg').hidden = false; $('msgT').textContent = 'Este navegador no pudo abrir los gráficos 3D. Prueba con Chrome o Safari actualizados.'; };
const start = () => {
  if (!window.THREE || !window.TITO || !TITO.boot) return fail();
  const ui = $('ui'), game = TITO.boot({ canvas: $('c'), ui, fail, live: t => { $('live').textContent = t; } });
  if (!game) return;
  const size = () => { const cs = getComputedStyle($('safe')); game.safe.t = parseFloat(cs.paddingTop) || 0; game.safe.b = parseFloat(cs.paddingBottom) || 0; game.resize(Math.max(240, innerWidth), Math.max(320, innerHeight), devicePixelRatio || 1); };
  size(); game.home(); $('msg').hidden = true;
  const ro = new ResizeObserver(size); ro.observe(document.body);
  let pid = null;
  ui.addEventListener('pointerdown', e => { e.preventDefault(); if (pid !== null) return; pid = e.pointerId; try { ui.setPointerCapture(pid); } catch (_) {} game.press(e.clientX, e.clientY); });
  ui.addEventListener('pointermove', e => { if (e.pointerId === pid) game.moveTo(e.clientX, e.clientY); });
  ui.addEventListener('pointerup', e => { if (e.pointerId === pid) { pid = null; game.moveTo(e.clientX, e.clientY); game.release(); TITO.audio.init(); } });
  ui.addEventListener('pointercancel', e => { if (e.pointerId === pid) { pid = null; game.release(true); } });
  for (const t of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'Enter', 'Escape', '1', '2', '3'].includes(e.key)) { e.preventDefault(); game.key(e.key); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { game.pause(); TITO.audio.pause(true); } else TITO.audio.pause(false); });
  let last = performance.now(); const loop = n => { requestAnimationFrame(loop); const d = Math.max(0, (n - last) / 1000); last = n; game.frame(d); }; requestAnimationFrame(loop);
};
const f = document.fonts && document.fonts.load ? Promise.race([Promise.all([500, 700, 800, 900].map(w => document.fonts.load(w + ' 20px Rubik'))), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
f.catch(() => {}).then(start);
})();
