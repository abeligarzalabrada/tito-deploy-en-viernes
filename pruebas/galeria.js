// Imágenes de un tema para revisarlo: node galeria.js tema modo [ancho alto]
const [,,tema,modo='todo',W=390,H=844]=process.argv;const g=require('./entorno.js')(+W,+H,modo==='modelos'?1:1.5,{tutA:true,tutR:true},tema==='nada'?null:tema);const fs=require('fs'),w=g.w;
if(modo==='modelos'){ // todos los personajes en grande
 const K=['b','r','h','l','n','s','X','m','d','c'],c=g.cc(5*230,3*230),x=c.getContext('2d');
 K.forEach((k,i)=>{const p=TITO.themes[tema].pal[i%5];x.fillStyle=p.floor;x.fillRect(i%5*230,(i/5|0)*230,230,230);x.drawImage(w.thumb(tema,k,TITO.themes[tema].pal[i%5].bug),i%5*230+5,(i/5|0)*230+5,220,220)});
 x.fillStyle=TITO.themes[tema].pal[4].floor;x.fillRect(0,460,1150,230);x.drawImage(w.thumb(tema,'M',''),0,460,230,230);
 ['idle','win','aim','oops','ball','dizzy'].forEach((p,i)=>x.drawImage(TITO.art.tito(p,0,tema),235+i*130,480,130,p==='ball'?130:145));x.drawImage(TITO.art.pepa('mad'),1020,500,130,130);
 fs.writeFileSync(__dirname+'/capturas/m_'+tema+'.png',c.toBuffer('image/png'));process.exit()}
const A=[];const snap=()=>A.push(g.shot('_'+tema));
if(modo==='pregunta'){g.run(1.2);snap();}
else{g.run(.8);snap();const S=()=>g.sim.s;g.screen='play';w.btn.visible=false;
 for(const d of modo==='todo'?[0,3]:[1,2,4]){g.begin(d);g.run(.4);const s=g.sim.save();if(d===3||d===2){s.ducks=6;for(let k=0;k<2;k++){g.sim.spawnRow(0);g.sim.s.bugs.forEach(b=>{b.r++});}}g.pump();g.run(3.5);if(d===4){g.sim.s.servers=[1,0,1];}const p=w.project(d===3?-1.6:1.8,.06,-1);g.press(p[0],p[1]);g.run(.5);snap();g.release(true);}}
const o=g.cc(W*1.5*A.length,H*1.5),x=o.getContext('2d');A.forEach((s,i)=>x.drawImage(s,i*W*1.5,0));fs.writeFileSync(__dirname+'/capturas/g_'+tema+'_'+modo+'.png',o.toBuffer('image/png'));process.exit();
