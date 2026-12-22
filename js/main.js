// Arranque: espera la fuente, conecta los toques y el teclado, y pone el juego en marcha.
(function () {
'use strict';
const APP = /TitoAndroid/.test(navigator.userAgent || ''); // dentro de la aplicación de Android
const $ = i => document.getElementById(i), fail = () => { $('msg').hidden = false; $('msgT').textContent = APP ? 'Este teléfono no pudo abrir los gráficos 3D. Actualiza «Android System WebView» y Chrome desde Play Store.' : 'Este navegador no pudo abrir los gráficos 3D. Prueba con Chrome o Safari actualizados.'; };
const start = () => {
  if (!window.THREE || !window.TITO || !TITO.boot) return fail(); TITO.app = APP;
  const ui = $('ui'), game = TITO.boot({ canvas: $('c'), ui, fail, live: t => { $('live').textContent = t; } });
  if (!game) return;
  let VW = 1, VH = 1;
  const size = () => { const cs = getComputedStyle($('safe')); game.safe.t = parseFloat(cs.paddingTop) || 0; game.safe.b = parseFloat(cs.paddingBottom) || 0; const r = ui.getBoundingClientRect(); game.resize(VW = Math.max(240, r.width), VH = Math.max(320, r.height), devicePixelRatio || 1); };
  const at = e => { const r = ui.getBoundingClientRect(); return [(e.clientX - r.left) * VW / (r.width || 1), (e.clientY - r.top) * VH / (r.height || 1)]; }; // toque en las medidas del juego, aunque la barra del navegador cambie el alto
  size(); game.first(); $('msg').hidden = true;
  const ro = new ResizeObserver(size); ro.observe(ui); addEventListener('resize', size);
  let pid = null;
  ui.addEventListener('pointerdown', e => { e.preventDefault(); if (pid !== null) { if (!e.isPrimary) return; game.release(true); } pid = e.pointerId; try { ui.setPointerCapture(pid); } catch (_) {} game.press(...at(e)); });
  ui.addEventListener('pointermove', e => { if (e.pointerId === pid) game.moveTo(...at(e)); });
  ui.addEventListener('pointerup', e => { if (e.pointerId === pid) { pid = null; game.moveTo(...at(e)); game.release(); TITO.audio.init(); } });
  for (const t of ['pointercancel', 'lostpointercapture']) ui.addEventListener(t, e => { if (e.pointerId === pid) { pid = null; game.release(true); } });
  for (const t of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  addEventListener('keydown', e => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'Enter', 'Escape', '1', '2', '3', '4', '5', '6'].includes(e.key)) { e.preventDefault(); game.key(e.key); } });
  const quiet = h => { if (h) { game.pause(); TITO.audio.pause(true); } else TITO.audio.pause(false); };
  document.addEventListener('visibilitychange', () => quiet(document.hidden));
  // Lo que llama la aplicación de Android: pausa, botón atrás (false = salir) y márgenes de la pantalla.
  window.titoApp = { pausa: quiet, atras: () => game.back(), margenes: (t, b) => { $('safe').style.padding = t + 'px 0 ' + b + 'px'; size(); } };
  if (window.titoMargenes) titoApp.margenes(...window.titoMargenes); // los márgenes pueden llegar antes que el juego
  let last = performance.now(); const loop = n => { requestAnimationFrame(loop); const d = Math.max(0, (n - last) / 1000); last = n; game.frame(d); }; requestAnimationFrame(loop);
};
const f = document.fonts && document.fonts.load ? Promise.race([Promise.all([500, 700, 800, 900].map(w => document.fonts.load(w + ' 20px Rubik'))), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
f.catch(() => {}).then(start);
})();
