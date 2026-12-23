// Tema: programación. Tito publicó su página un viernes y ahora llegan los bugs.
(function (root) {
'use strict';
const T = root.TITO, INK = '#23193A';
const legs = (K, n, w, z0, dz, len) => { const a = []; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { a.push([K.CY, INK, K.M(s * (w + len * .4), .11, z0 + i * dz, .034, len, .034, 0, 0, s * 1.05)]); a.push([K.S0, INK, K.M(s * (w + len * .82), .045, z0 + i * dz, .055, .045, .07)]); } return a; };
function beetle(K, c, o) {
  o = o || {}; const w = o.w || .39, l = o.l || .39, h = o.h || .33;
  return [...legs(K, 3, w * .78, -.18, .18, .24), K.sp(INK, 0, .24, l * .74, w * .66, .2, .22), K.sp(c, 0, .23, -.04, w, h, l), K.sp(INK, 0, .235, -.05, .018, h + .012, l + .008), ...K.eyes(.13, .37, l * .84, .125)];
}
(T.themes = T.themes || {}).programacion = {
  board: 0, // orden de los tableros
  name: 'Programación', tag: 'Deploy en viernes', short: 'Código y café',
  intro: 'Viernes, 18:00. ¿Qué podría salir mal?', start: 'Publicar la página',
  sign: 'DÍAS SIN\nINCIDENTES', foes: 'Bugs arreglados', allies: 'patitos', ally: '+1 patito',
  days: [['Viernes', '18:00'], ['Viernes', '23:00'], ['Sábado', '03:00'], ['Domingo', '16:00'], ['Lunes', '08:50']],
  loop: { name: 'Guardia infinita', short: 'Guardia', paint: 'Guardia', sub: 'infinita', pepa: 'Te quedas de guardia, {n}. Para siempre.', stay: 'Quedarme de guardia', again: 'Otra guardia', end: 'Aguantaste la guardia' },
  story: [['tito', 'oops', '{n}, publiqué mi página un viernes y ya vienen los bugs. ¡Ayúdame!'], ['pepa', 'mad', 'Tito no puede solo. Tú apuntas, {n}, y lo lanzas. Yo opino.']], // {n} es como quiere que lo llamen
  base: ['Los bugs', 'El número dice cuántos golpes aguanta cada uno. Cuando llega a cero, desaparece.'],
  care: ['Tus servidores', 'Si un bug llega hasta aquí, se cae un servidor. Si caen los tres, se repite la etapa.'],
  pepa: ['{n}, es viernes y Tito publicó. Que nada se caiga.', 'Son las 11 de la noche, {n}. Yo ya estoy en la playa.', 'Hay bugs que desaparecen cuando los miras. Suerte, {n}.', '¿Descansaste el fin de semana? Yo sí.', 'Ese es el Monolito. Nadie lo toca desde 2009. Hasta hoy, {n}.'],
  meet: { r: ['Bug con prisa', 'Avanza dos filas por turno. Los demás avanzan una.'], h: ['Bug tímido', 'Un turno se ve y al siguiente no. Cuando no se ve, los tiros pasan de largo.'], l: ['Memoria llena', 'Crece en cada turno y aguanta más golpes. Ve por ella pronto.'], n: ['Bug doble', 'Cuando lo arreglas, aparece otro con menos fuerza.'], X: ['Computadora vieja', 'No se rompe con nada. Úsala para rebotar.'], d: ['Patito de goma', 'Tócalo con un tiro y se une a tu equipo.'], c: ['Café', 'Tócalo con un tiro y Tito pega doble hasta que vuelva.'], M: ['El Monolito', 'Aguanta muchísimos golpes. A la mitad se parte en seis pedazos.'] },
  names: ['página en blanco', 'se quedó cargando', 'olvidé la contraseña', 'botón que no hace nada', 'se me fue el internet', 'actualización a mitad del día', 'archivo final_final_2', 'correo sin el adjunto', 'aviso de cookies', 'batería al 1 %', 'no era el cable', 'reinicia y prueba', 'captcha imposible', 'foto de cabeza', 'ventana que no cierra', 'dos veces el mismo mensaje', 'no guardé los cambios', 'letra diminuta', 'impresora sin papel', 'funciona solo a veces'],
  mini: 'pedazo de Monolito', split: ['¡Se partió en pedazos!', 'Ahora son seis. Es peor.'], crash: 'Se cayó un servidor', blocked: 'En mi casa funciona', still: ['Modo avión', 'Este turno los bugs no se mueven.'],
  done: ['Listo', 'nada se cayó', 'más o menos'],
  win: ['Lunes, 9:00', 'Buenos días, {n}. ¿Qué tal el fin de semana? Tito quiere publicar otra vez.'], lose: ['Se cayó todo', d => `La página dejó de funcionar el ${d[0].toLowerCase()} a las ${d[1]}.`],
  undo: { name: 'deshacer', tap: 'Toca: deshacer', teach: 'Deshacer: todos vuelven a subir' }, pickT: ['Una mejora', 'Elige la que más te ayude'],
  mods: { duck: 'Más patitos', coffee: 'Café doble', fork: 'Copiar y pegar', trycat: 'Red de seguridad', log: 'Vista previa', regex: 'Patitos curiosos', rmrf: 'Efecto dominó', cron: 'Tarea automática', revert: 'Otro deshacer', so: 'Golpe de suerte', sleep: 'Modo avión', local: 'En mi casa funciona', backup: 'Copia de seguridad' },
  desc: { duck: 'Se unen 3 patitos de goma.', regex: 'Los patitos atraviesan 2 bugs. Nadie sabe por qué.', rmrf: 'Al arreglar un bug, también daña a los de al lado.', cron: 'Después de cada tiro, un rayo golpea a un bug al azar.', sleep: 'Cada 4 turnos los bugs se quedan quietos.', local: 'Cada día, el primer bug que llega no hace daño.', backup: 'Recuperas un servidor.' },
  look: { hat: 'beanie', chest: 'pocket', c: {} }, pepaHat: '', burst: '#FFD83B', blob: '#38C48B', drink: '#6B3A24',
  sound: { ally: 'quack', sc: [0, 3, 5, 7, 10], root: [110, 98, 87.31, 116.54, 82.41], sp: .142, wave: 'square' },
  pal: [
    { floor: '#FF8F66', alt: '#FF9A72', rail: '#E8694A', out: '#F27F58', bug: '#5A2C8C', paint: '#ffffff', sun: '#FFF0DC', amb: .62, dir: .62 },
    { floor: '#33479E', alt: '#3A4FA9', rail: '#24337C', out: '#2B3C8B', bug: '#FF6B57', paint: '#9FB2FF', sun: '#DCE4FF', amb: .66, dir: .5 },
    { floor: '#6A44A8', alt: '#734CB2', rail: '#4C2D80', out: '#5B3896', bug: '#FF9F43', paint: '#D3B8FF', sun: '#F0E2FF', amb: .66, dir: .5 },
    { floor: '#4FB3D6', alt: '#5CBCDD', rail: '#2C86AB', out: '#419FC2', bug: '#E8433F', paint: '#ffffff', sun: '#FFFFFF', amb: .64, dir: .6 },
    { floor: '#F2647C', alt: '#F56F86', rail: '#C73F5C', out: '#E3566F', bug: '#2F2459', paint: '#ffffff', sun: '#FFEBDD', amb: .62, dir: .62 }
  ],
  num: { n: [.5, .1] },
  G: {
    b: (K, c) => beetle(K, c),
    r: (K, c) => [...beetle(K, '#ffffff', { w: .31, l: .47, h: .29 }), K.sp(c, -.12, .24, -.05, .06, .285, .46), K.sp(c, .12, .24, -.05, .06, .285, .46), K.box(c, 0, .46, -.44, .62, .07, .15, .04), K.cyl(INK, -.18, .38, -.42, .025, .18), K.cyl(INK, .18, .38, -.42, .025, .18)],
    h: K => [...beetle(K, '#CFC6F5', { h: .35 }), K.tor(INK, -.14, .43, .41, .14, .025, -.9), K.tor(INK, .14, .43, .41, .14, .025, -.9)],
    l: K => [K.sp('#38C48B', 0, .05, 0, .47, .07, .45), K.sp('#38C48B', 0, .29, 0, .37, .31, .36), K.sp('#38C48B', .31, .1, .25, .13, .09, .13), K.sp('#38C48B', -.34, .1, .12, .11, .08, .11), ...K.eyes(.13, .43, .24, .12), K.dot(INK, 0, .24, .355, .07, .045, .03)],
    n: (K, c) => [...beetle(K, c, { w: .4, l: .4, h: .32 }), K.sp('#ffffff', 0, .6, -.13, .17, .14, .17), K.dot(INK, -.06, .7, -.02, .035), K.dot(INK, .06, .7, -.02, .035)],
    s: K => beetle(K, '#ffffff', { w: .3, l: .32, h: .27 }),
    X: K => [K.box('#B7AA8C', 0, 0, 0, .88, .1, .84, .08), K.box('#DCCFB2', 0, .1, 0, .8, .5, .76, .12), K.box(INK, 0, .585, -.06, .62, .05, .5, .1), K.box('#E8584A', .27, .6, .3, .1, .04, .05, .02), K.box('#A79A7C', -.18, .6, .3, .3, .02, .05, .02)],
    m: K => [K.box('#3A2D63', 0, 0, 0, .82, .58, .82, .16), ...K.eyes(.17, .56, .16, .15), K.box('#FF6B57', 0, .575, -.24, .34, .03, .06, .02)],
    M: K => [K.box('#2C2150', 0, 0, 0, 2.86, 1.05, 1.86, .22), K.box('#1B1336', 0, 1.0, -.62, 2.5, .1, .34, .1), ...[0, 1, 2, 3, 4, 5, 6].map(i => K.dot(i % 3 ? '#FF6B57' : '#FFC53D', -.96 + i * .32, 1.1, -.62, .06, .03, .06)), ...K.eyes(.5, 1.0, .3, .36), ...K.brows(.52, 1.24, .02, .75)],
    d: K => [K.sp('#FFD83B', 0, .2, -.03, .24, .19, .29), K.sp('#FFD83B', 0, .46, .13, .175), K.sp('#FFD83B', 0, .3, -.3, .09, .08, .12, .6), K.sp('#FF8A2A', 0, .45, .31, .1, .045, .1), K.dot(INK, -.09, .52, .26, .036), K.dot(INK, .09, .52, .26, .036), K.sp('#F2BE1C', -.21, .22, -.05, .06, .1, .17), K.sp('#F2BE1C', .21, .22, -.05, .06, .1, .17)],
    c: K => [K.cyl('#ffffff', 0, .2, 0, .24, .38), K.cyl('#6B3A24', 0, .39, 0, .2, .02), K.tor('#ffffff', .28, .21, 0, .13, .045), K.cyl('#F4604A', 0, .2, 0, .245, .1)]
  },
  // servidores con cara en la pantalla
  guard: K => ({ parts: [K.box('#F6F3FB', 0, 0, 0, 2.1, .62, .98, .16)], face: { w: 1.8, h: .75, y: .632, z: 0, tilt: -Math.PI / 2, bg: INK, ink: '#7CF0C0', scared: '#FFD166', bad: '#FF8B7A' } }),
  trigger: K => ({ base: [K.box('#FFFFFF', 0, 0, 0, 2.0, .34, 2.0, .3), K.cyl(INK, 0, .36, 0, .8, .06)], cap: [K.cyl('#E32B3A', 0, .16, 0, .68, .32), K.sp('#F0404C', 0, .3, 0, .68, .16, .68)], y: .36, down: .2 }),
  walls: (K, p) => [...K.sideRails(p.rail), K.box(p.rail, 0, 0, K.back, 7.7, 1, .42, .14)]
};
})(typeof window !== 'undefined' ? window : globalThis);
