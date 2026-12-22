// Caja de piezas para armar modelos 3D con formas simples y un solo material mate.
// Cada tema (js/temas/*.js) usa estas piezas para sus propios personajes, objetos y escenario.
(function (root) {
'use strict';
const T = root.TITO, INK = '#23193A';
const geoCache = {};
function M(x, y, z, sx, sy, sz, rx, ry, rz) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0)), new THREE.Vector3(sx ?? 1, sy ?? sx ?? 1, sz ?? sx ?? 1));
}
function merge(parts) { // junta piezas [geometría, color, matriz] en una sola malla
  let n = 0; const list = parts.map(([g, c, m]) => { g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m); n += g.attributes.position.count; return [g, new THREE.Color(c)]; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const [g, c] of list) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); for (let i = 0; i < g.attributes.position.count; i++) { C[(o + i) * 3] = c.r; C[(o + i) * 3 + 1] = c.g; C[(o + i) * 3 + 2] = c.b; } o += g.attributes.position.count; g.dispose(); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('color', new THREE.BufferAttribute(C, 3)); r.computeBoundingSphere(); return r;
}
const S = new THREE.SphereGeometry(1, 20, 14), S0 = new THREE.SphereGeometry(1, 12, 8), CY = new THREE.CylinderGeometry(1, 1, 1, 18), CO = new THREE.ConeGeometry(1, 1, 12), S1 = new THREE.SphereGeometry(1, 8, 6);
function rbox(w, h, d, r, b) { // caja de esquinas redondeadas, apoyada en y=0
  b = b ?? Math.min(.07, h / 3); r = Math.max(.01, Math.min(r, w / 2 - b - .01, d / 2 - b - .01)); const hw = w / 2 - b, hd = d / 2 - b, s = new THREE.Shape();
  s.moveTo(-hw + r, -hd); s.lineTo(hw - r, -hd); s.quadraticCurveTo(hw, -hd, hw, -hd + r); s.lineTo(hw, hd - r); s.quadraticCurveTo(hw, hd, hw - r, hd); s.lineTo(-hw + r, hd); s.quadraticCurveTo(-hw, hd, -hw, hd - r); s.lineTo(-hw, -hd + r); s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, b); g.rotateX(-Math.PI / 2); return g;
}
// piezas: color, posición, tamaño, giro
const sp = (c, x, y, z, sx, sy, sz, rx, ry, rz) => [S, c, M(x, y, z, sx, sy, sz, rx, ry, rz)];
const dot = (c, x, y, z, sx, sy, sz, rx, ry, rz) => [S0, c, M(x, y, z, sx, sy, sz, rx, ry, rz)];
const puff = (c, x, y, z, r) => [S1, c, M(x, y, z, r)]; // bolita liviana, para usar muchas
const cyl = (c, x, y, z, r, h, rx, ry, rz) => [CY, c, M(x, y, z, r, h, r, rx, ry, rz)];
const cone = (c, x, y, z, r, h, rx, ry, rz) => [CO, c, M(x, y, z, r, h, r, rx, ry, rz)];
const box = (c, x, y, z, w, h, d, r, rx, ry, rz) => [rbox(w, h, d, r ?? .06, Math.min(.05, h / 3, w / 3, d / 3)), c, M(x, y, z, 1, 1, 1, rx, ry, rz)];
const BX = new THREE.BoxGeometry(1, 1, 1), slab = (c, x, y, z, w, h, d, rx, ry, rz) => [BX, c, M(x, y + h / 2, z, w, h, d, rx, ry, rz)]; // caja simple, para piezas chicas y repetidas
const tor = (c, x, y, z, R, r, rx, ry, rz, arc) => [new THREE.TorusGeometry(R, r, 8, 22, arc || Math.PI * 2), c, M(x, y, z, 1, 1, 1, rx, ry, rz)];
const eye = (x, y, z, r, look) => [[S, '#ffffff', M(x, y, z, r)], [S0, INK, M(x + (look || 0) * r * .3, y + r * .52, z + r * .6, r * .52)]];
const eyes = (d, y, z, r) => [...eye(-d, y, z, r, .3), ...eye(d, y, z, r, -.3)];
const brows = (d, y, z, w, c) => [-1, 1].map(s => box(c || '#120C26', s * d, y, z, w, w * .19, w * .19, .03, .2, s * .35, 0)); // cejas de enojo
const sideRails = (c, h) => [-1, 1].map(s => box(c, s * (T.WALL_X + .18), 0, -.1, .34, h || .42, 13.4, .12));
const kit = { back: T.WALL_TOP - .24, side: T.WALL_X + .18, sideRails, M, merge, rbox, S, S0, CY, CO, INK, sp, dot, puff, cyl, cone, box, slab, tor, eye, eyes, brows };
const parts = (theme, kind, color) => { const G = T.themes[theme].G; return (G[kind] || G.b)(kit, color); };
function geo(theme, kind, color) { const k = theme + kind + (color || ''); return geoCache[k] || (geoCache[k] = merge(parts(theme, kind, color))); }
T.models = Object.assign({ geo }, kit);
})(window);
