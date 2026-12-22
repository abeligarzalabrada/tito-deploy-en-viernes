// Escena 3D: la cancha, los bugs, Tito (plano, en 2D) y las partículas.
(function (root) {
'use strict';
const T = root.TITO, { X, Z, LINE, WALL_X, WALL_TOP } = T, { geo, merge, rbox, M, S0, CY } = T.models, INK = '#23193A';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt)), rand = (a, b) => a + Math.random() * (b - a);
// navegadores algo viejos no traen roundRect
const CP = root.CanvasRenderingContext2D && root.CanvasRenderingContext2D.prototype;
if (CP && !CP.roundRect) CP.roundRect = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
// Un color dominante por día
const PAL = [
  { floor: '#FF8F66', alt: '#FF9A72', rail: '#E8694A', out: '#F27F58', bug: '#5A2C8C', num: '#ffffff', paint: '#ffffff', sun: '#FFF0DC', amb: .62, dir: .62 },
  { floor: '#33479E', alt: '#3A4FA9', rail: '#24337C', out: '#2B3C8B', bug: '#FF6B57', num: '#ffffff', paint: '#9FB2FF', sun: '#DCE4FF', amb: .66, dir: .5 },
  { floor: '#6A44A8', alt: '#734CB2', rail: '#4C2D80', out: '#5B3896', bug: '#FF9F43', num: '#23193A', paint: '#D3B8FF', sun: '#F0E2FF', amb: .66, dir: .5 },
  { floor: '#4FB3D6', alt: '#5CBCDD', rail: '#2C86AB', out: '#419FC2', bug: '#E8433F', num: '#ffffff', paint: '#ffffff', sun: '#FFFFFF', amb: .64, dir: .6 },
  { floor: '#F2647C', alt: '#F56F86', rail: '#C73F5C', out: '#E3566F', bug: '#2F2459', num: '#ffffff', paint: '#ffffff', sun: '#FFEBDD', amb: .62, dir: .62 }
];
class World {
  constructor(canvas, opts) {
    this.R = new THREE.WebGLRenderer(Object.assign({ canvas, antialias: true, powerPreference: 'high-performance' }, opts || {}));
    THREE.ColorManagement.legacyMode = false; this.R.outputEncoding = THREE.sRGBEncoding; this.R.shadowMap.enabled = true; this.R.shadowMap.type = THREE.PCFSoftShadowMap;
    const s = this.scene = new THREE.Scene(); s.background = new THREE.Color('#F27F58');
    this.cam = new THREE.PerspectiveCamera(26, 1, 1, 90); this.shake = 0; this.kick = 0; this.t = 0;
    this.hemi = new THREE.HemisphereLight('#ffffff', '#cbb8d8', .62); s.add(this.hemi);
    const d = this.sun = new THREE.DirectionalLight('#fff', .62); d.position.set(-5, 13, 3.5); d.target.position.set(0, 0, -.6); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.radius = 3; d.shadow.bias = -.0012; d.shadow.normalBias = .02;
    Object.assign(d.shadow.camera, { left: -6, right: 6, top: 8.6, bottom: -8.6, near: 2, far: 26 }); s.add(d, d.target);
    this.mat = c => new THREE.MeshLambertMaterial({ color: c || '#fff' });
    this.vmat = () => new THREE.MeshLambertMaterial({ vertexColors: true });
    this.mFloor = new THREE.MeshLambertMaterial({ color: '#fff' }); this.mRail = this.mat(); this.mOut = this.mat();
    this.build(); this.views = new Map(); this.bodies = new Map(); this.fx();
  }
  add(g, m, x, y, z, cast) { const o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = cast !== false; o.receiveShadow = true; this.scene.add(o); return o; }
  build() {
    const cc = document.createElement('canvas'); cc.width = 7 * 16; cc.height = 13 * 16; this.floorC = cc; this.floorT = new THREE.CanvasTexture(cc); this.floorT.encoding = THREE.sRGBEncoding; this.floorT.magFilter = THREE.NearestFilter; this.floorT.minFilter = THREE.LinearFilter; this.floorT.generateMipmaps = false;
    const f = this.add(new THREE.PlaneGeometry(7, 13), this.mFloor, 0, 0, -.1, false); f.rotation.x = -Math.PI / 2; this.mFloor.map = this.floorT;
    const o = this.add(new THREE.PlaneGeometry(80, 80), this.mOut, 0, -.02, 0, false); o.rotation.x = -Math.PI / 2;
    for (const s of [-1, 1]) this.add(rbox(.34, .42, 13.4, .12), this.mRail, s * (WALL_X + .18), 0, -.1);
    this.wall = this.add(rbox(7.7, 1.0, .42, .14), this.mRail, 0, 0, WALL_TOP - .24);
    // letrero en la pared
    const sc = this.signC = document.createElement('canvas'); sc.width = 640; sc.height = 150; this.signT = new THREE.CanvasTexture(sc); this.signT.encoding = THREE.sRGBEncoding;
    this.sign = new THREE.Group(); this.sign.position.set(0, 1.42, WALL_TOP - .3); this.sign.rotation.x = -.62; this.scene.add(this.sign);
    const sb = new THREE.Mesh(rbox(3.9, .12, .98, .12, .03), this.mat('#FFFFFF')); sb.rotation.x = Math.PI / 2; sb.position.z = -.1; sb.castShadow = true; this.sign.add(sb);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.7, .867), new THREE.MeshBasicMaterial({ map: this.signT })); sp.position.z = .03; this.sign.add(sp);
    // letras pintadas en el piso
    const pc = this.paintC = document.createElement('canvas'); pc.width = pc.height = 768; this.paintT = new THREE.CanvasTexture(pc); this.paintM = new THREE.MeshBasicMaterial({ map: this.paintT, transparent: true, depthWrite: false, opacity: 0 });
    this.paint = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.8), this.paintM); this.paint.rotation.x = -Math.PI / 2; this.paint.position.set(0, .012, -1.2); this.paint.renderOrder = 1; this.scene.add(this.paint); this.paintTo = 0;
    // producción: tres servidores
    this.servers = [0, 1, 2].map(i => {
      const g = new THREE.Group(); g.position.set((i - 1) * 2.3, 0, 6.35); this.scene.add(g);
      const m = new THREE.Mesh(rbox(2.1, .62, .98, .16), this.mat('#F6F3FB')); m.castShadow = m.receiveShadow = true; g.add(m);
      const c = document.createElement('canvas'); c.width = 384; c.height = 160; const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.8, .75), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p.rotation.x = -Math.PI / 2; p.position.y = .632; g.add(p);
      return { g, m, c, t, on: null, hop: 0, face: '' };
    });
    // cable elástico que lanza a Tito
    this.cable = [0, 1].map(() => this.add(CY, this.mat('#ffffff'), 0, .3, LINE)); this.cz = 0; this.cv = 0;
    for (const s of [-1, 1]) this.add(merge([[CY, '#ffffff', M(0, .3, 0, .13, .6, .13)], [S0, '#F4604A', M(0, .62, 0, .16)]]), this.vmat(), s * (WALL_X + .1), 0, LINE + .32);
    // Tito
    this.tex = {}; this.tito = this.paper(1.62, 1.81, .5); this.tito2 = this.paper(1.3, 1.3, 0); this.tito2.visible = false;
    this.tv = { x: 0, z: LINE, y: 0, sq: 1, sv: 0, pose: 'idle', rot: 0, spin: 0, scale: 1, hop: 0 };
    // patitos
    this.ducks = new THREE.InstancedMesh(geo('d'), this.vmat(), 48); this.ducks.castShadow = true; this.ducks.frustumCulled = false; this.scene.add(this.ducks); this.flock = []; this.dm = new THREE.Object3D();
    // botón rojo de la portada
    const b = this.btn = new THREE.Group(); b.add(new THREE.Mesh(merge([[rbox(2.0, .34, 2.0, .3), '#FFFFFF', M()], [CY, INK, M(0, .36, 0, .8, .06, .8)]]), this.vmat())); this.btnCap = new THREE.Mesh(merge([[CY, '#E32B3A', M(0, .16, 0, .68, .32, .68)], [T.models.S, '#F0404C', M(0, .3, 0, .68, .16, .68)]]), this.vmat()); this.btnCap.position.y = .36; b.add(this.btnCap); b.traverse(o => { o.castShadow = o.receiveShadow = true; }); this.scene.add(b); b.visible = false;
    // línea de puntería
    const dg = new THREE.CircleGeometry(1, 14); dg.rotateX(-Math.PI / 2); this.dots = new THREE.InstancedMesh(dg, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .95, depthWrite: false }), 60); this.dots.frustumCulled = false; this.dots.renderOrder = 3; this.scene.add(this.dots); this.dots.count = 0;
    const rg = new THREE.RingGeometry(.86, 1, 36); rg.rotateX(-Math.PI / 2); this.aimRing = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); this.aimRing.renderOrder = 3; this.aimRing.visible = false; this.scene.add(this.aimRing); this.ringG = rg;
  }
  paper(w, h, pivot) { // figura de papel que mira a la cámara
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ transparent: false, alphaTest: .5, side: THREE.DoubleSide })); m.position.y = h * pivot - .04; m.castShadow = true; g.add(m); g.mesh = m; g.rotation.x = -.72; this.scene.add(g); return g;
  }
  titoTex(pose, v) { const k = pose + v; if (!this.tex[k]) { const t = new THREE.CanvasTexture(T.art.tito(pose, v)); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; this.tex[k] = t; } return this.tex[k]; }
  fx() {
    const n = this.pn = 170; this.pm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: '#fff' }), n); this.pm.frustumCulled = false; this.pm.castShadow = false; this.scene.add(this.pm);
    this.ps = Array.from({ length: n }, () => ({ life: 0 })); this.pi = 0; const c = new THREE.Color('#fff'); for (let i = 0; i < n; i++) this.pm.setColorAt(i, c);
    this.rings = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(this.ringG, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = 2; this.scene.add(m); return { m, t: 1, d: 1 }; }); this.ri = 0;
    this.trailN = 16; const g = this.trailG = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.trailN * 6), 3)); const ix = []; for (let i = 0; i < this.trailN - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    this.trail = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false })); this.trail.frustumCulled = false; this.trail.renderOrder = 2; this.scene.add(this.trail); this.tp = [];
    this.bolt = new THREE.Mesh(CY, new THREE.MeshBasicMaterial({ color: '#fff' })); this.bolt.visible = false; this.scene.add(this.bolt); this.boltT = 0;
  }
  burst(x, y, z, color, n, sp) { const c = new THREE.Color(color); for (let i = 0; i < n; i++) { const p = this.ps[this.pi], a = Math.random() * 6.28, s = rand(.4, 1) * (sp || 5); Object.assign(p, { life: rand(.35, .75), t: 0, x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: rand(2, 6), r: rand(0, 6), s: rand(.07, .17) }); this.pm.setColorAt(this.pi, c); this.pi = (this.pi + 1) % this.pn; } this.pm.instanceColor.needsUpdate = true; }
  ring(x, z, r, color, d) { const k = this.rings[this.ri]; this.ri = (this.ri + 1) % this.rings.length; k.t = 0; k.d = d || .4; k.r = r; k.m.position.set(x, .03, z); k.m.material.color.set(color || '#fff'); k.m.visible = true; }
  theme(i) {
    const p = this.pal = PAL[i % 5]; this.mRail.color.set(p.rail); this.mOut.color.set(p.out); this.scene.background.set(p.out); this.sun.color.set(p.sun); this.sun.intensity = p.dir; this.hemi.intensity = p.amb;
    const x = this.floorC.getContext('2d'); for (let r = 0; r < 13; r++) for (let c = 0; c < 7; c++) { x.fillStyle = r < 11 && (r + c) % 2 ? p.alt : p.floor; x.fillRect(c * 16, r * 16, 16, 16); } this.floorT.needsUpdate = true;
  }
  setSign(txt, num) {
    const x = this.signC.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 640, 150); x.fillStyle = INK; x.textBaseline = 'middle'; x.textAlign = 'left'; x.font = '700 48px Rubik, sans-serif'; const l = txt.split('\n'); l.forEach((s, i) => x.fillText(s, 190, 75 + (i - (l.length - 1) / 2) * 54));
    x.fillStyle = num === '0' ? '#E32B3A' : '#1C9C8C'; x.beginPath(); x.roundRect(14, 14, 150, 122, 22); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 92px Rubik, sans-serif'; x.fillText(num, 89, 82); this.signT.needsUpdate = true;
  }
  setPaint(a, b, op) { // texto grande en el piso
    const k = a + '|' + (b || ''); this.paintTo = op; if (k === this.pk) return; this.pk = k;
    const x = this.paintC.getContext('2d'); x.clearRect(0, 0, 768, 768); x.fillStyle = this.pal.paint; x.textAlign = 'center'; x.textBaseline = 'middle';
    let s = 420; x.font = `900 ${s}px Rubik, sans-serif`; const w = x.measureText(a).width; if (w > 720) { s *= 720 / w; x.font = `900 ${s}px Rubik, sans-serif`; } x.fillText(a, 384, b ? 330 : 400);
    if (b) { x.font = '700 104px Rubik, sans-serif'; x.fillText(b, 384, 330 + s * .5 + 70); } this.paintT.needsUpdate = true;
  }
  drawServer(i, face, bad) {
    const s = this.servers[i], k = face + bad; if (s.face === k) return; s.face = k; const x = s.c.getContext('2d'); x.clearRect(0, 0, 384, 160); x.fillStyle = bad ? '#4A3E63' : INK; x.beginPath(); x.roundRect(4, 4, 376, 152, 40); x.fill();
    x.strokeStyle = x.fillStyle = bad ? '#FF8B7A' : face === 'scared' ? '#FFD166' : '#7CF0C0'; x.lineWidth = 13; x.lineCap = 'round';
    const L = (...p) => { x.beginPath(); p.forEach((q, j) => j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.stroke(); };
    for (const c of [138, 246]) { if (bad) { L([c - 17, 44], [c + 17, 78]); L([c + 17, 44], [c - 17, 78]); } else { x.beginPath(); x.ellipse(c, 62, face === 'scared' ? 18 : 13, face === 'blink' ? 4 : face === 'scared' ? 22 : 19, 0, 0, 7); x.fill(); } }
    x.beginPath(); if (bad) { x.arc(192, 134, 22, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); } else if (face === 'scared') { x.ellipse(192, 112, 14, 16, 0, 0, 7); x.fill(); } else { x.arc(192, 88, 30, .35, Math.PI - .35); x.stroke(); }
    s.t.needsUpdate = true; s.m.material.color.set(bad ? '#8D819F' : '#F6F3FB');
  }
  // ---------- bugs ----------
  bug(b, delay) {
    const g = new THREE.Group(), m = new THREE.Mesh(geo(b.k, this.pal.bug), this.vmat()); m.castShadow = true; m.receiveShadow = false; g.add(m); this.scene.add(g);
    const v = { g, m, b, x: X(b.c) + (b.w - 1) / 2, z: Z(b.r) + (b.h - 1) / 2, y: 0, t: 0, dur: .45, delay: delay || 0, flash: 0, sq: 0, sv: 0, kx: 0, kz: 0, grow: 1, op: 1, ph: Math.random() * 6, gone: false };
    v.fx = v.x; v.fz = WALL_TOP - 2.2; v.tx = v.x; v.tz = v.z; v.h = 1.9; v.dur = .55; v.spawn = true; if (b.k === 'M') { v.fz = v.z; v.h = 9; v.drop = true; v.dur = .6; } if (b.k === 'm' || b.pop) { v.fz = v.z; v.pop = true; }
    g.position.set(v.fx, 0, v.fz); g.visible = false; this.views.set(b.id, v); return v;
  }
  moveBug(b, delay) { const v = this.views.get(b.id); if (!v) return; v.fx = v.x; v.fz = v.z; v.tx = X(b.c) + (b.w - 1) / 2; v.tz = Z(b.r) + (b.h - 1) / 2; v.t = 0; v.dur = .3; v.h = b.w > 1 ? .2 : .42; v.delay = delay || 0; v.spawn = false; v.drop = false; }
  drop(b) { const v = this.views.get(b.id); if (v) { this.scene.remove(v.g); v.m.material.dispose(); this.views.delete(b.id); } return v; }
  clearBugs() { for (const v of [...this.views.values()]) this.drop(v.b); }
  hitBug(b, nx, nz, big) { const v = this.views.get(b.id); if (!v) return; v.flash = Math.max(v.flash, b.w > 1 ? .3 : big ? 1 : .5); v.sv = big ? -7 : -3.5; const k = b.w > 1 ? .05 : big ? .22 : .1; v.kx = -(nx || 0) * k; v.kz = -(nz || 0) * k; }
  bugY(b) { const v = this.views.get(b.id); return v; }

  update(dt, rdt, G) {
    this.t += rdt; const t = this.t;
    for (const v of this.views.values()) {
      const b = v.b;
      if (v.delay > 0) { v.delay -= dt; } else if (v.t < 1) {
        v.g.visible = true; v.t = Math.min(1, v.t + dt / v.dur); const u = v.t;
        if (v.drop) { v.x = v.tx; v.z = v.tz; v.y = 9 * (1 - u * u); if (u === 1) { this.shake = .5; this.ring(v.x, v.z, 3.2, '#fff', .5); this.burst(v.x, .2, v.z, '#fff', 18, 7); T.audio.play('crash'); v.sv = -8; } }
        else { v.x = lerp(v.fx, v.tx, u); v.z = lerp(v.fz, v.tz, u); v.y = Math.sin(u * Math.PI) * v.h; if (v.pop) { v.y = Math.sin(u * Math.PI) * 1.2; } if (u === 1) { v.sv = -4; v.y = 0; T.audio.play('hop'); } }
      }
      v.sq += v.sv * dt; v.sv += (-v.sq * 260 - v.sv * 15) * dt; v.sq = clamp(v.sq, -.45, .45); v.kx = damp(v.kx, 0, 14, dt); v.kz = damp(v.kz, 0, 14, dt);
      const gr = b.k === 'l' ? Math.min(1.32, .82 + .16 * Math.log2(1 + b.hp / Math.max(1, b.max))) : 1; v.grow = damp(v.grow, gr, 8, dt);
      const pick = b.k === 'd' || b.k === 'c', br = pick || b.k === 'X' ? 0 : Math.sin(t * 3 + v.ph) * .025;
      const p = (v.pop && v.t < 1 ? .4 + v.t * .6 : 1) * (b.w > 1 || b.k === 'X' || b.k === 'm' ? 1 : 1.13);
      v.g.position.set(v.x + v.kx, v.y + (pick ? .12 + Math.sin(t * 3 + v.ph) * .08 : 0), v.z + v.kz); v.g.scale.set((1 - v.sq * .5) * v.grow * p, (1 + v.sq + br) * v.grow * p, (1 - v.sq * .5) * v.grow * p); v.g.rotation.y = pick ? Math.sin(t * 1.4 + v.ph) * .5 : Math.sin(t * 1.1 + v.ph) * .07;
      v.flash = Math.max(0, v.flash - rdt * 9); const e = v.flash * .85; v.m.material.emissive.setRGB(e, e, e);
      if (b.k === 'h') { v.op = damp(v.op, b.ghost ? .26 : 1, 10, dt); const tr = v.op < .97; if (v.m.material.transparent !== tr) { v.m.material.transparent = tr; v.m.material.needsUpdate = true; } v.m.material.opacity = v.op; v.m.castShadow = !b.ghost; }
    }
    // servidores
    this.servers.forEach((s, i) => { s.hop = Math.max(0, s.hop - rdt * 2.2); s.g.position.y = Math.abs(Math.sin(s.hop * 9)) * s.hop * .5; s.g.rotation.z = Math.sin(s.hop * 22) * s.hop * .12; const alive = G.servers[i]; this.drawServer(i, !alive ? 'x' : G.danger && G.danger[i] ? 'scared' : (t * .7 + i * 1.3) % 3.2 < .12 ? 'blink' : 'ok', !alive); if (!alive && Math.random() < rdt * 5) this.smoke(s.g.position.x + rand(-.6, .6), 6.2); });
    // Tito
    const v = this.tv; v.sq += v.sv * rdt; v.sv += ((1 - v.sq) * 320 - v.sv * 13) * rdt; v.sq = clamp(v.sq, .5, 1.5);
    const boil = Math.floor(t * 5) % 2, round = v.pose === 'ball' || v.pose === 'joy', tm = this.tito;
    let pose = v.pose; if (pose === 'idle' && (t % 3.4) < .13) pose = 'blink';
    tm.mesh.material.map = this.titoTex(pose, boil); const bs = round ? .78 : 1; tm.scale.set(v.scale * bs / Math.sqrt(v.sq), v.scale * bs * v.sq * (round ? 1 : 1 + Math.sin(t * 2.6) * .012), 1);
    if (round) { tm.mesh.scale.set(1, 420 / 470, 1); tm.mesh.position.y = 0; tm.mesh.rotation.z = v.rot; } else { tm.mesh.scale.set(1, 1, 1); tm.mesh.position.y = 1.81 / 2 - .06; tm.mesh.rotation.z = 0; }
    tm.position.set(v.x, v.y + (round ? .62 : 0), v.z); tm.rotation.z = round ? 0 : v.lean || 0;
    // cable
    const pull = G.pull || 0; if (G.aiming) { this.cz = v.z - LINE - .3 + .42; this.cv = 0; } else { this.cv += (-this.cz * 900 - this.cv * 14) * rdt; this.cz += this.cv * rdt; }
    const ax = WALL_X + .1, az = LINE + .32, mx = G.aiming ? v.x : 0, mz = az + clamp(this.cz, -.5, 1.4);
    [[-ax, az, mx, mz], [mx, mz, ax, az]].forEach(([x1, z1, x2, z2], i) => { const m = this.cable[i], L = Math.hypot(x2 - x1, z2 - z1); m.position.set((x1 + x2) / 2, .34, (z1 + z2) / 2); m.scale.set(.05, L, .05); m.rotation.set(0, 0, 0); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3((x2 - x1) / L, 0, (z2 - z1) / L)); m.material.color.set(G.net ? '#7CF0C0' : '#ffffff'); });
    // partículas
    const dm = this.dm; for (let i = 0; i < this.pn; i++) { const p = this.ps[i]; if (p.life > 0) { p.t += dt; if (p.t > p.life) { p.life = 0; dm.scale.setScalar(0); } else { p.vy -= 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < .06) { p.y = .06; p.vy *= -.4; p.vx *= .7; p.vz *= .7; } dm.position.set(p.x, p.y, p.z); dm.rotation.set(p.r + p.t * 6, p.r, p.t * 5); dm.scale.setScalar(p.s * (1 - (p.t / p.life) ** 3)); } } else dm.scale.setScalar(0); dm.updateMatrix(); this.pm.setMatrixAt(i, dm.matrix); } this.pm.instanceMatrix.needsUpdate = true; dm.rotation.set(0, 0, 0);
    for (const k of this.rings) if (k.t < 1) { k.t = Math.min(1, k.t + rdt / k.d); const e = 1 - (1 - k.t) ** 3; k.m.scale.set(k.r * e + .1, 1, k.r * e + .1); k.m.material.opacity = (1 - k.t) * .9; if (k.t >= 1) k.m.visible = false; }
    this.paintM.opacity = damp(this.paintM.opacity, this.paintTo, 9, rdt); this.boltT -= rdt; this.bolt.visible = this.boltT > 0; if (this.bolt.visible) this.bolt.scale.x = this.bolt.scale.z = .1 * this.boltT / .18 + .02;
    // cámara
    this.shake = Math.max(0, this.shake - rdt * 1.6); this.kick = damp(this.kick, 0, 9, rdt); const a = G.still ? 0 : this.shake * this.shake * .55; this.cam.position.copy(this.cp).add(new THREE.Vector3(rand(-a, a), rand(-a, a), -this.kick * .25));
  }
  smoke(x, z) { const p = this.ps[this.pi]; Object.assign(p, { life: .9, t: 0, x, y: .7, z, vx: rand(-.4, .4), vz: rand(-.6, 0), vy: 5.4, r: rand(0, 6), s: rand(.1, .2) }); this.pm.setColorAt(this.pi, new THREE.Color('#4A3E63')); this.pm.instanceColor.needsUpdate = true; this.pi = (this.pi + 1) % this.pn; }
  zap(b) { const v = this.views.get(b.id); if (!v) return; this.bolt.position.set(v.x, 4, v.z); this.bolt.scale.set(.1, 8, .1); this.boltT = .18; this.ring(v.x, v.z, 1.2); this.shake = Math.max(this.shake, .3); }
  drawDucks(list) { const dm = this.dm; let n = 0; for (const d of list) { if (n >= 48) break; dm.position.set(d.x, d.y || 0, d.z); dm.rotation.set(d.rx || 0, d.ry || 0, d.rz || 0); dm.scale.setScalar(d.s || .78); dm.updateMatrix(); this.ducks.setMatrixAt(n++, dm.matrix); } dm.rotation.set(0, 0, 0); this.ducks.count = n; this.ducks.instanceMatrix.needsUpdate = true; }
  drawAim(pts, t) {
    if (!pts) { this.dots.count = 0; this.aimRing.visible = false; return; }
    const dm = this.dm, seg = []; let n = 0, total = 0;
    for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([total, L, pts[i - 1], pts[i]]); total += L; }
    for (let d = .75 + (t * 2.2) % .5, k = 0; d < total && n < 60; d += .5) {
      while (k < seg.length - 1 && d > seg[k][0] + seg[k][1]) k++;
      const [s0, L, p, q] = seg[k], u = (d - s0) / (L || 1); dm.position.set(lerp(p[0], q[0], u), .06, lerp(p[1], q[1], u)); dm.scale.setScalar(.115 * (1 - .5 * d / total)); dm.updateMatrix(); this.dots.setMatrixAt(n++, dm.matrix);
    }
    this.dots.count = n; this.dots.instanceMatrix.needsUpdate = true;
    const h = pts.find((p, i) => i && p[2]); this.aimRing.visible = !!h; if (h) { this.aimRing.position.set(h[0], .05, h[1]); this.aimRing.scale.set(.42, 1, .42); }
  }
  drawTrail(p) {
    if (p) { this.tp.unshift([p[0], p[1]]); if (this.tp.length > this.trailN) this.tp.length = this.trailN; } else if (this.tp.length) this.tp.pop();
    const a = this.trailG.attributes.position.array, n = this.tp.length; this.trail.visible = n > 2; if (n < 3) return;
    for (let i = 0; i < this.trailN; i++) { const k = Math.min(i, n - 1), q = this.tp[k], r = this.tp[Math.min(k + 1, n - 1)], s = this.tp[Math.max(k - 1, 0)]; let dx = s[0] - r[0], dz = s[1] - r[1]; const L = Math.hypot(dx, dz) || 1, w = .3 * (1 - k / (n - 1)); dx *= w / L; dz *= w / L; a.set([q[0] - dz, .1, q[1] + dx, q[0] + dz, .1, q[1] - dx], i * 6); }
    this.trailG.attributes.position.needsUpdate = true;
  }
  // ---------- encuadre ----------
  resize(W, H, dpr, top, bottom) {
    this.W = W; this.H = H; this.R.setPixelRatio(dpr); this.R.setSize(W, H, false); this.fit(top, bottom); }
  fit(top, bottom) {
    const W = this.W, H = this.H, c = this.cam; c.aspect = W / H; c.clearViewOffset();
    const pitch = 1.02, dir = new THREE.Vector3(0, Math.sin(pitch), Math.cos(pitch)), look = new THREE.Vector3(0, 0, -.3), P = [[-3.85, .4, 6.9], [3.85, .4, 6.9], [-3.85, .4, -6.9], [3.85, .4, -6.9], [0, 2.0, -7.2]].map(p => new THREE.Vector3(...p));
    const box = d => { c.position.copy(look).addScaledVector(dir, d); c.lookAt(look); c.updateMatrixWorld(); c.updateProjectionMatrix(); let a = 1e9, b = -1e9, e = 1e9, f = -1e9; for (const p of P) { const q = p.clone().project(c), x = (q.x * .5 + .5) * W, y = (-q.y * .5 + .5) * H; a = Math.min(a, x); b = Math.max(b, x); e = Math.min(e, y); f = Math.max(f, y); } return [a, b, e, f]; };
    let lo = 10, hi = 80; for (let i = 0; i < 30; i++) { const d = (lo + hi) / 2, [a, b, e, f] = box(d); if (b - a > W - 4 || f - e > H - top - bottom) lo = d; else hi = d; }
    const [, , e, f] = box(hi); this.cp = c.position.clone(); const free = H - top - bottom - (f - e), want = top + free * .5; c.setViewOffset(W, H, 0, e - want, W, H); c.updateProjectionMatrix(); (this.aimCam = c.clone()).updateMatrixWorld(); this.unit = (() => { const p = new THREE.Vector3(0, 0, 0).project(c), q = new THREE.Vector3(1, 0, 0).project(c); return (q.x - p.x) * W / 2; })();
  }
  project(x, y, z) { const v = (this._v || (this._v = new THREE.Vector3())).set(x, y, z).project(this.cam); return [(v.x * .5 + .5) * this.W, (-v.y * .5 + .5) * this.H]; }
  ground(px, py) { // punto del piso que está debajo de un toque (sin contar el temblor de la cámara)
    const c = this.aimCam, v = new THREE.Vector3(px / this.W * 2 - 1, 1 - py / this.H * 2, .5).unproject(c).sub(c.position), k = (.06 - c.position.y) / v.y; return [c.position.x + v.x * k, c.position.z + v.z * k];
  }
  render() { this.R.render(this.scene, this.cam); }
}
Object.assign(T, { World, PAL, util: { clamp, lerp, damp, rand } });
})(window);
