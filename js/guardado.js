// Guarda y recupera el avance. Usa dos lugares del dispositivo, porque algunos visores no conservan el primero.
// Una página puede sumar otro lugar propio en window.titoOtroGuardado = { read(): Promise, write(datos) }.
(function (root) {
'use strict';
const T = root.TITO, KEY = 'tito-lanzamiento-v1';
const wait = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(r => setTimeout(r, ms, null))]);
const newer = (a, b) => !b || typeof b !== 'object' ? a : !a ? b : (b.at || 0) > (a.at || 0) ? b : a;
const local = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
const hay = (() => { try { return !!root.indexedDB; } catch (e) { return false; } })(); let db = null;
const open = () => db || (db = new Promise((ok, no) => { const q = indexedDB.open('tito', 1); q.onupgradeneeded = () => q.result.createObjectStore('avance'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => no(q.error); }));
const store = async () => { const d = await open(); return new Promise((ok, no) => { const q = d.transaction('avance').objectStore('avance').get('todo'); q.onsuccess = () => ok(q.result || null); q.onerror = () => no(q.error); }); };
let busy = false, next = null;
async function put() { // de a uno por vez, siempre lo último
  if (busy) return; busy = true;
  while (next) { const v = next; next = null; try { const d = await open(); await new Promise(ok => { const t = d.transaction('avance', 'readwrite', { durability: 'strict' }); t.objectStore('avance').put(v, 'todo'); t.oncomplete = t.onerror = t.onabort = ok; }); } catch (e) {} }
  busy = false;
}
let otherT = 0; const other = () => root.titoOtroGuardado;
T.guardado = {
  datos: local(),
  // Lee todos los lugares y se queda con lo más nuevo. late(datos) avisa si el tercero contesta tarde.
  async abrir(late) {
    const G = T.guardado, o = other(); let done = false; const far = o ? Promise.resolve().then(() => o.read()).catch(() => null) : null;
    if (far) far.then(d => { if (done && d && newer(G.datos, d) === d) late && late(d); });
    const [b, c] = await Promise.all([!hay ? null : wait(Promise.resolve().then(store), 800), far ? wait(far, 4000) : null]);
    done = true; return G.datos = newer(newer(G.datos, b), c);
  },
  escribir(d) {
    d.at = Math.max(Date.now(), (d.at || 0) + 1); T.guardado.datos = d; const s = JSON.stringify(d);
    try { localStorage.setItem(KEY, s); } catch (e) {}
    if (hay) { next = JSON.parse(s); put(); }
    if (other()) { clearTimeout(otherT); otherT = setTimeout(T.guardado.ya, 900); }
  },
  ya() { clearTimeout(otherT); otherT = 0; const o = other(); if (o && T.guardado.datos) try { o.write(JSON.parse(JSON.stringify(T.guardado.datos))); } catch (e) {} } // antes de irse, sin esperar
};
})(window);
