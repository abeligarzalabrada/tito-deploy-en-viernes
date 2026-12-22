// Dibujos 2D: Tito y Pepa, con la ropa de cada tema. Trazo de tinta, dos o tres colores planos y borde de papel recortado.
(function (root) {
'use strict';
const INK = '#23193A', PAPER = '#FFFFFF';
const BASE = { skin: '#EFB78C', hood: '#1C9C8C', hoodD: '#137265', hat: '#FFC53D', hatD: '#F0A21F', hair: '#3E2520', pants: '#3C3F73', shoe: '#F4604A', blush: '#F08A72' };
let C = Object.assign({}, BASE), LOOK = { hat: 'beanie', chest: 'pocket' }, WHO = '';
function dress(id) { const t = root.TITO.themes && root.TITO.themes[id]; WHO = id || ''; LOOK = (t && t.look) || { hat: 'beanie', chest: 'pocket' }; C = Object.assign({}, BASE, LOOK.c); }
let mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TAU = Math.PI * 2;

// línea con "temblor" de dibujo a mano: cada variante mueve un poco los puntos
let J = () => 0;
const seedJ = v => { let a = v * 7919 + 13; J = () => { a = (a * 16807) % 2147483647; return v ? ((a / 2147483647) - .5) * 3.2 : 0; }; };
function path(x, pts, close) { // curva suave por puntos
  const p = pts.map(q => [q[0] + J(), q[1] + J()]), n = p.length;
  x.beginPath();
  if (close) {
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(p[n - 1], p[0]); x.moveTo(s[0], s[1]);
    for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); x.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } x.closePath();
  } else {
    x.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < n - 1; i++) { const e = i === n - 2 ? p[n - 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; x.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); }
    if (n === 2) x.lineTo(p[1][0], p[1][1]);
  }
}
const W = 9;
function shape(x, pts, fill, shade) {
  const q = pts.map(p => [p[0] + J(), p[1] + J()]), j = J; J = () => 0;
  path(x, q, true); x.fillStyle = fill; x.fill();
  if (shade) { x.save(); x.clip(); shade(x); x.restore(); path(x, q, true); }
  x.lineWidth = W; x.strokeStyle = INK; x.stroke(); J = j;
}
function disc(x, cx, cy, rx, ry, fill, line, rot) { x.beginPath(); x.ellipse(cx + J() * .5, cy + J() * .5, rx, ry || rx, rot || 0, 0, TAU); if (fill) { x.fillStyle = fill; x.fill(); } if (line) { x.lineWidth = line; x.strokeStyle = INK; x.stroke(); } }
function limb(x, pts, w, col) { // brazo o pierna: trazo grueso con contorno
  const save = J, q = pts.map(p => [p[0] + J(), p[1] + J()]); J = () => 0; x.lineCap = 'round'; x.lineJoin = 'round';
  path(x, q); x.lineWidth = w + W * 2 - 2; x.strokeStyle = INK; x.stroke(); path(x, q); x.lineWidth = w; x.strokeStyle = col; x.stroke(); J = save;
}
const line = (x, pts, w, col) => { path(x, pts); x.lineWidth = w; x.strokeStyle = col || INK; x.lineCap = 'round'; x.stroke(); };

// ---------- lo que lleva en la cabeza ----------
const soft = 'rgba(35,25,58,.28)';
const hairTop = x => shape(x, [[-94, -26], [-98, -84], [-50, -128], [12, -134], [70, -114], [96, -70], [92, -26], [60, -48], [20, -58], [-30, -56], [-66, -44]], C.hair, x => { x.globalAlpha = .18; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-20, -112, 46, 12, -.15, 0, TAU); x.fill(); x.globalAlpha = 1; });
const HATS = {
  beanie(x) {
    shape(x, [[-94, -34], [-98, -98], [-46, -146], [14, -150], [74, -126], [98, -76], [90, -34]], C.hat, x => { x.fillStyle = C.hatD; x.beginPath(); x.ellipse(-104, -80, 52, 90, .35, 0, TAU); x.fill(); });
    line(x, [[-30, -138], [-40, -104], [-42, -72]], 5, soft); line(x, [[14, -146], [14, -108], [12, -72]], 5, soft); line(x, [[54, -130], [64, -100], [64, -72]], 5, soft);
    shape(x, [[-104, -62], [-108, -30], [-94, -20], [0, -30], [94, -20], [106, -30], [102, -62], [0, -74]], C.hatD);
  },
  straw(x) { // sombrero de paja
    shape(x, [[-150, -44], [-158, -24], [-90, -20], [0, -34], [90, -20], [158, -24], [150, -46], [80, -66], [-80, -66]], C.hat, x => { x.fillStyle = C.hatD; x.beginPath(); x.ellipse(0, -14, 150, 22, 0, 0, TAU); x.fill(); });
    shape(x, [[-78, -56], [-78, -112], [-44, -146], [12, -150], [60, -138], [80, -104], [78, -56], [0, -66]], C.hat, x => { x.fillStyle = C.hatD; x.beginPath(); x.ellipse(-92, -96, 40, 70, .3, 0, TAU); x.fill(); });
    for (const q of [-50, -16, 20, 54]) line(x, [[q * .8, -136], [q, -110], [q * 1.05, -88]], 4, soft);
    shape(x, [[-82, -80], [-82, -56], [0, -66], [82, -56], [80, -80], [0, -88]], '#E8433F');
    for (let i = 0; i < 5; i++) disc(x, 50 + Math.cos(i * 1.257) * 13, -74 + Math.sin(i * 1.257) * 13, 9, 9, '#fff', 4); disc(x, 50, -74, 8, 8, '#FFC93C', 4);
  },
  chef(x) { // gorro de cocinero
    shape(x, [[-84, -70], [-122, -104], [-104, -150], [-52, -156], [-10, -172], [44, -164], [92, -152], [118, -112], [84, -68], [0, -80]], C.hat, x => { x.fillStyle = C.hatD; x.beginPath(); x.ellipse(-108, -90, 44, 70, .3, 0, TAU); x.fill(); });
    line(x, [[-46, -140], [-38, -112], [-42, -84]], 5, soft); line(x, [[6, -150], [8, -116], [4, -86]], 5, soft); line(x, [[56, -138], [52, -112], [54, -84]], 5, soft);
    shape(x, [[-92, -80], [-96, -26], [0, -36], [96, -26], [92, -80], [0, -92]], C.hat, x => { x.fillStyle = C.hatD; x.fillRect(-110, -100, 34, 90); });
  },
  dog(x) { // gorro con orejas de perro
    shape(x, [[-94, -34], [-98, -98], [-46, -142], [14, -146], [74, -124], [98, -76], [90, -34]], C.hat, x => { x.fillStyle = C.hatD; x.beginPath(); x.ellipse(-104, -80, 48, 90, .35, 0, TAU); x.fill(); x.fillStyle = '#F3E3CB'; x.beginPath(); x.ellipse(34, -118, 40, 34, .2, 0, TAU); x.fill(); });
    disc(x, -26, -92, 8, 10, INK); disc(x, 40, -94, 8, 10, INK); disc(x, 8, -76, 13, 9, INK);
    shape(x, [[-104, -62], [-108, -30], [-94, -20], [0, -30], [94, -20], [106, -30], [102, -62], [0, -72]], '#F3E3CB');
    shape(x, [[-70, -126], [-112, -128], [-146, -70], [-134, -18], [-104, -26], [-88, -76]], C.hatD); shape(x, [[70, -120], [110, -124], [146, -66], [134, -14], [104, -24], [88, -72]], C.hatD);
  },
  band(x) { // pelo suelto y cinta de capitán
    shape(x, [[-94, -22], [-102, -78], [-84, -112], [-78, -146], [-42, -130], [-14, -160], [18, -134], [56, -148], [66, -118], [98, -92], [96, -22], [40, -48], [-40, -48]], C.hair, x => { x.globalAlpha = .18; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-20, -112, 46, 11, -.15, 0, TAU); x.fill(); x.globalAlpha = 1; });
    shape(x, [[-100, -66], [-102, -34], [0, -44], [100, -34], [98, -66], [0, -78]], C.hat, x => { x.fillStyle = C.hatD; x.beginPath(); x.moveTo(-110, -58); x.quadraticCurveTo(0, -70, 110, -58); x.lineTo(110, -46); x.quadraticCurveTo(0, -58, -110, -46); x.fill(); });
  },
  phones(x) { // audífonos
    hairTop(x);
    x.lineCap = 'round'; const arc = (w, c) => { x.beginPath(); x.moveTo(-100, -14); x.bezierCurveTo(-120, -190, 116, -194, 102, -14); x.lineWidth = w; x.strokeStyle = c; x.stroke(); }; arc(34, INK); arc(18, C.hat);
    shape(x, [[-120, -30], [-134, 4], [-120, 40], [-88, 40], [-80, 4], [-90, -30]], C.hat, x => { x.fillStyle = C.hatD; x.fillRect(-140, -40, 26, 90); }); shape(x, [[120, -30], [134, 4], [120, 40], [90, 40], [82, 4], [92, -30]], C.hat);
  }
};
// ---------- lo que lleva en el pecho (origen en los pies) ----------
const star5 = (x, cx, cy, r) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.closePath(); };
const CHEST = {
  pocket(x) { line(x, [[-34, -108], [-22, -128], [26, -128], [40, -108]], 6); line(x, [[-14, -186], [-16, -158]], 6, '#fff'); line(x, [[16, -186], [19, -162]], 6, '#fff'); },
  overall(x) { shape(x, [[-40, -156], [-46, -112], [-62, -84], [0, -74], [62, -84], [46, -112], [42, -156], [0, -152]], C.pants); line(x, [[-38, -154], [-34, -192]], 12, C.pants); line(x, [[38, -154], [34, -192]], 12, C.pants); disc(x, -37, -152, 6, 6, '#FFC93C', 3); disc(x, 37, -152, 6, 6, '#FFC93C', 3); line(x, [[-20, -124], [-18, -104], [18, -104], [20, -124], [-20, -124]], 5); line(x, [[0, -124], [2, -140]], 5, '#5FAE4B'); disc(x, 9, -142, 9, 5, '#7ED35C', 3, -.4); disc(x, -6, -140, 8, 5, '#7ED35C', 3, .4); },
  chef(x) { line(x, [[4, -168], [8, -130], [6, -84]], 5); for (const y of [-146, -122, -98]) { disc(x, -14, y, 5, 5, INK); disc(x, 26, y, 5, 5, INK); } shape(x, [[-40, -196], [-34, -174], [0, -166], [36, -174], [42, -196], [0, -188]], '#E8433F'); shape(x, [[-8, -178], [-26, -150], [-8, -146], [4, -162], [18, -146], [32, -152], [12, -178]], '#E8433F'); },
  paw(x) { x.fillStyle = '#fff'; disc(x, 2, -122, 17, 14, '#fff'); for (const [a, b] of [[-20, -142], [-7, -152], [11, -152], [24, -142]]) disc(x, a, b, 6.5, 8.5, '#fff'); line(x, [[-36, -188], [0, -178], [38, -188]], 11, '#E8433F'); disc(x, 2, -172, 9, 9, '#FFD34D', 4); },
  ten(x) { x.font = '900 62px Rubik, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('10', 2, -128); line(x, [[-26, -192], [0, -174], [28, -192]], 9, '#fff'); },
  bolt(x) { x.beginPath(); [[12, -168], [-22, -126], [-2, -126], [-12, -90], [28, -138], [6, -138]].forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); x.closePath(); x.fillStyle = '#FFD34D'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#FFD34D'; x.lineJoin = 'round'; x.stroke(); line(x, [[-34, -188], [0, -178], [36, -188]], 8, '#FF4F79'); }
};
// ---------- cabeza ----------
function head(x, o) { // centrada en (0,0), radio ~ 84
  // pelo detrás
  shape(x, [[-86, -20], [-98, 22], [-82, 62], [-62, 34], [-40, -20]], C.hair);
  shape(x, [[88, -20], [96, 10], [84, 40], [70, 20], [60, -20]], C.hair);
  // cara
  shape(x, [[-84, -42], [-90, 24], [-62, 78], [0, 92], [64, 78], [90, 22], [82, -42], [0, -80]], C.skin, x => { x.globalAlpha = .15; x.fillStyle = '#8A2F2A'; x.beginPath(); x.rect(-120, -120, 240, 240); x.ellipse(22, -6, 92, 92, 0, 0, TAU, true); x.fill('evenodd'); x.globalAlpha = 1; });
  disc(x, -46, 44, 13, 8, 'rgba(236,104,82,.42)'); disc(x, 60, 42, 12, 8, 'rgba(236,104,82,.42)');
  eyes(x, o.eyes || 'open', o.look || [0, 0]);
  // nariz
  line(x, [[12, 18], [24, 26], [11, 32]], 6);
  mouth(x, o.mouth || 'smile');
  // flequillo
  shape(x, [[-66, -40], [-52, -4], [-34, -30], [-22, -2], [-2, -34], [16, -12], [30, -44], [-10, -62]], C.hair);
  x.save(); x.rotate(o.hat || -.05); (HATS[LOOK.hat] || HATS.beanie)(x);
  x.restore();
}
function eyes(x, kind, look) {
  const E = [[-30, 6, 21, 27], [42, 4, 20, 26]];
  E.forEach(([cx, cy, rx, ry], i) => {
    if (kind === 'shut') { line(x, [[cx - 17, cy], [cx, cy + 12], [cx + 17, cy]], 8); return; }
    if (kind === 'joy') { line(x, [[cx - 18, cy + 8], [cx, cy - 16], [cx + 18, cy + 8]], 9); return; }
    if (kind === 'squeeze') { const s = i ? -1 : 1; line(x, [[cx - 15 * s, cy - 15], [cx + 13 * s, cy]], 9); line(x, [[cx + 13 * s, cy], [cx - 15 * s, cy + 14]], 9); return; }
    const k = kind === 'wide' ? 1.18 : 1;
    disc(x, cx, cy, rx * k, ry * k, '#fff', 7);
    if (kind === 'spiral') { x.beginPath(); for (let a = 0; a < 15; a += .35) x.lineTo(cx + Math.cos(a) * a * 1.15, cy + Math.sin(a) * a * 1.3); x.lineWidth = 4.5; x.strokeStyle = INK; x.stroke(); return; }
    const p = kind === 'wide' ? 6.5 : 11.5; disc(x, cx + look[0] * 7 + 2, cy + look[1] * 9, p, p * 1.15, INK); if (kind !== 'wide') disc(x, cx + look[0] * 7 + 6, cy + look[1] * 9 - 5, 3.6, 3.6, '#fff');
    if (kind === 'flat') { x.save(); x.beginPath(); x.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, TAU); x.clip(); x.fillStyle = C.skin; x.fillRect(cx - 40, cy - 40, 80, 37); x.restore(); line(x, [[cx - rx - 2, cy - 4], [cx + rx + 2, cy - 4]], 7); }
  });
}
function mouth(x, k) {
  const m = 9;
  if (k === 'smile') line(x, [[-16, 50], [8, 64], [32, 47]], 7);
  else if (k === 'flat') line(x, [[-10, 56], [26, 54]], 7);
  else if (k === 'wobble') line(x, [[-20, 56], [-8, 48], [4, 58], [16, 48], [32, 56]], 7);
  else if (k === 'o') disc(x, 8, 58, 9, 12, '#7A1F35', 6);
  else if (k === 'teeth') { shape(x, [[-24, 44], [-22, 66], [8, 70], [38, 64], [40, 42], [8, 46]], '#fff'); line(x, [[-22, 56], [36, 54]], 4); }
  else { // carcajada o grito
    const g = k === 'scream' ? 10 : 0;
    shape(x, [[-28, 40], [-18, 70 + g], [8, 82 + g], [34, 68 + g], [42, 36], [8, 44]], '#7A1F35', x => { disc(x, 10, 82 + g, 20, 13, '#F0705A'); x.fillStyle = '#fff'; x.fillRect(-30, 36, 80, 10); });
  }
}
// ---------- cuerpo ----------
function torso(x) {
  shape(x, [[-46, -196], [-66, -150], [-64, -84], [0, -74], [64, -84], [66, -150], [46, -196], [0, -204]], C.hood, x => { x.fillStyle = C.hoodD; x.beginPath(); x.ellipse(-78, -130, 44, 90, .1, 0, TAU); x.fill(); });
  const j = J; J = () => 0; (CHEST[LOOK.chest] || CHEST.pocket)(x); J = j;
}
const hand = (x, p) => disc(x, p[0], p[1], 15, 15, C.skin, W - 1);
const shoe = (x, p, d) => { x.save(); x.translate(p[0], p[1]); x.scale(d, 1); shape(x, [[-20, -28], [-24, 3], [32, 4], [36, -14], [10, -30]], C.shoe); line(x, [[-16, -1], [26, -1]], 6, '#fff'); x.restore(); };

// Cada pose: cadera, brazos, piernas y cara. Origen en los pies.
const POSES = {
  idle: { aL: [[-54, -176], [-86, -140], [-74, -100]], aR: [[54, -176], [88, -142], [76, -102]], h: [2, -268], face: { eyes: 'open', mouth: 'smile', look: [0, -.4] } },
  blink: { aL: [[-54, -176], [-86, -140], [-74, -100]], aR: [[54, -176], [88, -142], [76, -102]], h: [2, -266], face: { eyes: 'shut', mouth: 'smile' } },
  aim: { aL: [[-54, -176], [-98, -182], [-92, -226]], aR: [[54, -176], [100, -184], [92, -228]], h: [0, -262], lean: 0, face: { eyes: 'wide', mouth: 'teeth', look: [0, -.7] } },
  press: { aL: [[-54, -176], [-88, -150], [-70, -112]], aR: [[52, -176], [104, -190], [150, -150]], h: [8, -266], face: { eyes: 'open', mouth: 'smile', look: [1, .5] } },
  oops: { aL: [[-54, -176], [-104, -190], [-78, -246]], aR: [[54, -176], [104, -190], [84, -246]], h: [2, -268], face: { eyes: 'wide', mouth: 'scream' } },
  win: { aL: [[-54, -178], [-112, -210], [-104, -290]], aR: [[54, -178], [112, -210], [108, -290]], h: [0, -270], face: { eyes: 'joy', mouth: 'laugh' }, legs: 'jump' },
  lose: { aL: [[-54, -176], [-92, -120], [-72, -84]], aR: [[54, -176], [92, -120], [72, -84]], h: [4, -254], face: { eyes: 'flat', mouth: 'flat' } },
  dizzy: { aL: [[-54, -140], [-110, -110], [-104, -60]], aR: [[54, -140], [110, -112], [106, -62]], h: [6, -212], face: { eyes: 'spiral', mouth: 'wobble' }, legs: 'sit', hat: -.2 }
};
function figure(x, pose) {
  const p = POSES[pose], sit = p.legs === 'sit', dy = sit ? 54 : 0;
  if (sit) { x.save(); x.translate(0, dy); }
  if (!sit) {
    const j = p.legs === 'jump' ? 14 : 0;
    limb(x, [[-26, -90], [-28 - j, -58], [-28 - j * 2, -26]], 30, C.pants); limb(x, [[26, -90], [28 + j, -58], [28 + j * 2, -26]], 30, C.pants);
    shoe(x, [-30 - j * 2, -4], -1); shoe(x, [30 + j * 2, -4], 1);
  }
  limb(x, p.aL, 26, C.hoodD); hand(x, p.aL[2]);
  torso(x);
  if (sit) { limb(x, [[-26, -90], [-66, -84], [-96, -66]], 30, C.pants); limb(x, [[26, -90], [66, -84], [96, -66]], 30, C.pants); shoe(x, [-106, -52], -1); shoe(x, [106, -52], 1); }
  x.save(); x.translate(p.h[0], p.h[1]); head(x, Object.assign({ hat: p.hat }, p.face)); x.restore();
  limb(x, p.aR, 26, C.hood); hand(x, p.aR[2]);
  if (sit) x.restore();
}
function ball(x, joy) { // hecho bolita: así vuela y rebota
  shape(x, [[-104, 0], [-100, 78], [-40, 122], [40, 122], [104, 76], [104, 0], [40, -30], [-40, -30]], C.hood, x => { x.fillStyle = C.hoodD; x.beginPath(); x.ellipse(-100, 60, 60, 90, 0, 0, TAU); x.fill(); });
  x.save(); x.translate(0, -26); x.scale(.98, .98); head(x, joy ? { eyes: 'joy', mouth: 'laugh', hat: -.08 } : { eyes: 'squeeze', mouth: 'teeth', hat: -.05 }); x.restore();
  shape(x, [[-86, 66], [-82, 112], [-30, 126], [-8, 100], [-22, 68]], C.pants); shape(x, [[86, 66], [82, 112], [30, 126], [8, 100], [22, 68]], C.pants);
  shoe(x, [-34, 140], -1); shoe(x, [34, 140], 1);
  limb(x, [[-98, 34], [-84, 84], [-26, 92]], 24, C.hoodD); limb(x, [[98, 34], [84, 84], [26, 92]], 24, C.hood); hand(x, [-18, 92]); hand(x, [18, 92]);
}
function sticker(w, h, ox, oy, draw, edge) { // recorta con borde de papel
  const a = mk(w, h), x = a.getContext('2d'); x.translate(ox, oy); x.lineJoin = 'round'; x.lineCap = 'round'; draw(x);
  const t = mk(w, h), y = t.getContext('2d'); y.drawImage(a, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = PAPER; y.fillRect(0, 0, w, h);
  const o = mk(w, h), z = o.getContext('2d'); for (let i = 0; i < 28; i++) z.drawImage(t, Math.cos(i / 28 * TAU) * edge, Math.sin(i / 28 * TAU) * edge); z.drawImage(a, 0, 0); return o;
}
const cache = {};
function tito(pose, v, who) { // 420x470, pies en (210, 450)
  who = who === undefined ? WHO : who; if (who !== WHO) { const b = WHO; dress(who); try { return tito(pose, v, who); } finally { dress(b); } }
  const k = who + pose + (v || 0); if (cache[k]) return cache[k]; seedJ(v || 0);
  return cache[k] = pose === 'ball' || pose === 'joy' ? sticker(420, 420, 210, 218, x => ball(x, pose === 'joy'), 10) : sticker(420, 470, 210, 450, x => figure(x, pose), 10);
}
// ---------- Pepa, la paloma que dirige el equipo ----------
const PEPA_HAT = {
  straw(x) { shape(x, [[-112, -96], [-116, -80], [-50, -78], [50, -78], [118, -80], [112, -98], [50, -110], [-50, -110]], '#F3C969'); shape(x, [[-54, -100], [-46, -146], [0, -156], [48, -146], [56, -100], [0, -106]], '#F3C969'); shape(x, [[-58, -114], [-58, -98], [0, -104], [60, -98], [58, -114], [0, -120]], '#E8433F'); },
  napkin(x) { shape(x, [[-64, 36], [-40, 96], [0, 132], [44, 96], [68, 36], [0, 52]], '#fff', x => { x.fillStyle = '#F07A97'; for (let i = -3; i < 4; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) x.fillRect(i * 22, 36 + j * 22, 22, 22); }); },
  cone(x) { x.globalAlpha = .55; x.fillStyle = '#E9F4FF'; x.beginPath(); x.ellipse(2, -34, 136, 118, 0, 0, TAU); x.ellipse(2, -34, 84, 76, 0, 0, TAU, true); x.fill('evenodd'); x.globalAlpha = 1; x.lineWidth = 8; x.strokeStyle = INK; x.beginPath(); x.ellipse(2, -34, 136, 118, 0, 0, TAU); x.stroke(); },
  cap(x) { shape(x, [[-82, -72], [-74, -128], [-14, -148], [50, -136], [82, -76], [0, -90]], '#3D7BE8'); shape(x, [[-20, -92], [60, -94], [128, -78], [120, -62], [40, -68], [-20, -72]], '#2A5CBC'); disc(x, 4, 66, 17, 15, '#FFD21F', 7); line(x, [[-60, 26], [-20, 52], [-4, 58]], 6, '#E8433F'); line(x, [[64, 26], [30, 52], [12, 58]], 6, '#E8433F'); },
  phones(x) { x.lineCap = 'round'; for (const [w, c] of [[30, INK], [14, '#FF4F79']]) { x.beginPath(); x.moveTo(-84, -30); x.bezierCurveTo(-98, -150, 102, -152, 88, -30); x.lineWidth = w; x.strokeStyle = c; x.stroke(); } shape(x, [[-104, -56], [-112, -22], [-100, 10], [-76, 8], [-74, -56]], '#FF4F79'); shape(x, [[106, -58], [114, -22], [102, 10], [80, 8], [78, -56]], '#FF4F79'); }
};
function pepa(mood) {
  const hat = ((root.TITO.themes || {})[WHO] || {}).pepaHat || '', k = 'pepa' + mood + hat; if (cache[k]) return cache[k]; seedJ(0);
  return cache[k] = sticker(320, 320, 160, 190, x => {
    shape(x, [[-104, 150], [-92, 40], [-60, 10], [60, 10], [96, 40], [108, 150]], '#8E86B8', x => { x.fillStyle = '#6FC2A8'; x.beginPath(); x.ellipse(0, 26, 90, 26, 0, 0, TAU); x.fill(); x.fillStyle = '#B66FB0'; x.beginPath(); x.ellipse(0, 6, 90, 24, 0, 0, TAU); x.fill(); });
    shape(x, [[-78, -40], [-74, 24], [0, 44], [74, 24], [80, -42], [50, -104], [-46, -106]], '#A39BCB', x => { x.globalAlpha = .16; x.fillStyle = INK; x.beginPath(); x.ellipse(-90, 0, 50, 110, .1, 0, TAU); x.fill(); x.globalAlpha = 1; });
    line(x, [[-14, -112], [-22, -138]], 9); line(x, [[4, -114], [6, -146]], 9); line(x, [[22, -110], [34, -134]], 9);
    for (const cx of [-34, 38]) {
      disc(x, cx, -30, 32, 30, '#fff', 8);
      const half = mood === 'calm'; disc(x, cx + (cx < 0 ? 6 : -6), half ? -22 : -28, 9, 10, INK);
      if (half) { x.save(); x.beginPath(); x.ellipse(cx, -30, 28, 26, 0, 0, TAU); x.clip(); x.fillStyle = '#A39BCB'; x.fillRect(cx - 40, -70, 80, 42); x.restore(); line(x, [[cx - 28, -29], [cx + 28, -29]], 7); }
    }
    line(x, [[-4, -32], [8, -32]], 8);
    if (mood === 'mad') { line(x, [[-66, -78], [-18, -58]], 11); line(x, [[70, -80], [22, -58]], 11); }
    shape(x, [[-20, -4], [2, -14], [24, -4], [8, 34], [-2, 36]], '#F6A531'); line(x, [[-12, 6], [2, 10], [16, 6]], 5);
    if (PEPA_HAT[hat]) PEPA_HAT[hat](x);
  }, 9);
}
const setCanvas = f => { mk = f; };
root.TITO = Object.assign(root.TITO || {}, { art: { tito, pepa, dress, setCanvas, INK, C: BASE, POSES } });
if (typeof module !== 'undefined') module.exports = root.TITO;
})(typeof window !== 'undefined' ? window : globalThis);
