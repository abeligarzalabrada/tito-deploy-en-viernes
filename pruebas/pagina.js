// Ejecuta el arranque real de la página (main.js) con un DOM mínimo.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/../js/main.js','utf8');
global.window=global;global.self=global;const L={};const on=(t,f)=>(L[t]=L[t]||[]).push(f);
global.HTMLCanvasElement=createCanvas(1,1).constructor;global.HTMLImageElement=class{};global.localStorage={getItem:()=>null,setItem(){}};
const gl=require('gl')(390,844,{preserveDrawingBuffer:true});const ti=gl.texImage2D.bind(gl);gl.texImage2D=(...a)=>{const c=a[5];if(a.length===6&&c&&c.getContext){const i=c.getContext('2d').getImageData(0,0,c.width,c.height);return ti(a[0],a[1],a[2],c.width,c.height,0,a[3],a[4],new Uint8Array(i.data.buffer))}return ti(...a)};
const c={width:1,height:1,style:{},addEventListener(){},removeEventListener(){},getContext:t=>/webgl/.test(t)?(t==='webgl2'?null:gl):null},ui=createCanvas(1,1);ui.addEventListener=on;ui.setPointerCapture=()=>{};ui.getBoundingClientRect=()=>({left:0,top:0,width:390,height:844});
const E={c,ui,msg:{hidden:false},msgT:{},live:{},safe:{}};
global.document={getElementById:i=>E[i],createElement:()=>createCanvas(2,2),createElementNS:()=>createCanvas(2,2),addEventListener:on,body:{}};
global.addEventListener=on;global.getComputedStyle=()=>({paddingTop:'47px',paddingBottom:'34px'});global.innerWidth=390;global.innerHeight=844;global.devicePixelRatio=1;global.ResizeObserver=class{observe(){}};let raf;global.requestAnimationFrame=f=>{raf=f};console.warn=()=>{};
fs.mkdirSync(__dirname+'/capturas',{recursive:true});vm.runInThisContext(fs.readFileSync(__dirname+'/../vendor/three.min.js','utf8'));if(!global.THREE&&this.THREE)global.THREE=this.THREE;
for(const f of ['sim','temas/programacion','temas/jardineria','temas/cocina','temas/mascotas','temas/futbol','temas/musica','art','models','audio','world','game'])vm.runInThisContext(fs.readFileSync(__dirname+'/../js/'+f+'.js','utf8'),{filename:f});
fs.mkdirSync(__dirname+'/capturas',{recursive:true});vm.runInThisContext(src);
setTimeout(()=>{let t=performance.now();const go=s=>{for(let i=0;i<s*30;i++){t+=33;raf(t)}},ev=(n,x,y)=>L[n].forEach(f=>f({pointerId:1,clientX:x,clientY:y,preventDefault(){}}));
 console.log('mensaje oculto',E.msg.hidden);go(1);ev('pointerdown',100,250);go(.1);ev('pointerup',100,250);go(1.5);console.log('aviso al elegir:',E.live.textContent);ev('pointerdown',195,844-34-80);go(.1);ev('pointerup',195,844-34-80);go(6);ev('pointerdown',195,600);ev('pointermove',170,690);go(.2);ev('pointerup',170,690);go(.6);L.keydown.forEach(f=>f({key:' ',preventDefault(){}}));go(1);
 const b=new Uint8Array(390*844*4);gl.readPixels(0,0,390,844,gl.RGBA,gl.UNSIGNED_BYTE,b);const o=createCanvas(390,844),x=o.getContext('2d'),d=x.createImageData(390,844);for(let y=0;y<844;y++)d.data.set(b.subarray((843-y)*1560,(844-y)*1560),y*1560);x.putImageData(d,0,0);x.drawImage(ui,0,0);fs.writeFileSync(__dirname+'/capturas/pagina.png',o.toBuffer('image/png'));console.log('aviso:',E.live.textContent);process.exit()},100);
