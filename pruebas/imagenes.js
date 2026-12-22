// Genera los iconos y la portada (img/) con el mismo dibujo del juego.
const {createCanvas,GlobalFonts}=require('@napi-rs/canvas'),fs=require('fs');
GlobalFonts.registerFromPath(__dirname+'/../fuentes/rubik.woff2','Rubik');
global.TITO={};for(const t of ['jardineria','cocina','programacion'])require('../js/temas/'+t+'.js');const {art}=require('../js/art.js');art.setCanvas((w,h)=>createCanvas(w,h));
const out=(n,c)=>fs.writeFileSync(__dirname+'/../img/'+n+'.png',c.toBuffer('image/png'));
function fondo(x,w,h,q){x.fillStyle='#FF8F66';x.fillRect(0,0,w,h);x.fillStyle='#FF9A72';for(let i=0;i*q<w;i++)for(let j=0;j*q<h;j++)if((i+j)%2)x.fillRect(i*q,j*q,q,q)}
// Tito con la ropa de tres temas, uno al lado del otro.
function grupo(x,k,X,Y){for(const [t,p,a,b,q] of [['jardineria','win',0,62,.78],['cocina','idle',236,62,.78],['programacion','oops',96,40,.92]])x.drawImage(art.tito(p,0,t),X+a*k,Y+b*k,330*q*k,370*q*k)}
art.dress('programacion');
for(const s of [180,192,512]){const c=createCanvas(s,s),x=c.getContext('2d');fondo(x,s,s,s/4);const k=s*.84;x.drawImage(art.tito('joy'),(s-k)/2,(s-k)/2+s*.01,k,k);out('icono-'+s,c)}
const c=createCanvas(1200,630),x=c.getContext('2d');fondo(x,1200,630,105);grupo(x,1.26,560,60);
x.fillStyle='#fff';x.font='900 210px Rubik';x.fillText('Tito',74,306);x.font='800 76px Rubik';x.fillText('al rescate',82,398);
x.fillStyle='#23193A';x.font='600 34px Rubik';x.fillText('¿Qué podría salir mal?',84,466);out('portada',c);
