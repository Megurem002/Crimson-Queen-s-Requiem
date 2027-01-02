// No browser. Dash rules: projectiles pass through, enemies stop and hurt her, marked ground still hurts.
const {WEB}=require('./paths.cjs');
const fs=require('fs'),vm=require('vm');global.window=global;global.CQ={audio:{play(){},boss(){}},hint(){}};global.localStorage={getItem:()=>null,setItem(){}};
for(const f of['data','game']) vm.runInThisContext(fs.readFileSync(WEB+'/js/'+f+'.js','utf8'),f);
let bad=0;const ok=(n,v,x)=>{console.log(v?'ok':'FAIL',n,x??'');if(!v)bad=1;};
const run=(set,dash=true,n=12)=>{const S=CQ.newRun('fang','full'),p=S.p,w=CQ.P2W(0,-700);p.x=w.x;p.z=w.z;S.sealed=true;p.cd=99;const x0=p.x,z0=p.z;set(S,p);const I=CQ.input;I.mx=dash?1:0;I.mz=0;I.dash=dash;const hp=p.hp;let first=p.dash;for(let i=0;i<n;i++){S.spawn=S.elite=9;CQ.step(1/60);}return{lost:hp-p.hp,moved:Math.hypot(p.x-x0,p.z-z0),cd:p.dashCd,S}};
const foe=(k,dx,dz)=>(S,p)=>S.foes.push({k,d:CQ.FOES[k],x:p.x+dx,z:p.z+dz,hp:1e6,max:1e6,speed:0,anim:0,flash:0,cd:9,side:1,flip:false});
const arrow=dx=>(S,p)=>S.arrows.push({x:p.x+dx,z:p.z,vx:-215,vz:0,a:3.14,t:2.6,dmg:20});
const free=run(()=>{});ok('clear dash',free.lost===0&&free.moved>120,Math.round(free.moved));
let r=run(arrow(70));ok('arrow passes through a dash',r.lost===0&&r.S.arrows.length===1);
r=run(arrow(30),false);ok('arrow hurts when not dashing',r.lost>0);
for(const k of['hunter','hound','acolyte','brute','crusader']){r=run(foe(k,90,0),true,11);ok('dash into '+k+' stops and hurts',r.lost>0&&r.moved<90&&r.cd>0,`lost ${r.lost.toFixed(1)} moved ${Math.round(r.moved)}`);}
r=run((S,p)=>{foe('hunter',-28,0)(S,p);p.lock=.05});ok('can dash away from one she is touching',r.moved>110,Math.round(r.moved));
r=run((S,p)=>S.tells.push({k:'ring',x:p.x+80,z:p.z,r:300,t:0,d:.1,dmg:30,end(){}}));ok('marked ground hurts mid-dash',r.lost>0);
process.exit(bad);
