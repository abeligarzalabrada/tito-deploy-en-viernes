// Arranque: espera la fuente, conecta los toques y el teclado, y pone el juego en marcha.
(function () {
'use strict';
const APP = /TitoAndroid/.test(navigator.userAgent || ''); // dentro de la aplicación de Android
let tarde = null; const $ = i => document.getElementById(i), fail = () => { $('msg').hidden = false; $('msgT').textContent = APP ? 'Este teléfono no pudo abrir los gráficos 3D. Actualiza «Android System WebView» y Chrome desde Play Store.' : 'Este navegador no pudo abrir los gráficos 3D. Prueba con Chrome o Safari actualizados.'; };
// Pregunta del nombre: una caja de texto de verdad, para que salga el teclado.
function pregunta(listo) {
  const f = document.createElement('form'); f.id = 'quien'; f.hidden = true; f.noValidate = true; f.autocomplete = 'off';
  f.innerHTML = '<label for="quienN">¿Cómo quieres que te llamemos?</label><p>Vas a ayudar a Tito, así que tu nombre sale en la historia.</p><input id="quienN" type="text" maxlength="14" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Tu nombre o apodo"><button type="submit">Listo</button><button type="button" class="no"></button><small></small>';
  f.querySelector('small').textContent = window.titoNotaNombre || 'Se guarda solo en tu dispositivo.'; document.body.appendChild(f); const n = f.querySelector('input'), no = f.querySelector('.no'); let ya = false;
  const cerrar = () => { f.hidden = true; n.blur(); };
  f.addEventListener('submit', e => { e.preventDefault(); const v = n.value.trim(); if (!v) { n.focus(); return; } cerrar(); listo(v); });
  no.addEventListener('click', () => { cerrar(); listo(ya ? null : ''); });
  return (v, antes) => { if (v === null) return cerrar(); ya = antes; no.textContent = antes ? 'Volver' : 'Prefiero no decirlo'; n.value = v; f.hidden = false; };
}
const start = () => {
  if (!window.THREE || !window.TITO || !TITO.boot) return fail(); TITO.app = APP;
  let game = null; const ui = $('ui'), G = TITO.guardado, name = pregunta(v => { TITO.audio.init(); game.setName(v); }); game = TITO.boot({ canvas: $('c'), ui, fail, name, live: t => { $('live').textContent = t; } });
  if (!game) return; tarde = d => game.adopt(d);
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
  for (const t of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu']) document.addEventListener(t, e => { if (!(e.target && e.target.closest && e.target.closest('form'))) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => { if (e.target && /INPUT|BUTTON/.test(e.target.tagName)) return; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' ', 'Enter', 'Escape', '1', '2', '3', '4', '5', '6'].includes(e.key)) { e.preventDefault(); game.key(e.key); } });
  const quiet = h => { if (h) { G.ya(); game.pause(); TITO.audio.pause(true); } else TITO.audio.pause(false); };
  document.addEventListener('visibilitychange', () => quiet(document.hidden));
  // Lo que llama la aplicación de Android: pausa, botón atrás (false = salir) y márgenes de la pantalla.
  window.titoApp = { pausa: quiet, atras: () => game.back(), margenes: (t, b) => { $('safe').style.padding = t + 'px 0 ' + b + 'px'; size(); } };
  if (window.titoMargenes) titoApp.margenes(...window.titoMargenes); // los márgenes pueden llegar antes que el juego
  let last = performance.now(); const loop = n => { requestAnimationFrame(loop); const d = Math.max(0, (n - last) / 1000); last = n; game.frame(d); }; requestAnimationFrame(loop);
};
const f = document.fonts && document.fonts.load ? Promise.race([Promise.all([500, 700, 800, 900].map(w => document.fonts.load(w + ' 20px Rubik'))), new Promise(r => setTimeout(r, 2500))]) : Promise.resolve();
Promise.all([f.catch(() => {}), TITO.guardado ? TITO.guardado.abrir(d => tarde && tarde(d)).catch(() => {}) : 0]).then(start);
})();
