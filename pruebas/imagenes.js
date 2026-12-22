// Genera los iconos y la portada (img/) con el mismo dibujo del juego.
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs');
GlobalFonts.registerFromPath(__dirname+'/../fuentes/rubik.woff2','Rubik');
global.TITO=undefined;const {art}=require('../js/art.js');art.setCanvas((w,h)=>createCanvas(w,h));
const out=(n,c)=>fs.writeFileSync(__dirname+'/../img/'+n+'.png',c.toBuffer('image/png'));
function fondo(x,w,h,q){x.fillStyle='#FF8F66';x.fillRect(0,0,w,h);x.fillStyle='#FF9A72';for(let i=0;i*q<w;i++)for(let j=0;j*q<h;j++)if((i+j)%2)x.fillRect(i*q,j*q,q,q)}
for(const s of [180,192,512]){const c=createCanvas(s,s),x=c.getContext('2d');fondo(x,s,s,s/4);const k=s*.84;x.drawImage(art.tito('joy'),(s-k)/2,(s-k)/2+s*.01,k,k);out('icono-'+s,c)}
const c=createCanvas(1200,630),x=c.getContext('2d');fondo(x,1200,630,105);
x.fillStyle='#fff';x.font='900 210px Rubik';x.fillText('Tito',84,310);x.font='700 58px Rubik';x.fillText('Deploy en viernes',92,396);
x.fillStyle='#23193A';x.font='600 34px Rubik';x.fillText('¿Qué podría salir mal?',94,460);
x.drawImage(art.tito('oops'),690,56,468,524);out('portada',c);
