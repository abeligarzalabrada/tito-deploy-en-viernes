// Pantallas de un tema en un tamaño de celular: node pantallas.js tema ancho alto
const [,,tema,W=360,H=640]=process.argv,K=+W>600?1:+W%4?1.5:1.25;const g=require('./entorno.js')(+W,+H,K,{tutA:true,tutR:true},tema),w=g.w,A=[];w.R.shadowMap.enabled=+W<600;const snap=()=>A.push(g.shot('_p'+tema+W));
g.ask('title');g.run(1);snap();g.home();g.run(.6);snap();g.screen='play';w.btn.visible=false;g.begin(2);g.run(4);const S=()=>g.sim.s;
S().xp=99;S().level=1;S().servers=[1,0,1];S().mods={coffee:1};g.sim.choose&&(S().picks=[['duck','backup','trycat'],['coffee','cron','so'],['fork','log','regex'],['rmrf','revert','sleep'],['local','duck','cron'],['coffee','so','rmrf']][Object.keys(TITO.themes).indexOf(tema)]);S().phase='pick';g.screen='pick';g.run(.8);snap();
S().phase='aim';g.screen='pause';g.run(.6);snap();g.screen='play';S().servers=[0,0,0];S().phase='lost';g.sim.events=[{type:'lost'}];g.pump();g.run(2.4);snap();
g.begin(4);g.run(1);S().servers=[1,0,1];S().fixed=212;S().launches=64;S().best=71;g.sim.events=[{type:'won'}];g.pump();g.run(2.8);snap();
const k=K,o=g.cc(W*k*A.length,H*k),x=o.getContext('2d');A.forEach((s,i)=>x.drawImage(s,i*W*k,0));require('fs').writeFileSync(__dirname+'/capturas/p_'+tema+'_'+W+'.png',o.toBuffer('image/png'));process.exit();
