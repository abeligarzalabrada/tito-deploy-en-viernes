// Une todo: reglas (sim.js), escena (world.js), toque, textos y pantallas.
(function (root) {
'use strict';
const T = root.TITO, { Sim, DAYS, MODS, LINE, WALL_X, X, Z } = T, { clamp, lerp, damp, rand } = T.util, INK = '#23193A', AU = T.audio;
const KEY = 'tito-lanzamiento-v1', still = !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const store = { sound: true, run: null, check: null, best: 0, won: false, tutA: false, tutR: false };
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
if (store.aim !== 2) { store.aim = 2; store.tutA = false; } // cambió la forma de apuntar: se enseña una vez más
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };

const MEET = { r: ['Race condition', 'Avanza de a dos filas.'], h: ['Heisenbug', 'En un turno existe y en el otro no.'], l: ['Memory leak', 'Crece en cada turno. Arréglalo pronto.'], n: ['N + 1', 'Cuando lo arreglas, aparece otro.'], X: ['Código legacy', 'No se toca. Úsalo para rebotar.'], d: ['Patito de goma', 'Tócalo y se une a tu equipo.'], c: ['Café', 'Tito pega doble en este tiro.'] };
const PEPA = ['¿Hiciste deploy un viernes? Que nada llegue a producción.', 'Son las 11 de la noche. Yo ya estoy en la playa.', 'Hay bugs que desaparecen cuando los miras. Suerte.', '¿Descansaste el fin de semana? Yo sí.', 'Ese es el Monolito. Nadie lo toca desde 2009.'];
const ICON = { duck: '+3', coffee: '+2', fork: 'Y', trycat: '{ }', log: '>_', regex: '.*', rmrf: 'rm', cron: '', revert: '+1', so: '×3', sleep: 'Zz', local: ':)', backup: '+1' };
const TILE = { duck: '#FFC53D', coffee: '#A0603C', fork: '#1C9C8C', trycat: '#3E6FE0', log: '#23193A', regex: '#E0479E', rmrf: '#E32B3A', cron: '#6A44A8', revert: '#1C9C8C', so: '#F48024', sleep: '#33479E', local: '#38A169', backup: '#E8433F' };

function boot(o) {
  const cv = o.canvas, ui = o.ui, x = ui.getContext('2d'); let W = 1, H = 1, DPR = 1, w;
  try { w = new T.World(cv, o.gl); } catch (e) { if (o.fail) o.fail(e); return null; }
  let screen = 'title', sim = new Sim(), S = sim.s, clock = 0, ts = 1, stop = 0, slow = 0, btns = [], down = null, sheetT = 0, toast = null, toasts = [], floats = [], flash = 0, combo = 0, comboT = 0, titleT = 0, seq = [], tutT = 0, endInfo = null, confetti = 0, perf = { n: 0, t: 0, low: 0 };
  const safe = { t: 0, b: 0 }, G = { servers: [1, 1, 1], aiming: false, still };
  const after = (t, f) => seq.push({ t, f });

  // ---------- partida ----------
  function begin(day, endless) { AU.day(endless ? 1 : day); w.clearBugs(); w.theme(endless ? 1 : day); w.setSign('DÍAS SIN\nINCIDENTES', '0'); toasts = []; toast = null; sim.startDay(day, endless); S = sim.s; store.check = sim.save(); store.run = store.check; persist(); w.tv.pose = 'idle'; pump(); }
  function restore(s) { sim = new Sim(); sim.load(s); S = sim.s; w.clearBugs(); const d = S.endless ? 1 : S.day; w.theme(d); AU.day(d); w.setSign('DÍAS SIN\nINCIDENTES', '0'); S.bugs.forEach((b, i) => w.bug(b, .03 * i)); Object.assign(w.tv, { x: S.tx, z: LINE, y: 0, scale: 1, pose: 'idle' }); screen = 'play'; dayPaint(); if (S.phase === 'pick') openPick(); else S.phase = 'aim'; }
  function dayPaint() { const d = sim.dayInfo(); w.setPaint(S.endless ? 'On call' : d.name, S.endless ? 'guardia infinita' : d.time, .5); paintHold = 2.4; }
  let paintHold = 0;
  function newRun() { sim = new Sim(); S = sim.s; if (!store.tutA) store.tutR = false; screen = 'play'; begin(0); }
  function deploy() { // la portada: apretar el botón rojo
    if (screen !== 'title') return; screen = 'deploy'; titleT = 0; const v = w.tv; v.pose = 'press'; v.sv = 6; AU.play('tap');
    after(.28, () => { w.btnCap.position.y = .2; AU.play('button'); w.shake = .35; w.ring(w.btn.position.x, w.btn.position.z, 2.4); });
    after(1.0, () => { v.pose = 'oops'; v.sv = -5; flash = 1; AU.play('alarm'); w.shake = .6; w.setSign('DÍAS SIN\nINCIDENTES', '0'); });
    after(2.1, () => { v.hop = 1; v.from = [v.x, v.z, v.scale]; w.btn.leaving = true; newRun(); });
  }
  function home() { sim = new Sim(); S = sim.s; screen = 'title'; w.drawTrail(null); w.tp.length = 0; w.tv.lean = 0; w.clearBugs(); w.theme(0); AU.day(-1); G.servers = [1, 1, 1]; w.setSign('DÍAS SIN\nINCIDENTES', '7'); w.setPaint('', '', 0); w.btn.visible = true; w.btn.leaving = false; w.btn.scale.setScalar(1); w.btnCap.position.y = .36; Object.assign(w.tv, { x: -1.35, z: 1.5, y: 0, pose: 'idle', scale: 2.15, hop: 0 }); toasts = []; toast = null; floats = []; seq = []; endInfo = null; confetti = 0; paintHold = 0; }
  function openPick() { screen = 'pick'; sheetT = 0; AU.play('take'); }
  function lose() { const d = sim.dayInfo(); w.tv.pose = 'lose'; AU.play('lose'); endInfo = { kind: 'lose', day: d, turns: S.turn }; if (S.endless && S.turn > store.best) { store.best = S.turn; endInfo.record = true; } store.run = store.check; persist(); after(1.3, () => { screen = 'end'; sheetT = 0; }); }
  function winDay() {
    AU.play('win'); w.tv.pose = 'win'; w.tv.sv = 7; confetti = 1.2;
    if (S.day >= 4) { store.won = true; store.run = store.check = null; persist(); endInfo = { kind: 'win' }; w.setSign('DÍAS SIN\nINCIDENTES', '0'); after(1.8, () => { screen = 'end'; sheetT = 0; }); return; }
    w.setPaint('Listo', S.servers.filter(Boolean).length === 3 ? 'nada se cayó' : 'más o menos', .75); paintHold = 9;
    after(1.9, () => begin(S.day + 1));
  }

  // ---------- eventos de las reglas ----------
  function float(text, wx, wy, wz, size, color, d) { floats.push({ text, p: [wx, wy, wz], t: 0, d: d || .8, size: size || 20, color: color || '#fff' }); if (floats.length > 26) floats.shift(); }
  function say(title, text, pepa, d) { if (o.live) o.live(title + '. ' + text); toasts.push({ title, text, pepa, t: 0, d: d || 3.4 }); }
  function pump() {
    const ev = sim.events; sim.events = [];
    for (const e of ev) {
      const b = e.b, v = b && w.views.get(b.id);
      switch (e.type) {
        case 'day': dayPaint(); say('Pepa', S.endless ? 'Estás de guardia. Para siempre.' : PEPA[S.day], S.day === 4 || S.day === 0 ? 'mad' : 'calm', 4.2); break;
        case 'spawn': { const nv = w.bug(b, .25 + b.r * .05 + b.c * .035); if (S.phase === 'fly') { nv.pop = true; nv.fz = nv.z; nv.delay = .05; } break; }
        case 'meet': say(MEET[e.k][0], MEET[e.k][1], null, 3.2); break;
        case 'launch': AU.play('launch'); w.kick = 1; w.tv.pose = 'ball'; w.tv.sv = 5; w.shake = Math.max(w.shake, .22); if (!store.tutA) { store.tutA = true; persist(); } buzz(12); break;
        case 'body': if (!e.b.tito && Math.random() < .3) AU.play('quack'); break;
        case 'wall': if (e.b.tito) { AU.play('wall'); w.tv.sv = -4; } break;
        case 'clank': AU.play('clank'); w.hitBug(b, e.nx, e.nz); if (e.body.tito) w.tv.sv = -5; break;
        case 'net': AU.play('net'); w.cv = -9; w.ring(e.b.x, LINE + .2, .7, '#7CF0C0'); break;
        case 'hit': {
          const tito = e.body && e.body.tito; w.hitBug(b, e.nx, e.nz, tito || e.zap);
          if (v) { w.burst(v.x + (e.nx || 0) * .4, .4, v.z + (e.nz || 0) * .4, w.pal.bug, tito ? 5 : 1, tito ? 5 : 3); if (tito || e.crit || e.zap || e.boom) float((e.crit ? '¡' : '') + e.dmg + (e.crit ? '!' : ''), v.x + rand(-.15, .15), .9, v.z, e.crit ? 28 : 21, e.crit ? '#FFE27A' : '#fff', .55); }
          if (tito) { stop = Math.max(stop, .035); w.tv.sv = -7; w.shake = Math.max(w.shake, .26); AU.play('hit', e.combo); w.tv.pose = e.combo > 6 ? 'joy' : 'ball'; } else if (!e.zap && !e.boom) AU.play('peck', e.combo);
          if (e.body) { combo = e.combo; comboT = 1; if (combo >= 5) { w.setPaint('' + combo, combo >= 40 ? 'imparable' : combo >= 25 ? 'en racha' : combo >= 12 ? 'bien' : '', .62); paintHold = .9; } } break; }
        case 'kill': { const q = w.drop(b); if (q) { const big = b.w > 1; w.burst(q.x, .4, q.z, b.k === 'l' ? '#38C48B' : b.k === 'm' ? '#3A2D63' : w.pal.bug, big ? 40 : 12, 6.5); w.burst(q.x, .4, q.z, '#fff', 4, 5); w.ring(q.x, q.z, 1.05); float(b.k === 'm' ? 'microservicio' : b.name, q.x, .7, q.z, 14, '#fff', 1.1); } AU.play('kill'); stop = Math.max(stop, .05); buzz(8); if (e.last) { slow = .9; w.shake = .6; } break; }
        case 'boom': { w.ring(X(b.c), Z(b.r), 1.7, '#FFD166', .35); w.shake = Math.max(w.shake, .32); break; }
        case 'split': { const q = w.drop(b); w.burst(q.x, .8, q.z, '#2C2150', 50, 9); w.ring(q.x, q.z, 4, '#fff', .6); w.shake = .8; slow = .7; AU.play('crash'); say('¡Refactor!', 'Ahora son microservicios. Es peor.', null, 3.6); buzz(60); break; }
        case 'take': { const q = w.drop(b); AU.play('take'); if (b.k === 'd') AU.play('quack'); if (q) { w.ring(q.x, q.z, 1.1, '#FFE27A'); w.burst(q.x, .4, q.z, b.k === 'd' ? '#FFD83B' : '#6B3A24', 9, 4); float(b.k === 'd' ? '+1 patito' : '¡Doble!', q.x, .8, q.z, 18, '#fff', 1); } break; }
        case 'revert': AU.play('revert'); w.shake = .3; flash = -.5; w.ring(w.tv.x, w.tv.z, 2.6, '#7CF0C0', .5); tutT = 0; if (!store.tutR) { store.tutR = true; persist(); } buzz(20); break;
        case 'fall': if (e.b.tito && !e.b.fork) { w.tv.pose = 'dizzy'; w.tv.x = S.tx; w.tv.z = LINE; w.tv.sv = -6; w.tv.rot = 0; w.burst(S.tx, .1, LINE, '#fff', 6, 3); w.drawTrail(null); } break;
        case 'turnend': break;
        case 'zap': w.zap(b); AU.play('zap'); break;
        case 'move': w.moveBug(b, .12 + (b.c % 7) * .03); break;
        case 'grow': break;
        case 'sleep': say('set-timeout', 'Este turno los bugs no se mueven.', null, 2); break;
        case 'gone': case 'blocked': { after(.45, () => { const q = w.drop(b); if (q) { w.burst(q.x, .3, 5.5, '#fff', 10, 4); if (e.type === 'blocked') { float('En mi máquina funciona', 0, 1, 5, 18, '#fff', 1.6); AU.play('net'); } } }); break; }
        case 'crash': { const i = e.i; after(.45, () => { const q = w.drop(b); G.servers[i] = 0; w.servers[i].hop = 1; w.burst((i - 1) * 2.3, .6, 6.2, '#FF6B57', 24, 7); w.ring((i - 1) * 2.3, 6.2, 2.6, '#FF6B57', .5); w.shake = .9; flash = 1; AU.play('crash'); w.tv.pose = 'oops'; buzz(120); float('Se cayó un servidor', 0, 1.2, 5.2, 20, '#fff', 1.6); }); break; }
        case 'revive': G.servers[e.i] = 1; w.servers[e.i].hop = 1; break;
        case 'pick': after(.25, openPick); break;
        case 'chosen': AU.play('pick'); break;
        case 'ready': w.tv.pose = 'idle'; w.tv.sv = 3; store.run = sim.save(); persist(); break;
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
    const d = down; if (!d || !d.aim) return null; const [gx, gz] = w.ground(d.x, d.y), rx = gx - S.tx, rz = gz - LINE, onTito = Math.abs(rx) < NEAR && rz > -1.5 && rz < .5;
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
    if (screen === 'title' && (k === ' ' || k === 'Enter')) return AU.init(), deploy(); if (k === 'Escape' && (screen === 'play' || screen === 'pause')) return void (screen = screen === 'play' ? 'pause' : 'play', sheetT = 0);
    if (screen === 'pick' && '123'.includes(k) && S.picks[k - 1]) return choose(S.picks[k - 1]); if (screen !== 'play') return;
    if (S.phase === 'aim') { if (k === 'ArrowLeft') { keyA = clamp(keyA - .05, -1.38, 1.38); keyOn = true; } else if (k === 'ArrowRight') { keyA = clamp(keyA + .05, -1.38, 1.38); keyOn = true; } else if (k === ' ' || k === 'Enter' || k === 'ArrowUp') { sim.launch(Math.sin(keyA), -Math.cos(keyA)); keyOn = false; pump(); } } else if (S.phase === 'fly' && k === ' ') { if (sim.revert()) pump(); }
  }
  function choose(k) { sim.choose(k); screen = 'play'; pump(); }

  // ---------- cuadro a cuadro ----------
  function frame(rdt) {
    rdt = Math.min(rdt, .05); clock += rdt; sheetT += rdt; titleT += rdt; const run = screen === 'play' || screen === 'deploy' || screen === 'end' || screen === 'title';
    for (let i = seq.length - 1; i >= 0; i--) if (screen !== 'pause' && (seq[i].t -= rdt) <= 0) { const f = seq[i].f; seq.splice(i, 1); f(); }
    let dt = rdt; if (stop > 0) { stop -= rdt; dt = 0; } else if (slow > 0) { slow -= rdt; dt = rdt * .28; }
    // primera vez: se detiene el tiempo para enseñar el revert
    const tb = sim.bodies.find(b => b.tito && !b.fork); if (!store.tutR && screen === 'play' && S.phase === 'fly' && tb && tb.vz > 0 && tb.z > 1.2 && sim.reverts > 0 && S.launches > 1 && tutT < 5) { tutT += rdt; dt *= .035; }
    if (!run) dt = 0;
    if (screen === 'play' && dt > 0) { sim.step(dt); pump(); }
    if (screen === 'play' || screen === 'pick' || screen === 'end') for (let i = 0; i < 3; i++) if (S.servers[i] && !G.servers[i]) G.servers[i] = 1;
    G.danger = [0, 0, 0]; for (const b of S.bugs) if (b.r + b.h >= 9 && !'Xdc'.includes(b.k)) G.danger[clamp(Math.floor((b.c + b.w / 2) / 7 * 3), 0, 2)] = 1; if (screen === 'title') G.danger = [0, 0, 0];
    // Tito
    const aimed = aimStep(rdt), v = w.tv, a = screen === 'play' && S.phase === 'aim' ? (aimed || (keyOn ? { x: Math.sin(keyA), z: -Math.cos(keyA), pull: .5 } : null)) : null; G.aiming = !!a; G.net = !!sim.mod('trycat');
    if (screen === 'play' || screen === 'pick' || screen === 'end' || screen === 'pause') {
      if (S.phase === 'fly') { const b = tb; if (b) { v.x = b.dx; v.z = b.dz; v.y = damp(v.y, .18, 10, dt); v.rot -= (b.vx >= 0 ? 1 : -1) * dt * 11; w.drawTrail(dt > 0 ? [b.dx, b.dz] : w.tp[0]); } else { v.y = damp(v.y, 0, 14, rdt); w.drawTrail(null); } }
      else { w.drawTrail(null); v.y = damp(v.y, 0, 14, rdt); if (a) { v.pose = 'aim'; v.x = damp(v.x, S.tx - a.x * a.pull * .7, 26, rdt); v.z = damp(v.z, LINE - a.z * a.pull * .7, 26, rdt); v.lean = -a.x * .25; } else { if (v.pose === 'aim') v.pose = 'idle'; v.x = damp(v.x, S.tx, 12, rdt); v.z = damp(v.z, LINE, 12, rdt); v.lean = damp(v.lean || 0, 0, 12, rdt); } }
      v.scale = damp(v.scale, 1, 7, rdt); if (v.pose === 'win') v.y = Math.abs(Math.sin(clock * 7)) * .4;
      if (w.btn.visible) { const k = Math.max(.001, w.btn.scale.x - rdt * 3); w.btn.scale.setScalar(k); if (k < .02) w.btn.visible = false; }
    }
    const f2 = sim.bodies.find(b => b.fork); w.tito2.visible = !!f2; if (f2) { w.tito2.mesh.material.map = w.titoTex('ball', 0); w.tito2.position.set(f2.dx, .8, f2.dz); w.tito2.mesh.rotation.z = clock * 11; w.tito2.mesh.position.y = 0; w.tito2.mesh.scale.setScalar(.92); }
    // patitos: vuelan con Tito y después vuelven caminando a su lado
    const list = []; for (const b of sim.bodies) if (!b.tito) list.push({ x: b.dx, z: b.dz, y: .22, ry: Math.atan2(b.vx, b.vz), rx: 0, rz: Math.sin(b.t * 24) * .35, s: .95 });
    const flying = sim.bodies.filter(b => !b.tito).length + sim.queue.filter(q => !q.tito).length, rest = screen === 'title' || screen === 'deploy' ? 3 : Math.max(0, S.ducks - flying);
    for (let i = 0; i < Math.min(rest, 14); i++) { const k = w.flock[i] || (w.flock[i] = { x: 0, z: 7, d: 0 }); const side = i % 2 ? 1 : -1, n = Math.floor(i / 2); let hx = screen === 'title' || screen === 'deploy' ? [1.55, 2.35, .7][i] : S.tx + side * (.85 + n * .42), hz = screen === 'title' || screen === 'deploy' ? [3.7, 3.5, 3.9][i] : LINE + .02 + (n % 2) * .2; if (Math.abs(hx) > 3.3) { hx = S.tx - side * (.85 + (n + 2) * .42); hz -= .15; } hx = clamp(hx, -3.3, 3.3); const ex = hx - k.x, ez = hz - k.z, L = Math.hypot(ex, ez), m = Math.min(L, rdt * 9); if (L > .02) { k.x += ex / L * m; k.z += ez / L * m; k.d = Math.atan2(ex, ez); } else k.d = damp(k.d, Math.PI * .0 + side * -.25, 8, rdt); list.push({ x: k.x, z: k.z, y: L > .05 ? Math.abs(Math.sin(clock * 17 + i)) * .16 : Math.max(0, Math.sin(clock * 2.6 + i * 1.7) - .86) * .9, ry: k.d, rz: L > .05 ? Math.sin(clock * 17 + i) * .2 : 0, s: .9 }); }
    for (let i = rest; i < w.flock.length; i++) { const b = sim.bodies.filter(b => !b.tito)[i - rest]; w.flock[i].x = b ? b.x : S.tx; w.flock[i].z = b ? Math.min(b.z, LINE) : LINE; }
    w.drawDucks(list); const demo = !a && !store.tutA && !down && screen === 'play' && S.phase === 'aim' ? hint() : null; w.drawAim(a ? sim.preview(a.x, a.z) : demo ? sim.preview(demo.x - S.tx, demo.z - LINE) : null, clock);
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
  const ease = t => { t = clamp(t, 0, 1); return 1 - (1 - t) ** 3; }, back = t => { t = clamp(t, 0, 1); return 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2; };
  function sound(px, py) { btns.push({ x: px - 24, y: py - 24, w: 48, h: 48, id: 'son', fn: () => { store.sound = !store.sound; AU.set(store.sound); persist(); } }); x.save(); x.translate(px, py); x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineWidth = 2.8; x.lineCap = 'round'; x.beginPath(); x.moveTo(-10, -4); x.lineTo(-5, -4); x.lineTo(1, -9); x.lineTo(1, 9); x.lineTo(-5, 4); x.lineTo(-10, 4); x.fill(); if (store.sound) { x.beginPath(); x.arc(2, 0, 6, -.9, .9); x.stroke(); x.beginPath(); x.arc(2, 0, 11, -.9, .9); x.stroke(); } else { x.beginPath(); x.moveTo(6, -5); x.lineTo(14, 5); x.moveTo(14, -5); x.lineTo(6, 5); x.stroke(); } x.restore(); }
  function draw(rdt, a) {
    x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H); btns = []; const cx = W / 2, cw = Math.min(W, 520), L = cx - cw / 2 + 18, Rr = cx + cw / 2 - 18, t0 = safe.t + 12;
    if (flash > 0) { x.fillStyle = `rgba(227,43,58,${.42 * flash})`; x.fillRect(0, 0, W, H); flash = Math.max(0, flash - rdt * 2.4); } else if (flash < 0) { x.fillStyle = `rgba(124,240,192,${-.6 * flash})`; x.fillRect(0, 0, W, H); flash = Math.min(0, flash + rdt * 2.4); }
    const inGame = screen !== 'title' && screen !== 'deploy';
    if (inGame) {
      // vida de cada bug, sobre su caparazón
      for (const v of w.views.values()) { const b = v.b; if ('Xdc'.includes(b.k) || !v.g.visible || b.hp <= 0) continue; const big = b.w > 1, p = w.project(v.x + v.kx, (big ? .5 : b.k === 'm' ? .6 : .5) * v.grow + v.y, v.z + v.kz + (big ? 1.0 : b.k === 'n' ? .1 : -.13)); const s = clamp(w.unit * (big ? .5 : .38), 13, 60) * (1 + v.flash * .35); x.globalAlpha = v.op * (v.t < .2 && v.spawn ? 0 : 1); font(s, 800); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = s * .26; x.strokeStyle = INK; const h = '' + Math.ceil(b.hp); x.strokeText(h, p[0], p[1]); x.fillStyle = '#fff'; x.fillText(h, p[0], p[1]); x.globalAlpha = 1; }
      for (let i = floats.length - 1; i >= 0; i--) { const f = floats[i]; f.t += rdt; if (f.t > f.d) { floats.splice(i, 1); continue; } const u = f.t / f.d, p = w.project(f.p[0], f.p[1], f.p[2]); font(f.size, 800); const m = x.measureText(f.text).width / 2; x.globalAlpha = 1 - u ** 3; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = INK; const s = back(u * 5), fx = clamp(p[0], m + 8, W - m - 8), fy = p[1] - 12 - ease(u) * 34; x.save(); x.translate(fx, fy); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.strokeText(f.text, 0, 0); x.fillStyle = f.color; x.fillText(f.text, 0, 0); x.restore(); x.globalAlpha = 1; }
      // encabezado
      const d = sim.dayInfo(); text(d.name, L, t0 + 13, 22, '#fff', 'left', 800); font(22, 800); const nw = x.measureText(d.name).width; text(d.time, L + nw + 8, t0 + 14, 17, 'rgba(255,255,255,.78)', 'left', 500);
      const bw = Rr - L - 60, by = t0 + 38; box(L, by, bw, 10, 5, 'rgba(35,25,58,.26)'); const q = clamp(S.xp / S.need, 0, 1); w.xpv = damp(w.xpv || 0, q, 10, rdt); if (w.xpv > .02) box(L, by, Math.max(10, bw * w.xpv), 10, 5, '#fff');
      btns.push({ x: Rr - 46, y: t0 - 4, w: 54, h: 56, id: 'pausa', fn: () => { screen = 'pause'; sheetT = 0; } }); box(Rr - 28, t0 + 8, 8, 28, 3, '#fff'); box(Rr - 13, t0 + 8, 8, 28, 3, '#fff');
      if (screen === 'play') {
        const tp = w.project(S.tx, 0, LINE);
        if (S.phase === 'fly' && sim.reverts > 0) { const teach = tutT > 0 && !store.tutR && tutT < 5 && sim.bodies.some(b => b.tito && b.vz > 0); if (teach) { x.fillStyle = 'rgba(35,25,58,.45)'; x.fillRect(0, 0, W, H); const pu = 1 + Math.sin(clock * 8) * .04; x.save(); x.translate(cx, H * .62); x.scale(pu, pu); text('Toca la pantalla', 0, -20, 32, '#fff', 'center', 900); x.restore(); text('git revert: todos vuelven a subir', cx, H * .62 + 20, 18, '#fff', 'center', 500, W - 40); } else if (store.tutR) { const s = 'Toca: git revert' + (sim.reverts > 1 ? ' ×' + sim.reverts : ''); font(16, 700); const m = x.measureText(s).width + 32, y = Math.min(H - safe.b - 26, w.project(0, 0, 6.9)[1] + 26); box(cx - m / 2, y - 18, m, 36, 18, 'rgba(35,25,58,.55)'); text(s, cx, y + 1, 16, '#7CF0C0', 'center', 700); } }
        if (a && down && down.mode < 0) { const p = w.project(w.tv.x, .06, w.tv.z); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(down.x, down.y); x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.4)'; x.stroke(); } // resortera: del dedo a Tito
        if (S.phase === 'aim' && !store.tutA && !a && !down) { // mano que enseña a lanzar
          const m0 = hint(), p = w.project(m0.x, .06, m0.z); x.globalAlpha = m0.op; x.beginPath(); x.arc(p[0], p[1], 19, 0, 7); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 4; x.strokeStyle = INK; x.stroke(); x.globalAlpha = 1;
          const y = w.project(0, 0, 2.6)[1], s = 'Apunta con el dedo y suelta'; font(21, 800); const m = Math.min(W - 30, x.measureText(s).width + 40); box(cx - m / 2, y - 22, m, 44, 22, INK); text(s, cx, y + 1, 21, '#fff', 'center', 800, m - 28);
        }
        if (S.ducks > 14) text('×' + S.ducks, tp[0], tp[1] + 16, 15, '#fff', 'center', 800);
      }
      // avisos y mensajes de Pepa
      if (!toast && toasts.length && screen === 'play') toast = toasts.shift();
      if (toast) { if (screen === 'play') toast.t += rdt; const u = toast.t, k = Math.min(back(u / .4), ease((toast.d - u) / .25)); if (u >= toast.d) toast = null; else { const tw = cw - 32, tx = cx - tw / 2, ind = toast.pepa ? 92 : 20; const n = wrap(toast.text, null, 0, 17, INK, tw - ind - 18, 22, 500), th = 44 + n * 22, ty = t0 + 62 - (1 - k) * 170; box(tx, ty + 5, tw, th, 20, 'rgba(35,25,58,.25)'); box(tx, ty, tw, th, 20, '#fff'); if (toast.pepa) { x.save(); x.beginPath(); x.rect(tx, ty - 40, 92, th + 40); x.clip(); x.drawImage(T.art.pepa(toast.pepa), tx + 2, ty + th - 88, 92, 92); x.restore(); } text(toast.title, tx + ind, ty + 23, 17, INK, 'left', 800); wrap(toast.text, tx + ind, ty + 46, 17, '#4B4163', tw - ind - 18, 22, 500); } }
    }
    if (screen === 'title') {
      const u = titleT; const k = back(u / .5), s = logo(), ty = safe.t + Math.max(26, H * .035) + s * .25; x.save(); x.translate(cx, ty + s * .25); x.scale(k, k); text('Tito', 0, 0, s, '#fff', 'center', 900); x.restore(); text('Deploy en viernes', cx, ty + s * .92, Math.min(25, W * .064, H * .036), '#fff', 'center', 700);
      const bw = Math.min(330, W - 56), run = store.run && (store.run.day || store.run.turn) ? store.run : null, by = H - safe.b - 106, link = (px, wd, label, fn) => button(px, by + 66, wd, 40, label, fn, { ghost: 1, size: 15.5 }); sound(Rr - 6, safe.t + 34);
      const guard = () => { sim = new Sim(); S = sim.s; S.ducks = 6; S.seen = { r: 1, h: 1, l: 1, n: 1, X: 1, d: 1, c: 1 }; screen = 'play'; begin(0, true); }, gl = 'Guardia infinita' + (store.best ? `: ${store.best}` : '');
      if (run) { const d = run.endless ? { name: 'guardia,', time: 'turno ' + (run.turn + 1) } : DAYS[run.day]; button(cx - bw / 2, by, bw, 60, `Seguir el ${d.name.toLowerCase()} ${d.time}`.replace('el guardia', 'la guardia'), () => restore(store.run), { size: 20 }); if (store.won) { link(cx - bw / 2, bw / 2, 'Nuevo deploy', deploy); link(cx, bw / 2, gl, guard); } else link(cx - bw / 2, bw, 'Empezar de nuevo', deploy); }
      else { button(cx - bw / 2, by, bw, 60, 'Hacer deploy', deploy, { fill: '#E32B3A', color: '#fff', under: '#9E1826', size: 23 }); if (store.won) link(cx - bw / 2, bw, gl, guard); else text('Viernes, 18:00. ¿Qué podría salir mal?', cx, by + 86, 15, 'rgba(255,255,255,.95)', 'center', 500, W - 40); }
      if (!run) {  const p = w.project(w.btn.position.x, .5, w.btn.position.z); btns.push({ x: p[0] - 62, y: p[1] - 62, w: 124, h: 124, id: 'rojo', fn: deploy }); }
    }
    if (screen === 'pick' || screen === 'pause' || screen === 'end') { const k = ease(sheetT / .28); x.fillStyle = `rgba(35,25,58,${.62 * k})`; x.fillRect(0, 0, W, H); btns = []; }
    const mw = Math.min(W - 36, 400), mx = cx - mw / 2;
    if (screen === 'pick') {
      const ch = 104, gap = 14, n = S.picks.length, tot = 92 + n * (ch + gap), y0 = Math.max(safe.t + 70, (H - tot) / 2); text('npm install', cx, y0 + 14, 38, '#fff', 'center', 900); text('Elige una dependencia', cx, y0 + 52, 17, 'rgba(255,255,255,.86)', 'center', 500);
      S.picks.forEach((id, i) => {
        const m = MODS[id], k = back((sheetT - .08 - i * .07) / .4), y = y0 + 92 + i * (ch + gap) + (1 - k) * 90, on = down && down.btn && down.btn.id === id, dy = on ? 4 : 0; if (sheetT < .08 + i * .07) return; if (sheetT > .4) btns.push({ x: mx, y, w: mw, h: ch, id, fn: () => choose(id) });
        box(mx, y + 6, mw, ch, 22, 'rgba(0,0,0,.25)'); box(mx, y + dy, mw, ch, 22, '#fff'); box(mx + 14, y + 16 + dy, 72, 72, 18, TILE[id]); text(ICON[id], mx + 50, y + 53 + dy, 28, id === 'duck' ? INK : '#fff', 'center', 900, 58); if (id === 'cron') { x.fillStyle = '#FFC53D'; x.beginPath(); [[56, 26], [34, 58], [49, 58], [43, 82], [67, 46], [51, 46]].forEach(p => x.lineTo(mx + p[0], y + p[1] - 1 + dy)); x.fill(); }
        const lv = sim.mod(id); text(m.n, mx + 102, y + 28 + dy, 20, INK, 'left', 800); if (lv) { font(20, 800); text('v' + (lv + 1), mx + 102 + x.measureText(m.n).width + 8, y + 29 + dy, 15, '#1C9C8C', 'left', 700); } wrap(m.d, mx + 102, y + 53 + dy, 15.5, '#4B4163', mw - 118, 19, 500);
      });
    }
    if (screen === 'pause') { const y = H * .5 - 170; text('Pausa', cx, y, 44, '#fff', 'center', 900); const M = [['Seguir', () => { screen = 'play'; }], ['Reiniciar este día', () => { const c = store.check; if (c) { sim = new Sim(); sim.load(c); S = sim.s; seq = []; screen = 'play'; restore(c); } }], [store.sound ? 'Sonido: sí' : 'Sonido: no', () => { store.sound = !store.sound; AU.set(store.sound); persist(); }], ['Salir al inicio', home]]; M.forEach((m, i) => button(mx, y + 52 + i * 74, mw, 60, m[0], m[1], i ? {} : { fill: '#FFC53D' })); }
    if (screen === 'end' && endInfo) {
      const win = endInfo.kind === 'win', k = back(sheetT / .45), y = H * .5 - 190 + (1 - k) * 60; x.globalAlpha = ease(sheetT / .25);
      text(win ? 'Lunes, 9:00' : 'Error 503', cx, y, 46, '#fff', 'center', 900, mw); 
      if (win) { box(mx, y + 44, mw, 112, 22, '#fff'); x.drawImage(T.art.pepa('calm'), mx + 6, y + 66, 92, 92); wrap('Buenos días, Tito. ¿Qué tal el fin de semana? Hoy hacemos otro deploy.', mx + 106, y + 72, 17, INK, mw - 122, 23, 500); }
      else { x.drawImage(T.art.tito('lose', 0), cx - 58, y + 32, 116, 130); }
      const s = win ? `${S.fixed} bugs arreglados en ${S.launches} tiros. Mejor racha: ${S.best}.` : S.endless ? `Aguantaste ${endInfo.turns} turnos de guardia.${endInfo.record ? ' ¡Récord!' : ''}` : `Producción se cayó el ${endInfo.day.name.toLowerCase()} a las ${endInfo.day.time}. Llevas ${S.fixed} bugs arreglados.`; wrap(s, cx, y + 186, 18, '#fff', mw - 10, 25, 500, 'center');
      const y2 = y + 246; if (win) { button(mx, y2, mw, 62, 'Quedarme de guardia', () => { sim.s.boss = 0; endInfo = null; screen = 'play'; begin(0, true); }, { fill: '#FFC53D' }); button(mx, y2 + 78, mw, 52, 'Volver al inicio', home, { ghost: 1 }); }
      else { button(mx, y2, mw, 62, S.endless ? 'Otra guardia' : `Rollback al ${endInfo.day.name.toLowerCase()} ${endInfo.day.time}`, () => { endInfo = null; seq = []; restore(store.check); }, { fill: '#FFC53D' }); button(mx, y2 + 78, mw, 52, 'Volver al inicio', home, { ghost: 1 }); }
      x.globalAlpha = 1; if (sheetT < .35) btns = [];
    }
  }
  function resize(nw, nh, nd) { if (nw) { W = nw; H = nh; boot.d = nd; } DPR = Math.min(boot.d || 1, 2.5); const g = Math.min(boot.d || 1, [2, 1.5, 1][perf.low]); ui.width = Math.round(W * DPR); ui.height = Math.round(H * DPR); ins = insets(); w.resize(W, H, g, ins[0], ins[1]); }
  const logo = () => Math.min(98, W * .25, H * .125);
  function insets() { return screen === 'title' || screen === 'deploy' ? [safe.t + Math.max(26, H * .035) + logo() * 1.4, safe.b + 116] : [safe.t + 66, safe.b + Math.max(20, H * .045)]; }
  let ins = [0, 0];
  function follow(rdt) { const q = insets(); if (Math.abs(q[0] - ins[0]) + Math.abs(q[1] - ins[1]) < .5) return; ins = [damp(ins[0], q[0], 7, rdt), damp(ins[1], q[1], 7, rdt)]; w.fit(ins[0], ins[1]); }
  w.btn.position.set(1.6, 0, .9);
  AU.set(store.sound); w.theme(0);
  return { frame, resize, press, moveTo, release, key, home, safe, get sim() { return sim; }, get screen() { return screen; }, set screen(v) { screen = v; sheetT = 1; }, store, w, begin, restore, G, pump, pause() { if (screen === 'play') { screen = 'pause'; sheetT = 0; } }, get btns() { return btns; } };
}
T.boot = boot;
})(window);
