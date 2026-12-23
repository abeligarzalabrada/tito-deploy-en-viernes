// Tema: fútbol. Tito inscribió al equipo del barrio en un torneo de verdad.
(function (root) {
'use strict';
const T = root.TITO, INK = '#23193A';
const SK = ['#EFB78C', '#B9774A', '#8A5433'];
// figura chiquita con camiseta: el número de vida queda como dorsal
function player(K, c, o) {
  o = o || {}; const s = SK[o.skin || 0], P = [K.sp(c, 0, .28, .06, .32, .27, .25), K.sp(s, 0, .6, -.1, .21, .21, .2), K.sp(o.hair || '#3E2520', 0, .7, -.17, .215, .15, .18), ...K.eyes(.09, .65, .04, .08), K.dot(INK, 0, .55, .1, .045, .02, .02),
    K.sp(c, -.31, .3, .04, .11, .15, .11, 0, 0, -.5), K.sp(c, .31, .3, .04, .11, .15, .11, 0, 0, .5), K.sp('#ffffff', -.13, .08, .16, .13, .1, .14), K.sp('#ffffff', .13, .08, .16, .13, .1, .14), K.sp(INK, -.15, .04, .3, .1, .06, .12), K.sp(INK, .15, .04, .3, .1, .06, .12)];
  if (!o.hands) P.push(K.dot(s, -.39, .2, .1, .075), K.dot(s, .39, .2, .1, .075)); return P;
}
const patches = (K, y, r, c) => [[0, 1, 0], [.89, .3, 0], [.28, .3, .85], [-.72, .3, .53], [-.72, .3, -.53], [.28, .3, -.85], [.72, -.45, .53], [-.28, -.45, .85], [-.89, -.45, 0]].map(([x, h, z]) => { const n = new THREE.Vector3(x, h, z).normalize(), m = new THREE.Matrix4().compose(n.clone().multiplyScalar(r * .93).add(new THREE.Vector3(0, y, 0)), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n), new THREE.Vector3(r * .36, r * .1, r * .36)); return [K.S0, c || INK, m]; });
(T.themes = T.themes || {}).futbol = {
  board: 7, // orden de los tableros
  name: 'Fútbol', tag: 'Final en el barrio', short: 'Goles y camisetas',
  intro: 'El equipo del barrio juega la copa. ¿Qué podría salir mal?', start: 'Empezar el partido',
  sign: 'PARTIDOS SIN\nPERDER', foes: 'Rivales superados', allies: 'balones', ally: '+1 balón',
  days: [['Grupos', '16:00'], ['Octavos', '21:00'], ['Cuartos', 'cancha de tierra'], ['Semifinal', 'de noche'], ['La final', '90 minutos']],
  loop: { name: 'Prórroga infinita', short: 'Prórroga', paint: 'Prórroga', sub: 'infinita', pepa: 'Empate, {n}. Se juega hasta que alguien se canse.', stay: 'Jugar la prórroga', again: 'Otra prórroga', end: 'Aguantaste la prórroga' },
  story: [['tito', 'oops', '{n}, inscribí al equipo del barrio en la copa y no tenemos equipo. ¡Ayúdame!'], ['pepa', 'mad', 'Tito no puede solo. Tú apuntas, {n}, y lo lanzas. Yo dirijo.']], // {n} es como quiere que lo llamen
  base: ['Los rivales', 'El número dice cuántos golpes aguanta cada uno. Cuando llega a cero, sale de la cancha.'],
  care: ['Tus porterías', 'Si un rival llega hasta aquí, es gol en contra. Con tres goles se repite la etapa.'],
  pepa: ['Yo dirijo, {n}. Tú corre.', 'La táctica es simple, {n}: que no metan gol.', 'Ese árbitro nunca está cuando lo necesitas.', 'Semifinal, {n}. Yo ya compré la camiseta de campeón.', 'Ese es el Autobús. Lo estacionaron ahí en 2009. Muévelo, {n}.'],
  meet: { r: ['Zapato veloz', 'Avanza dos filas por turno. Los demás avanzan una.'], h: ['Árbitro', 'Un turno está y al siguiente no vio nada. Cuando no está, los tiros pasan de largo.'], l: ['Mascota inflable', 'Se infla en cada turno y aguanta más golpes. Pínchala pronto.'], n: ['Titular', 'Cuando lo sacas, entra el suplente, con menos fuerza.'], X: ['Barrera', 'No se rompe con nada. Úsala para rebotar.'], d: ['Balón', 'Tócalo con un tiro y se une a tu equipo.'], c: ['Botella de agua', 'Tócala con un tiro y Tito pega doble hasta que vuelva.'], M: ['El Autobús', 'Aguanta muchísimos golpes. A la mitad se bajan seis defensas.'] },
  names: ['fuera de lugar', 'era penal', 'no era penal', 'tarjeta amarilla', 'se fue por la banda', 'balón en el techo', 'la vecina no lo devuelve', 'jugaron de más', 'faltaba un jugador', 'pase a nadie', 'autogol', 'tiro al palo', 'le pegó de punta', 'se quejó al árbitro', 'calambre', 'cordones sueltos', 'saque mal hecho', 'le dio el sol', 'celebró antes', 'el dueño se lo llevó'],
  mini: 'defensa del Autobús', split: ['¡Se bajaron todos!', 'Seis defensas. Ninguno piensa atacar.'], crash: '¡Gol en contra!', blocked: 'Fuera de lugar: no vale', still: ['Tiempo muerto', 'Este turno los rivales no se mueven.'],
  done: ['¡Ganamos!', 'la portería, intacta', 'más o menos'],
  win: ['¡Campeones!', 'Ganamos, {n}. Bueno, gané yo. Tito y tú corrieron.'], lose: ['Final del partido', d => `El equipo quedó fuera en ${d[0] === 'Grupos' ? 'la fase de grupos' : d[0].toLowerCase()}. Culpa del césped, seguro.`],
  undo: { name: 'contraataque', tap: 'Toca: ¡contraataque!', teach: 'Contraataque: todos vuelven a subir' }, pickT: ['Refuerzos', 'Elige el que más te ayude'],
  mods: { duck: 'Más balones', coffee: 'Pierna fuerte', fork: 'Pared con otro Tito', trycat: 'Guantes del portero', log: 'Visión de juego', regex: 'Túnel', rmrf: 'Entrada en grupo', cron: 'Cañonazo', revert: 'Otro contraataque', so: 'Golazo', sleep: 'Tiempo muerto', local: 'Fuera de lugar', backup: 'Nuevo portero' },
  desc: { duck: 'Se unen 3 balones.', regex: 'Los balones atraviesan 2 rivales sin frenar.', rmrf: 'Al superar a un rival, también daña a los de al lado.', cron: 'Después de cada tiro, un cañonazo le da a un rival al azar.', sleep: 'Cada 4 turnos los rivales se quedan quietos.', local: 'En cada partido, el primer rival que llega no mete gol.', backup: 'Recuperas una portería.' },
  look: { hat: 'band', chest: 'ten', c: { hood: '#3D7BE8', hoodD: '#2A5CBC', hat: '#FFFFFF', hatD: '#E8433F', pants: '#F4F1FA', shoe: '#FF7A1F' } }, pepaHat: 'cap', burst: '#ffffff', blob: '#35B8D0', drink: '#7AD3F0',
  sound: { ally: 'ball', sc: [0, 3, 5, 7, 10], root: [116.5, 98, 110, 87.3, 130.8], sp: .125, wave: 'sawtooth' },
  pal: [
    { floor: '#2FA052', alt: '#39AD5D', rail: '#F6F3FB', out: '#268B45', bug: '#E8433F', paint: '#ffffff', sun: '#FFF9E8', amb: .62, dir: .62 },
    { floor: '#1F8076', alt: '#288C82', rail: '#F6F3FB', out: '#186D64', bug: '#FFB22E', paint: '#CFFFF2', sun: '#EEFFFA', amb: .66, dir: .54 },
    { floor: '#D07A45', alt: '#DA8853', rail: '#F6F3FB', out: '#BD6936', bug: '#3E5BD6', paint: '#ffffff', sun: '#FFEFD8', amb: .62, dir: .64 },
    { floor: '#2E4A86', alt: '#385694', rail: '#F6F3FB', out: '#243D73', bug: '#FF6B3D', paint: '#BFD2FF', sun: '#E2ECFF', amb: .68, dir: .5 },
    { floor: '#6BB536', alt: '#78C142', rail: '#F6F3FB', out: '#5AA127', bug: '#7A2FB8', paint: '#ffffff', sun: '#FFF4D8', amb: .62, dir: .64 }
  ],
  num: { b: [.36, .3], s: [.36, .3], n: [.36, .3], h: [.36, .3], m: [.4, .36] },
  G: {
    b: (K, c) => [...player(K, c, { hands: 1 }), K.cyl('#C9CEDC', 0, .33, -.05, .035, .96, 0, 0, 1.57), K.dot('#8D95AD', -.48, .33, -.05, .06), K.dot('#8D95AD', .48, .33, -.05, .06)],
    r: (K, c) => [K.box('#ffffff', 0, .06, .05, .9, .1, .42, .19), ...[-.3, -.16, .14, .3].map(x => K.cyl(INK, x, .03, .16, .045, .08)), K.sp(c, .12, .22, .04, .3, .16, .2), K.sp(c, -.18, .31, .03, .22, .26, .2), K.cyl(INK, -.2, .56, .02, .15, .04, 0, 0, .15), K.tor(c, -.2, .56, .02, .15, .035, 1.57, .15), K.sp('#ffffff', .33, .18, .05, .14, .12, .18), ...[0, 1, 2].map(i => K.box('#ffffff', .02 + i * .085, .41 - i * .045, .05, .035, .035, .24, .015, 0, 0, -.45)), ...K.eyes(.11, .33, .2, .105).map(([g, k, m]) => [g, k, K.M(.03, 0, 0).multiply(m)]),
      ...[0, 1, 2].map(i => K.sp('#FFE27A', -.42 - i * .03, .34 + i * .11, .0, .2 - i * .03, .055, .05, 0, 0, -.45 - i * .12))],
    h: K => [...player(K, '#23193A', { skin: 1, hair: '#1B1330' }), K.sp('#ffffff', -.15, .3, .1, .05, .245, .23), K.sp('#ffffff', .15, .3, .1, .05, .245, .23), K.sp('#ffffff', 0, .3, .13, .045, .25, .2), K.cyl('#23193A', .4, .42, .02, .06, .3, 0, 0, -.3), K.dot('#B9774A', .45, .6, .02, .07), K.box('#FFD21F', .46, .64, .03, .19, .26, .04, .03, -.3), K.sp('#C9CEDC', .1, .47, .16, .06, .05, .06)],
    l: K => [K.sp('#35B8D0', 0, .36, 0, .36, .36, .32), K.sp('#7FE0EF', 0, .29, .17, .23, .22, .18), K.sp('#35B8D0', -.36, .44, .04, .1, .18, .1, 0, 0, .7), K.sp('#35B8D0', .36, .44, .04, .1, .18, .1, 0, 0, -.7), K.sp('#2796AD', -.17, .06, .1, .15, .08, .19), K.sp('#2796AD', .17, .06, .1, .15, .08, .19), K.cone('#FFC53D', -.16, .76, -.14, .09, .2, -.2, 0, .25), K.cone('#FFC53D', 0, .8, -.15, .09, .24, -.2), K.cone('#FFC53D', .16, .76, -.14, .09, .2, -.2, 0, -.25), ...K.eyes(.13, .57, .22, .115), K.dot(INK, 0, .42, .33, .08, .035, .02), K.cyl('#ffffff', .27, .18, .22, .04, .1, 1, 0, -.7)],
    n: (K, c) => [...player(K, c, { skin: 2 }), K.sp('#FFC53D', -.33, .33, .04, .115, .05, .115, 0, 0, -.5), K.box(INK, 0, .8, -.32, .72, .36, .08, .06, -.4), K.box('#4CFF8A', .17, .87, -.27, .2, .2, .04, .03, -.4), K.box('#FF5A5A', -.17, .87, -.27, .2, .2, .04, .03, -.4)],
    s: K => [...player(K, '#C6F135', { hair: '#E9A23B' })].map(([g, c, m]) => [g, c, K.M(0, 0, 0, .86).multiply(m)]),
    X: K => [K.box('#3C3F5C', 0, 0, 0, .88, .14, .84, .12), ...[-.27, 0, .27].flatMap((x, i) => [K.box(i % 2 ? '#FFD04A' : '#FFC02E', x, .1, i % 2 ? .06 : -.06, .27, .46, .3, .1), K.sp(i % 2 ? '#FFD04A' : '#FFC02E', x, .68, i % 2 ? .06 : -.06, .13, .14, .13), K.box('#E8941F', x, .34, i % 2 ? .22 : .1, .2, .05, .03, .015)])],
    m: K => [K.box('#D42F2F', 0, .06, .02, .84, .44, .6, .2), K.box('#ffffff', 0, .06, .3, .86, .1, .06, .02), K.sp('#B9774A', 0, .62, -.14, .24, .23, .22), K.sp('#1B1330', 0, .74, -.2, .245, .14, .2), ...K.eyes(.1, .67, .03, .09), K.box('#3E2520', 0, .8, .02, .3, .04, .06, .02), K.sp('#B9774A', -.3, .34, .33, .16, .08, .09, 0, 0, .3), K.sp('#B9774A', .3, .34, .33, .16, .08, .09, 0, 0, -.3), K.box('#23193A', -.2, 0, .14, .3, .1, .4, .05), K.box('#23193A', .2, 0, .14, .3, .1, .4, .05)],
    M: K => [K.box('#FFC02E', 0, .16, 0, 2.86, .98, 1.78, .24), K.box('#ffffff', 0, 1.08, 0, 2.7, .12, 1.62, .22), K.box('#D42F2F', 0, .28, 0, 2.89, .12, 1.81, .24), ...[-1.05, -.35, .35, 1.05].map(x => K.box('#2B3C6B', x, .72, .87, .58, .34, .06, .07)), ...[-1.05, -.35, .35, 1.05].map(x => K.box('#8FC7F2', x - .1, .78, .895, .12, .22, .05, .03)), ...[-.95, .95].flatMap(x => [K.cyl('#23193A', x, .24, .84, .26, .16, 1.57), K.cyl('#C9CEDC', x, .24, .9, .12, .08, 1.57), K.cyl('#23193A', x, .24, -.8, .26, .16, 1.57)]), K.dot('#ffffff', -1.4, .45, .5, .06, .1, .14), K.dot('#ffffff', 1.4, .45, .5, .06, .1, .14), K.box('#C9CEDC', 0, 1.18, -.5, 1.5, .1, .5, .12), ...K.eyes(.48, 1.2, .24, .34), ...K.brows(.5, 1.46, -.02, .72)],
    d: K => [K.sp('#ffffff', 0, .235, 0, .24), ...patches(K, .235, .24)],
    c: K => [K.cyl('#3FB4EA', 0, .24, 0, .17, .42), K.sp('#3FB4EA', 0, .45, 0, .17, .1, .17), K.cyl('#ffffff', 0, .56, 0, .09, .1), K.cyl('#E8433F', 0, .63, 0, .1, .07), K.cyl('#ffffff', 0, .24, 0, .175, .16), K.sp('#7AD3F0', 0, .24, .16, .06, .07, .03)]
  },
  // tres porterías, cada una con su portero
  guard: (K, i) => { const c = ['#FFC02E', '#FF7A3D', '#8E5BE0'][i], s = SK[i], q = -1.02, P = [];
    for (const x of [-.92, .92]) P.push(K.cyl('#ffffff', x, .42, -.1, .055, .86), K.cyl('#ffffff', x, .06, .2, .04, .62, 1.57)); P.push(K.cyl('#ffffff', 0, .86, -.1, .055, 1.92, 0, 0, 1.57), K.cyl('#ffffff', 0, .06, .5, .04, 1.84, 0, 0, 1.57));
    for (let k = -4; k <= 4; k++) P.push(K.cyl('#E6E9F5', k * .2, .45, .2, .012, .98, 2.53)); for (let k = 1; k < 5; k++) P.push(K.cyl('#E6E9F5', 0, .86 - k * .17, -.1 + k * .125, .012, 1.84, 0, 0, 1.57));
    P.push(K.sp(c, 0, .24, .22, .42, .24, .24), K.sp(s, 0, .66, .06, .4, .34, .3, q), K.sp('#3E2520', 0, .82, -.2, .38, .16, .18, q * .5), K.sp(c, 0, .92, -.12, .4, .05, .12, q * .3), ...[-1, 1].flatMap(d => [K.sp(c, d * .46, .42, .16, .14, .12, .13), K.sp('#ffffff', d * .62, .56, .12, .16, .17, .1, q), K.dot('#ffffff', d * .76, .5, .15, .06), K.box('#E8433F', d * .56, .42, .14, .16, .08, .14, .04)]));
    return { parts: P, face: { w: .8, h: .34, y: .935, z: .23, tilt: q, ink: INK, scared: INK, bad: INK } }; },
  trigger: K => ({ base: [K.cyl('#ffffff', 0, .02, 0, 1.0, .05), K.cyl('#39AD5D', 0, .05, 0, .9, .05)], cap: [K.sp('#ffffff', 0, .64, 0, .64), ...patches(K, .64, .64)], y: .06, down: -.1 }),
  walls: (K, p) => { const z = K.back, a = [...K.sideRails('#ffffff')], ad = ['#E8433F', '#3D7BE8', '#FFC02E', '#8E5BE0', '#1C9C8C']; let k = 0;
    for (const s of [-1, 1]) for (let i = 0; i < 8; i++) a.push(K.slab(ad[k++ % 5], s * (T.WALL_X + .005), .06, -6 + i * 1.68, .05, .3, 1.5));
    a.push(K.box('#ffffff', 0, 0, z, 7.7, .72, .42, .1)); for (let i = 0; i < 5; i++) a.push(K.box(ad[i], -2.96 + i * 1.48, .1, z + .2, 1.36, .5, .05, .05), K.dot('#ffffff', -3.2 + i * 1.48, .35, z + .24, .11, .11, .02), K.box('#ffffff', -2.75 + i * 1.48, .28, z + .24, .5, .13, .02, .01));
    // tribuna
    let s = 5; const rn = () => (s = (s * 16807) % 2147483647) / 2147483647, cols = ['#FFC02E', '#3D7BE8', '#ffffff', '#3D7BE8', '#FF7A3D'];
    for (let r = 0; r < 2; r++) { a.push(K.box('#5B6184', 0, .1, z - .62 - r * .62, 10.4, .5 + r * .38, .6, .05)); for (let i = 0; i < 17; i++) { const x = -4.8 + i * .6 + (r % 2) * .3 + rn() * .1, y = .74 + r * .38, zz = z - .6 - r * .62; a.push(K.puff(cols[Math.floor(rn() * 5)], x, y, zz, .19), K.puff(SK[Math.floor(rn() * 3)], x, y + .24 + rn() * .05, zz, .14)); } }
    return a; },
  floor(x, p, C, R, q) { // césped cortado a franjas y líneas de la cancha
    const W = C * q, H = R * q; for (let r = 0; r < R; r++) { x.fillStyle = Math.floor(r) % 2 ? p.alt : p.floor; x.fillRect(0, r * q, W, q); }
    x.strokeStyle = p.paint; x.globalAlpha = .5; x.lineWidth = 5; const m = 12; x.strokeRect(m, m, W - 2 * m, H - 2 * m); x.beginPath(); x.moveTo(m, H * .5); x.lineTo(W - m, H * .5); x.stroke(); x.beginPath(); x.arc(W / 2, H * .5, q * 1.25, 0, 7); x.stroke();
    x.strokeRect(W * .22, m, W * .56, q * 1.7); x.strokeRect(W * .36, m, W * .28, q * .75); x.strokeRect(W * .22, H - m - q * 1.7, W * .56, q * 1.7); x.fillStyle = p.paint; x.beginPath(); x.arc(W / 2, H * .5, 7, 0, 7); x.fill(); x.globalAlpha = 1;
  }, smoke: '#ffffff'
};
})(typeof window !== 'undefined' ? window : globalThis);
