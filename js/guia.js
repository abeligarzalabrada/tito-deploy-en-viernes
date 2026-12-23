// Lecciones: acercan la cámara a algo nuevo y muestran con una animación corta, que se repite, qué hace.
// No tocan la partida: solo cambian cómo se dibuja mientras la explicación está abierta.
(function (root) {
'use strict';
const T = root.TITO, { clamp, lerp } = T.util, { geo } = T.models, LOOP = 3.4;
const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

class Lesson {
  constructor(w, k, b, words) {
    this.w = w; this.k = k; this.b = b; this.v = b ? w.views.get(b.id) : null; this.words = words; this.t = 0; this.n = -1; this.cells = []; this.reset();
    if (k === 'g') { this.extra = new THREE.Mesh(geo(w.id, 'b', w.pal.bug), w.vmat()); this.extra.castShadow = true; w.scene.add(this.extra); }
  }
  reset() { this.dx = this.dy = this.dz = 0; this.s = 1; this.ghost = this.hp = null; this.hide = false; this.hurt = -1; this.label = ''; this.ball = null; this.done = {}; if (this.v) this.v.m.geometry = this.w.bugGeo(this.b); }
  at() { // qué mira la cámara y cuánto se acerca
    const { k, v, w } = this, near = clamp(w.W * .3 / w.unit, 1.5, 3);
    if (k === 'g') return { x: 0, y: .4, z: 5.9, Z: 1.12 }; if (k === 'M') return { x: v.x, y: .6, z: v.z + .3, Z: 1.45 };
    return { x: v.x, y: .35, z: v.z + (k === 'r' ? 1.1 : .5), Z: k === 'r' ? near * .74 : near * .88 };
  }
  once(id, f) { if (!this.done[id]) { this.done[id] = 1; f(); } }
  fly(t, a, b, x0, z0, x1, z1) { if (t >= a && t <= b) { const u = seg(t, a, b); this.ball = { x: lerp(x0, x1, u), z: lerp(z0, z1, u), s: 1 }; } }
  hitFx(nz) { const { w, v, b } = this; w.hitBug(b, .2, nz || 1, true); w.burst(v.x, .5, v.z + .4, w.pal.bug, 6, 3); }
  bounce(t, a, hit) { // Tito llega, golpea en el segundo a y se va
    const { x, z } = this.v; this.fly(t, a - .55, a, x - 1.5, z + 2.6, x - .28, z + .72); this.fly(t, a, a + .6, x - .28, z + .72, x + .9, z + 3); if (t >= a) this.once('hit' + a, hit);
  }
  step(dt) {
    this.t += dt; const n = Math.floor(this.t / LOOP), t = this.t - n * LOOP; if (n !== this.n) { this.n = n; this.reset(); } this.ball = null;
    const { k, v, w, b, words } = this;
    if (k === 'b') { const h = Math.ceil(b.hp); this.hp = t < .95 ? h : Math.max(0, h - 2); if (h <= 2 && t >= .95) this.hide = true; this.bounce(t, .95, () => { this.hitFx(); if (h <= 2) w.burst(v.x, .4, v.z, w.pal.bug, 12, 5); }); this.label = t >= .95 ? '−2' : ''; }
    else if (k === 'g') {
      const e = this.extra, a = ease(seg(t, .3, .75)), c = ease(seg(t, 1, 1.45)), hop = Math.sin(seg(t, .3, .75) * Math.PI) + Math.sin(seg(t, 1, 1.45) * Math.PI); e.visible = t < 1.45; e.position.set(-2.3, hop * .45, 3.3 + a + c * 1.6); e.scale.setScalar(1.1);
      if (t >= 1.45) { this.hurt = 0; this.once('g', () => { w.guards[0].hop = 1; w.burst(-2.3, .6, 6.1, '#FF6B57', 16, 5); w.ring(-2.3, 6.2, 2, '#FF6B57', .5); }); }
    }
    else if (k === 'r') { const a = ease(seg(t, .5, .85)), c = ease(seg(t, 1.25, 1.6)); this.dz = t > 3 ? 2 * (1 - ease(seg(t, 3, 3.3))) : a + c; this.dy = (Math.sin(seg(t, .5, .85) * Math.PI) + Math.sin(seg(t, 1.25, 1.6) * Math.PI)) * .4; this.cells = [[b.c, b.r + 1, '1', t > .8], [b.c, b.r + 2, '2', t > 1.55]]; }
    else if (k === 'h') {
      const off = t >= 1.7; this.ghost = off; this.label = off ? words.off : words.on;
      if (!off) this.bounce(t, .95, () => this.hitFx()); else this.fly(t, 2.05, 2.95, v.x - 1.1, v.z + 2.6, v.x + .7, v.z - 2);
    }
    else if (k === 'l') { const i = t < .8 ? 0 : t < 1.6 ? 1 : 2, u = i ? ease(seg(t, .8 * i, .8 * i + .25)) : 1; this.s = lerp([1, 1, 1.17][i], [1, 1.17, 1.36][i], u); this.hp = b.hp + i * Math.max(1, Math.round(b.max * .25)); this.once('l' + i, () => { if (i) { v.sv = -5; w.ring(v.x, v.z, 1.1, '#fff', .4); } }); this.label = i ? '+' + i * Math.max(1, Math.round(b.max * .25)) : ''; }
    else if (k === 'n') { const c = t >= .95; this.hp = c ? Math.max(1, Math.round(b.max * .5)) : b.hp; this.bounce(t, .95, () => { this.hitFx(); w.burst(v.x, .4, v.z, w.pal.bug, 14, 6); v.m.geometry = geo(w.id, 's', w.pal.bug); v.sv = -7; }); }
    else if (k === 'X') { this.bounce(t, .95, () => { w.hitBug(b, .2, 1); w.ring(v.x, v.z + .4, .9, '#fff', .35); }); if (t >= .95 && t < 2.2) this.label = words.solid; }
    else if (k === 'd' || k === 'c') {
      const hit = 1; this.fly(t, .4, hit, v.x - .9, v.z + 2.4, v.x, v.z + .1); this.fly(t, hit, hit + .7, v.x, v.z + .1, v.x + 1, v.z - 2.2);
      if (t >= hit) { this.once('take', () => { w.ring(v.x, v.z, 1.1, '#FFE27A'); w.burst(v.x, .4, v.z, k === 'd' ? w.th.burst : w.th.drink, 9, 4); }); this.label = k === 'd' ? words.ally : words.twice; if (k === 'c') { this.s = .001; if (this.ball) { this.ball.s = 1.5; this.ball.hot = 1; } } else { const u = seg(t, hit, hit + 1); this.dy = Math.sin(u * Math.PI) * 1; this.dz = u * 1.5; this.dx = -u * .2; } }
    }
    else if (k === 'M') { const u = seg(t, .4, 1); this.dy = Math.sin(u * Math.PI) * .55; if (u >= 1) this.once('M', () => { v.sv = -5; w.ring(v.x, v.z, 2.8, '#fff', .5); if (!w.calm) w.shake = Math.max(w.shake, .4); }); }
    const q = w.tito2, B = this.ball; q.visible = !!B; if (B) { q.mesh.material.map = w.titoTex(B.hot ? 'joy' : 'ball', 0); q.position.set(B.x, .75, B.z); q.mesh.rotation.z = -this.t * 11; q.mesh.position.y = 0; q.mesh.scale.setScalar(.8 * B.s); }
  }
  end() { this.reset(); this.w.tito2.visible = false; if (this.extra) { this.w.scene.remove(this.extra); this.extra.material.dispose(); this.extra = null; } }
}
T.Lesson = Lesson;
})(window);
