// Compara dedo, línea dibujada y tiro real con toques simulados, en varias pantallas.
const [W,H]=(process.argv.length>3?process.argv.slice(2):[390,844]).map(Number);let seed=5;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const g=require('./entorno.js')(W,H,1,{tutA:true,tutR:true}),w=g.w;w.render=()=>{};g.screen='play';w.btn.visible=false;g.begin(1);g.run(4);
const S=()=>g.sim.s,R2=57.2958;let last=null;const od=w.drawAim.bind(w);w.drawAim=(p,t)=>{last=p;od(p,t)};
const dseg=(p,a,b)=>{const vx=b[0]-a[0],vz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*vx+(p[1]-a[1])*vz)/(vx*vx+vz*vz||1)));return Math.hypot(p[0]-a[0]-vx*t,p[1]-a[1]-vz*t)};
const wobble=(x,y,n,a)=>{for(let i=0;i<n;i++){g.moveTo(x+(Math.random()-.5)*a,y+(Math.random()-.5)*a);g.frame(1/60)}};
const base=g.sim.save();let fails=0;const T=TITO;
function gesture(tx,start,end,steps=10){const s=JSON.parse(JSON.stringify(base));s.tx=tx;g.restore(s);last=null;g.run(1);g.press(...start);g.frame(1/60);let prev=null,jump=0;
 for(let i=1;i<=steps;i++){g.moveTo(start[0]+(end[0]-start[0])*i/steps,start[1]+(end[1]-start[1])*i/steps);g.frame(1/60);const p=last;if(p){const a=Math.atan2(p[1][0]-p[0][0],-(p[1][1]-p[0][1]))*R2;if(prev!==null)jump=Math.max(jump,Math.abs(a-prev));prev=a}else prev=null}
 for(let i=0;i<12;i++)g.frame(1/60);return {line:last,jump}}
function fire(){ // suelta y compara el recorrido real con la línea
 const p=last;g.release();const tot=p.slice(1).reduce((m,q,i)=>m+Math.hypot(q[0]-p[i][0],q[1]-p[i][1]),0);let run=0,err=0,pr=[p[0][0],p[0][1]];const dts=[1/60,1/120,1/45,1/90];
 for(let i=0;i<400&&S().phase==='fly';i++){g.sim.step(dts[i%4]);const t=g.sim.bodies.find(b=>b.tito&&!b.fork);g.sim.events=[];if(!t)break;run+=Math.hypot(t.x-pr[0],t.z-pr[1]);pr=[t.x,t.z];if(run>tot)break;let m=9;for(let k=1;k<p.length;k++)m=Math.min(m,dseg(pr,p[k-1],p[k]));err=Math.max(err,m)}return err}
let worst={dir:0,back:0,real:0,jit:0};
// 1) apuntar: la línea pasa por el dedo. 2) resortera: el dedo, Tito y la línea quedan alineados
for(const tx of [-3,-1.4,0,2,3])for(const [gx,gz] of [[-3,-5],[-1,-3],[0,-4],[2,-2],[3,1],[-3.2,2.5],[3.3,-6],[.9,3.2]]){
 const e=w.project(gx,.06,gz),st=[e[0]+30,e[1]+25],r=gesture(tx,st,e);if(!r.line){if(Math.hypot(gx-tx,gz-5)>.8){console.log('sin línea',tx,gx,gz);fails++}continue}
 const a=w.project(tx,.06,5),q=w.project(r.line[1][0],.06,r.line[1][1]);const d=Math.abs(Math.atan2(q[0]-a[0],a[1]-q[1])-Math.atan2(e[0]-a[0],a[1]-e[1]))*R2;const cl=Math.abs(Math.atan2(gx-tx,5-gz))>1.38;if(!cl&&d>1)console.log('dir',tx,gx,gz,d.toFixed(1),JSON.stringify(r.line.map(q=>[+q[0].toFixed(2),+q[1].toFixed(2)])));if(!cl)worst.dir=Math.max(worst.dir,d);worst.real=Math.max(worst.real,fire())}
for(const tx of [-2,0,2.5])for(const [dx,dy] of [[-40,80],[60,70],[0,60],[-20,45],[90,50]]){const f=w.project(tx,.06,5),st=[f[0],f[1]-15];const e=[Math.max(2,Math.min(W-2,f[0]+dx)),Math.min(H-2,f[1]+dy)];const r=gesture(tx,st,e);if(!r.line){console.log('resortera sin línea',tx,dx,dy);fails++;continue}
 const q=w.project(r.line[1][0],.06,r.line[1][1]);const d=Math.abs(Math.atan2(q[0]-f[0],f[1]-q[1])-Math.atan2(f[0]-e[0],e[1]-f[1]))*R2;if(d>1)console.log('res',tx,dx,dy,d.toFixed(1),JSON.stringify(r.line.map(q=>[+q[0].toFixed(2),+q[1].toFixed(2)])));worst.back=Math.max(worst.back,d);worst.real=Math.max(worst.real,fire())}
// 3) temblor de 3 px con el dedo quieto
for(const [gx,gz] of [[1,0],[-2,-3],[1,3.6]]){const e=w.project(gx,.06,gz);gesture(0,e,e,2);let lo=1e9,hi=-1e9;for(let i=0;i<60;i++){wobble(e[0],e[1],1,3);const a=Math.atan2(last[1][0]-last[0][0],-(last[1][1]-last[0][1]))*R2;lo=Math.min(lo,a);hi=Math.max(hi,a)}worst.jit=Math.max(worst.jit,hi-lo);g.release(true)}
// 4) direcciones: temblor al empezar, barrido, bajar de la horizontal, cancelar, toque corto
const f=w.project(0,.06,5),P=(x,z)=>w.project(x,.06,z);const ang=()=>last?Math.round(Math.atan2(last[1][0]-last[0][0],-(last[1][1]-last[0][1]))*R2):null;
gesture(0,[f[0],f[1]-15],[f[0]+3,f[1]-30],3);g.moveTo(f[0]-40,Math.min(H-2,f[1]+80));g.run(.3);const trem=ang();g.release(true);
const sw=gesture(0,P(-3,-1),P(3,-1),40);g.release(true);const low=gesture(0,P(3,2),[P(3,2)[0],Math.min(H-2,P(3,6.8)[1])],30);const lowA=ang();g.release(true);
gesture(0,P(2,0),P(0,4.6),10);const canc=last===null;g.release();const c2=S().phase==='aim';
g.press(...P(2,0));g.frame(1/60);g.frame(1/60);g.release();const tapOk=S().phase==='aim';
gesture(0,P(2,-2),P(2,-2),2);const shown=ang();{const b=P(2,-2);g.moveTo(b[0]+3,b[1]+3);g.release();}const v=g.sim.queue[0]||g.sim.bodies[0];const la=Math.atan2(v.dx!==undefined&&v.vx===undefined?v.dx:v.vx,-(v.vx===undefined?v.dz:v.vz))*R2;
console.log(W+'x'+H,JSON.stringify({dedoVsLinea:+worst.dir.toFixed(2)+'°',resortera:+worst.back.toFixed(2)+'°',tiroVsLinea:+worst.real.toFixed(3)+' celdas',temblor3px:+worst.jit.toFixed(2)+'°',temblorInicial:trem,saltoBarrido:+sw.jump.toFixed(1),bajarHorizontalSalto:+low.jump.toFixed(1),quedaEn:lowA,cancela:canc&&c2,toqueCortoNoLanza:tapOk,alLevantar:(la-shown).toFixed(2)+'°',fallos:fails}));
