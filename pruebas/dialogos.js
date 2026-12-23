// Diálogos y lecciones: esperan al jugador, usan su nombre, se pueden saltar y no se repiten.
const [,,tema='cocina']=process.argv,ok=(n,c)=>{console.log((c?'bien  ':'FALLA ')+n);if(!c)process.exitCode=1};
const g=require('./entorno.js')(390,844,1,{aim:2,tutA:true,tutR:true,name:'Abel',habla:1},tema),T=TITO,TH=T.themes[tema],st=g.store;g.w.render=()=>{};const run=s=>g.run(s,1/30),me=()=>st.runs[tema],toca=(x,y)=>{g.press(x,y);g.frame(1/60);g.release();},boton=id=>{const b=g.btns.find(b=>b.id===id);if(!b)throw Error('no está '+id+': '+g.btns.map(b=>b.id));toca(b.x+b.w/2,b.y+b.h/2);};
run(.5);boton(TH.start);run(5);ok('empieza con la historia y el nombre',g.talk&&g.talk.who==='tito'&&g.talk.text.startsWith('Abel,'));
const antes=g.talk;run(60);ok('un minuto después sigue ahí',g.talk===antes&&g.sim.s.phase==='aim');toca(195,300);run(.5);ok('tocar fuera avanza el diálogo',g.talk&&g.talk.who==='pepa');boton('Seguir');run(2);
ok('explica los números',g.talk&&g.talk.k==='b'&&g.w.zoom>1.3);const z=JSON.stringify(g.sim.s);run(20);ok('la explicación espera y no cambia la partida',g.talk.k==='b'&&JSON.stringify(g.sim.s)===z);toca(195,120);run(.5);ok('tocar el tablero no la cierra',g.talk&&g.talk.k==='b');
const d0=g.sim.s.launches;g.key(' ');run(1.5);ok('no lanza mientras explica',g.sim.s.launches===d0);boton('Entendido');run(3);ok('al cerrar vuelve la cámara y deja jugar',!g.talk&&g.w.zoom===1&&!g.w.lesson&&!g.busy());
{const p=[...g.w.views.values()].every(v=>v.m.geometry===g.w.bugGeo(v.b));ok('los modelos quedan como estaban',p);}
g.sim.launch(.1,-1);g.pump();for(let i=0;i<2000&&!(g.talk||g.screen!=='play');i++)run(1/30);ok('lo que ayuda se explica después del primer tiro',(g.talk&&'dc'.includes(g.talk.k))||g.screen==='pick'||!g.sim.s.bugs.some(b=>b.k==='d'));if(g.talk)g.skipTalk();
g.begin(1);run(4);ok('Pepa abre la etapa',g.talk&&g.talk.who==='pepa');boton('Saltar todo');run(1);ok('saltar todo quita lo que faltaba',!g.busy()&&me().seen.X&&me().seen.r);
g.begin(1);run(4);g.endTalk();run(2);ok('no repite lo que ya explicó',!g.busy());g.pause();run(.4);boton('Qué hace cada cosa');run(.3);ok('la ayuda se abre desde la pausa',g.screen==='help');g.shot('ayuda_'+tema);boton('Volver');run(.2);g.shot('pausa_'+tema);ok('y vuelve a la pausa',g.screen==='pause');
g.screen='play';g.begin(4);run(4);g.skipTalk();g.sim.launch(.3,-1);g.pump();run(.2);g.sim.hurt(g.sim.s.bugs.find(b=>b.k==='M'),800,{});g.pump();run(.1);ok('no interrumpe el tiro',!g.talk&&g.sim.s.phase==='fly');for(let i=0;i<2500&&!g.talk&&g.screen==='play';i++)run(1/30);ok('el jefe partido se cuenta con calma, después del tiro',g.talk&&g.talk.text.startsWith(TH.split[0]));
st.name='';g.skipTalk();g.begin(2);run(4);const s2=TH.pepa[2];ok('sin nombre dice colega',g.talk&&g.talk.text===s2.replace(/\{n\}/,m=>s2.startsWith('{n}')?'Colega':'colega'));
const d=JSON.parse(g.mem['tito-lanzamiento-v1']);ok('queda guardado lo explicado',d.runs[tema].seen.b&&d.runs[tema].story===1);
// ningún texto deja la marca sin cambiar ni se sale de la tarjeta
for(const q of [...TH.story.map(x=>x[2]),...TH.pepa,TH.loop.pepa,TH.win[1]])if(!/^[^{}]*(\{n\}[^{}]*)*$/.test(q)||q.length>105)ok('texto: '+q,false);for(const k of 'rhlnXdcM')if(!TH.meet[k]||TH.meet[k][1].length>95)ok('explicación '+k,false);
process.exit(process.exitCode||0);
