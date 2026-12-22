// Partida completa por la interfaz (arrastrar, soltar, elegir), sin dibujar el 3D, para detectar errores.
const seed=+process.argv[2]||1,tema=process.argv[3]||'programacion';let a=seed*99991;Math.random=()=>{a=(a*16807)%2147483647;return a/2147483647};
const g=require('./entorno.js')(195,422,1,{},tema);g.w.render=()=>{};const days=[];let t=0,lost=0,last='',ends=0,starts=0;
const tap=(x,y)=>{g.press(x,y);g.frame(.016);g.release()};
g.run(.6);tap(97,372);
for(let i=0;i<60*60*(+process.argv[4]||9);i++){g.frame(1/60);t+=1/60;const s=g.sim.s;const k=g.screen+(s.endless?'E':s.day);if(k!==last){days.push(t.toFixed(0)+':'+k);last=k}
 for(const v of [g.w.tv.x,g.w.tv.z,g.w.tv.scale])if(!isFinite(v))throw Error('NaN tito '+t);
 if(s.phase==='aim'&&g.w.views.size!==s.bugs.length&&(g._m=(g._m||0)+1)>90)throw Error('vistas '+g.w.views.size+' vs '+s.bugs.length+' '+k);if(s.phase!=='aim')g._m=0;
 if(i%6)continue;
 if(g.screen==='play'&&s.phase==='aim'&&i%30===0){let best=[0,40],bs=-1e9;for(let q=0;q<5;q++){const an=(Math.random()*2-1)*1.3,p=g.sim.preview(Math.sin(an),-Math.cos(an));const sc=p.filter(z=>z[2]).reduce((m,z)=>m+z[2].r,0)+Math.random();if(sc>bs){bs=sc;best=[-Math.sin(an)*60,Math.cos(an)*60]}}g.drag(...best);g.run(.05);g.release();}
 else if(g.screen==='play'&&s.phase==='fly'&&g.sim.reverts>0&&g.sim.bodies.length&&g.sim.bodies.every(b=>b.vz>0&&b.z>0))tap(97,300);
 else if((g.screen==='pick'||g.screen==='end')&&g.btns.length){if(g.screen==='end'){ends++;if(ends>14)break}const b=g.btns[g.screen==='end'?0:Math.floor(Math.random()*g.btns.length)];tap(b.x+b.w/2,b.y+b.h/2);}
}
console.log(tema,'semilla',seed,'t',t.toFixed(0),'finales',ends,days.join(' '),'mods',JSON.stringify(g.sim.s.mods),'patitos',g.sim.s.ducks,'récord',g.store.runs[tema].best);
