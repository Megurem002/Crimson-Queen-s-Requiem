// Rules and simulation. World is flat (x,z); the renderer scales it by Z to pixels and squashes z by K for the isometric view.
'use strict';
{
const K=CQ.K=.65, Z=CQ.Z=.6, M=CQ.MAP, TAU=Math.PI*2, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), hyp=Math.hypot, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const KZ=K*Z, P2W=CQ.P2W=(x,y)=>({x:x/Z,z:y/KZ});
const sfx=n=>CQ.audio.play(n);
CQ.save={earned:0,tree:{},runs:0,hunt:'full',mute:false,vol:100,music:100,shake:true,painted:true};
try{ Object.assign(CQ.save,JSON.parse(localStorage.getItem('requiem')||'{}')); }catch(e){}
CQ.store=()=>{ try{ localStorage.setItem('requiem',JSON.stringify(CQ.save)); }catch(e){} };
CQ.free=()=>CQ.save.earned-Object.values(CQ.save.tree).reduce((a,b)=>a+b,0);
const RAD={lamp:9,grave:12,cross:11,coffin:22,statue:20,banner:8,tree:14,post:12,carriage:42,barrels:24,crates:28,candles:12,pew:0,altar:0,fountain:72,stall:38,well:30,tomb:0,obelisk:22};
let near=[],tick=0;
const buildSolids=()=>{ CQ.solids=[...M.props,...M.nave_props].map(([k,x,y])=>({k,px:x,py:y,...P2W(x,y),r:RAD[k]}));
CQ.solids.filter(p=>p.k==='pew').forEach(p=>{ for(const d of[-36,0,36]) CQ.solids.push({k:'',px:p.px+d,py:p.py,...P2W(p.px+d,p.py),r:22}); });
CQ.solids.filter(p=>p.k==='tomb').forEach(p=>{ for(const d of[-34,0,34]) CQ.solids.push({k:'',px:p.px+d,py:p.py-12,...P2W(p.px+d,p.py-12),r:40}); });
CQ.solids.filter(p=>p.k==='altar').forEach(p=>{ for(const d of[-44,0,44]) CQ.solids.push({k:'',px:p.px+d,py:p.py,...P2W(p.px+d,p.py),r:36}); }); near=CQ.solids; tick=0; }; buildSolids();
let S=null; CQ.input={mx:0,mz:0,dash:false,hunger:false,aim:null};

// Walkable ground is a set of rectangles; gates add or remove the ones that join areas.
const ways=()=>{ const r=M.rects; if(!S) return Object.values(r); if(S.area===2) return [r.nave]; const l=[r.street,r.yard]; if(!S.sealed) l.push(r.out,r.arch); if(S.open1) l.push(r.ygate); return l; };
const inWay=(x,z)=>{ const a=x*Z,b=z*KZ; return ways().some(r=>a>r[0]&&a<r[2]&&b>r[1]&&b<r[3]); };
function collide(o,r){ let hit=false, a=o.x*Z,b=o.z*KZ,best=1e9,ba=a,bb=b; const q=r*Z,w=r*KZ;
  for(const c of ways()){ const u=clamp(a,c[0]+q,c[2]-q),v=clamp(b,c[1]+w,c[3]-w),d=Math.abs(u-a)+Math.abs(v-b)*1.5; if(d<best){ best=d; ba=u; bb=v; if(!d) break; } }
  if(best>.001){ hit=true; o.x=ba/Z; o.z=bb/KZ; }
  for(const p of near){ if(!p.r) continue; const dx=o.x-p.x,dz=o.z-p.z,R=p.r+r*.7; if(Math.abs(dx)<R&&Math.abs(dz)<R){ const d=hyp(dx,dz)||1; if(d<R){ o.x+=dx/d*(R-d); o.z+=dz/d*(R-d); hit=true; } } }
  return hit; }
const open=(x,z,r=20)=>{ const o={x,z}; return !collide(o,r); };

CQ.newRun=(cls,hunt)=>{ CQ.makeMap(hunt); buildSolids(); const c=CQ.CLASSES[cls], t=CQ.save.tree, g=k=>t[k]||0, st=P2W(...M.start), hp=c.hp+14*g('vigor');
  S=CQ.S={cls,c,hunt,dur:CQ.HUNTS[hunt].secs,t:0,mode:'play',area:0,sealed:false,open1:false,open2:false,trans:0,clock:0,exit:null,ups:{},level:1,xp:0,need:7,pend:0,kills:0,healed:0,dealt:0,taken:0,shake:0,stop:0,flash:0,spawn:0,elite:0,boss:null,
    crit:.05+.06*g('crit'),critX:1.6+.3*g('critdmg'),haste:.93**g('haste'),heal:1+.2*g('leech'),poolT:2.5+.7*g('clot'),
    p:{x:st.x,z:st.z,hp,max:hp,speed:c.speed*(1+.05*g('stride')),face:-1.57,dir:'u',flip:false,cd:.6,ammo:6,reload:0,dash:0,dashCd:0,dx:0,dz:0,lock:0,look:0,hit:0,atk:0,out:9,rest:0,anim:0,moving:false,hunger:0,low:0},
    foes:[],shots:[],arrows:[],pools:[],gems:[],zones:[],tells:[],nums:[],parts:[],fx:[],dead:[],queue:[],stains:[]};
  if(hunt==='short') S.pend=2;
  return S; };
const up=k=>S.ups[k]||0;
const num=(x,z,v,kind)=>{ if(S.nums.length<70) S.nums.push({x:x+rnd(-8,8),z,v:Math.max(1,Math.round(v)),t:0,kind}); };
const spray=(x,z,n,col='#b0182c',h=30)=>{ for(let i=0;i<n&&S.parts.length<260;i++){ const a=rnd(TAU),s=rnd(20,110); S.parts.push({x,z,y:h+rnd(-10,10),vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:rnd(10,120),t:rnd(.3,.65),col,s:rnd()<.3?3:2}); } };
function heal(v,show){ const p=S.p; v*=S.heal; const used=Math.min(p.max-p.hp,v); p.hp+=used; S.healed+=used; p.hunger=Math.min(100,p.hunger+v*.5); if(show&&used>=1) num(p.x,p.z,used,'heal'); }
// A pool gives back a small share of her health, and always a little Blood Hunger.
function drink(v){ const p=S.p, used=Math.min(p.max-p.hp,p.max*Math.min(CQ.POOL_MAX,v*S.heal)); p.hp+=used; S.healed+=used; p.hunger=Math.min(100,p.hunger+2.5); if(used>=.5) num(p.x,p.z,used,'heal'); }
function hurt(v){ const p=S.p; if(S.mode!=='play'||CQ.god) return; v*=(1-S.c.armor)*(S.hunt==='short'?.6:1); p.hp-=v; S.taken+=v; p.hit=.22; p.lock=.42; S.shake=Math.min(9,S.shake+v*.35); num(p.x,p.z,v,'hurt'); spray(p.x,p.z,6,'#e2344a',50); sfx('hurt'); if(p.hp<=0){ p.hp=0; S.mode='dying'; S.end=1.9; sfx('death'); CQ.audio.boss(false); } }
const pool=(x,z,v)=>{ if(S.pools.length>70) S.pools.shift(); S.pools.push({x:x+rnd(-8,8),z:z+rnd(-6,6),v,t:S.poolT,s:clamp(.65+v*22,.7,1.35)}); };
function strike(f,dmg,o={}){ if(f.dead) return 0; const crit=rnd()<S.crit; dmg*=rnd(.9,1.1)*(crit?S.critX:1); const real=Math.min(f.hp,dmg); f.hp-=dmg; f.flash=.09; S.dealt+=real; if(!o.quiet){ num(f.x,f.z-f.d.h*.9,dmg,crit?'crit':'dmg'); sfx('hit'); }
  spray(f.x,f.z,crit?6:3); if(o.push&&f.d.mass<50){ const a=Math.atan2(f.z-o.pz,f.x-o.px); f.kx=(f.kx||0)+Math.cos(a)*o.push/f.d.mass; f.kz=(f.kz||0)+Math.sin(a)*o.push/f.d.mass; }
  if(o.bleed){ f.bleed=3; f.bd=o.bleed; } if(f.hp<=0) kill(f,o); return real; }
function kill(f,o){ f.dead=true; S.kills++; const boss=f.k==='crusader'; spray(f.x,f.z,boss?60:9); sfx(f.d.mass>5?'slam':'kill'); S.stains.push({x:f.x,z:f.z}); S.dead.push({k:f.k,x:f.x,z:f.z,flip:f.flip,t:0});
  if(boss){ S.mode='won'; S.end=3; S.shake=14; S.foes.forEach(g=>{ if(g!==f&&!g.dead){ g.dead=true; S.dead.push({k:g.k,x:g.x,z:g.z,flip:g.flip,t:0}); } }); S.tells=[]; S.arrows=[]; CQ.audio.boss(false); sfx('bell'); return; }
  pool(f.x,f.z,S.c.pool*(f.k==='brute'?3:1)*(o.rich?1+.45*up('rich'):1)); const n=f.k==='brute'?4:1; for(let i=0;i<n;i++) S.gems.push({x:f.x+rnd(-1,1)*(n>1?26:5),z:f.z+rnd(-1,1)*(n>1?26:5),v:f.d.xp/n,big:n>1});
  if(S.cls==='fang'&&up('burst')&&!o.chain&&rnd()<.16*up('burst')) S.queue.push({t:.07,fn:()=>{ boom(f.x,f.z,80,16+4*up('burst'),{chain:true}); heal(1,true); }}); }
function boom(x,z,r,dmg,o={}){ S.fx.push({k:o.fx||'boom',x,z,r,t:0,d:.32}); sfx('boom'); let n=0; for(const f of S.foes) if(!f.dead&&hyp(f.x-x,f.z-z)<r+f.d.r){ strike(f,dmg,{push:90,px:x,pz:z,...o}); n++; } return n; }
const nearest=(x,z,r,skip)=>{ let b=null,bd=r; for(const f of S.foes){ if(f.dead||(skip&&skip.includes(f))) continue; const d=hyp(f.x-x,f.z-z)-f.d.r; if(d<bd){ bd=d; b=f; } } return b; };
const reach=()=>98*(1+.18*up('reach'));

// The parasol is raised for WIND seconds, then lands; the blood orb gathers for CAST seconds, then flies. p.swing tells the renderer which strike is showing and how far along it is.
const WIND=.08, CAST=.16, SHOWN={fang:.26,hunt:.4,hex:.38};
function sweep(a,dmg){ const p=S.p; p.swing={a,t:WIND}; const R=reach(), h=.95+.34*up('arc'); let got=0; S.fx.push({k:'sweep',a,h,R,t:0,d:.26,s:S.hand=-(S.hand||-1)}); sfx('swing');
  for(const f of S.foes){ if(f.dead) continue; const dx=f.x-p.x,dz=f.z-p.z,d=hyp(dx,dz); if(d>R+f.d.r) continue; let q=Math.abs(Math.atan2(dz,dx)-a)%TAU; if(q>Math.PI) q=TAU-q; if(q>h&&d>f.d.r+18) continue; got+=strike(f,dmg,{push:150,px:p.x,pz:p.z,bleed:up('edge')*4}); }
  if(got){ heal(Math.min(got*S.c.leech,4),got*S.c.leech>2); if(S.p.hp<S.p.max) spray(p.x,p.z,3,'#e2344a',54); } }
function hexBurst(x,z,dmg,left,seen){ const r=66*(1+.22*up('wide')); S.fx.push({k:'hex',x,z,r,t:0,d:.36}); sfx('boom'); for(const f of S.foes) if(!f.dead&&hyp(f.x-x,f.z-z)<r+f.d.r){ strike(f,dmg,{push:60,px:x,pz:z,rich:true}); seen.push(f); }
  if(up('linger')) S.zones.push({x,z,r:r*.8,t:2.4,dmg:5+4*up('linger'),tick:0}); if(left>0){ const n=nearest(x,z,210,seen); if(n) S.queue.push({t:.11,fn:()=>{ S.fx.push({k:'link',x,z,x2:n.x,z2:n.z,t:0,d:.2}); hexBurst(n.x,n.z,dmg*.75,left-1,seen); }}); } }
// How near an enemy must be before she attacks by herself. It must also be on screen. Holding the mouse button ignores both.
const NEAR={hunt:280,hex:270}, far=f=>{ const c=CQ.cam, v=CQ.view; return !!(c&&v&&c.y<1e5)&&(Math.abs(f.x*Z-c.x)>v.hw-4||Math.abs(f.z*KZ-c.y)>v.hh-4); };
function attack(dt){ const p=S.p,c=S.c,aim=CQ.input.aim; p.cd-=dt; p.atk=Math.max(0,p.atk-dt); p.out+=dt; p.rest=p.moving||p.dash>0?0:p.rest+dt;
  if(S.cls==='hunt'&&p.reload>0){ p.reload-=dt; if(p.reload<=0){ p.ammo=6; sfx('reload'); } return; }
  if(p.cd>0) return; const rng=NEAR[S.cls]||reach()+6, away=aim?[]:S.foes.filter(far); let tx,tz,f=null;
  if(aim){ tx=aim.x;tz=aim.z; } else { f=nearest(p.x,p.z,rng,away); if(!f) return; tx=f.x;tz=f.z; }
  const a=Math.atan2(tz-p.z,tx-p.x); p.face=a; p.atk=.2; p.look=.45; p.out=p.rest=0; const q=S.haste;
  if(S.cls==='fang'){ p.cd=c.rate*q*.82**up('quick'); p.swing={a,t:0}; S.queue.push({t:WIND,fn:()=>sweep(a,c.dmg)}); for(let i=1;i<=up('multi');i++) S.queue.push({t:WIND+.13*i,fn:()=>sweep(a+(i===1?Math.PI:Math.PI/2),c.dmg*.75)}); }
  else if(S.cls==='hunt'){ p.cd=c.rate*q*.8**up('quick'); p.swing={a,t:0}; p.ammo--; if(p.ammo<=0) p.reload=1.35*q*.7**up('reload'); const n=1+up('multi'); sfx('shot'); for(let i=0;i<n;i++) fire(a+(i-(n-1)/2)*.13,1,true); }
  else { p.cd=c.rate*q*.82**up('quick'); p.swing={a,t:0}; S.queue.push({t:CAST,fn:()=>{ sfx('cast'); const aim=CQ.input.aim; if(aim){ tx=aim.x;tz=aim.z; } else if(f){ tx=f.x;tz=f.z; } const used=[]; for(let i=0;i<=up('twin');i++){ let x=tx,z=tz; if(i){ const g=nearest(p.x,p.z,rng,away.concat(used,f||[])); if(!g) break; used.push(g); x=g.x;z=g.z; } const d=Math.min(hyp(x-p.x,z-p.z),330)||1, b=Math.atan2(z-p.z,x-p.x); S.shots.push({k:'hex',gun:!i,x:p.x+Math.cos(b)*14,z:p.z+Math.sin(b)*14,vx:Math.cos(b)*400,vz:Math.sin(b)*400,t:Math.max(.05,d/400),r:12}); } }}); } }
function fire(a,m=1,gun=false){ const p=S.p; S.shots.push({k:'shot',gun,x:p.x+Math.cos(a)*18,z:p.z+Math.sin(a)*18,vx:Math.cos(a)*620,vz:Math.sin(a)*620,a,t:.62,r:7+3*up('big'),dmg:S.c.dmg*m,pierce:up('pierce'),ric:up('ricochet'),seen:[]}); }
function hunger(){ const p=S.p; if(p.hunger<60) return; p.hunger-=60; sfx('hunger'); S.shake=7;
  if(S.cls==='fang'){ S.fx.push({k:'nova',x:p.x,z:p.z,r:170,t:0,d:.45}); let g=0; for(const f of S.foes) if(!f.dead&&hyp(f.x-p.x,f.z-p.z)<170+f.d.r) g+=strike(f,S.c.dmg*2.6,{push:320,px:p.x,pz:p.z}); heal(Math.min(18,g*.06),true); }
  else if(S.cls==='hunt') for(let w=0;w<2;w++) S.queue.push({t:w*.16,fn:()=>{ sfx('shot'); for(let i=0;i<14;i++) fire(i/14*TAU+w*.22,1.3); }});
  else boom(p.x,p.z,230,S.c.dmg*2.4,{fx:'nova',rich:true,push:220}); }

// Just outside the view, on walkable ground, in the area the queen is in.
function spot(){ const r=[M.rects.street,M.rects.yard,M.rects.nave][S.area], v=CQ.view||{hw:225,hh:128}, cx=CQ.cam&&CQ.cam.y<1e5?CQ.cam.x:S.p.x*Z, cy=CQ.cam&&CQ.cam.y<1e5?CQ.cam.y:S.p.z*KZ;
  for(let i=0;i<60;i++){ const a=rnd(Math.max(r[0]+12,cx-v.hw-170),Math.min(r[2]-12,cx+v.hw+170)), b=rnd(Math.max(r[1]+10,cy-v.hh-150),Math.min(r[3]-8,cy+v.hh+190)); if(Math.abs(a-cx)<v.hw+22&&b>cy-v.hh-14&&b<cy+v.hh+52) continue; const w=P2W(a,b); if(open(w.x,w.z,15)) return w; } return null; }
function spawn(k,x,z){ const d=CQ.FOES[k], pr=Math.min(1,S.t/S.dur)*(S.hunt==='short'?.45:1); if(x===undefined){ const w=spot(); if(!w) return null; x=w.x; z=w.z; }
  const hp=d.hp*(k==='crusader'?(S.hunt==='short'?.4:1):1+pr*1.8); const f={k,d,x,z,hp,max:hp,speed:d.speed*rnd(.92,1.1),anim:rnd(9),flash:0,cd:rnd(1,2.4),side:rnd()<.5?-1:1,flip:false}; S.foes.push(f); return f; }
function director(dt){ const pr=Math.min(1,S.t/S.dur)*(S.hunt==='short'?.55:1); if(S.boss){ S.spawn-=dt; if(S.spawn<=0&&S.foes.length<11){ S.spawn=1.7; spawn(rnd()<.5?'hunter':'hound'); } return; }
  const py=S.p.z*KZ, px=S.p.x*Z;
  if(!S.sealed){ if(py<-64){ S.sealed=true; S.shake=5; sfx('slam'); CQ.hint('The gate falls shut behind her. The cathedral waits at the top of the street.',5); } else return; }
  if(S.area===0){ if(S.t>=S.dur/2&&!S.open1){ S.open1=true; sfx('bell'); S.exit=P2W(...M.yardGate); CQ.hint('The graveyard gate stands open.',5); } if(py<M.yardIn){ S.area=1; S.exit=null; CQ.hint('Her kind lie here, under the church that buried them.',5); } }
  else { if(S.t>=S.dur&&!S.open2){ S.open2=true; sfx('bell'); S.exit=P2W(...M.door); CQ.hint('The cathedral doors open from within.',5); } if(S.open2&&py<M.top+22&&Math.abs(px-M.door[0])<36){ S.trans=1; S.moved=false; return; } }
  let w=CQ.WAVES[0]; for(const q of CQ.WAVES) if(pr>=q.p) w=q;
  S.spawn-=dt*w.rate; while(S.spawn<=0){ S.spawn+=1; if(S.foes.length>=w.cap) continue; let tot=0; for(const k in w.mix) tot+=w.mix[k]; let r=rnd(tot); for(const k in w.mix){ r-=w.mix[k]; if(r<=0){ spawn(k); break; } } }
  if(S.elite<CQ.ELITES.length&&pr>=CQ.ELITES[S.elite]){ S.elite++; if(S.hunt==='full'||S.elite%3===1){ spawn('brute'); CQ.hint('Heavy steps on the stones.',2.5); } } }

// A tell marks ground, waits, then lands. Shapes: ring, donut, cone, lane.
const inside=(t,x,z,r)=>{ const dx=x-t.x,dz=z-t.z,d=hyp(dx,dz); if(t.k==='ring') return d<t.r+r*.4; if(t.k==='donut') return d<t.r&&d>t.r0; if(t.k==='cone'){ let q=Math.abs(Math.atan2(dz,dx)-t.a)%TAU; if(q>Math.PI) q=TAU-q; return d<t.r&&q<t.h; }
  const al=dx*Math.cos(t.a)+dz*Math.sin(t.a), sd=Math.abs(-dx*Math.sin(t.a)+dz*Math.cos(t.a)); return al>-10&&al<t.len&&sd<t.w/2; }; CQ.inside=inside;
const tell=o=>{ S.tells.push({t:0,...o}); sfx('tell'); };
function touch(f){ if(S.p.lock>0) return; f.atk=.25; hurt(f.k==='crusader'&&f.st==='rush'?36:(f.k==='brute'?26:f.d.dmg)*(1+.4*Math.min(1,S.t/S.dur))); }
// The dash passes through projectiles only. Running into an enemy ends it and hurts; one she only grazes, or is dashing away from, does not stop her.
function bump(p){ for(const f of S.foes){ if(f.dead||f.flee) continue; const dx=f.x-p.x,dz=f.z-p.z,d=hyp(dx,dz)||1,R=f.d.r+17; if(d>=R||dx*p.dx+dz*p.dz<=d*.5) continue; p.x=f.x-dx/d*(R-1); p.z=f.z-dz/d*(R-1); p.dash=0; touch(f); return; } }
function enterNave(){ const n=P2W(...M.nave),b=P2W(...M.boss),p=S.p; S.area=2; near=CQ.solids; tick=0; S.exit=null; p.x=n.x; p.z=n.z; p.dash=0; for(const k of['foes','shots','arrows','pools','gems','zones','tells','parts','fx','dead','queue','nums','stains']) S[k]=[]; S.boss=spawn('crusader',b.x,b.z); Object.assign(S.boss,{st:'walk',cd:2.4,i:0}); S.spawn=8; CQ.audio.boss(true); sfx('bell'); CQ.hint('The church has sent its champion. Read the marked ground and leave it.',6); }
function bossThink(f,dt){ const p=S.p,dx=p.x-f.x,dz=p.z-f.z,d=hyp(dx,dz), rage=f.hp<f.max*.5, sp=rage?.88:1; f.cd-=dt;
  if(rage&&!f.raged){ f.raged=true; CQ.hint('He prays louder. His blows come faster.',4); S.shake=8; }
  if(f.st==='rush'){ f.rt-=dt; f.x+=Math.cos(f.ra)*760*dt; f.z+=Math.sin(f.ra)*760*dt; const c=collide(f,30); if(f.rt<=0||c){ f.st='rest'; f.cd=.9*sp; if(c){ S.shake=9; sfx('slam'); f.cd+=.6; } } return; }
  if(f.st==='wind') return; if(f.st==='rest'){ if(f.cd<=0){ f.st='walk'; f.cd=rnd(.5,1.1)*sp; f.pose=null; } return; }
  f.pose=null; if(d>60){ f.x+=dx/d*f.speed*(rage?1.25:1)*dt; f.z+=dz/d*f.speed*(rage?1.25:1)*dt; f.anim+=dt*8; } f.flip=dx<0; if(f.cd>0||d>430) return;
  const a=Math.atan2(dz,dx), done=(pose,c)=>{ f.pose=pose; f.st='rest'; f.cd=c*sp; }; f.st='wind'; f.i++;
  const k=d>190?(f.i%3?'charge':'slam'):(['arc','slam','arc','charge'][f.i%4]);
  if(k==='arc'){ f.pose='arc'; tell({k:'cone',x:f.x,z:f.z,a,h:1.15,r:185,d:CQ.TELLS.arc*sp,dmg:36,end:()=>{ done('arc2',.75); S.shake=5; sfx('swing'); if(rage){ f.st='wind'; f.pose='arc'; tell({k:'cone',x:f.x,z:f.z,a:Math.atan2(p.z-f.z,p.x-f.x),h:1.15,r:185,d:CQ.TELLS.arc2,dmg:34,end:()=>done('arc2',1)}); } }}); }
  else if(k==='charge'){ f.pose='charge'; tell({k:'lane',x:f.x,z:f.z,a,w:96,len:500,d:CQ.TELLS.charge*sp,dmg:40,end:()=>{ f.st='rush'; f.ra=a; f.rt=.6; sfx('dash'); }}); }
  else { f.pose='slam'; tell({k:'ring',x:f.x,z:f.z,r:175,d:CQ.TELLS.slam*sp,dmg:44,end:()=>{ done('slam2',1.1); S.shake=12; sfx('slam'); S.fx.push({k:'boom',x:f.x,z:f.z,r:175,t:0,d:.4}); if(rage){ f.st='wind'; f.pose='slam2'; tell({k:'donut',x:f.x,z:f.z,r0:165,r:320,d:CQ.TELLS.wave,dmg:36,end:()=>{ done('slam2',1.1); S.shake=9; sfx('slam'); }}); } }}); } }
function foeStep(dt){ const p=S.p, grid=new Map(), key=(x,z)=>(Math.floor(x/40)+500)*1000+Math.floor(z/40)+500; for(const f of S.foes){ const k=key(f.x,f.z); (grid.get(k)||grid.set(k,[]).get(k)).push(f); }
  for(const f of S.foes){ if(f.dead) continue; f.flash=Math.max(0,f.flash-dt); if(f.bleed>0){ f.bleed-=dt; f.bt=(f.bt||0)-dt; if(f.bt<=0){ f.bt=.5; strike(f,f.bd*.5,{quiet:true}); if(f.dead) continue; } }
    if(f.k==='crusader'){ bossThink(f,dt); if(f.st!=='rush') collide(f,30); }
    else { const dx=p.x-f.x,dz=p.z-f.z,d=hyp(dx,dz)||1; let vx=dx/d,vz=dz/d,s=f.speed; f.cd-=dt; f.atk=Math.max(0,(f.atk||0)-dt);
      if(d>980||(S.area===1&&f.z*KZ>-M.L-32&&d>300)){ const w=spot(); if(w){ f.x=w.x;f.z=w.z; } }
      if(f.k==='hound'&&!f.flee){ if(f.leap>0){ f.leap-=dt; vx=f.lx;vz=f.lz;s=330; f.atk=.1; } else if(f.crouch>0){ f.crouch-=dt; s=0; if(f.crouch<=0){ f.leap=.36; f.lx=dx/d;f.lz=dz/d; f.cd=rnd(2,3.4); } } else if(d<170&&f.cd<=0) f.crouch=.38; }
      if(f.k==='acolyte'&&!f.flee){ if(d<230){ vx=-vx;vz=-vz; s*=.7; } else if(d<300){ vx=-dz/d*f.side;vz=dx/d*f.side; s*=.5; } if(f.aim>0){ f.aim-=dt; s=0; f.atk=.1; if(f.aim<=0) S.arrows.push({x:f.x+dx/d*16,z:f.z+dz/d*16,vx:dx/d*215,vz:dz/d*215,a:Math.atan2(dz,dx),t:2.6,dmg:f.d.dmg*(1+.4*Math.min(1,S.t/S.dur))}); } else if(d<380&&f.cd<=0){ f.aim=.55; f.cd=rnd(2.6,4); } }
      if(f.k==='brute'){ if(f.wind){ s=0; } else if(d<105&&f.cd<=0){ f.wind=1; s=0; tell({k:'ring',x:f.x+dx/d*34,z:f.z+dz/d*34,r:88,d:.95,dmg:f.d.dmg,src:f,end:()=>{ f.wind=2; f.cd=2.6; S.shake=6; sfx('slam'); S.queue.push({t:.5,fn:()=>f.wind=0}); }}); } }
      if(f.stuck>0){ f.stuck-=dt; const t=vx; vx=vx*.25-vz*f.side; vz=vz*.25+t*f.side; }
      for(let gx=-1;gx<2;gx++) for(let gz=-1;gz<2;gz++) for(const g of grid.get(key(f.x+gx*40,f.z+gz*40))||[]){ if(g===f||g.dead) continue; const ax=f.x-g.x,az=f.z-g.z,q=hyp(ax,az)||1,m=f.d.r+g.d.r; if(q<m){ const w=(m-q)*.16*g.d.mass/(f.d.mass+g.d.mass)*2; f.x+=ax/q*w; f.z+=az/q*w; } }
      const near=d<f.d.r+13&&!f.flee; if(near) s=0; f.x+=(vx*s+(f.kx||0))*dt; f.z+=(vz*s+(f.kz||0))*dt; f.kx=(f.kx||0)*.86; f.kz=(f.kz||0)*.86; if(s>0) f.anim+=dt*s*.1; f.flip=dx<0!==!!f.flee; if(collide(f,f.d.r*.8)&&rnd()<.12){ f.stuck=.7; if(rnd()<.3) f.side*=-1; } }
    if(!f.flee&&hyp(p.x-f.x,p.z-f.z)<f.d.r+17&&!(f.wind===1)) touch(f); }
  S.foes=S.foes.filter(f=>!f.dead); }

CQ.takeUpgrade=id=>{ S.ups[id]=up(id)+1; S.pend--; sfx('pick'); S.p.lock=Math.max(S.p.lock,.5); };
CQ.choices=()=>{ const l=CQ.UPGRADES[S.cls].filter(x=>up(x.id)<x.max); for(let i=l.length-1;i>0;i--){ const j=Math.floor(rnd(i+1)); [l[i],l[j]]=[l[j],l[i]]; } return l.slice(0,3); };
CQ.step=dt=>{ if(S.trans>0){ S.trans-=dt; if(!S.moved&&S.trans<.5){ S.moved=true; enterNave(); S.pan=4.2; } return; } if(S.pan>0){ S.pan-=dt; return; } const p=S.p, I=CQ.input, live=S.mode==='play'; if(!(tick++%15)) near=CQ.solids.filter(q=>Math.abs(q.x-p.x)<1400&&Math.abs(q.z-p.z)<1700); S.shake*=.88;
  if(live){ S.clock+=dt; if(S.boss) S.bt=(S.bt||0)+dt; else if(S.sealed) S.t=Math.min(S.t+dt,S.area?S.dur:S.dur/2); p.lock-=dt; p.hit=Math.max(0,p.hit-dt); if(p.swing&&(p.swing.t+=dt)>SHOWN[S.cls]) p.swing=null; p.dashCd=Math.max(0,p.dashCd-dt);
    let mx=I.mx,mz=I.mz; const m=hyp(mx,mz); p.moving=m>.1; if(m>1){ mx/=m;mz/=m; }
    if(I.dash&&p.dash<=0&&p.dashCd<=0){ p.dash=.19; const a=m>.1?Math.atan2(mz,mx):p.face; p.dx=Math.cos(a);p.dz=Math.sin(a); sfx('dash'); } I.dash=false;
    if(p.dash>0){ p.dash-=dt; p.x+=p.dx*820*dt; p.z+=p.dz*820*dt; bump(p); if(p.dash<=0) p.dashCd=1.2; S.fx.push({k:'ghost',x:p.x,z:p.z,dir:p.dir,flip:p.flip,t:0,d:.2}); }
    else { p.x+=mx*p.speed*dt; p.z+=mz*p.speed*dt; } p.anim+=dt*(p.moving?11:3); collide(p,15);
    if(I.aim) p.face=Math.atan2(I.aim.z-p.z,I.aim.x-p.x); else if(p.moving&&(p.look-=dt)<=0) p.face=Math.atan2(mz,mx);
    const cx=Math.cos(p.face),cz=Math.sin(p.face); if(Math.abs(cx)>.5){ p.dir='s'; p.flip=cx<0; } else { p.dir=cz<0?'u':'d'; p.flip=false; }
    attack(dt); if(I.hunger) hunger(); I.hunger=false; director(dt); }
  for(const q of S.queue) q.t-=dt; const due=S.queue.filter(q=>q.t<=0); S.queue=S.queue.filter(q=>q.t>0); if(live) due.forEach(q=>q.fn());
  if(live) foeStep(dt);
  for(const t of S.tells){ t.t+=dt; if(t.src&&t.src.dead){ t.done=true; continue; } if(t.t>=t.d){ t.done=true; if(live&&inside(t,p.x,p.z,15)) hurt(t.dmg); if(S.mode==='play') t.end(); } } S.tells=S.tells.filter(t=>!t.done);
  for(const s of S.shots){ s.x+=s.vx*dt; s.z+=s.vz*dt; s.t-=dt; if(s.k==='hex'){ if(s.t<=0||S.foes.some(f=>hyp(f.x-s.x,f.z-s.z)<f.d.r+6)){ s.t=0; hexBurst(s.x,s.z,S.c.dmg,up('chain'),[]); } continue; }
    for(const f of S.foes){ if(f.dead||s.seen.includes(f)||hyp(f.x-s.x,f.z-s.z)>f.d.r+s.r) continue; s.seen.push(f); strike(f,s.dmg,{push:110,px:s.x-s.vx,pz:s.z-s.vz}); if(up('big')) boom(s.x,s.z,30+14*up('big'),s.dmg*.35);
      if(s.pierce>0) s.pierce--; else if(s.ric>0){ s.ric--; const n=nearest(s.x,s.z,240,s.seen); if(n){ s.a=Math.atan2(n.z-s.z,n.x-s.x); s.vx=Math.cos(s.a)*620; s.vz=Math.sin(s.a)*620; s.t=.45; } else s.t=0; } else s.t=0; break; }
    if(!inWay(s.x,s.z)) s.t=0; } S.shots=S.shots.filter(s=>s.t>0);
  for(const a of S.arrows){ a.x+=a.vx*dt;a.z+=a.vz*dt;a.t-=dt; if(live&&p.lock<=0&&p.dash<=0&&hyp(a.x-p.x,a.z-p.z)<18){ hurt(a.dmg); a.t=0; } if(!inWay(a.x,a.z)) a.t=0; } S.arrows=S.arrows.filter(a=>a.t>0);
  for(const z of S.zones){ z.t-=dt; z.tick-=dt; if(z.tick<=0){ z.tick=.5; for(const f of S.foes) if(!f.dead&&hyp(f.x-z.x,f.z-z.z)<z.r+f.d.r) strike(f,z.dmg*.5,{quiet:true,rich:true}); } } S.zones=S.zones.filter(z=>z.t>0);
  for(const q of S.pools){ q.t-=dt; if(live&&hyp(q.x-p.x,q.z-p.z)<36){ q.t=0; drink(q.v); sfx('drink'); S.fx.push({k:'sip',x:q.x,z:q.z,t:0,d:.3}); } } S.pools=S.pools.filter(q=>q.t>0);
  for(const g of S.gems){ const dx=p.x-g.x,dz=p.z-g.z,d=hyp(dx,dz); if(d<160||g.pull||S.boss){ g.pull=(g.pull||140)+900*dt; g.x+=dx/d*Math.min(d,g.pull*dt); g.z+=dz/d*Math.min(d,g.pull*dt); } if(live&&d<18){ g.got=true; S.xp+=g.v; sfx('gem'); while(S.xp>=S.need){ S.xp-=S.need; S.level++; S.need=Math.round(S.need*1.34+5); if(CQ.choices().length){ S.pend++; sfx('level'); } } } } S.gems=S.gems.filter(g=>!g.got); if(S.gems.length>220) S.gems.splice(0,20);
  for(const a of['nums','fx','dead']){ for(const o of S[a]) o.t+=dt; S[a]=S[a].filter(o=>o.t<(o.d||(a==='nums'?.7:.9))); }
  for(const q of S.parts){ q.t-=dt; q.x+=q.vx*dt; q.z+=q.vz*dt; q.y+=q.vy*dt; q.vy-=420*dt; if(q.y<0){ q.y=0; q.vx=q.vz=0; } } S.parts=S.parts.filter(q=>q.t>0);
  if(!live){ p.anim+=dt*5; S.end-=dt; } };
}
