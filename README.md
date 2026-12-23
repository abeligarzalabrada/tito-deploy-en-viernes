# Tito al rescate

Juego para el celular, en vertical y con un solo dedo. Al empezar pregunta qué te gusta más y todo el juego cambia: personajes, objetos, escenario, música y textos.

| Tema | La historia | Qué cuidas | El jefe |
| --- | --- | --- | --- |
| Programación | Tito publicó su página un viernes | Tres servidores | El Monolito |
| Jardinería | Usó abono milagroso y llegaron las plagas | Tres macetas | La Planta Carnívora |
| Cocina | Abrió un restaurante sin saber cocinar | Tres platos | La Lasaña |
| Mascotas | Cuida a un perro, un gato y un conejo | La siesta de los tres | La Aspiradora |
| Fútbol | Inscribió al equipo del barrio en la copa | Tres porterías | El Autobús |
| Música | Prometió un concierto sin ensayar | Tres altavoces | El Órgano |

**Jugar:** https://abeligarzalabrada.github.io/tito-deploy-en-viernes/

![Tito al rescate](img/portada.png)

## Cómo se juega

- **Tu nombre:** al empezar, Tito pregunta cómo quieres que te llame y te habla por ese nombre en toda la historia.
- **Lo nuevo se explica:** la primera vez que aparece algo, la cámara se acerca y una animación corta muestra qué hace. Los diálogos esperan a que toques, y se pueden saltar.
- **Lanzar:** toca hacia donde quieras lanzar; la línea pasa por tu dedo. Suelta y Tito y su equipo rebotan contra todo lo que baja. También funciona como resortera, tirando de Tito hacia atrás. Para cancelar, vuelve con el dedo a Tito.
- **Otra oportunidad:** toca la pantalla mientras vuelan para que regresen.
- **Mejoras:** al subir de nivel eliges una entre tres.
- **Objetivo:** pasar cinco etapas y vencer al jefe. Después se abre un modo infinito.
- **Cambiar de tema:** en la portada o en la pausa. Cada tema guarda su propio avance.
- **Con teclado:** flechas para apuntar y espacio para lanzar.

El progreso se guarda solo en el navegador de cada persona. El juego no envía datos a ningún servidor.

## Abrirlo en tu computadora

No hay que compilar nada. Basta con servir la carpeta:

```bash
python3 -m http.server 8000
```

Luego abre http://localhost:8000.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `index.html`, `css/`, `manifest.webmanifest` | La página y sus datos para instalarla en el celular |
| `js/sim.js` | Reglas del juego, sin dibujo. La dificultad está en `DAYS` y las mejoras en `MODS` |
| `js/temas/*.js` | Un archivo por tema: textos, colores, música, modelos 3D y escenario |
| `js/art.js` | Dibujos 2D de Tito y de Pepa, con la ropa de cada tema |
| `js/models.js`, `js/world.js` | Piezas para armar modelos y la escena 3D |
| `js/audio.js` | Música y efectos, generados por código |
| `js/guia.js` | Explicaciones con acercamiento y animación de cada cosa nueva |
| `js/guardado.js` | Guarda el avance en dos lugares del dispositivo, por si uno falla |
| `js/game.js` | Pantallas, textos y controles |
| `js/main.js` | Arranque |
| `vendor/`, `fuentes/`, `img/` | three.js, la fuente Rubik, los iconos y la portada |
| `pruebas/` | Partidas automáticas y capturas, solo para desarrollar |

## Agregar un tema

Copia un archivo de `js/temas/`, cambia sus textos y modelos, súmalo a `ORDER` en `js/game.js` y a los scripts de `index.html`. `npm run temas` avisa si falta algo.

## Publicar cambios

El sitio sale de la rama `main` con GitHub Pages. Al subir un cambio a `main`, la página se actualiza sola en uno o dos minutos.

## Pruebas

Necesitan Node 22 y `xvfb` en Linux.

```bash
cd pruebas
npm install
npm run partida     # juega una partida completa y avisa si algo falla
npm run apuntado    # compara el dedo, la línea guía y el tiro real
npm run temas       # revisa los seis temas y las partidas guardadas
npm run dialogos    # revisa los diálogos, las explicaciones y que no se repitan
npm run capturas    # guarda imágenes en pruebas/capturas
npm run dificultad  # mide cuántas partidas se ganan en cada tema
npm run imagenes    # vuelve a generar los iconos y la portada
```

## Licencias de terceros

- [three.js](https://threejs.org) r149, licencia MIT (`vendor/three-LICENSE.txt`).
- Fuente [Rubik](https://github.com/googlefonts/rubik), licencia OFL (`fuentes/rubik-OFL.txt`).
