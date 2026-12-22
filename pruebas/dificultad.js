const {fork}=require('child_process');
if(process.argv[2]==='w'){const [,,,sk,rv,N,off,hp,grow,boss]=process.argv;const T=require('../js/sim.js');
 if(hp!=='-'){hp.split(',').forEach((v,i)=>T.DAYS[i].hp=+v);grow.split(',').forEach((v,i)=>T.DAYS[i].grow=+v);T.DAYS[4].boss=+boss;}
 const play=require('./bot.js');const o=[];for(let i=0;i<+N;i++){const r=play(+off+i+1,+sk,rv==='1');o.push({win:r.win,day:r.day,t:r.t,turns:r.turns,h:r.log.map(l=>l[2])})}process.send(o);process.exit();}
const cfgs=process.argv.slice(2);// "hp;grow;boss"
(async()=>{for(const c of cfgs){const [hp,grow,boss]=c.split(';');
 const jobs=[[1,0,24],[1,1,24],[4,1,16],[12,1,8]];
 const res=await Promise.all(jobs.map(([sk,rv,N])=>new Promise(r=>{const p=fork(__filename,['w',sk,rv,N,0,hp,grow||'-',boss||'-']);p.on('message',r)})));
 console.log('==',c);res.forEach((r,i)=>{const l=[0,0,0,0,0];r.forEach(x=>{if(!x.win)l[x.day]++});console.log(' sk',jobs[i].slice(0,2).join(),'win',(r.filter(x=>x.win).length/r.length).toFixed(2),'lost',l.join(),'t',(r.reduce((a,x)=>a+x.t,0)/r.length).toFixed(0),'turns',(r.reduce((a,x)=>a+x.turns,0)/r.length).toFixed(0))})}})();
