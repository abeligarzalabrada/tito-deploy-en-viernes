// Momentos de juego de un tema: tiro en el aire, algo dañado, el jefe partido y la segunda forma del enemigo doble.
const [,,tema]=process.argv;const g=require('./entorno.js')(390,844,1.5,{tutA:true,tutR:true},tema),w=g.w,A=[],S=()=>g.sim.s;const snap=()=>A.push(g.shot('_a'+tema));g.screen='play';w.btn.visible=false;
g.begin(3);g.run(2);S().ducks=9;S().servers=[1,0,1];g.sim.launch(.25,-1);g.pump();g.run(.62);snap();
g.begin(3);g.run(2);for(const b of S().bugs.filter(b=>b.k==='n'))g.sim.kill(b);for(const b of S().bugs)if(b.k!=='X'&&b.k!=='d'&&b.r<9&&b.c<3)b.r+=4;g.w.clearBugs();S().bugs.forEach(b=>g.w.bug(b,0));g.sim.events=[];g.run(6);snap();
g.begin(4);g.run(1.6);const b=S().bugs.find(b=>b.k==='M');g.sim.hurt(b,800,{});g.pump();g.run(1.3);snap();
const o=g.cc(585*3,1266),x=o.getContext('2d');A.forEach((s,i)=>x.drawImage(s,i*585,0));require('fs').writeFileSync(__dirname+'/capturas/a_'+tema+'.png',o.toBuffer('image/png'));process.exit();
