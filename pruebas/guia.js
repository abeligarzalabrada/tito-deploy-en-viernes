// Imágenes de los diálogos y las lecciones de un tema: node guia.js tema ancho alto
const [,,tema,W=390,H=844]=process.argv;const g=require('./entorno.js')(+W,+H,1,{aim:2,tutA:true,tutR:true,name:'Abel',habla:1},tema),w=g.w,A=[];const snap=()=>A.push(g.shot('_g'+tema));
const espera=s=>{const r=w.R.render;w.R.render=()=>{};g.run(s,1/30);w.R.render=r;};
g.run(.4);snap();const start=g.btns.find(b=>b.id===TITO.themes[tema].start);start.fn();espera(6);
const ver=[];const mira=()=>{while(g.talk){const q=g.talk;ver.push(q.k||q.who);if(q.show){for(const t of [.75,2.45]){espera(Math.max(.05,(q.show.t<1?0:0)+(t+(q.show.t>3.4?0:0))-q.show.t%3.4+(q.show.t%3.4>t?3.4:0)));snap();}}else{espera(.6);snap();}g.endTalk();espera(1.2);}};
mira();g.sim.s.launches=1;espera(.5);mira();
for(const d of [1,2,3,4]){g.begin(d);espera(4);mira();}
const n=Math.ceil(A.length/8),k=.62,o=g.cc(8*W*k,n*H*k),x=o.getContext('2d');A.forEach((s,i)=>x.drawImage(s,(i%8)*W*k,(i>>3)*H*k,W*k,H*k));require('fs').writeFileSync(__dirname+'/capturas/guia_'+tema+'.png',o.toBuffer('image/png'));console.log(tema,ver.join(' '),A.length);process.exit();
