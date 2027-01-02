const {WEB}=require('./paths.cjs');
const fs=require('fs'),vm=require('vm');global.window=global;global.CQ={audio:{play(){},boss(){}},hint(){}};global.localStorage={getItem:()=>null,setItem(){}};
for(const f of['data','game']) vm.runInThisContext(fs.readFileSync(WEB+'/js/'+f+'.js','utf8'),f);
const [,,cls,hunt,N,skill]=process.argv, sk=+skill; // skill 0..1
const out=[];for(let r=0;r<+N;r++){ const S=CQ.newRun(cls,hunt),I=CQ.input;if(process.env.BOSS){S.pend=11;S.level=12;S.sealed=S.open1=S.open2=true;S.t=S.dur;S.area=1;const w=CQ.P2W(CQ.MAP.door[0],CQ.MAP.top+10);S.p.x=w.x;S.p.z=w.z;S.need=1e9;}let last=null,t=0,think=0,lv5=0;
 while(!(S.mode!=='play'&&S.end<=0)&&t<1300){ t+=1/60;
  if((think-=1/60)<=0){ think=.05+.2*(1-sk); const p=S.p; let fx=0,fz=0; const ideal=cls==='fang'?52:cls==='hunt'?190:180;
   for(const f of S.foes){const dx=p.x-f.x,dz=p.z-f.z,d=Math.hypot(dx,dz)||1,R=ideal+f.d.r; if(d<R){const w=(R-d)/R*(f.k==='hound'?1.3:1)*(f.k==='brute'?2:1);fx+=dx/d*w;fz+=dz/d*w;}}
   if(cls==='fang'){let b=null,bd=1e9;for(const f of S.foes){const d=Math.hypot(f.x-p.x,f.z-p.z);if(d<bd){bd=d;b=f}} if(b&&bd>85&&p.hp>p.max*.25){fx+=(b.x-p.x)/bd*.5;fz+=(b.z-p.z)/bd*.5}}
   let g=null,gd=260;for(const q of S.gems){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<gd){gd=d;g=q}} if(g){fx+=(g.x-p.x)/gd*.35;fz+=(g.z-p.z)/gd*.35}
   if(p.hp<p.max*.8){let b=null,bd=200;for(const q of S.pools){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<bd){bd=d;b=q}} if(b){fx+=(b.x-p.x)/bd*.8;fz+=(b.z-p.z)/bd*.8}}
   const M=CQ.MAP,X=p.x*.6,Y=p.z*.39; let gx,gy,lim=0,pw=+(process.argv[6]||.6); if(!S.sealed){gx=0;gy=-120;pw=3}else if(S.area===0){gx=Math.sin(Y/300)*130;gy=-M.L-30;if(Y<-M.L+190){lim=200;S.arr1??=Math.round(S.clock)}else gy=Math.max(gy,Y-200)}else if(S.area===1){gx=M.door[0];gy=M.mid;if(X>gx-250){lim=200;S.arr2??=Math.round(S.clock)}else gx=X+200}else{gx=0;gy=M.boss[1]+140;lim=120}
   if(S.exit){const q=S.area?M.door:M.yardGate; if(Math.abs(X-q[0])<300&&Math.abs(Y-q[1])<500){lim=0;pw=1.5;gx=q[0];gy=q[1]-(S.area?0:30)}} const ex=(gx-X)/.6,ez=(gy-Y)/.39,ed=Math.hypot(ex,ez)||1; if(ed*.5>lim){fx+=ex/ed*pw;fz+=ez/ed*pw}
   const a=t*.35;fx+=Math.cos(a)*.18;fz+=Math.sin(a)*.18;
   I.dash=false;for(const q of S.tells){ if(q.seen===undefined)q.seen=Math.random()<.35+.65*sk; if(q.seen&&q.t>.45-.25*sk&&CQ.inside(q,p.x,p.z,22)){ let best=null,bs=1e9;for(let i=0;i<16;i++){const an=i/16*6.283;for(let s=20;s<400;s+=20){if(!CQ.inside(q,p.x+Math.cos(an)*s,p.z+Math.sin(an)*s,22)){if(s<bs){bs=s;best=an}break}}} if(best!==null){fx=Math.cos(best)*3;fz=Math.sin(best)*3;I.dash=bs>45;} } }
   const m=Math.hypot(fx,fz);I.mx=m>.08?fx/m:0;I.mz=m>.08?fz/m:0;I.hunger=p.hunger>=60&&(S.boss||p.hp<p.max*.7||S.foes.length>14);}
  CQ.step(1/60); while(S.pend>0){const c=CQ.choices();if(!c.length){S.pend=0;break}CQ.takeUpgrade(c[0].id);} if(!lv5&&S.level>=5)lv5=S.t; }
 out.push([S.mode,Math.round(S.clock),S.area,S.boss?Math.round(S.bt):'-',S.boss?Math.round(S.boss.hp/S.boss.max*100):'-',S.level,S.kills,Math.round(S.healed),Math.round(S.taken),Math.round(lv5),S.arr1,S.arr2].join(' '));}
console.log(cls,hunt,'skill',skill,'| mode clock area bt boss% lvl kills healed taken lv5@ streetEnd yardEnd\n  '+out.join('\n  '));
