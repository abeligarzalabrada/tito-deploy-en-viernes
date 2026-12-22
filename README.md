# Tito: deploy en viernes

Juego para el celular, en vertical y con un solo dedo. Es viernes, son las 18:00 y Tito acaba de hacer deploy. Apunta con el dedo y suelta para lanzarlo, junto con sus patitos de goma, contra los bugs antes de que lleguen a los servidores.

**Jugar:** https://abeligarzalabrada.github.io/tito-deploy-en-viernes/

![Tito: deploy en viernes](img/portada.png)

## Cómo se juega

- **Lanzar:** toca hacia donde quieras lanzar; la línea pasa por tu dedo. Suelta y Tito y los patitos rebotan contra los bugs. También funciona como resortera, tirando de Tito hacia atrás. Para cancelar, vuelve con el dedo a Tito.
- **`git revert`:** toca la pantalla mientras vuelan para que regresen.
- **`npm install`:** al subir de nivel eliges una mejora entre tres.
- **Objetivo:** aguantar cinco días y vencer al Monolito. Después se abre la guardia infinita.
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
| `js/art.js` | Dibujos 2D de Tito y de Pepa |
| `js/models.js`, `js/world.js` | Modelos y escena 3D. Los colores de cada día están en `PAL` |
| `js/audio.js` | Música y efectos, generados por código |
| `js/game.js` | Pantallas, textos y controles |
| `js/main.js` | Arranque |
| `vendor/`, `fuentes/`, `img/` | three.js, la fuente Rubik, los iconos y la portada |
| `pruebas/` | Partidas automáticas y capturas, solo para desarrollar |

## Publicar cambios

El sitio sale de la rama `main` con GitHub Pages. Al subir un cambio a `main`, la página se actualiza sola en uno o dos minutos.

## Pruebas

Necesitan Node 22 y `xvfb` en Linux.

```bash
cd pruebas
npm install
npm run partida     # juega una partida completa y avisa si algo falla
npm run apuntado    # compara el dedo, la línea guía y el tiro real
npm run capturas    # guarda imágenes en pruebas/capturas
npm run dificultad  # mide cuántas partidas se ganan
npm run imagenes    # vuelve a generar los iconos y la portada
```

## Licencias de terceros

- [three.js](https://threejs.org) r149, licencia MIT (`vendor/three-LICENSE.txt`).
- Fuente [Rubik](https://github.com/googlefonts/rubik), licencia OFL (`fuentes/rubik-OFL.txt`).
