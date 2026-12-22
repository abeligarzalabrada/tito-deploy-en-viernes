// Reglas del juego, sin nada de dibujo. La vista lee el estado y los eventos.
// Tablero: x de -3.5 a 3.5 (7 columnas). Las filas bajan hacia la cámara (z crece).
(function (root) {
'use strict';
const COLS = 7, ROWS = 10;
const X = c => c - 3, Z = r => r - 6;             // centro de cada celda
const WALL_X = 3.5, WALL_TOP = -6.6, LINE = 5.0;   // LINE: donde se para Tito
const SPEED = 15, R_TITO = 0.4, R_DUCK = 0.22;

// b común · r race condition (2 filas) · h heisenbug (aparece y desaparece) · l memory leak (crece)
// n N+1 (deja otro) · X legacy (indestructible) · d patito · c café
const DAYS = [
  { name: 'Viernes', time: '18:00', hp: 3, grow: .5, open: 3, rows: [
    '..b.b..', '.b.d.b.', '...b...', 'b..b..b', '.d...b.', '..bbb..', 'b.....b', '.bb.bb.' ] },
  { name: 'Viernes', time: '23:00', hp: 11, grow: 1.1, open: 3, rows: [
    'b..X..b', '.b.b.b.', '..r.d..', 'b.b.b.b', 'X.....X', '.r.b.r.', 'bb.d.bb', '..bXb..', 'r..b..r' ] },
  { name: 'Sábado', time: '03:00', hp: 26, grow: 2, open: 4, rows: [
    '.h.c.h.', 'b.b.b.b', '..hdh..', 'X.b.b.X', '.b.h.b.', 'r.b.b.r', 'h..c..h', '.bbdbb.', 'b.h.h.b', '..rbr..' ] },
  { name: 'Domingo', time: '16:00', hp: 46, grow: 2.6, open: 4, rows: [
    '..l.l..', 'b.n.n.b', '.d.X.c.', 'n.b.b.n', '.l.h.l.', 'bXb.bXb', 'r..n..r', '.b.l.b.', 'n.hdh.n', 'bb.c.bb', '.l.n.l.' ] },
  { name: 'Lunes', time: '08:50', hp: 60, grow: 2, open: 2, boss: 1500, rows: [
    'b.....b', '.d...c.' ] }
];
const NAMES = ['NullPointerException', 'off by one', 'undefined is not a function', 'falta un ;', 'zona horaria', 'CSS en Safari', 'caché vieja', 'error 404', 'variable global', 'typo en producción', 'timeout', 'console.log olvidado', 'fecha en string', 'index fuera de rango', 'NaN', '[object Object]', 'CORS', 'funciona solo en local', 'encoding raro', 'tabs y espacios'];

const MODS = {
  duck:   { n: 'patitos', d: 'Se unen 3 patitos de goma más.', max: 9 },
  coffee: { n: 'cafe-doble', d: 'Tito pega con 2 puntos más.', max: 6 },
  fork:   { n: 'fork', d: 'Un segundo Tito sale en espejo.', max: 1 },
  trycat: { n: 'try-catch', d: 'Las primeras 3 caídas de cada tiro rebotan.', max: 4 },
  log:    { n: 'console-log', d: 'Ves un rebote más al apuntar.', max: 2 },
  regex:  { n: 'regex', d: 'Los patitos atraviesan 2 bugs. Nadie sabe por qué.', max: 3 },
  rmrf:   { n: 'rm-rf', d: 'Cada bug que arreglas explota y daña a sus vecinos.', max: 4 },
  cron:   { n: 'cron', d: 'Después de cada tiro, un rayo golpea a un bug al azar.', max: 4 },
  revert: { n: 'revert-extra', d: 'Un git revert más en cada tiro.', max: 2 },
  so:     { n: 'stack-overflow', d: 'Uno de cada 5 golpes pega triple. Código copiado.', max: 3 },
  sleep:  { n: 'set-timeout', d: 'Cada 4 turnos los bugs se quedan quietos.', max: 1 },
  local:  { n: 'en-mi-maquina', d: 'Cada día, el primer bug que llega no hace daño.', max: 1 },
  backup: { n: 'backup', d: 'Revive un servidor de producción.', max: 9 }
};

function rngFrom(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

class Sim {
  constructor(seed) {
    this.rng = rngFrom(seed || (Math.random() * 1e9) | 0);
    this.events = [];
    this.s = { day: 0, turn: 0, endless: false, rowI: 0, tx: 0, ducks: 2, mods: {}, servers: [1, 1, 1], xp: 0, need: 5, level: 0,
      bugs: [], id: 1, fixed: 0, best: 0, launches: 0, shield: 0, phase: 'aim', picks: null, seen: {}, boss: 0 };
    this.bodies = []; this.queue = []; this.t = 0; this.combo = 0; this.reverts = 0; this.wait = 0;
  }
  emit(type, o) { this.events.push(Object.assign({ type }, o)); }
  mod(k) { return this.s.mods[k] || 0; }
  pick(a) { return a[Math.floor(this.rng() * a.length)]; }
  dayInfo() {
    if (!this.s.endless) return DAYS[this.s.day];
    return { name: 'Guardia', time: 'turno ' + (this.s.turn + 1), hp: 34 + this.s.turn * 3.2, grow: 0, open: 4, rows: null };
  }

  // ---------- días y filas ----------
  startDay(i, endless) {
    const s = this.s; s.day = i; s.endless = !!endless; s.turn = 0; s.rowI = 0; s.bugs = []; s.phase = 'aim'; s.boss = 0; s.picks = null;
    s.shield = this.mod('local') ? 1 : 0; this.bodies = []; this.queue = [];
    const d = this.dayInfo();
    if (d.boss) { this.addBoss(d.boss); for (let k = 0; k < d.open; k++) this.spawnRow(k); }
    else for (let k = d.open - 1; k >= 0; k--) this.spawnRow(k + 1);
    this.emit('day', { i, endless: s.endless });
  }
  rowPattern() {
    const s = this.s, d = this.dayInfo();
    if (d.rows) return s.rowI < d.rows.length ? d.rows[s.rowI] : null;
    // guardia infinita: filas al azar, cada vez más densas
    const p = Math.min(.68, .4 + s.turn * .006), bag = 'bbbbbrrhhlnnX', out = [];
    for (let c = 0; c < COLS; c++) out.push(this.rng() < p ? this.pick(bag) : '.');
    if (this.rng() < .5) out[Math.floor(this.rng() * COLS)] = this.rng() < .65 ? 'd' : 'c';
    return out.join('');
  }
  spawnRow(r) {
    const s = this.s, d = this.dayInfo(), p = this.rowPattern();
    if (!p) return false;
    const base = d.hp + d.grow * s.rowI;
    s.rowI++;
    for (let c = 0; c < COLS; c++) { const k = p[c]; if (k !== '.' && !this.at(c, r)) this.add(k, c, r, base); }
    return true;
  }
  add(k, c, r, base) {
    const s = this.s, f = { b: 1, r: .7, h: .9, l: .7, n: .8, m: 1.6 }[k] || 0;
    const hp = k === 'X' || k === 'd' || k === 'c' ? 0 : Math.max(1, Math.round(base * f * (.8 + this.rng() * .45)));
    const b = { id: s.id++, k, c, r, hp, max: hp, ghost: false, w: 1, h: 1, name: this.pick(NAMES) };
    if (k === 'h') b.ghost = (c + r) % 2 === 0;
    s.bugs.push(b); this.emit('spawn', { b });
    if (!s.seen[k] && 'rhlnXdc'.includes(k)) { s.seen[k] = 1; this.emit('meet', { b, k }); }
    return b;
  }
  addBoss(hp) {
    const s = this.s, b = { id: s.id++, k: 'M', c: 2, r: 1, hp, max: hp, w: 3, h: 2, ghost: false, name: 'El Monolito' };
    s.bugs.push(b); s.boss = b.id; this.emit('spawn', { b });
  }
  at(c, r, not) { return this.s.bugs.find(b => b !== not && b.k !== 'x' && c >= b.c && c < b.c + b.w && r >= b.r && r < b.r + b.h); }
  foes() { return this.s.bugs.filter(b => !'Xdc'.includes(b.k)); }

  // ---------- lanzar ----------
  launch(dx, dz) {
    const s = this.s; if (s.phase !== 'aim') return false;
    const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n;
    s.phase = 'fly'; s.launches++; this.combo = 0; this.t = 0; this.power = 1; this.reverts = 1 + this.mod('revert'); this.nets = 3 * this.mod('trycat');
    this.landed = null; this.queue = [{ t: 0, tito: true, dx, dz }];
    if (this.mod('fork')) this.queue.push({ t: .06, tito: true, fork: true, dx: -dx, dz });
    for (let i = 0; i < s.ducks; i++) this.queue.push({ t: .09 + i * .075, dx, dz });
    this.x0 = s.tx; this.emit('launch', { dx, dz });
    return true;
  }
  revert() {
    if (this.s.phase !== 'fly' || this.reverts <= 0 || !this.bodies.length) return false;
    this.reverts--;
    for (const b of this.bodies) { b.vz = -Math.max(Math.abs(b.vz), SPEED * .5); const n = SPEED / Math.hypot(b.vx, b.vz); b.vx *= n; b.vz *= n; b.t = 0; }
    this.emit('revert', {}); return true;
  }
  step(dt) {
    const s = this.s;
    if (s.phase === 'enemy') { this.wait -= dt; if (this.wait <= 0) this.afterEnemy(); return; }
    if (s.phase !== 'fly') return;
    this.t += dt;
    while (this.queue.length && this.queue[0].t <= this.t) {
      const q = this.queue.shift(), sp = SPEED;
      const b = { id: s.id++, tito: !!q.tito, fork: !!q.fork, x: this.x0, z: LINE, vx: q.dx * sp, vz: q.dz * sp, r: q.tito ? R_TITO : R_DUCK, t: 0, last: 0, pierce: q.tito ? 0 : 2 * this.mod('regex'), hitT: 0, spin: 0 };
      this.bodies.push(b); this.emit('body', { b });
    }
    const steps = Math.max(1, Math.ceil(SPEED * 1.6 * dt / .09)), h = dt / steps;
    for (let i = this.bodies.length - 1; i >= 0; i--) {
      const b = this.bodies[i];
      for (let k = 0; k < steps; k++) if (this.move(b, h)) { this.bodies.splice(i, 1); break; }
    }
    if (!this.bodies.length && !this.queue.length) this.endTurn();
  }
  move(b, h) {
    b.t += h;
    // si un tiro se alarga, acelera y cae un poco: nunca hay que esperar
    const k = b.t > 3 ? 1.5 : 1;
    if (b.t > 4) { b.vz += (b.t - 4) * 5 * h; }
    const n = Math.hypot(b.vx, b.vz) || 1; if (Math.abs(n - SPEED) > .01) { b.vx *= SPEED / n; b.vz *= SPEED / n; }
    if (Math.abs(b.vz) < SPEED * .14) { b.vz = (b.vz < 0 ? -1 : 1) * SPEED * .16; }
    b.x += b.vx * h * k; b.z += b.vz * h * k;
    const wx = WALL_X - b.r;
    if (b.x < -wx) { b.x = -wx; b.vx = Math.abs(b.vx); b.last = 0; this.emit('wall', { b }); }
    if (b.x > wx) { b.x = wx; b.vx = -Math.abs(b.vx); b.last = 0; this.emit('wall', { b }); }
    if (b.z < WALL_TOP + b.r) { b.z = WALL_TOP + b.r; b.vz = Math.abs(b.vz); b.last = 0; this.emit('wall', { b }); }
    if (b.z > LINE && b.vz > 0) {
      if (this.nets > 0) { this.nets--; b.z = LINE; b.vz = -Math.abs(b.vz); b.last = 0; b.t = Math.min(b.t, 2); this.emit('net', { b }); return false; }
      if (b.tito && !b.fork) { this.s.tx = Math.max(-3, Math.min(3, b.x)); }
      this.emit('fall', { b }); return true;
    }
    for (const g of this.s.bugs) {
      if (g.ghost || g.dead) continue;
      let nx, nz, pen;
      const pickup = g.k === 'd' || g.k === 'c';
      if (g.w > 1 || g.k === 'X' || g.k === 'm') {
        const hw = g.w / 2 - .06, hh = g.h / 2 - .06, gx = X(g.c) + (g.w - 1) / 2, gz = Z(g.r) + (g.h - 1) / 2;
        const qx = Math.max(gx - hw, Math.min(gx + hw, b.x)), qz = Math.max(gz - hh, Math.min(gz + hh, b.z));
        let dx = b.x - qx, dz = b.z - qz, d = Math.hypot(dx, dz);
        if (d > b.r) continue;
        if (d < 1e-5) { const px = hw - Math.abs(b.x - gx), pz = hh - Math.abs(b.z - gz); if (px < pz) { nx = Math.sign(b.x - gx) || 1; nz = 0; pen = px + b.r; } else { nx = 0; nz = Math.sign(b.z - gz) || 1; pen = pz + b.r; } }
        else { nx = dx / d; nz = dz / d; pen = b.r - d; }
      } else {
        const rr = pickup ? .5 : .43, dx = b.x - X(g.c), dz = b.z - Z(g.r), d = Math.hypot(dx, dz) || 1e-5;
        if (d > b.r + rr) { if (b.through === g.id) b.through = 0; continue; }
        nx = dx / d; nz = dz / d; pen = b.r + rr - d;
      }
      if (pickup) { this.take(g); continue; }
      if (b.through === g.id) continue;
      if (g.k !== 'X' && b.pierce > 0) { b.pierce--; b.through = g.id; this.strike(g, b, nx, nz); continue; }
      const vn = b.vx * nx + b.vz * nz;
      b.x += nx * (pen + .001); b.z += nz * (pen + .001);
      if (vn < 0) { b.vx -= 2 * vn * nx; b.vz -= 2 * vn * nz; this.strike(g, b, nx, nz); }
    }
    return false;
  }
  take(g) {
    if (g.dead) return; g.dead = true; this.s.bugs = this.s.bugs.filter(b => b !== g);
    if (g.k === 'd') { this.s.ducks++; } else { this.power = 2; }
    this.emit('take', { b: g });
  }
  strike(g, b, nx, nz) {
    if (g.k === 'X') { this.emit('clank', { b: g, body: b, nx, nz }); return; }
    let dmg = b.tito ? (2 + 2 * this.mod('coffee')) * this.power : 1, crit = false;
    if (this.mod('so') && this.rng() < .2 * this.mod('so')) { dmg *= 3; crit = true; }
    this.combo++; if (this.combo > this.s.best) this.s.best = this.combo;
    this.hurt(g, dmg, { body: b, nx, nz, crit });
  }
  hurt(g, dmg, o) {
    if (g.dead) return;
    g.hp -= dmg; this.emit('hit', Object.assign({ b: g, dmg, combo: this.combo }, o));
    if (g.k === 'M' && g.hp <= g.max * .5) return this.split(g);
    if (g.hp <= 0) this.kill(g);
  }
  kill(g) {
    const s = this.s; g.dead = true; s.bugs = s.bugs.filter(b => b !== g); s.fixed++; s.xp++;
    this.emit('kill', { b: g, combo: this.combo, last: !this.foes().length && !this.moreRows() });
    if (g.k === 'n') this.add('b', g.c, g.r, Math.max(1, g.max * .5));
    const lv = this.mod('rmrf');
    if (lv) { this.emit('boom', { b: g }); for (const o of s.bugs.slice()) if (!'Xdc'.includes(o.k) && !o.ghost && o.c + o.w > g.c - 1 && o.c <= g.c + 1 && o.r + o.h > g.r - 1 && o.r <= g.r + 1 && o.id < s.id - 0) this.hurt(o, Math.max(1, Math.round(g.max * .16 * lv)), { boom: true }); }
  }
  split(g) {
    // el monolito se convierte en microservicios (que es peor)
    const s = this.s, hp = g.hp; g.dead = true; s.bugs = s.bugs.filter(b => b !== g); s.boss = 0;
    this.emit('split', { b: g });
    let n = 0; const cells = [];
    for (let r = g.r; r < g.r + g.h; r++) for (let c = g.c; c < g.c + g.w; c++) cells.push([c, r]);
    for (const [c, r] of cells) if (!this.at(c, r)) { const m = this.add('m', c, r, 1); m.hp = m.max = Math.max(4, Math.round(hp / cells.length * .75)); n++; }
  }
  moreRows() { const d = this.dayInfo(); return d.rows ? this.s.rowI < d.rows.length : true; }

  // ---------- turno de los bugs ----------
  endTurn() {
    const s = this.s; s.phase = 'enemy'; this.wait = .5;
    this.emit('turnend', { combo: this.combo });
    const cr = this.mod('cron');
    for (let i = 0; i < cr; i++) { const f = this.foes(); if (f.length) { const g = this.pick(f); this.emit('zap', { b: g }); this.hurt(g, Math.max(3, Math.round(g.max * .4)), { zap: true }); this.wait = .75; } }
    if (!this.foes().length && !this.moreRows()) return;
    s.turn++;
    const still = this.mod('sleep') && s.turn % 4 === 0;
    if (still) { this.emit('sleep', {}); return; }
    const order = s.bugs.slice().sort((a, b) => (b.r + b.h) - (a.r + a.h));
    for (const g of order) {
      if (g.k === 'M' && s.turn % 2) continue;
      let steps = g.k === 'r' ? 2 : 1, from = g.r;
      while (steps-- > 0) { let free = true; for (let c = g.c; c < g.c + g.w; c++) if (this.at(c, g.r + g.h, g)) free = false; if (!free) break; g.r++; if (g.r + g.h > ROWS) break; }
      if (g.r !== from) this.emit('move', { b: g, from });
      if (g.k === 'h') { g.ghost = !g.ghost; this.emit('ghost', { b: g }); }
      if (g.k === 'l') { g.hp += Math.max(1, Math.round(g.max * .25)); this.emit('grow', { b: g }); }
      if (g.r + g.h > ROWS) this.reach(g);
    }
    if (s.boss) { const cs = [0, 1, 5, 6]; for (let i = 0; i < 2; i++) { const c = cs.splice(Math.floor(this.rng() * cs.length), 1)[0]; if (!this.at(c, 0)) this.add(this.rng() < .14 ? 'd' : this.pick('bbrhn'), c, 0, 44 + s.turn * 3); } }
    else this.spawnRow(0);
    if (!this.foes().length && this.moreRows()) this.spawnRow(1);
  }
  reach(g) {
    const s = this.s; g.dead = true; s.bugs = s.bugs.filter(b => b !== g);
    if ('Xdc'.includes(g.k)) { this.emit('gone', { b: g }); return; }
    if (s.shield) { s.shield = 0; this.emit('blocked', { b: g }); return; }
    const alive = s.servers.map((v, i) => v ? i : -1).filter(i => i >= 0);
    const want = (g.c + g.w / 2) / COLS * 3 - .5;
    const n = g.k === 'M' ? 3 : 1;
    for (let k = 0; k < n && alive.length; k++) { alive.sort((a, b) => Math.abs(a - want) - Math.abs(b - want)); const i = alive.shift(); s.servers[i] = 0; this.emit('crash', { b: g, i }); }
    this.wait = 1.1;
  }
  afterEnemy() {
    const s = this.s;
    if (!s.servers.some(Boolean)) { s.phase = 'lost'; this.emit('lost', {}); return; }
    if (s.xp >= s.need) { s.xp -= s.need; s.level++; s.need = Math.round(5 + s.level * 2.2); s.picks = this.offer(); s.phase = 'pick'; this.emit('pick', {}); return; }
    this.resume();
  }
  resume() {
    const s = this.s;
    if (!this.foes().length && !this.moreRows()) { s.phase = 'won'; this.emit('won', {}); }
    else { s.phase = 'aim'; this.emit('ready', {}); }
  }
  offer() {
    const s = this.s, pool = Object.keys(MODS).filter(k => k === 'backup' ? s.servers.some(v => !v) : this.mod(k) < MODS[k].max);
    const out = []; if (s.level === 1) out.push('duck');
    while (out.length < 3 && pool.length) { const k = pool.splice(Math.floor(this.rng() * pool.length), 1)[0]; if (!out.includes(k)) out.push(k); }
    return out;
  }
  choose(k) {
    const s = this.s; if (s.phase !== 'pick') return;
    s.mods[k] = this.mod(k) + 1; s.picks = null;
    if (k === 'duck') s.ducks += 3;
    if (k === 'local') s.shield = 1;
    if (k === 'backup') { const i = s.servers.indexOf(0); if (i >= 0) { s.servers[i] = 1; this.emit('revive', { i }); } }
    this.emit('chosen', { k }); this.resume();
  }

  // ---------- línea de puntería ----------
  preview(dx, dz) {
    const n = Math.hypot(dx, dz) || 1, st = .06; let vx = dx / n, vz = dz / n, x = this.s.tx, z = LINE, left = 1 + this.mod('log'), pts = [[x, z]], len = 0;
    const r = R_TITO, max = 11 + 6 * this.mod('log');
    while (len < max) {
      x += vx * st; z += vz * st; len += st; let hit = null;
      if (Math.abs(x) > WALL_X - r) { x = Math.sign(x) * (WALL_X - r); hit = [-Math.sign(x), 0]; }
      else if (z < WALL_TOP + r) hit = [0, 1];
      else for (const g of this.s.bugs) {
        if (g.ghost || g.k === 'd' || g.k === 'c') continue;
        if (g.w > 1 || g.k === 'X' || g.k === 'm') {
          const hw = g.w / 2 - .06, hh = g.h / 2 - .06, gx = X(g.c) + (g.w - 1) / 2, gz = Z(g.r) + (g.h - 1) / 2;
          const ddx = x - Math.max(gx - hw, Math.min(gx + hw, x)), ddz = z - Math.max(gz - hh, Math.min(gz + hh, z)), d = Math.hypot(ddx, ddz);
          if (d < r) { hit = d > 1e-5 ? [ddx / d, ddz / d, g] : [0, 1, g]; break; }
        } else { const ddx = x - X(g.c), ddz = z - Z(g.r), d = Math.hypot(ddx, ddz); if (d < r + .43) { hit = [ddx / d, ddz / d, g]; break; } }
      }
      if (hit) {
        pts.push([x, z, hit[2] || null]); if (left-- <= 0) return pts;
        const vn = vx * hit[0] + vz * hit[1]; if (vn < 0) { vx -= 2 * vn * hit[0]; vz -= 2 * vn * hit[1]; } x += hit[0] * .02; z += hit[1] * .02;
      }
      if (z > LINE) break;
    }
    pts.push([x, z, null]); return pts;
  }
  save() { return JSON.parse(JSON.stringify(this.s)); }
  load(o) { this.s = JSON.parse(JSON.stringify(o)); this.bodies = []; this.queue = []; this.events = []; }
}
root.TITO = Object.assign(root.TITO || {}, { Sim, DAYS, MODS, COLS, ROWS, X, Z, WALL_X, WALL_TOP, LINE, SPEED, R_TITO, R_DUCK });
if (typeof module !== 'undefined') module.exports = root.TITO;
})(typeof window !== 'undefined' ? window : globalThis);
