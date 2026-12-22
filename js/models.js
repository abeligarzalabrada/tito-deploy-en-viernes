// Modelos 3D hechos con formas simples y un solo material mate por pieza.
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
const S = new THREE.SphereGeometry(1, 20, 14), S0 = new THREE.SphereGeometry(1, 12, 8), CY = new THREE.CylinderGeometry(1, 1, 1, 18);
function rbox(w, h, d, r, b) { // caja de esquinas redondeadas, apoyada en y=0
  b = b ?? Math.min(.07, h / 3); r = Math.max(.01, Math.min(r, w / 2 - b - .01, d / 2 - b - .01)); const hw = w / 2 - b, hd = d / 2 - b, s = new THREE.Shape();
  s.moveTo(-hw + r, -hd); s.lineTo(hw - r, -hd); s.quadraticCurveTo(hw, -hd, hw, -hd + r); s.lineTo(hw, hd - r); s.quadraticCurveTo(hw, hd, hw - r, hd); s.lineTo(-hw + r, hd); s.quadraticCurveTo(-hw, hd, -hw, hd - r); s.lineTo(-hw, -hd + r); s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  const g = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 5 }); g.translate(0, 0, b); g.rotateX(-Math.PI / 2); return g;
}
const eye = (x, y, z, r, look) => [[S, '#ffffff', M(x, y, z, r)], [S0, INK, M(x + (look || 0) * r * .3, y + r * .52, z + r * .6, r * .52)]];
const legs = (n, w, z0, dz, len) => { const a = []; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { a.push([CY, INK, M(s * (w + len * .4), .11, z0 + i * dz, .034, len, .034, 0, 0, s * 1.05)]); a.push([S0, INK, M(s * (w + len * .82), .045, z0 + i * dz, .055, .045, .07)]); } return a; };
function beetle(c, o) {
  o = o || {}; const w = o.w || .39, l = o.l || .39, h = o.h || .33;
  return [...legs(3, w * .78, -.18, .18, .24),
    [S, INK, M(0, .24, l * .74, w * .66, .2, .22)], [S, c, M(0, .23, -.04, w, h, l)], [S, INK, M(0, .235, -.05, .018, h + .012, l + .008)],
    ...eye(-.13, .37, l * .84, .125, .3), ...eye(.13, .37, l * .84, .125, -.3)];
}
const G = {
  b: c => beetle(c),
  r: c => [...beetle('#ffffff', { w: .31, l: .47, h: .29 }), [S, c, M(-.12, .24, -.05, .06, .285, .46)], [S, c, M(.12, .24, -.05, .06, .285, .46)], [rbox(.62, .07, .15, .04, .02), c, M(0, .46, -.44)], [CY, INK, M(-.18, .38, -.42, .025, .18, .025)], [CY, INK, M(.18, .38, -.42, .025, .18, .025)]],
  h: c => [...beetle('#CFC6F5', { h: .35 }), [new THREE.TorusGeometry(.14, .025, 6, 18), INK, M(-.14, .43, .41, 1, 1, 1, -.9)], [new THREE.TorusGeometry(.14, .025, 6, 18), INK, M(.14, .43, .41, 1, 1, 1, -.9)]],
  l: c => [[S, '#38C48B', M(0, .05, 0, .47, .07, .45)], [S, '#38C48B', M(0, .29, 0, .37, .31, .36)], [S, '#38C48B', M(.31, .1, .25, .13, .09, .13)], [S, '#38C48B', M(-.34, .1, .12, .11, .08, .11)], ...eye(-.13, .43, .24, .12, .3), ...eye(.13, .43, .24, .12, -.3), [S0, INK, M(0, .24, .355, .07, .045, .03)]],
  n: c => [...beetle(c, { w: .4, l: .4, h: .32 }), [S, '#ffffff', M(0, .6, -.13, .17, .14, .17)], [S0, INK, M(-.06, .7, -.02, .035)], [S0, INK, M(.06, .7, -.02, .035)]],
  X: c => [[rbox(.88, .1, .84, .08), '#B7AA8C', M(0, 0, 0)], [rbox(.8, .5, .76, .12), '#DCCFB2', M(0, .1, 0)], [rbox(.62, .05, .5, .1, .02), INK, M(0, .585, -.06)], [rbox(.1, .04, .05, .02, .01), '#E8584A', M(.27, .6, .3)], [rbox(.3, .02, .05, .02, .008), '#A79A7C', M(-.18, .6, .3)]],
  m: c => [[rbox(.82, .58, .82, .16), '#3A2D63', M(0, 0, 0)], ...eye(-.17, .56, .16, .15, .3), ...eye(.17, .56, .16, .15, -.3), [rbox(.34, .03, .06, .02, .01), '#FF6B57', M(0, .575, -.24)]],
  M: c => [[rbox(2.86, 1.05, 1.86, .22, .1), '#2C2150', M(0, 0, 0)], [rbox(2.5, .1, .34, .1, .03), '#1B1336', M(0, 1.0, -.62)], ...[0, 1, 2, 3, 4, 5, 6].map(i => [S0, i % 3 ? '#FF6B57' : '#FFC53D', M(-.96 + i * .32, 1.1, -.62, .06, .03, .06)]), ...eye(-.5, 1.0, .3, .36, .4), ...eye(.5, 1.0, .3, .36, -.4), [rbox(.75, .14, .14, .05, .03), '#120C26', M(-.52, 1.24, .02, 1, 1, 1, .2, -.35, 0)], [rbox(.75, .14, .14, .05, .03), '#120C26', M(.52, 1.24, .02, 1, 1, 1, .2, .35, 0)]],
  d: () => [...duckParts()],
  c: () => [[CY, '#ffffff', M(0, .2, 0, .24, .38, .24)], [CY, '#6B3A24', M(0, .39, 0, .2, .02, .2)], [new THREE.TorusGeometry(.13, .045, 8, 18), '#ffffff', M(.28, .21, 0)], [CY, '#F4604A', M(0, .2, 0, .245, .1, .245)]]
};
function duckParts() { return [[S, '#FFD83B', M(0, .2, -.03, .24, .19, .29)], [S, '#FFD83B', M(0, .46, .13, .175)], [S, '#FFD83B', M(0, .3, -.3, .09, .08, .12, .6)], [S, '#FF8A2A', M(0, .45, .31, .1, .045, .1)], [S0, INK, M(-.09, .52, .26, .036)], [S0, INK, M(.09, .52, .26, .036)], [S, '#F2BE1C', M(-.21, .22, -.05, .06, .1, .17)], [S, '#F2BE1C', M(.21, .22, -.05, .06, .1, .17)]]; }
function geo(kind, color) { const k = kind + (color || ''); return geoCache[k] || (geoCache[k] = merge(G[kind](color))); }
T.models = { geo, merge, rbox, M, S, S0, CY };
})(window);
