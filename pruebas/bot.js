const T=require('../js/sim.js');
// bot: skill = nº de ángulos simulados; 1 = azar
function fly(sim,a){sim.launch(Math.sin(a),-Math.cos(a));}
function play(seed,skill,useRevert,o={}){
  const s=new T.Sim(seed,o.board||0);const log=[];
  let day=0;s.startDay(o.endless?4:0,!!o.endless);let turns=0,t=0;const hearts=[];
  if(o.endless){}
  for(let guard=0;guard<90000;guard++){
    const st=s.s;
    if(st.phase==='aim'){
      if(o.endless&&st.turn>300)break;
      let best=0,bs=-1e9;
      for(let i=0;i<skill;i++){const a=(Math.random()*2-1)*1.35;if(skill===1){best=a;break}
        const c=new T.Sim(1,o.board||0);c.load(s.save());c.rng=Math.random;fly(c,a);let n=0;while(c.s.phase==='fly'&&n++<900)c.step(1/60);
        const hp=q=>q.foes().reduce((m,b)=>m+Math.max(0,b.hp)*(1+b.r*.25),0);const sc=-hp(c)+c.s.ducks*4;if(sc>bs){bs=sc;best=a}}
      fly(s,best);turns++;
    }else if(st.phase==='pick'){s.choose(st.picks[Math.floor(Math.random()*st.picks.length)])}
    else if(st.phase==='won'){log.push([day,turns,st.servers.filter(Boolean).length,st.ducks,st.level,+t.toFixed(0)]);day++;if(day>4)return{win:true,log,t,turns,best:st.best};s.startDay(day)}
    else if(st.phase==='lost'){return{win:false,day,log,t,turns,st}}
    if(useRevert&&s.reverts>0&&s.bodies.length&&s.bodies.every(b=>b.vz>0&&b.z>0))s.revert();
    s.step(1/60);t+=1/60;s.events.length=0;
  }
  return{win:null,day,log,t,turns};
}
module.exports=play;
if(require.main===module){
 for(const [sk,rv] of [[1,false],[1,true],[4,true],[12,true]]){const N=sk>4?16:40;const r=[];for(let i=0;i<N;i++)r.push(play(i+1,sk,rv));
  const w=r.filter(x=>x.win);const lost=[0,0,0,0,0];r.forEach(x=>{if(!x.win)lost[x.day]++});
  console.log('skill',sk,'rev',rv,'win',(w.length/N).toFixed(2),'lost by day',lost.join(),'t',(r.reduce((a,x)=>a+x.t,0)/N).toFixed(0)+'s','turns',(r.reduce((a,x)=>a+x.turns,0)/N).toFixed(0), 'ex',JSON.stringify(r[0].log));}
 const e=[];for(let i=0;i<10;i++)e.push(play(i+1,4,true,{endless:true}).turns);console.log('endless turns',e.join());
}
