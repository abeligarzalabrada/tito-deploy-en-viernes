// Entorno de prueba: ejecuta el juego real con WebGL por software y guarda capturas.
const {createCanvas,GlobalFonts,ImageData}=require('@napi-rs/canvas');const fs=require('fs');
GlobalFonts.registerFromPath(__dirname+'/../fuentes/rubik.woff2','Rubik');
global.window=global;global.THREE=require('../vendor/three.min.js');
global.HTMLCanvasElement=createCanvas(1,1).constructor;global.HTMLImageElement=class{};
const mem={};global.localStorage={getItem:k=>mem[k]||null,setItem:(k,v)=>{mem[k]=v}};
fs.mkdirSync(__dirname+'/capturas',{recursive:true});global.document={createElement:()=>createCanvas(2,2),createElementNS:()=>createCanvas(2,2)};
module.exports=function(W=390,H=844,d=2,store,tema='programacion'){ // tema=null: primera vez, sin elegir
 mem['tito-lanzamiento-v1']=JSON.stringify(Object.assign({theme:tema},store));
 const J=__dirname+'/../js/';['sim','guardado','temas/programacion','temas/jardineria','temas/cocina','temas/mascotas','temas/futbol','temas/musica','art','models','audio','world','guia','game'].forEach(f=>require(J+f+'.js'));
 TITO.art.setCanvas((w,h)=>createCanvas(w,h));
 
 const pw=W*d,ph=H*d,gl=require('gl')(pw,ph,{preserveDrawingBuffer:true,antialias:true});if(!gl)throw Error('no gl');
 const ti=gl.texImage2D.bind(gl);gl.texImage2D=(...a)=>{const c=a[5];if(a.length===6&&c&&c.getContext){const i=c.getContext('2d').getImageData(0,0,c.width,c.height);return ti(a[0],a[1],a[2],c.width,c.height,0,a[3],a[4],new Uint8Array(i.data.buffer))}return ti(...a)};console.warn=()=>{};
 const fake={width:pw,height:ph,style:{},addEventListener(){},removeEventListener(){}};
 const ui=createCanvas(pw,ph);const g=TITO.boot({canvas:fake,ui,gl:{context:gl},fail:e=>{throw e}});{const f=g.frame;g.frame=h=>{f(h);if(g.talk&&!(store&&store.habla))g.skipTalk();};} // sin habla:1, las pruebas saltan los diálogos
 g.resize(W,H,d);g.first();g.mem=mem;
 g.run=(s,h=1/60)=>{for(let t=0;t<s;t+=h)g.frame(h)};
 g.shot=n=>{g.frame(1/60);const b=new Uint8Array(pw*ph*4);gl.readPixels(0,0,pw,ph,gl.RGBA,gl.UNSIGNED_BYTE,b);const f=new Uint8ClampedArray(b.length);for(let y=0;y<ph;y++)f.set(b.subarray((ph-1-y)*pw*4,(ph-y)*pw*4),y*pw*4);
  const c=createCanvas(pw,ph),x=c.getContext('2d');x.putImageData(new ImageData(f,pw,ph),0,0);x.drawImage(ui,0,0);fs.writeFileSync(__dirname+'/capturas/'+n+'.png',c.toBuffer('image/png'));return c};
 g.drag=(dx,dy)=>{const a=W/2,b=H*.8;g.press(a,b);g.moveTo(a+dx,b+dy)};g.cc=createCanvas;return g};
