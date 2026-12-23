// Une todo: reglas (sim.js), escena (world.js), toque, textos y pantallas.
(function (root) {
'use strict';
const T = root.TITO, { Sim, LINE, X, Z } = T, { clamp, lerp, damp, rand } = T.util, INK = '#23193A', AU = T.audio;
const still = !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const ORDER = ['programacion', 'jardineria', 'cocina', 'mascotas', 'futbol', 'musica']; // temas, en el orden de la pregunta inicial
const store = { sound: true, theme: null, runs: {}, tutA: false, tutR: false };
function cargar(d) { // pone lo guardado en su sitio y convierte lo de versiones viejas
if (d && typeof d === 'object') Object.assign(store, d);
if (!store.runs || typeof store.runs !== 'object') store.runs = {};
if ('run' in store || 'best' in store) { if (!store.runs.programacion) store.runs.programacion = { run: store.run || null, check: store.check || null, best: store.best || 0, won: !!store.won }; for (const k of ['run', 'check', 'best', 'won']) delete store[k]; } // el avance de antes de los temas es de programación
if (!T.themes[store.theme]) store.theme = null;
if (store.aim !== 2) { store.aim = 2; store.tutA = false; } // cambió la forma de apuntar: se enseña una vez más
}
const persist = () => T.guardado.escribir(store);
// cómo quiere que lo llamen: sin caracteres raros y corto, para que entre en los diálogos
const limpio = s => Array.from(String(s || '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069{}]/g, '').replace(/\s+/g, ' ').trim()).slice(0, 14).join('').trim();
const con = s => { const n = store.name; return s.replace(/\{n\}/g, (m, i) => n || (i === 0 || /[.!?¡¿] ?$/.test(s.slice(0, i)) ? 'Colega' : 'colega')); };

// lo que hacen las mejoras es igual en todos los temas; si un tema quiere decirlo a su modo, lo pone en desc
const DESC = { coffee: 'Tito pega con 2 puntos más.', fork: 'Un segundo Tito sale en espejo.', trycat: 'Las primeras 3 caídas de cada tiro rebotan.', log: 'Ves un rebote más al apuntar.', revert: 'Puedes hacerlo una vez más en cada tiro.', so: 'Uno de cada 5 golpes pega triple.' };
const TILE = { duck: '#FFC53D', coffee: '#A0603C', fork: '#1C9C8C', trycat: '#3E6FE0', log: '#23193A', regex: '#E0479E', rmrf: '#E32B3A', cron: '#6A44A8', revert: '#1C9C8C', so: '#F48024', sleep: '#33479E', local: '#38A169', backup: '#E8433F' };

function boot(o) {
  cargar(T.guardado.datos);
  const cv = o.canvas, ui = o.ui, x = ui.getContext('2d'); let W = 1, H = 1, DPR = 1, w;
  try { w = new T.World(cv, o.gl); } catch (e) { if (o.fail) o.fail(e); return null; }
  const asked = !!store.theme; let screen = 'title', sim = new Sim(), S = sim.s, clock = 0, ts = 1, stop = 0, slow = 0, btns = [], down = null, sheetT = 0, toast = null, toasts = [], floats = [], flash = 0, combo = 0, comboT = 0, titleT = 0, seq = [], tutT = 0, endInfo = null, confetti = 0, perf = { n: 0, t: 0, low: 0 };
  const safe = { t: 0, b: 0 }, G = { servers: [1, 1, 1], aiming: false, still };
  const after = (t, f) => seq.push({ t, f });
  // ---------- tema ----------
  let TH = null, me = null; // tema elegido y su avance
  const fresh = () => new Sim(undefined, TH.board);
  const dayOf = q => q.endless ? [TH.loop.short, 'turno ' + (q.turn + 1)] : TH.days[q.day];
  const nameOf = b => b.k === 'm' ? TH.mini : typeof b.name === 'number' ? TH.names[b.name % TH.names.length] : b.name; // partidas viejas guardan el nombre completo
  const begun = r => r && (r.day || r.turn || r.endless) ? r : null;
  function useTheme(id) { store.theme = id; TH = T.themes[id]; me = store.runs[id] || (store.runs[id] = { run: null, check: null, best: 0, won: false }); w.dress(id); AU.style(TH.sound); }
  let wipe = null, askFrom = 'title', art = {}, artQ = [];
  function ask(from) { askFrom = from; screen = 'theme'; sheetT = 0; toast = null; artQ = ['tito', 'b', 'd'].flatMap(k => ORDER.map(id => [id, k])).filter(q => !art[q[0] + q[1]]); }
  function pickTheme(id, px, py) {
    if (wipe) return; const same = id === store.theme && askFrom !== 'first'; AU.play('pick');
    wipe = { x: px, y: py, c: T.themes[id].pal[0].out, t: 0, go: () => { if (same && askFrom === 'pause') { screen = 'pause'; return; } if (!same) { useTheme(id); persist(); } home(); if (o.live) o.live(TH.name + '. ' + TH.tag); } };
  }
  // ---------- cómo quiere que lo llamen ----------
  let nameNext = null;
  function askName(next) { nameNext = next; screen = 'name'; sheetT = 0; o.name(store.name || '', store.name !== undefined); } // la caja de texto la pone la página (main.js)
  function setName(v) { if (screen !== 'name') return; if (v !== null) { store.name = limpio(v); persist(); AU.play('pick'); } const f = nameNext; nameNext = null; f(); }
  function first() { home(); const theme = () => { if (!store.theme) ask('first'); else home(); }; if (o.name && store.name === undefined) askName(theme); else if (!store.theme) ask('first'); }
  function adopt(d) { if (screen !== 'theme' && screen !== 'name' || store.theme) return; cargar(d); if (!store.theme) return; if (o.name) o.name(null); wipe = null; AU.set(store.sound); useTheme(store.theme); first(); } // lo guardado llegó tarde
  function leaveAsk() { screen = askFrom === 'pause' ? 'pause' : 'title'; sheetT = 1; }

  // ---------- partida ----------
  function begin(day, endless) { AU.day(endless ? 1 : day); w.clearBugs(); w.theme(endless ? 1 : day); w.setSign(TH.sign, '0'); toasts = []; toast = null; shut(); sim.startDay(day, endless); S = sim.s; me.check = sim.save(); me.run = me.check; persist(); w.tv.pose = 'idle'; pump(); }
  function restore(s) { shut(); toasts = []; toast = null; sim = fresh(); sim.load(s); S = sim.s; w.clearBugs(); const d = S.endless ? 1 : S.day; w.theme(d); AU.day(d); w.setSign(TH.sign, '0'); S.bugs.forEach((b, i) => w.bug(b, .03 * i)); Object.assign(w.tv, { x: S.tx, z: LINE, y: 0, scale: 1, pose: 'idle' }); screen = 'play'; dayPaint(); if (S.phase === 'pick') openPick(); else S.phase = 'aim'; }
  function dayPaint() { w.paint.position.z = -1.2; const d = TH.days[S.day]; w.setPaint(S.endless ? TH.loop.paint : d[0], S.endless ? TH.loop.sub : d[1], .5); paintHold = 2.4; }
  let paintHold = 0;
  function newRun() { sim = fresh(); S = sim.s; if (!store.tutA) store.tutR = false; screen = 'play'; begin(0); }
  function start() { // la portada: apretar el botón
    if (screen !== 'title') return; screen = 'press'; titleT = 0; const v = w.tv; v.pose = 'press'; v.sv = 6; AU.play('tap');
    after(.28, () => { w.btnCap.position.y = w.trig.down; AU.play('button'); w.shake = .35; w.ring(w.btn.position.x, w.btn.position.z, 2.4); });
    after(1.0, () => { v.pose = 'oops'; v.sv = -5; flash = 1; AU.play('alarm'); w.shake = .6; w.setSign(TH.sign, '0'); });
    after(2.1, () => { v.hop = 1; v.from = [v.x, v.z, v.scale]; w.btn.leaving = true; newRun(); });
  }
  function home() { shut(); sim = fresh(); S = sim.s; screen = 'title'; w.drawTrail(null); w.tp.length = 0; w.tv.lean = 0; w.clearBugs(); w.theme(0); AU.day(-1); G.servers = [1, 1, 1]; w.setSign(TH.sign, '7'); if (store.name) { w.setPaint(store.name, '', .55); w.paint.position.z = -3.7; paintHold = 1e9; } else w.setPaint('', '', 0); w.btn.visible = true; w.btn.leaving = false; w.btn.scale.setScalar(1); w.btnCap.position.y = w.trig.y; Object.assign(w.tv, { x: -1.35, z: 1.5, y: 0, pose: 'idle', scale: 2.15, hop: 0 }); toasts = []; toast = null; floats = []; seq = []; endInfo = null; confetti = 0; if (!store.name) paintHold = 0; }
  function openPick() { screen = 'pick'; sheetT = 0; AU.play('take'); }
  function lose() { const d = TH.days[S.day]; w.tv.pose = 'lose'; AU.play('lose'); endInfo = { kind: 'lose', day: d, turns: S.turn }; if (S.endless && S.turn > me.best) { me.best = S.turn; endInfo.record = true; } me.run = me.check; persist(); after(1.3, () => { screen = 'end'; sheetT = 0; }); }
  function winDay() {
    AU.play('win'); w.tv.pose = 'win'; w.tv.sv = 7; confetti = 1.2;
    if (S.day >= 4) { me.won = true; me.run = me.check = null; persist(); endInfo = { kind: 'win' }; w.setSign(TH.sign, '0'); after(1.8, () => { screen = 'end'; sheetT = 0; }); return; }
    w.setPaint(TH.done[0], TH.done[S.servers.filter(Boolean).length === 3 ? 1 : 2], .75); paintHold = 9;
    after(1.9, () => begin(S.day + 1));
  }

  // ---------- diálogos y lecciones: esperan a que el jugador los lea ----------
  let talk = null, talks = [], gone = null; // gone: el último que se fue en este tiro
  const busy = () => !!talk || talks.some(q => ready(q));
  const tell = (who, face, text, first) => talks[first ? 'unshift' : 'push']({ who, face, text: con(text) });
  function teach(k, b) { const seen = me.seen || (me.seen = {}); if (seen[k] || talks.some(q => q.k === k) || (talk && talk.k === k)) return; talks.push({ k, b }); }
  function ready(q) { return q.k !== 'd' && q.k !== 'c' || S.launches > 0 || S.day > 0; } // lo que ayuda se explica después del primer tiro
  function nextTalk() { // solo entre tiros, cuando ya todo llegó a su lugar
    if (talk || screen !== 'play' || S.phase !== 'aim' || seq.length) return; for (const v of w.views.values()) if (v.t < 1) return;
    const i = talks.findIndex(ready); if (i < 0) return; const q = talks.splice(i, 1)[0];
    if (q.k && q.k !== 'g') { const k = q.k, on = b => b && S.bugs.includes(b) && b.k === k; if (!on(q.b)) q.b = S.bugs.filter(b => b.k === k).sort((a, b) => b.r - a.r)[0]; if (!q.b) return; }
    down = null; talk = q; q.t = 0;
    if (q.k) { const [title, text] = q.k === 'b' ? TH.base : q.k === 'g' ? TH.care : TH.meet[q.k]; q.title = title; q.text = con(text); q.show = w.lesson = new T.Lesson(w, q.k, q.b, { on: 'Se ve', off: 'No se ve', solid: 'No se rompe', ally: TH.ally, twice: '¡Pega doble!' }); w.calm = still; AU.play('take'); me.seen[q.k] = 1; persist(); }
    if (o.live) o.live((q.k ? q.title : q.who === 'pepa' ? 'Pepa' : 'Tito') + '. ' + q.text);
  }
  function endTalk() { if (!talk) return; if (talk.show) { talk.show.end(); w.lesson = null; } talk = null; w.focus(null); }
  function shut() { endTalk(); talks = []; gone = null; }
  function skipTalk() { for (const q of talks) if (q.k && ready(q)) (me.seen || (me.seen = {}))[q.k] = 1; talks = talks.filter(q => !ready(q)); endTalk(); persist(); }

  // ---------- eventos de las reglas ----------
  function float(text, wx, wy, wz, size, color, d) { floats.push({ text, p: [wx, wy, wz], t: 0, d: d || .8, size: size || 20, color: color || '#fff' }); if (floats.length > 26) floats.shift(); }
  function say(title, text, pepa, d) { if (o.live) o.live(title + '. ' + text); toasts.push({ title, text, pepa, t: 0, d: d || 6 }); }
  function pump() {
    const ev = sim.events; sim.events = [];
    for (const e of ev) {
      const b = e.b, v = b && w.views.get(b.id);
      switch (e.type) {
        case 'day': { dayPaint(); const later = talks; talks = [];
          if (S.endless) tell('pepa', 'calm', TH.loop.pepa); else if (S.day === 0 && !me.story) { me.story = 1; TH.story.forEach(l => tell(...l)); } else tell('pepa', S.day === 4 || S.day === 0 ? 'mad' : 'calm', TH.pepa[S.day]);
          if (S.day === 0 || S.endless) { teach('b'); teach('g'); } talks.push(...later); break; }
        case 'spawn': { if (b.k === 'M') teach('M', b); const nv = w.bug(b, .25 + b.r * .05 + b.c * .035); if (S.phase === 'fly') { nv.pop = true; nv.fz = nv.z; nv.delay = .05; } break; }
        case 'meet': teach(e.k, b); break;
        case 'launch': gone = null; toast = null; toasts = []; AU.play('launch'); w.kick = 1; w.tv.pose = 'ball'; w.tv.sv = 5; w.shake = Math.max(w.shake, .22); if (!store.tutA) { store.tutA = true; persist(); } buzz(12); break;
        case 'body': if (!e.b.tito && Math.random() < .3) AU.play('ally'); break;
        case 'wall': if (e.b.tito) { AU.play('wall'); w.tv.sv = -4; } break;
        case 'clank': AU.play('clank'); w.hitBug(b, e.nx, e.nz); if (e.body.tito) w.tv.sv = -5; break;
        case 'net': AU.play('net'); w.cv = -9; w.ring(e.b.x, LINE + .2, .7, '#7CF0C0'); break;
        case 'hit': {
          const tito = e.body && e.body.tito; w.hitBug(b, e.nx, e.nz, tito || e.zap);
          if (v) { w.burst(v.x + (e.nx || 0) * .4, .4, v.z + (e.nz || 0) * .4, w.pal.bug, tito ? 5 : 1, tito ? 5 : 3); if (tito || e.crit || e.zap || e.boom) float((e.crit ? '¡' : '') + e.dmg + (e.crit ? '!' : ''), v.x + rand(-.15, .15), .9, v.z, e.crit ? 28 : 21, e.crit ? '#FFE27A' : '#fff', .55); }
          if (tito) { stop = Math.max(stop, .035); w.tv.sv = -7; w.shake = Math.max(w.shake, .26); AU.play('hit', e.combo); w.tv.pose = e.combo > 6 ? 'joy' : 'ball'; } else if (!e.zap && !e.boom) AU.play('peck', e.combo);
          if (e.body) { combo = e.combo; comboT = 1; if (combo >= 5) { w.setPaint('' + combo, combo >= 40 ? 'imparable' : combo >= 25 ? 'en racha' : combo >= 12 ? 'bien' : '', .62); paintHold = .9; } } break; }
        case 'kill': { const q = w.drop(b); if (q) { const big = b.w > 1; w.burst(q.x, .4, q.z, b.k === 'l' ? TH.blob : w.pal.bug, big ? 40 : 12, 6.5); w.burst(q.x, .4, q.z, '#fff', 4, 5); w.ring(q.x, q.z, 1.05); gone = nameOf(b); } AU.play('kill'); stop = Math.max(stop, .05); buzz(8); if (e.last) { slow = .9; w.shake = .6; } break; }
        case 'boom': { w.ring(X(b.c), Z(b.r), 1.7, '#FFD166', .35); w.shake = Math.max(w.shake, .32); break; }
        case 'split': { const q = w.drop(b); w.burst(q.x, .8, q.z, w.pal.bug, 30, 9); w.burst(q.x, .8, q.z, TH.burst, 20, 8); w.ring(q.x, q.z, 4, '#fff', .6); w.shake = .8; slow = .7; AU.play('crash'); tell('pepa', 'mad', TH.split[0] + ' ' + TH.split[1], true); buzz(60); break; }
        case 'take': { const q = w.drop(b); AU.play('take'); if (b.k === 'd') AU.play('ally'); if (q) { w.ring(q.x, q.z, 1.1, '#FFE27A'); w.burst(q.x, .4, q.z, b.k === 'd' ? TH.burst : TH.drink, 9, 4); float(b.k === 'd' ? TH.ally : '¡Doble!', q.x, .8, q.z, 21, '#fff', 1.8); } break; }
        case 'revert': AU.play('revert'); w.shake = .3; flash = -.5; w.ring(w.tv.x, w.tv.z, 2.6, '#7CF0C0', .5); tutT = 0; if (!store.tutR) { store.tutR = true; persist(); } buzz(20); break;
        case 'fall': if (e.b.tito && !e.b.fork) { w.tv.pose = 'dizzy'; w.tv.x = S.tx; w.tv.z = LINE; w.tv.sv = -6; w.tv.rot = 0; w.burst(S.tx, .1, LINE, '#fff', 6, 3); w.drawTrail(null); } break;
        case 'turnend': break;
        case 'zap': w.zap(b); AU.play('zap'); break;
        case 'move': w.moveBug(b, .12 + (b.c % 7) * .03); break;
        case 'grow': break;
        case 'sleep': say(TH.still[0], TH.still[1], null, 1e9); break;
        case 'gone': case 'blocked': { after(.45, () => { const q = w.drop(b); if (q) { w.burst(q.x, .3, 5.5, '#fff', 10, 4); if (e.type === 'blocked') { float(TH.blocked, 0, 1, 5, 20, '#fff', 2.8); AU.play('net'); } } }); break; }
        case 'crash': { const i = e.i; after(.45, () => { const q = w.drop(b); G.servers[i] = 0; w.guards[i].hop = 1; w.burst((i - 1) * 2.3, .6, 6.2, '#FF6B57', 24, 7); w.ring((i - 1) * 2.3, 6.2, 2.6, '#FF6B57', .5); w.shake = .9; flash = 1; AU.play('crash'); w.tv.pose = 'oops'; buzz(120); float(TH.crash, 0, 1.2, 5.2, 22, '#fff', 2.8); }); break; }
        case 'revive': G.servers[e.i] = 1; w.guards[e.i].hop = 1; break;
        case 'pick': after(.25, openPick); break;
        case 'chosen': AU.play('pick'); break;
        case 'ready': w.tv.pose = 'idle'; w.tv.sv = 3; me.run = sim.save(); persist(); break;
        case 'lost': lose(); break;
        case 'won': winDay(); break;
      }
    }
  }
  const buzz = n => { try { if (store.sound && navigator.vibrate) navigator.vibrate(n); } catch (e) {} };

  // ---------- toque ----------
  // La línea pasa por el dedo. Si el dedo está detrás de Tito, funciona como resortera: sale justo al lado contrario.
  const AMAX = 1.38, NEAR = .7;
  function target() { // ángulo que pide el dedo ahora mismo, o null si está sobre Tito (así se cancela)
    const d = down; if (!d || !d.aim || busy()) return null; const [gx, gz] = w.ground(d.x, d.y), rx = gx - S.tx, rz = gz - LINE, onTito = Math.abs(rx) < NEAR && rz > -1.5 && rz < .5;
    if (!d.mode) {
      if (d.from === undefined) d.from = onTito ? 'tito' : rz > 0 ? 'back' : 'field';
      if (onTito) return null; const mx = d.x - d.sx, my = d.y - d.sy; d.mode = d.from === 'tito' ? (my > Math.abs(mx) * .35 ? -1 : 1) : d.from === 'back' ? -1 : 1;
    }
    if (d.mode < 0 && rz < -1.5) { d.mode = 1; d.side = 0; } else if (d.mode > 0 && d.from !== 'field' && rz > .6) { d.mode = -1; d.side = 0; }
    if (Math.hypot(rx, rz) < NEAR) return null;
    const ax = rx * d.mode, az = rz * d.mode; if (az < 0) d.side = Math.sign(ax) || 1; else if (!d.side) d.side = Math.sign(ax) || 1; // al bajar de la horizontal, la línea se queda de su lado
    return { a: az < 0 ? clamp(Math.atan2(ax, -az), -AMAX, AMAX) : d.side * AMAX, pull: d.mode < 0 ? clamp(Math.hypot(rx, rz) / 1.6, .3, 1) : .55 };
  }
  function hint() { const u = (clock % 3) / 3, k = u < .15 ? 0 : u < .75 ? (1 - Math.cos((u - .15) / .6 * Math.PI)) / 2 : 1; return { x: S.tx + lerp(-1.7, 1.5, k), z: lerp(.2, -1.1, k), op: u > .88 ? (1 - u) / .12 : Math.min(1, u / .08) }; } // dedo del tutorial
  function aimStep(dt) { // suaviza el temblor del dedo; lo que queda aquí es lo que se dibuja y lo que se lanza
    const q = screen === 'play' && S.phase === 'aim' ? target() : null; if (down) down.t += dt; if (!q) { if (down) down.ang = null; return null; }
    if (down.ang == null || Math.abs(q.a - down.ang) > .6) down.ang = q.a; else down.ang = damp(down.ang, q.a, clamp(9 + Math.abs(q.a - down.ang) * 260, 9, 60), dt);
    down.pull = q.pull; return { x: Math.sin(down.ang), z: -Math.cos(down.ang), pull: q.pull };
  }
  function press(px, py) {
    AU.init(); const b = btns.slice().reverse().find(b => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h); down = { x: px, y: py, sx: px, sy: py, btn: b || null, aim: false, t: 0, far: 0 };
    if (b) { AU.play('tap'); return; }
    if (talk) { if (!talk.show && talk.t > .6) { AU.play('tap'); endTalk(); } return; }
    if (screen === 'play') { if (toast && toast.t > .4) toast.t = Math.max(toast.t, toast.d - .2); if (S.phase === 'fly') { if (sim.revert()) pump(); } else if (S.phase === 'aim' || S.phase === 'enemy') down.aim = true; }
  }
  function moveTo(px, py) { if (down) { down.x = px; down.y = py; down.far = Math.max(down.far, Math.hypot(px - down.sx, py - down.sy)); } }
  function release(cancel) {
    const d = down; if (!d) return;
    if (d.btn) { down = null; const b = d.btn; if (!cancel && d.x >= b.x - 12 && d.x <= b.x + b.w + 12 && d.y >= b.y - 12 && d.y <= b.y + b.h + 12) b.fn(); return; }
    const q = !cancel && screen === 'play' && S.phase === 'aim' && (d.t > .14 || d.far > 14) ? target() : null; down = null; if (!q) return;
    const a = d.ang == null || Math.abs(q.a - d.ang) > .05 ? q.a : d.ang; sim.launch(Math.sin(a), -Math.cos(a)); pump();
  }
  let keyA = 0, keyOn = false;
  function key(k) {
    if (screen === 'name') return; if (screen === 'help') { if (k === 'Escape') { screen = 'pause'; sheetT = 1; } return; }
    if (screen === 'theme') { if ('123456'.includes(k)) pickTheme(ORDER[k - 1], W / 2, H / 2); else if (k === 'Escape' && askFrom !== 'first') leaveAsk(); return; }
    if (screen === 'title' && (k === ' ' || k === 'Enter')) return AU.init(), start(); if (k === 'Escape' && (screen === 'play' || screen === 'pause')) return void (screen = screen === 'play' ? 'pause' : 'play', sheetT = 0);
    if (screen === 'pick' && '123'.includes(k) && S.picks[k - 1]) return choose(S.picks[k - 1]); if (screen !== 'play') return;
    if (talk) { if (k === ' ' || k === 'Enter' || k === 'ArrowRight') endTalk(); return; } if (busy()) return;
    if (S.phase === 'aim') { if (k === 'ArrowLeft') { keyA = clamp(keyA - .05, -1.38, 1.38); keyOn = true; } else if (k === 'ArrowRight') { keyA = clamp(keyA + .05, -1.38, 1.38); keyOn = true; } else if (k === ' ' || k === 'Enter' || k === 'ArrowUp') { sim.launch(Math.sin(keyA), -Math.cos(keyA)); keyOn = false; pump(); } } else if (S.phase === 'fly' && k === ' ') { if (sim.revert()) pump(); }
  }
  function choose(k) { sim.choose(k); screen = 'play'; pump(); }

  // ---------- cuadro a cuadro ----------
  function frame(rdt) {
    rdt = Math.min(rdt, .05); clock += rdt; sheetT += rdt; titleT += rdt; const run = screen === 'play' || screen === 'press' || screen === 'end' || screen === 'title' || screen === 'theme' || screen === 'name';
    for (let i = seq.length - 1; i >= 0; i--) if (screen !== 'pause' && (seq[i].t -= rdt) <= 0) { const f = seq[i].f; seq.splice(i, 1); f(); }
    let dt = rdt; if (stop > 0) { stop -= rdt; dt = 0; } else if (slow > 0) { slow -= rdt; dt = rdt * .28; }
    // primera vez: se detiene el tiempo para enseñar el revert
    const tb = sim.bodies.find(b => b.tito && !b.fork); if (!store.tutR && screen === 'play' && S.phase === 'fly' && tb && tb.vz > 0 && tb.z > 1.2 && sim.reverts > 0 && S.launches > 1) { tutT += rdt; dt = 0; } // espera hasta que toque
    if (!run) dt = 0; nextTalk(); if (talk) { talk.t += rdt; if (talk.show && screen === 'play') { talk.show.step(rdt); const q = talk.show.at(); q.py = safe.t + (H - safe.t - safe.b - (talk.ch || 200)) * .5 + (talk.k === 'M' ? 20 : 10); w.focus(q); } }
    if (screen === 'play' && dt > 0 && !talk) { sim.step(dt); pump(); }
    if (screen === 'play' || screen === 'pick' || screen === 'end') for (let i = 0; i < 3; i++) if (S.servers[i] && !G.servers[i]) G.servers[i] = 1;
    G.danger = [0, 0, 0]; for (const b of S.bugs) if (b.r + b.h >= 9 && !'Xdc'.includes(b.k)) G.danger[clamp(Math.floor((b.c + b.w / 2) / 7 * 3), 0, 2)] = 1; if (atHome()) G.danger = [0, 0, 0];
    // Tito
    const aimed = aimStep(rdt), v = w.tv, a = screen === 'play' && S.phase === 'aim' ? (aimed || (keyOn ? { x: Math.sin(keyA), z: -Math.cos(keyA), pull: .5 } : null)) : null; G.aiming = !!a; G.net = !!sim.mod('trycat');
    if (screen === 'play' || screen === 'pick' || screen === 'end' || screen === 'pause') {
      if (S.phase === 'fly') { const b = tb; if (b) { v.x = b.dx; v.z = b.dz; v.y = damp(v.y, .18, 10, dt); v.rot -= (b.vx >= 0 ? 1 : -1) * dt * 11; w.drawTrail(dt > 0 ? [b.dx, b.dz] : w.tp[0]); } else { v.y = damp(v.y, 0, 14, rdt); w.drawTrail(null); } }
      else { w.drawTrail(null); v.y = damp(v.y, 0, 14, rdt); if (a) { v.pose = 'aim'; v.x = damp(v.x, S.tx - a.x * a.pull * .7, 26, rdt); v.z = damp(v.z, LINE - a.z * a.pull * .7, 26, rdt); v.lean = -a.x * .25; } else { if (v.pose === 'aim') v.pose = 'idle'; v.x = damp(v.x, S.tx, 12, rdt); v.z = damp(v.z, LINE, 12, rdt); v.lean = damp(v.lean || 0, 0, 12, rdt); } }
      v.scale = damp(v.scale, 1, 7, rdt); if (v.pose === 'win') v.y = Math.abs(Math.sin(clock * 7)) * .4;
      if (w.btn.visible) { const k = Math.max(.001, w.btn.scale.x - rdt * 3); w.btn.scale.setScalar(k); if (k < .02) w.btn.visible = false; }
    }
    const f2 = sim.bodies.find(b => b.fork); if (!talk || !talk.show) w.tito2.visible = !!f2; if (f2) { w.tito2.mesh.material.map = w.titoTex('ball', 0); w.tito2.position.set(f2.dx, .8, f2.dz); w.tito2.mesh.rotation.z = clock * 11; w.tito2.mesh.position.y = 0; w.tito2.mesh.scale.setScalar(.92); }
    // patitos: vuelan con Tito y después vuelven caminando a su lado
    const list = []; for (const b of sim.bodies) if (!b.tito) list.push({ x: b.dx, z: b.dz, y: .22, ry: Math.atan2(b.vx, b.vz), rx: 0, rz: Math.sin(b.t * 24) * .35, s: .95 });
    const flying = sim.bodies.filter(b => !b.tito).length + sim.queue.filter(q => !q.tito).length, rest = atHome() ? 3 : Math.max(0, S.ducks - flying);
    for (let i = 0; i < Math.min(rest, 14); i++) { const k = w.flock[i] || (w.flock[i] = { x: 0, z: 7, d: 0 }); const side = i % 2 ? 1 : -1, n = Math.floor(i / 2); let hx = atHome() ? [1.55, 2.35, .7][i] : S.tx + side * (.85 + n * .42), hz = atHome() ? [3.7, 3.5, 3.9][i] : LINE + .02 + (n % 2) * .2; if (Math.abs(hx) > 3.3) { hx = S.tx - side * (.85 + (n + 2) * .42); hz -= .15; } hx = clamp(hx, -3.3, 3.3); const ex = hx - k.x, ez = hz - k.z, L = Math.hypot(ex, ez), m = Math.min(L, rdt * 9); if (L > .02) { k.x += ex / L * m; k.z += ez / L * m; k.d = Math.atan2(ex, ez); } else k.d = damp(k.d, Math.PI * .0 + side * -.25, 8, rdt); list.push({ x: k.x, z: k.z, y: L > .05 ? Math.abs(Math.sin(clock * 17 + i)) * .16 : Math.max(0, Math.sin(clock * 2.6 + i * 1.7) - .86) * .9, ry: k.d, rz: L > .05 ? Math.sin(clock * 17 + i) * .2 : 0, s: .9 }); }
    for (let i = rest; i < w.flock.length; i++) { const b = sim.bodies.filter(b => !b.tito)[i - rest]; w.flock[i].x = b ? b.x : S.tx; w.flock[i].z = b ? Math.min(b.z, LINE) : LINE; }
    w.drawDucks(list); const demo = !a && !store.tutA && !down && screen === 'play' && S.phase === 'aim' && !busy() ? hint() : null; w.drawAim(a ? sim.preview(a.x, a.z) : demo ? sim.preview(demo.x - S.tx, demo.z - LINE) : null, clock);
    paintHold -= rdt; if (paintHold < 0) w.paintTo = 0;
    if (confetti > 0) { confetti -= rdt; if (Math.random() < rdt * 40) w.burst(rand(-3, 3), 2.5, rand(-5, 4), ['#FFC53D', '#1C9C8C', '#fff', '#F4604A', '#6A44A8'][Math.floor(Math.random() * 5)], 5, 4); }
    follow(rdt); w.update(dt, rdt, G); w.render(); draw(rdt, a);
    // si el celular no da, baja un poco la calidad
    perf.n++; perf.t += rdt; if (perf.t > 2.5) { if (perf.n / perf.t < 42 && perf.low < 2 && !o.gl) { perf.low++; if (perf.low === 2) w.R.shadowMap.autoUpdate = false, w.sun.castShadow = false; resize(); } perf.n = perf.t = 0; }
  }

  // ---------- textos y pantallas ----------
  const font = (s, wt) => { x.font = `${wt || 700} ${s}px Rubik, sans-serif`; };
  function text(s, px, py, size, color, al, wt, max) { font(size, wt); if (max) { const m = x.measureText(s).width; if (m > max) font(size * max / m, wt); } x.textAlign = al || 'left'; x.textBaseline = 'middle'; x.fillStyle = color; x.fillText(s, px, py); }
  function wrap(s, px, py, size, color, max, lh, wt, al) { font(size, wt); const out = ['']; for (const q of s.split(' ')) { const t = out[out.length - 1] ? out[out.length - 1] + ' ' + q : q; if (x.measureText(t).width > max && out[out.length - 1]) out.push(q); else out[out.length - 1] = t; } if (px !== null) out.forEach((l, i) => text(l, px, py + i * lh, size, color, al, wt)); return out.length; }
  const box = (px, py, bw, bh, r, c) => { x.beginPath(); x.roundRect(px, py, bw, bh, r); x.fillStyle = c; x.fill(); };
  function button(px, py, bw, bh, label, fn, st) {
    st = st || {}; const on = down && down.btn && down.btn.id === label && down.x >= px - 12 && down.x <= px + bw + 12 && down.y >= py - 12 && down.y <= py + bh + 12, d = on ? 4 : 0; btns.push({ x: px, y: py, w: bw, h: bh, fn, id: label });
    if (st.ghost) { text(label, px + bw / 2, py + bh / 2, st.size || 17, on ? '#fff' : st.color || 'rgba(255,255,255,.92)', 'center', 700); return; }
    box(px, py + 5, bw, bh, 18, st.under || 'rgba(35,25,58,.28)'); box(px, py + d, bw, bh, 18, st.fill || '#fff'); text(label, px + bw / 2, py + bh / 2 + 1 + d, st.size || 20, st.color || INK, 'center', 800, bw - 28);
  }
  const atHome = () => screen === 'title' || screen === 'press' || screen === 'name' || (screen === 'theme' && askFrom !== 'pause');
  const ease = t => { t = clamp(t, 0, 1); return 1 - (1 - t) ** 3; }, back = t => { t = clamp(t, 0, 1); return 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };
  function sound(px, py) { btns.push({ x: px - 24, y: py - 24, w: 48, h: 48, id: 'son', fn: () => { store.sound = !store.sound; AU.set(store.sound); persist(); } }); x.save(); x.translate(px, py); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 2.8; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, -4); x.lineTo(-5, -4); x.lineTo(1, -9); x.lineTo(1, 9); x.lineTo(-5, 4); x.lineTo(-10, 4); x.fill(); if (store.sound) { x.beginPath(); x.arc(2, 0, 6, -.9, .9); x.stroke(); x.beginPath(); x.arc(2, 0, 11, -.9, .9); x.stroke(); } else { x.beginPath(); x.moveTo(6, -5); x.lineTo(14, 5); x.moveTo(14, -5); x.lineTo(6, 5); x.stroke(); } x.restore(); }
  function draw(rdt, a) {
    x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H); btns = []; const cx = W / 2, cw = Math.min(W, 520), L = cx - cw / 2 + 18, Rr = cx + cw / 2 - 18, t0 = safe.t + 12;
    if (flash > 0) { x.fillStyle = `rgba(227,43,58,${.42 * flash})`; x.fillRect(0, 0, W, H); flash = Math.max(0, flash - rdt * 2.4); } else if (flash < 0) { x.fillStyle = `rgba(124,240,192,${-.6 * flash})`; x.fillRect(0, 0, W, H); flash = Math.min(0, flash + rdt * 2.4); }
    const inGame = !atHome();
    if (inGame) {
      // vida de cada bug, sobre su caparazón
      for (const v of w.views.values()) { const b = v.b, q = w.lesson && w.lesson.v === v ? w.lesson : null; if ('Xdc'.includes(b.k) || !v.g.visible || b.hp <= 0 || v.hid > .4 || (q && q.hide)) continue; const big = b.w > 1, at = (TH.num && TH.num[b.alt || (q && q.k === 'n' && q.done['hit0.95']) ? 's' : b.k]) || (b.k === 'm' ? [.6, -.13] : [.5, -.13]), p = w.project(v.x + v.kx + (q ? q.dx : 0), (big ? .5 : at[0]) * v.grow * (q ? q.s : 1) + v.y + (q ? q.dy : 0), v.z + v.kz + (big ? 1.0 : at[1]) + (q ? q.dz : 0)); const s = clamp(w.unit * (big ? .5 : .38), 13, 60) * (w.zoom || 1) * (1 + v.flash * .35); x.globalAlpha = v.op * (v.t < .2 && v.spawn ? 0 : 1); font(s, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * .26; x.strokeStyle = INK; const h = '' + Math.ceil(q && q.hp !== null ? q.hp : b.hp); x.strokeText(h, p[0], p[1]); x.fillStyle = '#fff'; x.fillText(h, p[0], p[1]); x.globalAlpha = 1; }
      for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t += rdt; if (f.t > f.d) { floats.splice(i, 1); continue; } const u = f.t / f.d, p = w.project(f.p[0], f.p[1], f.p[2]); font(f.size, 800); const m = x.measureText(f.text).width / 2; x.globalAlpha = 1 - u ** 3; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = INK; const s = back(u * 5), fx = clamp(p[0], m + 8, W - m - 8), fy = p[1] - 12 - ease(u) * 34; x.save(); x.translate(fx, fy); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText(f.text, 0, 0); x.fillStyle = f.color; x.fillText(f.text, 0, 0); x.restore(); x.globalAlpha = 1; }
      // encabezado
      const d = dayOf(S); text(d[0], L, t0 + 13, 22, '#fff', 'left', 800); font(22, 800); const nw = x.measureText(d[0]).width; text(d[1], L + nw + 8, t0 + 14, 17, 'rgba(255,255,255,.78)', 'left', 500);
      const bw = Rr - L - 60, by = t0 + 38; box(L, by, bw, 10, 5, 'rgba(35,25,58,.26)'); const q = clamp(S.xp / S.need, 0, 1); w.xpv = damp(w.xpv || 0, q, 10, rdt); if (w.xpv > .02) box(L, by, Math.max(10, bw * w.xpv), 10, 5, '#fff');
      btns.push({ x: Rr - 46, y: t0 - 4, w: 54, h: 56, id: 'pausa', fn: () => { screen = 'pause'; sheetT = 0; } }); box(Rr - 28, t0 + 8, 8, 28, 3, '#fff'); box(Rr - 13, t0 + 8, 8, 28, 3, '#fff');
      if (screen === 'play') {
        const tp = w.project(S.tx, 0, LINE);
        if (S.phase === 'fly' && sim.reverts > 0) { const teach = tutT > 0 && !store.tutR && sim.bodies.some(b => b.tito && b.vz > 0); if (teach) { x.fillStyle = 'rgba(35,25,58,.45)'; x.fillRect(0, 0, W, H); const pu = 1 + Math.sin(clock * 8) * .04; x.save(); x.translate(cx, H * .62); x.scale(pu, pu); text('Toca la pantalla', 0, -20, 32, '#fff', 'center', 900); x.restore(); text(TH.undo.teach, cx, H * .62 + 20, 18, '#fff', 'center', 500, W - 40); } else if (store.tutR) { const s = TH.undo.tap + (sim.reverts > 1 ? ' ×' + sim.reverts : ''); font(16, 700); const m = x.measureText(s).width + 32, y = Math.min(H - safe.b - 26, w.project(0, 0, 6.9)[1] + 26); box(cx - m / 2, y - 18, m, 36, 18, 'rgba(35,25,58,.55)'); text(s, cx, y + 1, 16, '#7CF0C0', 'center', 700); } }
        if (a && down && down.mode < 0) { const p = w.project(w.tv.x, .06, w.tv.z); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(down.x, down.y); x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.4)'; x.stroke(); } // resortera: del dedo a Tito
        if (S.phase === 'aim' && !store.tutA && !a && !down && !busy()) { // mano que enseña a lanzar
          const m0 = hint(), p = w.project(m0.x, .06, m0.z); x.globalAlpha = m0.op; x.beginPath(); x.arc(p[0], p[1], 19, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.globalAlpha = 1;
          const y = w.project(0, 0, 2.6)[1], s = 'Apunta con el dedo y suelta'; font(21, 800); const m = Math.min(W - 30, x.measureText(s).width + 40); box(cx - m / 2, y - 22, m, 44, 22, INK); text(s, cx, y + 1, 21, '#fff', 'center', 800, m - 28);
        }
        if (S.ducks > 14) text('×' + S.ducks, tp[0], tp[1] + 16, 15, '#fff', 'center', 800);
      }
      if (screen === 'play' && S.phase === 'aim' && gone && !busy() && !a && store.tutA) { // de quién se despidió en este tiro: se queda hasta el siguiente
        const s = 'Adiós a: ' + gone; font(15.5, 600); const m = Math.min(cw - 24, x.measureText(s).width + 30), y = Math.min(H - safe.b - 24, w.project(0, 0, 6.9)[1] + 26); box(cx - m / 2, y - 16, m, 32, 16, 'rgba(35,25,58,.5)'); text(s, cx, y + 1, 15.5, '#fff', 'center', 600, m - 22);
      }
      // avisos
      if (!toast && toasts.length && screen === 'play') toast = toasts.shift();
      if (toast && screen === 'play') { toast.t += rdt; const u = toast.t, k = Math.min(back(u / .4), ease((toast.d - u) / .25)); if (u >= toast.d) toast = null; else { const tw = cw - 32, tx = cx - tw / 2, ind = toast.pepa ? 92 : 20; const n = wrap(toast.text, null, 0, 17, INK, tw - ind - 18, 22, 500), th = 44 + n * 22, ty = t0 + 62 - (1 - k) * 170; box(tx, ty + 5, tw, th, 20, 'rgba(35,25,58,.25)'); box(tx, ty, tw, th, 20, '#fff'); if (toast.pepa) { x.save(); x.beginPath(); x.rect(tx, ty - 40, 92, th + 40); x.clip(); x.drawImage(T.art.pepa(toast.pepa), tx + 2, ty + th - 88, 92, 92); x.restore(); } text(toast.title, tx + ind, ty + 23, 17, INK, 'left', 800); wrap(toast.text, tx + ind, ty + 46, 17, '#4B4163', tw - ind - 18, 22, 500); } }
    }
    if (talk && screen === 'play') drawTalk(cx);
    if (screen === 'title') {
      const u = titleT; const k = back(u / .5), s = logo(), ty = safe.t + Math.max(26, H * .035) + s * .25; x.save(); x.translate(cx, ty + s * .25); x.scale(k, k); text('Tito', 0, 0, s, '#fff', 'center', 900); x.restore(); text('al rescate', cx, ty + s * .93, s * .36, '#fff', 'center', 800);
      { // acceso a la pregunta de los temas
        const l = 'Cambiar de tema', q = Math.min(15.5, W * .042); font(q, 700); const m = x.measureText(l).width + 58, py = ty + s * .93 + s * .22 + Math.min(26, H * .034), on = down && down.btn && down.btn.id === 'tema'; box(cx - m / 2, py - 17, m, 34, 17, on ? 'rgba(35,25,58,.8)' : 'rgba(35,25,58,.55)');
        for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(cx - m / 2 + 20 + (i % 2) * 10, py - 5 + (i >> 1) * 10, 3.8, 0, 7); x.fillStyle = ['#FFC53D', '#FF9DB8', '#7CF0C0', '#fff'][i]; x.fill(); }
        text(l, cx + 14, py + 1, q, '#fff', 'center', 700); btns.push({ x: cx - m / 2 - 6, y: py - 24, w: m + 12, h: 48, id: 'tema', fn: () => ask('title') });
      }
      const bw = Math.min(330, W - 56), run = begun(me.run), by = H - safe.b - 106, link = (px, wd, label, fn) => button(px, by + 66, wd, 40, label, fn, { ghost: 1, size: 15.5 }); sound(Rr - 6, safe.t + 34);
      const guard = () => { sim = fresh(); S = sim.s; S.ducks = 6; S.seen = { r: 1, h: 1, l: 1, n: 1, X: 1, d: 1, c: 1 }; screen = 'play'; begin(0, true); }, gl = TH.loop.name + (me.best ? `: ${me.best}` : '');
      if (run) { button(cx - bw / 2, by, bw, 60, `Seguir: ${dayOf(run).join(', ')}`, () => restore(me.run), { size: 20 }); if (me.won) { link(cx - bw / 2, bw / 2, 'Empezar de nuevo', start); link(cx, bw / 2, gl, guard); } else link(cx - bw / 2, bw, 'Empezar de nuevo', start); }
      else { button(cx - bw / 2, by, bw, 60, TH.start, start, { fill: '#E32B3A', color: '#fff', under: '#9E1826', size: 22 }); if (me.won) link(cx - bw / 2, bw, gl, guard); else text(TH.intro, cx, by + 86, 15, 'rgba(255,255,255,.95)', 'center', 500, W - 32); }
      if (T.app) { const px = cx - cw / 2 + 14, py = safe.t + 14; text('Privacidad', px + 4, py + 20, 14, 'rgba(255,255,255,.95)', 'left', 600); btns.push({ x: px - 6, y: py - 4, w: 96, h: 48, id: 'priv', fn: () => { location.href = 'privacidad.html'; } }); }
      if (!run) {  const p = w.project(w.btn.position.x, .5, w.btn.position.z); btns.push({ x: p[0] - 62, y: p[1] - 62, w: 124, h: 124, id: 'rojo', fn: start }); }
    }
    if (screen === 'pick' || screen === 'pause' || screen === 'help' || screen === 'end') { const k = ease(sheetT / .28); x.fillStyle = `rgba(35,25,58,${.62 * k})`; x.fillRect(0, 0, W, H); btns = []; }
    const mw = Math.min(W - 36, 400), mx = cx - mw / 2;
    if (screen === 'pick') {
      const ch = 104, gap = 14, n = S.picks.length, tot = 92 + n * (ch + gap), y0 = Math.max(safe.t + 70, (H - tot) / 2); text(TH.pickT[0], cx, y0 + 14, 38, '#fff', 'center', 900, W - 36); text(TH.pickT[1], cx, y0 + 52, 17, 'rgba(255,255,255,.86)', 'center', 500);
      S.picks.forEach((id, i) => {
        const m = { n: TH.mods[id], d: TH.desc[id] || DESC[id] }, k = back((sheetT - .08 - i * .07) / .4), y = y0 + 92 + i * (ch + gap) + (1 - k) * 90, on = down && down.btn && down.btn.id === id, dy = on ? 4 : 0; if (sheetT < .08 + i * .07) return; if (sheetT > .4) btns.push({ x: mx, y, w: mw, h: ch, id, fn: () => choose(id) });
        box(mx, y + 6, mw, ch, 22, 'rgba(0,0,0,.25)'); box(mx, y + dy, mw, ch, 22, '#fff'); box(mx + 14, y + 16 + dy, 72, 72, 18, id === 'duck' || id === 'coffee' ? TH.pal[0].out : TILE[id]); icon(id, mx + 50, y + 52 + dy);
        const lv = sim.mod(id); text(m.n, mx + 102, y + 28 + dy, 20, INK, 'left', 800, mw - 116 - (lv ? 30 : 0)); if (lv) { const nw = x.measureText(m.n).width; text('×' + (lv + 1), mx + 102 + nw + 8, y + 29 + dy, 15, '#1C9C8C', 'left', 700); } wrap(m.d, mx + 102, y + 53 + dy, 15.5, '#4B4163', mw - 118, 19, 500);
      });
    }
    if (screen === 'help') drawHelp(cx, mw, mx);
    if (screen === 'pause') { const y = Math.max(safe.t + 36, H * .5 - 240); text('Pausa', cx, y, 44, '#fff', 'center', 900); const M = [['Seguir', () => { screen = 'play'; }], ['Repetir esta etapa', () => { const c = me.check; if (c) { sim = fresh(); sim.load(c); S = sim.s; seq = []; screen = 'play'; restore(c); } }], [store.sound ? 'Sonido: sí' : 'Sonido: no', () => { store.sound = !store.sound; AU.set(store.sound); persist(); }], ['Qué hace cada cosa', () => { screen = 'help'; sheetT = 0; }], ['Cambiar de tema', () => ask('pause')], ['Salir al inicio', home]]; const st = Math.min(70, (H - safe.b - 16 - y - 48) / 6); M.forEach((m, i) => button(mx, y + 48 + i * st, mw, st - 13, m[0], m[1], i ? {} : { fill: '#FFC53D' })); }
    if (screen === 'end' && endInfo) {
      const win = endInfo.kind === 'win', k = back(sheetT / .45), y = H * .5 - 190 + (1 - k) * 60; x.globalAlpha = ease(sheetT / .25);
      text(win ? TH.win[0] : TH.lose[0], cx, y, 46, '#fff', 'center', 900, mw); 
      if (win) { box(mx, y + 44, mw, 112, 22, '#fff'); x.drawImage(T.art.pepa('calm'), mx + 6, y + 66, 92, 92); wrap(con(TH.win[1]), mx + 106, y + 72, 17, INK, mw - 122, 23, 500); }
      else { x.drawImage(T.art.tito('lose', 0), cx - 58, y + 32, 116, 130); }
      const tn = n => n + (n === 1 ? ' turno' : ' turnos'), s = win ? `${TH.foes}: ${S.fixed}. Tiros: ${S.launches}. Mejor racha: ${S.best}.` : S.endless ? `${TH.loop.end} ${tn(endInfo.turns)}.${endInfo.record ? ' ¡Récord!' : ''}` : TH.lose[1](endInfo.day); wrap(s, cx, y + 186, 18, '#fff', mw - 10, 25, 500, 'center');
      const y2 = y + 246; if (win) { button(mx, y2, mw, 62, TH.loop.stay, () => { sim.s.boss = 0; endInfo = null; screen = 'play'; begin(0, true); }, { fill: '#FFC53D' }); button(mx, y2 + 78, mw, 52, 'Volver al inicio', home, { ghost: 1 }); }
      else { button(mx, y2, mw, 62, S.endless ? TH.loop.again : `Repetir: ${endInfo.day[0]}`, () => { endInfo = null; seq = []; restore(me.check); }, { fill: '#FFC53D' }); button(mx, y2 + 78, mw, 52, 'Volver al inicio', home, { ghost: 1 }); }
      x.globalAlpha = 1; if (sheetT < .35) btns = [];
    }
    if (screen === 'theme') drawAsk(cx); if (screen === 'name') drawName();
    if (wipe) { // el color de la tarjeta cubre la pantalla y aparece el mundo nuevo
      wipe.t += rdt; btns = []; const far = Math.hypot(Math.max(wipe.x, W - wipe.x), Math.max(wipe.y, H - wipe.y)), u = wipe.t / .38; x.fillStyle = wipe.c;
      if (u < 1.12) { x.beginPath(); x.arc(wipe.x, wipe.y, Math.max(1, far * ease(u) * 1.02), 0, 7); x.fill(); }
      else { if (wipe.go) { const f = wipe.go; wipe.go = null; x.fillRect(0, 0, W, H); f(); } else { x.globalAlpha = clamp(1 - (wipe.t - .5) / .35, 0, 1); x.fillRect(0, 0, W, H); x.globalAlpha = 1; } if (wipe.t > .85) wipe = null; }
    }
  }
  function drawTalk(cx) { // diálogo o lección, abajo, con letra grande; no se va solo
    const q = talk, cw = Math.min(W - 24, 430), L = cx - cw / 2, k = ease(q.t / .3), lesson = !!q.show; btns = [];
    if (lesson) { // oscurece todo menos lo que se explica
      const c = w.fc || { py: H * .3 }, R = q.k === 'g' || q.k === 'M' ? W * .52 : W * .36, g = x.createRadialGradient(W / 2, c.py, R * .72, W / 2, c.py, R * 1.35); g.addColorStop(0, 'rgba(35,25,58,0)'); g.addColorStop(1, `rgba(35,25,58,${.66 * k})`); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (const [c0, r0, n, on] of q.show.cells) { const [X0, Z0] = [T.X(c0), T.Z(r0)], P = [[-.46, -.46], [.46, -.46], [.46, .46], [-.46, .46]].map(d => w.project(X0 + d[0], .02, Z0 + d[1])); x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.closePath(); x.lineWidth = 4; x.lineJoin = 'round'; x.strokeStyle = on ? '#FFE27A' : 'rgba(255,255,255,.75)'; x.stroke(); const p = w.project(X0 + (c0 > 3 ? -.72 : .72), .02, Z0); text(n, p[0], p[1], 30, on ? '#FFE27A' : '#fff', 'center', 900); }
      if (q.show.label) { const v = q.show.v, p = w.project(v.x + q.show.dx, 1.25 * q.show.s + q.show.dy * .5, v.z - .5), s = q.show.label; font(22, 800); const m = x.measureText(s).width + 28, px = clamp(p[0], m / 2 + 10, W - m / 2 - 10); box(px - m / 2, p[1] - 34, m, 36, 18, '#FFE27A'); text(s, px, p[1] - 15, 22, INK, 'center', 800); }
    } else { x.fillStyle = `rgba(35,25,58,${.42 * k})`; x.fillRect(0, 0, W, H); }
    const face = lesson ? 0 : 104, tw = cw - 40 - (lesson ? 0 : face - 6), fs = Math.min(19, W * .051), lh = fs * 1.32, n = wrap(q.text, null, 0, fs, INK, tw, lh, 500), h = q.ch = Math.max(lesson ? 0 : 96, 52 + n * lh) + 74, y = H - safe.b - 14 - h + (1 - k) * 60; x.globalAlpha = k;
    if (!lesson) { const im = q.who === 'pepa' ? T.art.pepa(q.face) : T.art.tito(q.face, 0), iw = q.who === 'pepa' ? 116 : 112, ih = q.who === 'pepa' ? 116 : 125, bob = still ? 0 : Math.sin(clock * 5) * 2; box(L, y + 5, cw, h, 24, 'rgba(35,25,58,.3)'); box(L, y, cw, h, 24, '#fff'); x.save(); x.beginPath(); x.roundRect(L, y - 60, cw, h + 60, 24); x.clip(); x.drawImage(im, L + 2, y - 26 + bob, iw, ih); x.restore(); }
    else { box(L, y + 5, cw, h, 24, 'rgba(35,25,58,.3)'); box(L, y, cw, h, 24, '#fff'); }
    const tx = L + 20 + (lesson ? 0 : face - 6); text(lesson ? q.title : q.who === 'pepa' ? 'Pepa' : 'Tito', tx, y + 27, lesson ? 24 : 20, lesson ? INK : '#13776A', 'left', 900, tw); wrap(q.text, tx, y + 27 + lh * 1.15, fs, INK, tw, lh, 500); x.globalAlpha = 1;
    if (q.t < .25) return; const more = talks.some(ready), by = y + h - 60; button(L + cw - 176, by, 158, 44, more ? 'Seguir' : lesson ? 'Entendido' : '¡Vamos!', endTalk, { fill: '#FFC53D', size: 18 }); if (more || lesson) button(L + 10, by, 130, 44, more ? 'Saltar todo' : 'Saltar', skipTalk, { ghost: 1, color: '#5C5273', size: 16 });
  }
  function drawHelp(cx, mw, mx) { // lo que ya apareció, para repasarlo con calma
    x.fillStyle = INK; x.fillRect(0, 0, W, H);
    const seen = me.seen || {}, L = 'dcrhnlXM'.split('').filter(k => seen[k] || S.seen[k]), y0 = Math.max(safe.t + 22, H * .04), bot = H - safe.b - 72, rh = Math.min(92, (bot - y0 - 50) / Math.max(1, L.length)); text('Qué hace cada cosa', cx, y0 + 18, Math.min(30, W * .078), '#fff', 'center', 900, W - 30);
    if (!L.length) wrap('Aquí verás lo que vaya apareciendo. Por ahora, apunta y lanza a Tito.', cx, H * .4, 18, '#fff', mw, 26, 500, 'center');
    L.forEach((k, i) => { const y = y0 + 48 + i * rh, z = Math.min(60, rh - 10), tw = mw - z - 26; let fs = 15; while (fs > 11.5 && wrap(TH.meet[k][1], null, 0, fs, INK, tw, 0, 500) * fs * 1.2 + 34 > rh) fs -= .5; box(mx, y, mw, rh - 6, 16, '#fff'); x.drawImage(w.thumb(store.theme, k, k === 'M' ? '' : 'dcX'.includes(k) ? undefined : TH.pal[0].bug), mx + 6, y + (rh - 6 - z) / 2, z, z); const n = wrap(TH.meet[k][1], null, 0, fs, INK, mw - z - 26, fs * 1.2, 500), ty = y + (rh - 6 - 18 - n * fs * 1.2) / 2 + 9; text(TH.meet[k][0], mx + z + 14, ty, 16, INK, 'left', 800, mw - z - 26); wrap(TH.meet[k][1], mx + z + 14, ty + 17, fs, '#4B4163', mw - z - 26, fs * 1.2, 500); });
    button(cx - 90, H - safe.b - 62, 180, 46, 'Volver', () => { screen = 'pause'; sheetT = 1; }, { fill: '#FFC53D' });
  }
  function drawName() { // fondo de la pregunta del nombre; la caja de texto va encima
    x.fillStyle = INK; x.fillRect(0, 0, W, H); btns = []; const s = Math.min(W * .62, (H - safe.t) * .36), y = H - s * 1.05 + (1 - back(sheetT / .5)) * 80; x.drawImage(T.art.tito('win', 0), W * .4 - s / 2, y, s, s * 1.119); const p = s * .56; x.drawImage(T.art.pepa('calm'), W * .78 - p / 2, H - p * .98, p, p);
  }
  function drawAsk(cx) { // la pregunta: qué te gusta más
    const first = askFrom === 'first', gap = 12, tw = Math.min(W - 28, 520), top = safe.t + Math.max(16, H * .03), ts = Math.min(33, W * .083), y0 = top + ts + 40, bot = H - safe.b - (first ? 16 : 62), cw = (tw - gap) / 2, ch = Math.min(230, (bot - y0 - gap * 2) / 3), x0 = cx - tw / 2, yy = y0 + Math.max(0, (bot - y0 - gap * 2 - ch * 3) / 2);
    x.fillStyle = INK; x.fillRect(0, 0, W, H); btns = [];
    text(store.name ? `¿Qué te gusta más, ${store.name}?` : '¿Qué te gusta más?', cx, top + ts * .55, ts, '#fff', 'center', 900, W - 30); text('Elige el mundo de Tito. Lo cambias cuando quieras.', cx, top + ts + 18, Math.min(15.5, W * .041), 'rgba(255,255,255,.84)', 'center', 500, W - 28);
    if (artQ.length && sheetT > .05) { const [id, k] = artQ.shift(); art[id + k] = { i: k === 'tito' ? T.art.tito('win', 0, id) : w.thumb(id, k, k === 'b' ? T.themes[id].pal[0].bug : undefined), t: clock }; } // una imagen por cuadro, para no trabar el celular
    ORDER.forEach((id, i) => {
      const t = T.themes[id], p = t.pal[0], k = back((sheetT - .04 * i) / .34), px = x0 + (i % 2) * (cw + gap), py = yy + (i >> 1) * (ch + gap), on = down && down.btn && down.btn.id === 'tema-' + id, lab = Math.min(50, ch * .36), ah = ch - lab; if (sheetT < .04 * i) return;
      const run = begun((store.runs[id] || {}).run), cur = !first && id === store.theme;
      x.save(); x.translate(px + cw / 2, py + ch / 2); x.scale(k * (on ? .96 : 1), k * (on ? .96 : 1)); x.translate(-cw / 2, -ch / 2);
      if (cur) box(-4, -4, cw + 8, ch + 8, 24, '#FFC53D');
      x.save(); x.beginPath(); x.roundRect(0, 0, cw, ch, 20); x.clip(); x.fillStyle = p.floor; x.fillRect(0, 0, cw, ch); x.fillStyle = p.alt; const q = cw / 5; for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) if ((a + b) % 2) x.fillRect(a * q, b * q, q, q);
      const put = (n, ax, ay, s, r) => { const a = art[id + n]; if (!a) return; const z = back((clock - a.t) / .3); x.save(); x.translate(ax, ay); x.scale(z, z); x.drawImage(a.i, -s / 2, -s * r / 2, s, s * r); x.restore(); };
      const s = Math.min(ah * .62, cw * .4), tz = Math.min(ah * 1.12, cw * .72); put('b', cw * .19, ah - s * .5, s, 1); put('d', cw * .85, ah - s * .34, s * .66, 1); put('tito', cw * .53, ah * .02 + tz * 1.119 / 2, tz, 1.119);
      x.fillStyle = '#fff'; x.fillRect(0, ah, cw, lab); x.restore();
      text(t.name, 13, ah + lab * .36, Math.min(18, lab * .37), INK, 'left', 800, cw - 24); text(run ? 'Vas en: ' + (run.endless ? t.loop.short : t.days[run.day][0]) : t.short, 13, ah + lab * .73, Math.min(13, lab * .27), run ? '#13776A' : '#5C5273', 'left', run ? 700 : 500, cw - 24);
      x.restore(); btns.push({ x: px, y: py, w: cw, h: ch, id: 'tema-' + id, fn: () => pickTheme(id, px + cw / 2, py + ch / 2) });
    });
    if (!first) { const e = !!o.name; button(e ? cx + 4 : cx - 90, H - safe.b - 54, e ? 130 : 180, 46, 'Volver', leaveAsk, { ghost: 1 }); if (e) button(cx - 174, H - safe.b - 54, 180, 46, 'Cambiar mi nombre', () => askName(() => { screen = 'theme'; sheetT = 1; if (askFrom === 'title') { w.setPaint(store.name || '', '', store.name ? .55 : 0); paintHold = store.name ? 1e9 : 0; } }), { ghost: 1, size: 15.5 }); }
  }
  function icon(id, cx, cy) { // dibujos de las mejoras
    if (id === 'duck' || id === 'coffee') { const i = w.thumb(store.theme, id === 'duck' ? 'd' : 'c'); if (id === 'duck') { x.drawImage(i, cx - 21, cy - 34, 42, 42); x.drawImage(i, cx - 35, cy - 10, 42, 42); x.drawImage(i, cx - 7, cy - 10, 42, 42); } else x.drawImage(i, cx - 31, cy - 31, 62, 62); return; }
    x.save(); x.translate(cx, cy);
    if (id === 'fork') { const i = T.art.tito('ball', 0); x.save(); x.scale(-1, 1); x.globalAlpha = .8; x.drawImage(i, -34, -30, 44, 44); x.restore(); x.drawImage(i, -34, -16, 48, 48); x.restore(); return; }
    x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round';
    const P = (...p) => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0], q[1])); }, C = (a, b, r) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); };
    if (id === 'trycat') { x.beginPath(); x.moveTo(-25, 8); x.quadraticCurveTo(0, 26, 25, 8); x.stroke(); P([-25, 2], [-25, 22]); x.stroke(); P([25, 2], [25, 22]); x.stroke(); C(0, -10, 8); x.lineWidth = 3.5; P([-15, -21], [-15, -12]); x.stroke(); P([15, -21], [15, -12]); x.stroke(); }
    else if (id === 'log') { for (const [a, b] of [[-22, 22], [-11, 12], [0, 2]]) C(a, b, 3.8); x.lineWidth = 4.5; x.beginPath(); x.arc(14, -13, 12, 0, 7); x.stroke(); C(14, -13, 3.8); }
    else if (id === 'regex') { x.beginPath(); x.arc(-2, 0, 14, 0, 7); x.stroke(); P([-28, 0], [-22, 0]); x.stroke(); P([-8, 0], [27, 0]); x.stroke(); P([18, -10], [28, 0], [18, 10]); x.stroke(); }
    else if (id === 'rmrf') { x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = i % 2 ? 12 : 27; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); x.fillStyle = TILE.rmrf; C(0, 0, 6.5); }
    else if (id === 'cron') { x.fillStyle = '#FFC53D'; P([6, -27], [-16, 6], [-1, 6], [-7, 29], [17, -7], [1, -7]); x.closePath(); x.fill(); }
    else if (id === 'revert') { x.beginPath(); x.arc(0, 2, 20, Math.PI * 1.15, Math.PI * 2.7); x.stroke(); P([-27, -1], [-19, -17], [-8, -3]); x.closePath(); x.fill(); text('+1', 1, 4, 17, '#fff', 'center', 900); }
    else if (id === 'so') { P(...Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15 : 29; return [Math.cos(a) * r, Math.sin(a) * r + 1]; })); x.closePath(); x.fill(); text('×3', 0, 4, 18, TILE.so, 'center', 900); }
    else if (id === 'sleep') { text('Z', -9, 8, 34, '#fff', 'center', 900); text('z', 14, -12, 24, '#fff', 'center', 900); }
    else if (id === 'local') { x.beginPath(); x.moveTo(0, -27); x.quadraticCurveTo(12, -19, 23, -19); x.quadraticCurveTo(25, 14, 0, 28); x.quadraticCurveTo(-25, 14, -23, -19); x.quadraticCurveTo(-12, -19, 0, -27); x.fill(); x.strokeStyle = TILE.local; x.lineWidth = 6; P([-10, 0], [-2, 9], [11, -8]); x.stroke(); }
    else if (id === 'backup') { x.beginPath(); x.moveTo(0, 25); x.bezierCurveTo(-38, 0, -24, -28, 0, -12); x.bezierCurveTo(24, -28, 38, 0, 0, 25); x.fill(); x.strokeStyle = TILE.backup; P([0, -7], [0, 11]); x.stroke(); P([-9, 2], [9, 2]); x.stroke(); }
    x.restore();
  }
  function resize(nw, nh, nd) { if (nw) { W = nw; H = nh; boot.d = nd; } DPR = Math.min(boot.d || 1, 2.5); const g = Math.min(boot.d || 1, [2, 1.5, 1][perf.low]); ui.width = Math.round(W * DPR); ui.height = Math.round(H * DPR); ins = insets(); w.resize(W, H, g, ins[0], ins[1]); }
  const logo = () => Math.min(98, W * .25, H * .125);
  function insets() { return atHome() ? [safe.t + Math.max(26, H * .035) + logo() * 1.63 + Math.min(26, H * .034) + 10, safe.b + 116] : [safe.t + 66, safe.b + Math.max(20, H * .045)]; }
  let ins = [0, 0];
  function follow(rdt) { const q = insets(); if (Math.abs(q[0] - ins[0]) + Math.abs(q[1] - ins[1]) < .5) return; ins = [damp(ins[0], q[0], 7, rdt), damp(ins[1], q[1], 7, rdt)]; w.fit(ins[0], ins[1]); }
  w.btn.position.set(1.6, 0, .9);
  AU.set(store.sound); useTheme(store.theme || ORDER[0]); if (!asked) store.theme = null; w.theme(0);
  return { frame, resize, press, moveTo, release, key, home, safe, get sim() { return sim; }, get screen() { return screen; }, set screen(v) { screen = v; sheetT = 1; }, store, w, begin, useTheme, ask, first, setName, adopt, get talk() { return talk; }, endTalk, skipTalk, busy, back() { if (wipe) return true; if (screen === 'name') { if (store.name === undefined) return false; o.name(null); setName(null); return true; } if (screen === 'help') { screen = 'pause'; sheetT = 1; return true; } if (screen === 'theme') { if (askFrom === 'first') return false; leaveAsk(); } else if (screen === 'title') return false; else if (screen === 'play') { screen = 'pause'; sheetT = 0; } else if (screen === 'pause' || screen === 'end') home(); return true; }, restore, G, pump, pause() { if (screen === 'play') { screen = 'pause'; sheetT = 0; } }, get btns() { return btns; } };
}
T.boot = boot;
})(window);
