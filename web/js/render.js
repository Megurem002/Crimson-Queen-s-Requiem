'use strict';
{
const Z=CQ.Z, K=CQ.K, KZ=K*Z, C=CQ.C, M=CQ.MAP, mk=CQ.mk, P2W=CQ.P2W; let cv,g,W,H,sc=1,dark,dg,A={},time=0; const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const glow=(r,a,b)=>{ const c=mk(r*2,r*2),x=c.getContext('2d'),q=x.createRadialGradient(r,r,0,r,r,r); q.addColorStop(0,a); q.addColorStop(1,b); x.fillStyle=q; x.fillRect(0,0,r*2,r*2); return c; };
const inR=(x,y,b,m=0)=>x>=b[0]-m&&y>=b[1]-m&&x<=b[2]+m&&y<=b[3]+m;
const quad=(c,x,y,w,h,col)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(x,y-h); c.lineTo(x+w,y); c.lineTo(x,y+h); c.lineTo(x-w,y); c.fill(); };
const PAL={ cob:['#2d2823','#332e29','#28231f','#38322c'], slab:['#443d36','#4b443d','#3f3832','#51493f'], walk:['#39332d','#3f3832','#342e29','#443d36'], dirt:['#24201a','#29251d','#1f1b16','#2f2a20'], path:['#3a342c','#403930','#342e27','#463e34'], n1:['#3b3632','#423c37','#37322e','#474039'], n2:['#1f1b19','#24201d','#1b1816','#282320'] };
// The ground is baked in 512-pixel squares as the camera nears them, and the farthest are dropped again.
const CH=512, chunks=new Map();
// Names the paving at a point; 64x32 diamonds are laid over everything.
function kind(x,y){ if(y>5000) return y<7015&&y>6360&&Math.abs(x)<420?'nave':null; const a=Math.abs(x), Y0=-M.L;
  if(y>8) return a<104?(a<50?'slab':'cob'):y<230&&a<700?'dirt':null;
  if(y>Y0){ if(a<M.W){ if(a>258) return 'walk'; if(a<66) return 'slab'; return M.plazas.some(p=>Math.hypot(x-p[0],(y-p[1])*2)<176)?'slab':'cob'; } if(y<Y0+160) return x>-760&&x<M.XL+500?'dirt':null; return a<640?(y<Y0+300?'dirt':'walk'):null; }
  if(x<-760||x>M.XL+500||y<M.top-40) return null; return Math.abs(y-M.mid)<24||Math.abs(x-M.door[0])<64||(a<44&&y>M.mid)||(y<M.top+44)||Math.abs(((x+1400)%1360)-680)<30?'path':'dirt'; }
// Every paving has a dozen ready-made 64x32 diamonds, so laying ground is only stamping.
const TILES={}, TV=12;
function tiles(k){ if(TILES[k]) return TILES[k]; const set=PAL[k], check=k==='n1'||k==='n2', cv=mk(68*TV,36), c=cv.getContext('2d');
  for(let v=0;v<TV;v++){ const R=CQ.rng(v*977+k.charCodeAt(0)*31+k.length), sx=v*68+34, sy=18; quad(c,sx,sy,32.6,16.6,'#15110e');
    const m=check?1:k==='slab'?2:k==='dirt'?3:4; for(let a=0;a<m;a++) for(let b=0;b<m;b++){ const x=sx+(a-b)*32/m,y=sy+(a+b+1-m)*16/m,col=set[R()*4|0],w=32/m-(k==='slab'||check?.8:1.3); if(k==='dirt'){ quad(c,x,y,w+.6,w/2+.4,col); if(R()<.34){ c.fillStyle=R()<.5?'#4a4634':'#3a3828'; c.fillRect(x|0,(y|0)-2,1,3); c.fillRect((x|0)+2,(y|0)-1,1,2); } } else { quad(c,x,y,w,w/2,col); if(R()<.3){ c.fillStyle='#ffffff10'; c.fillRect(x-w*.4|0,y-w*.2|0,w*.5|0,1); } if(R()<.05) quad(c,x,y,w*.5,w*.25,'#1b1714'); } } }
  return TILES[k]=cv; }
function bake(cx,cy){ const cv=mk(CH,CH),c=cv.getContext('2d'),x0=cx*CH,y0=cy*CH; c.fillStyle='#0e0b09'; c.fillRect(0,0,CH,CH); let any=false;
  for(let j=-1;j<CH/16+2;j++) for(let i=-1;i<CH/64+2;i++){ const sx=i*64+(j&1)*32, sy=j*16; let k=kind(sx+x0,sy+y0); if(!k) continue; any=true; const ai=i+cx*CH/64, aj=j+cy*CH/16; if(k==='nave') k=(((ai*2+(aj&1)+aj)>>1)+(aj>>1)&1)?'n1':'n2';
    const v=CQ.rng(ai*7919+aj*104729)()*TV|0; c.drawImage(tiles(k),v*68,0,68,36,sx-34,sy-18,68,36); }
  if(any) detail(c,x0,y0); return {cv,c,x:x0,y:y0}; }
function detail(c,x0,y0){ const X=x=>x-x0, Y=y=>y-y0, hitY=(a,b)=>b>=y0&&a<=y0+CH;
  if(y0>5000){ naveFloor(c,x0,y0); return; } const Y0=-M.L, W=M.W;
  if(hitY(Y0,0)) for(const s of[-1,1]){ const a=Math.max(Y0,y0-30),b=Math.min(-34,y0+CH); c.fillStyle='#14100d'; c.fillRect(X(s*(W+2)-2),Y(a),4,b-a); c.fillStyle='#5d544a'; c.fillRect(X(s*(W+6)-2),Y(a),3,b-a);
    c.fillStyle='#14100d'; c.fillRect(X(s*258-2),Y(a),5,b-a); c.fillStyle='#6b6155'; c.fillRect(X(s*258-2+(s>0?2:-1)),Y(a),2,b-a); c.fillStyle='#14100d'; for(let y=Math.ceil(a/26)*26;y<b;y+=26) c.fillRect(X(s*258-2),Y(y),5,1); }
  for(const[a,b]of M.steps){ if(!hitY(a-10,b+20)) continue; const n=Math.round((b-a)/10); for(let i=0;i<n;i++){ const y=Y(a+i*10), t=i/n; c.fillStyle=`rgb(${92-t*22|0},${83-t*20|0},${73-t*18|0})`; c.fillRect(X(-W),y,W*2,6); c.fillStyle='#8a7d6c'; c.fillRect(X(-W),y+5,W*2,1); c.fillStyle='#1d1814'; c.fillRect(X(-W),y+6,W*2,4); const q=CQ.rng(i+b); for(let k=0;k<24;k++){ c.fillStyle='#00000030'; c.fillRect(X(-W)+q()*(W*2-8)|0,y,1+q()*8|0,5); } } for(const s of[-1,-.34,.34,1]){ const x=X(Math.round(s*(W+4))-9); c.fillStyle='#2a241f'; c.fillRect(x,Y(a-6),18,b-a+14); c.fillStyle='#6b6155'; c.fillRect(x,Y(a-6),12,b-a+4); c.fillStyle='#8a7d6c'; c.fillRect(x,Y(a-6),3,b-a+4); } }
  // Open graves, and the soft shadow every front throws on the ground before it
  for(const[x,y]of M.holes){ c.fillStyle='#3b3226'; c.fillRect(X(x-24),Y(y-12),48,24); c.fillStyle='#080605'; c.fillRect(X(x-18),Y(y-8),36,16); }
  if(hitY(M.top-12,M.top+38)){ const sh=c.createLinearGradient(0,Y(M.top-12),0,Y(M.top+38)); sh.addColorStop(0,'#000000a0'); sh.addColorStop(1,'#00000000'); c.fillStyle=sh; c.fillRect(0,Y(M.top-12),CH,50); } }
// Nave: chequered stone, red carpet, the crusader's seal
function naveFloor(d,x0,y0){ const U=x=>x-x0, V=y=>y-y0; d.fillStyle='#3a0d19'; d.fillRect(U(-38),V(6440),76,580); d.fillStyle='#571325'; d.fillRect(U(-33),V(6440),66,580); d.fillStyle='#8d6a34'; d.fillRect(U(-35),V(6440),2,580); d.fillRect(U(33),V(6440),2,580);
  const x=U(0),y=V(6610); for(const[rr,col,w]of[[112,'#1d1916',18],[104,'#8d6a34',3],[96,'#6e1a2c',3],[62,'#8d6a34',3]]){ d.strokeStyle=col; d.lineWidth=w; d.beginPath(); d.ellipse(x,y,rr,rr*K,0,0,7); d.stroke(); } d.save(); d.translate(x,y); d.scale(1,K); d.fillStyle='#6e1a2c'; for(let i=0;i<8;i++){ d.save(); d.rotate(i*Math.PI/4); d.beginPath(); d.moveTo(0,i%2?-44:-62); d.lineTo(6,-15); d.lineTo(-6,-15); d.fill(); d.restore(); } d.restore();
  for(const s of[-1,1]){ const q=d.createLinearGradient(U(s*190),0,U(s*330),0); q.addColorStop(0,'#08060500'); q.addColorStop(1,'#080605'); d.fillStyle=q; d.fillRect(s<0?U(-430):U(190),0,240,CH); } }
function ground(ox,oy){ const a=Math.floor(-ox/CH),b=Math.floor((W-ox)/CH),e=Math.floor(-oy/CH),f=Math.floor((H-oy)/CH); let spare=1;
  for(let j=e-1;j<=f+1;j++) for(let i=a-1;i<=b+1;i++){ const k=i+','+j, seen=i>=a&&i<=b&&j>=e&&j<=f; let q=chunks.get(k); if(!q){ if(!seen){ const px=i<a?-ox-(i+1)*CH:i>b?i*CH+ox-W:0, py=j<e?-oy-(j+1)*CH:j>f?j*CH+oy-H:0; if(!spare||Math.max(px,py)>220) continue; spare=0; } q=bake(i,j); chunks.set(k,q); } if(seen) g.drawImage(q.cv,q.x+ox,q.y+oy); }
  if(chunks.size>48) for(const[k,q]of chunks) if(Math.abs(q.x+ox)>1700||Math.abs(q.y+oy)>1700) chunks.delete(k); }
function stain(x,y){ for(const i of new Set([Math.floor((x-15)/CH),Math.floor((x+15)/CH)])) for(const j of new Set([Math.floor((y-8)/CH),Math.floor((y+8)/CH)])){ const q=chunks.get(i+','+j); if(q){ q.c.globalAlpha=.34; q.c.drawImage(CQ.fx.pool,Math.round(x-q.x-15),Math.round(y-q.y-7)); q.c.globalAlpha=1; } } }
// Everything that stands still: rows of houses flanking the street, the gate, the fronts, the nave.
let scene=[];
function buildScene(){ scene=[]; const B=A.B,s=A.S,add=(a,x,y,o={})=>scene.push({a,x,y,...o}), R=CQ.rng(19);
  const Y0=-M.L, E=M.W+8, row=(side,edge,y0,y1,kinds,gap)=>{ let y=y0,prev=0,last=''; while(y>y1){ let k; do k=kinds[R()*kinds.length|0]; while(k===last); last=k; const b=B[k]; if(prev) y-=prev+b.H+gap; prev=b.H; if(y<y1) break; add(b,side*(edge+b.W),y,{win:-side,b:1}); } };
  for(const q of[-1,1]){ row(q,E,q<0?-40:-72,Y0+310,['townA','townB','townC','townB'],26); row(q,E+122,-10,Y0+310,['tall','townB','house'],-6); for(let y=Y0+270;y>Y0+10;y-=56) add(A.P.tree,q*(E+30+(y&31)),y,{}); for(let y=Y0+255;y>Y0;y-=52) add(A.P.cross,q*(E+84+(y&15)*3),y,{}); }
  add(s.gate,0,2,{hide:1,gate:1}); for(const q of[-1,1]){ add(s.cwall,q*388,2,{hide:1}); for(let i=0;i<9;i++) add(A.P.tree,q*(130+i*44),60+(i*53)%90,{}); }
  for(let x=-714;x<M.XL+420;x+=64) if(Math.abs(x+22)>60||x<-90) add(s.rail,x+6,Y0-34,{}); add(s.ygate,0,Y0-34,{ygate:1});
  for(const[k,x]of M.fronts) add(s[k],x,M.top-6,{door:k==='cathedral',glow:k}); for(let x=-700;x<M.XL+600;x+=190) add(A.P.tree,x+40,M.top-13,{});
  for(let y=M.top+30;y<M.bot;y+=46) for(const x of[-400,M.XL+56]){ add(A.P.tree,x+(y*7&31),y,{}); add(A.P.tree,x+(x<0?-70:70)+(y*5&31),y+14,{}); }
  for(let x=-700;x<M.XL+400;x+=112) if(Math.abs(x)>M.W+70) add(A.P.tree,x+(x*7&31),Y0+50-(x&31),{});
  add(s.apse,0,6402,{}); for(const q of[-1,1]) for(let i=0;i<5;i++) add(s.pillar,q*216,6440+i*128,{}); }
CQ.initArt=()=>{ A.F=CQ.makeFoes(); A.B=CQ.makeBuildings(); A.P=CQ.makeProps(); A.S=CQ.makeScenery(); A.W=CQ.makeWeapons(); sheet('walk','img/queen-walk.png'); sheet('idle','img/queen-idle.png'); sheet('fang','img/queen-fang.png',128); sheet('hunt','img/queen-hunt.png',128); sheet('hex','img/queen-hex.png',128); for(const k of['carriage','barrels','crates','candles','pew','altar','fountain','stall','well','tomb','obelisk']) A.P[k]=A.S[k]; A.light=CQ.glassLight(); A.cold=glow(128,'#9db8ec2c','#9db8ec00'); A.cut=glow(128,'#000f','#0000'); A.warm=glow(96,'#e8953a5c','#e8953a00'); A.red=glow(96,'#e2344a55','#e2344a00'); A.fog=glow(200,'#a3988218','#a3988200'); CQ.art=A; A.haze=mk(160,90); const c=A.haze.getContext('2d'); let q=c.createLinearGradient(0,0,0,52); q.addColorStop(0,'#8a7c6440'); q.addColorStop(1,'#8a7c6400'); c.fillStyle=q; c.fillRect(0,0,160,90); q=c.createRadialGradient(80,48,26,80,48,98); q.addColorStop(0,'#08050400'); q.addColorStop(1,'#080504b8'); c.fillStyle=q; c.fillRect(0,0,160,90); };
CQ.prepRun=cls=>{ (A.Q=A.Q||{})[cls]=A.Q[cls]||CQ.makeQueen(); chunks.clear(); for(const k in PAL) tiles(k); buildScene(); };
CQ.initView=()=>{ cv=document.getElementById('view'); g=cv.getContext('2d',{alpha:false}); const fit=()=>{ const d=window.devicePixelRatio||1,w=innerWidth*d,h=innerHeight*d; sc=Math.max(1,Math.round(Math.min(h/262,w/330))); W=Math.ceil(w/sc); H=Math.ceil(h/sc); cv.width=W; cv.height=H; CQ.px2=d/sc; CQ.view={hw:W/2,hh:H/2}; dark=mk(Math.ceil(W/4),Math.ceil(H/4)); dg=dark.getContext('2d'); g.imageSmoothingEnabled=false; }; addEventListener('resize',fit); fit(); };
// Moonlight through stained glass: a coloured window thrown across the floor, and the pale shaft that carries it.
const PANES=[[-156,6440,70,140,0],[0,6440,104,190,0],[156,6440,70,140,0],[-96,6674,58,116,.55],[104,6744,58,116,-.55],[-90,6864,58,116,.55]];
function floorLight(ox,oy){ g.globalCompositeOperation='lighter'; for(const[x,y,w,h,sk]of PANES){ g.save(); g.transform(1,0,sk,-1,ox+x,oy+y); g.globalAlpha=.7; g.drawImage(A.light,-w/2,-h,w,h); g.restore(); } g.globalAlpha=1; g.globalCompositeOperation='source-over'; }
function moonlight(ox,oy){ g.globalCompositeOperation='lighter'; g.imageSmoothingEnabled=true; const sway=calm?1:1+Math.sin(time*.4)*.12;
  for(const[x,y,w,h,sk]of PANES){ const dx=-sk*270,top=sk?300:150,l=h*.9,X=ox+x+sk*h*.6,Y=oy+y; const q=g.createLinearGradient(0,Y-top,0,Y+l); q.addColorStop(0,'rgba(168,192,236,0)'); q.addColorStop(.35,`rgba(168,192,236,${.16*sway})`); q.addColorStop(.65,`rgba(150,170,220,${.08*sway})`); q.addColorStop(1,'rgba(140,160,210,0)'); g.fillStyle=q; g.beginPath(); g.moveTo(X+dx-w*.35,Y-top); g.lineTo(X+dx+w*.35,Y-top); g.lineTo(X+w*.6,Y+l); g.lineTo(X-w*.6,Y+l); g.fill(); }
  for(const x of[-170,0,170]) g.drawImage(A.cold,ox+x-110,oy+6170,220,260);
  g.globalCompositeOperation='source-over'; }
CQ.cam={x:0,y:1e6}; CQ.toWorld=(mx,my)=>({x:(mx*CQ.px2-W/2+CQ.cam.x)/Z,z:(my*CQ.px2-H/2+CQ.cam.y)/KZ});
const tellPath=t=>{ g.beginPath(); if(t.k==='ring') g.arc(0,0,t.r,0,7); else if(t.k==='donut'){ g.arc(0,0,t.r,0,7); g.moveTo(t.r0,0); g.arc(0,0,t.r0,0,7,true); } else if(t.k==='cone'){ g.moveTo(0,0); g.arc(0,0,t.r,t.a-t.h,t.a+t.h); g.closePath(); } else { g.rotate(t.a); g.rect(-10,-t.w/2,t.len+10,t.w); } };
// The parasol's tip and the streak it leaves share this path: q is how far through the swing, 0 to 1.
const TIP=33, swing=f=>{ const q=Math.min(1,f.t/f.d*1.7), e=1-(1-q)*(1-q); return {q,e,a:f.a+f.s*(-f.h+2*f.h*e),r:Math.min(f.R*.78,86)}; };
// ---- The painted queen: eight walk rows of eight 64x64 frames (down, down-left, left, up-left, up, up-right, right, down-right), ground line at y=60.
// HAND is her weapon hand in the first and fifth frame of each row; it swings between the two. Rows are never mirrored, because of her cape.
const SHEET={}, ROW=[6,7,0,1,2,3,4,5], HAND=[[45,42,42,42],[39,45,25,46],[29,45,36,45],[18,43,24,46],[18,42,23,41],[18,42,24,42],[28,46,40,45],[25,45,34,46]];
// Fang's painted strike, parasol included: 128x128 frames in the same row order, feet at 64,92. STRIKE is when each frame ends, in seconds;
// TIPS is where the parasol's tip is at full reach, in pixels from her feet.
// Hunt's and Hex's attacks use the same frame size. Hunt holds her last frame, back on aim, until the next shot. MUZZLE and PALM are where the bullet
// leaves the revolver and the orb leaves her hand, in pixels from her feet.
const STRIKE={fang:[.04,.08,.11,.16,.22,.26],hunt:[.06,.12,.17,.4],hex:[.05,.1,.16,.22,.31,.38]}, MUZZLE=[[24,-10],[-26,-16],[-35,-28],[-29,-39],[-13,-52],[27,-44],[35,-30],[35,-20]], PALM=[[17,-12],[-30,-20],[-32,-28],[-33,-39],[-18,-56],[26,-50],[37,-27],[36,-22]];
const TIPS=[[19,7],[-47,4],[-62,-25],[-53,-47],[-14,-76],[44,-58],[61,-26],[60,-5]];
const rowOf=a=>ROW[(Math.round(Math.atan2(Math.sin(a)*K,Math.cos(a))/(Math.PI/4))+8)%8];
const sheet=(k,src,n=64)=>{ const i=new Image(); i.onload=()=>{ SHEET[k]=[...Array(i.height/n)].map((_,y)=>[...Array(i.width/n)].map((_,x)=>{ const c=mk(n,n); c.getContext('2d').drawImage(i,-x*n,-y*n); return c; })); }; i.src=src; };
const painted=()=>CQ.save.painted&&SHEET.walk&&SHEET.idle, tints=new Map(), red=i=>tints.get(i)||tints.set(i,CQ.tint(i,C.bright)).get(i);
const aimOf=p=>Math.atan2(Math.sin(p.face)*K,Math.cos(p.face));
// What to show for her this frame: picture, the pixel that stands on the ground, her hand, and which way she faces.
function pose(S){ const p=S.p, Q=A.Q[S.cls], dying=S.mode==='dying';
  if(painted()){ const w0=p.swing; const art=SHEET[S.cls]; if(w0&&art&&p.dash<=0&&!dying){ const ends=STRIKE[S.cls], row=rowOf(w0.a); let f=ends.findIndex(e=>w0.t<e); if(f<0) f=ends.length-1; return {i:art[row][f],shot:S.cls==='hunt'&&w0.t<.05?MUZZLE[row]:null,ax:64,ay:92,row,f,hit:p.hit>.1,painted:true}; }
    const still=!p.moving&&p.dash<=0, row=still&&!dying&&p.rest>1.5?7:rowOf(p.face), f=p.dash>0?0:still?2:Math.floor(p.anim)%8, h=HAND[row], w=.5+.5*Math.cos(f*Math.PI/4);
    if(still&&row===7&&!dying) return {i:SHEET.idle[0][Math.floor(time*8)%8],ay:60,hand:[24,45],fl:1,up:false,row,f,hit:p.hit>.1,painted:true};
    return {i:SHEET.walk[row][f],ay:60,hand:[h[2]+(h[0]-h[2])*w,h[3]+(h[1]-h[3])*w],fl:row>0&&row<4?-1:1,up:row===4,row,f,hit:p.hit>.1,fall:dying?Math.min(1,(1.9-S.end)*1.6):0,painted:true}; }
  const d=Q[p.dir]; let i; if(dying) i=Q.death[Math.min(4,Math.floor((1.9-S.end)*6))]; else if(p.dash>0) i=d.dash[0]; else if(p.hit>.1) i=d.hit[0]; else if(p.atk>0) i=d.atk[p.atk>.09?0:1]; else i=p.moving?d.walk[Math.floor(p.anim)%8]:d.idle[Math.floor(p.anim)%4];
  const fl=p.flip?-1:1; return {i,ay:59,flip:p.flip,fl,up:p.dir==='u',hand:i.hand&&[32+(i.hand[0]-32)*fl,i.hand[1]]}; }
const flash=(x,y)=>{ g.fillStyle=C.goldL; g.fillRect(x-2|0,y-2|0,4,4); g.fillStyle=C.flame; g.fillRect(x-1|0,y-3|0,2,6); g.fillRect(x-3|0,y-1|0,6,2); };
function drawQueen(o,x,y){ if(!o.painted){ g.save(); g.translate(x,y); if(o.flip) g.scale(-1,1); g.drawImage(o.i,-32,-o.ay); g.restore(); return; }
  const ax=o.ax||32; if(o.shot) flash(x+o.shot[0],y+o.shot[1]); g.save(); g.translate(x,y); if(o.fall){ g.rotate(-o.fall*1.4*o.fl); g.scale(1,1-o.fall*.2); } g.drawImage(o.i,-ax,-o.ay); if(o.hit){ g.globalAlpha=.45; g.drawImage(red(o.i),-ax,-o.ay); } g.restore(); }
// Draws the class weapon reaching out from her hip while she attacks. It stays out between quick shots and is hidden HIDE seconds after the last one.
// Called once behind her and once in front; each weapon uses only one.
const HIDE=.4;
function weapon(S,o,x,y,front){ const p=S.p; if(!o.hand||p.out>HIDE||p.dash>0) return; const fl=o.fl, striking=p.hit<=.1, face=aimOf(p); let hx=x+o.hand[0]-32, hy=y+o.hand[1]-o.ay, a=fl>0?1.25:Math.PI-1.25, back=o.up, im;
  const hip=()=>{ if(o.painted){ hx=x+Math.cos(face)*5; hy=y-20+Math.sin(face)*3; } };
  if(S.cls==='hex'){ let q=0; if(striking){ hip(); q=p.atk*40+(o.painted?7:0); back=Math.sin(face)<-.45; } if(back===front) return; im=A.W.orb[(time*6|0)%4]; g.drawImage(im,Math.round(hx+Math.cos(face)*q+fl*2-10),Math.round(hy+Math.sin(face)*q-16+Math.sin(time*3)*1.2)); return; }
  if(S.cls==='fang'){ let f=null; for(const q of S.fx) if(q.k==='sweep') f=q; if(f){ hip(); const w=swing(f), tx=x+Math.cos(w.a)*w.r*Z, ty=y-16+Math.sin(w.a)*w.r*KZ; a=Math.atan2(ty-hy,tx-hx); hx=tx-Math.cos(a)*TIP; hy=ty-Math.sin(a)*TIP; back=Math.sin(w.a)<-.35; } im=A.W.at('parasol',a); }
  else { if(striking){ hip(); a=face-fl*Math.max(0,p.atk-.1)*3.2; const q=9-p.atk*14; hx+=Math.cos(face)*q; hy+=Math.sin(face)*q+1; back=Math.sin(face)<-.45; } im=A.W.at('revolver',a); }
  if(back===front) return; g.drawImage(im,Math.round(hx)-40,Math.round(hy)-40);
  if(S.cls==='hunt'&&striking&&p.atk>.14){ const up=Math.cos(a)<-.01?-1:1, mx=hx+Math.cos(a)*10+Math.sin(a)*2*up, my=hy+Math.sin(a)*10-Math.cos(a)*2*up; flash(mx,my); } }
CQ.draw=dt=>{ const S=CQ.S; if(!S) return; time+=dt; const p=S.p, sh=calm||!CQ.save.shake?0:S.shake, px=p.x*Z, py=p.z*KZ; let tx,ty; // she is followed until a wall of buildings fills about a quarter of the screen
  const in2=(v,a,b)=>a>b?(a+b)/2:Math.max(a,Math.min(b,v));
  if(S.area===1){ tx=in2(px,-430+W/2,M.XL+90-W/2); ty=Math.max(Math.min(py-34,M.top-116+H/2),py+16-H/2); if(py-34>M.top-116+H/2) ty=py-34; }
  else if(S.area===2){ tx=Math.max(-26,Math.min(26,px*.4)); ty=Math.max(py-40,6402-196+H/2); if(S.pan>.9){ tx=0; ty=S.pan>2?6402-262+H/2:M.boss[1]-44; } }
  else { const m=M.W+125; tx=in2(px,-m+W/2,m-W/2); ty=S.sealed?py-40:py-72; }
  const e=Math.min(1,dt*(S.pan>0?3.2:6)); CQ.cam.x+=(tx-CQ.cam.x)*e; CQ.cam.y+=(ty-CQ.cam.y)*e; if(Math.abs(tx-CQ.cam.x)+Math.abs(ty-CQ.cam.y)>600){ CQ.cam.x=tx; CQ.cam.y=ty; }
  const ox=Math.round(W/2-CQ.cam.x+(Math.random()-.5)*sh), oy=Math.round(H/2-CQ.cam.y+(Math.random()-.5)*sh), X=x=>Math.round(x*Z+ox), Y=z=>Math.round(z*KZ+oy), vis=(x,y,m)=>x>-m&&y>-m&&x<W+m&&y<H+m;
  g.setTransform(1,0,0,1,0,0); g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.fillStyle='#0e0b09'; g.fillRect(0,0,W,H); ground(ox,oy);
  if(S.stains.length){ for(const s of S.stains) stain(s.x*Z,s.z*KZ); S.stains=[]; }
  if(S.area===2) floorLight(ox,oy);
  for(const q of S.zones){ g.globalAlpha=Math.min(.5,q.t); g.fillStyle=C.wine; g.beginPath(); g.ellipse(X(q.x),Y(q.z),q.r*Z,q.r*KZ,0,0,7); g.fill(); g.strokeStyle=C.bright; g.lineWidth=2; g.setLineDash([6,8]); g.lineDashOffset=time*30; g.stroke(); g.setLineDash([]); }
  for(const q of S.pools){ g.globalAlpha=Math.min(1,q.t/.8); const w=Math.round(30*q.s),h=Math.round(15*q.s); g.drawImage(CQ.fx.pool,X(q.x)-w/2|0,Y(q.z)-h/2|0,w,h); } g.globalAlpha=1;
  for(const t of S.tells){ const q=t.t/t.d; g.save(); g.setTransform(Z,0,0,KZ,X(t.x),Y(t.z)); tellPath(t); g.globalAlpha=.24+.12*q; g.fillStyle=C.bright; g.fill('evenodd'); g.globalAlpha=1; g.strokeStyle=q>.75&&(time*16|0)%2?'#fff':C.bright; g.lineWidth=4; g.stroke(); g.clip('evenodd'); g.globalAlpha=.45; g.fillStyle=C.blood; if(t.k==='lane') g.fillRect(-10,-t.w/2,(t.len+10)*q,t.w); else { g.beginPath(); g.arc(0,0,t.k==='donut'?t.r0+(t.r-t.r0)*q:t.r*q,0,7); g.fill(); } g.restore(); }
  // Depth-sorted scene
  const L=[], lights=[], embers=[]; const shadow=(x,y,r)=>{ g.globalAlpha=.4; g.fillStyle='#000'; g.beginPath(); g.ellipse(x,y,r,r*.45,0,0,7); g.fill(); g.globalAlpha=1; };
  const spr=(i,x,y,ax,ay,f)=>{ if(f){ g.save(); g.translate(x,y); g.scale(-1,1); g.drawImage(i,-ax,-ay); g.restore(); } else g.drawImage(i,x-ax,y-ay); };
  for(const b of scene){ const x=ox+b.x,y=oy+b.y; let a=b.a; if(b.ygate&&S.open1) a=A.S.ygateOpen; if(b.door&&S.open2) a=A.S.cathedralOpen; const iw=a.img.width,ih=a.img.height; if(x+iw-a.ax<0||x-a.ax>W||y-a.ay>H||y-a.ay+ih<0) continue;
    if(b.hide){ const hid=py<b.y-20&&py>b.y-250; b.al=(b.al??1)+((hid?.3:1)-(b.al??1))*Math.min(1,dt*7); } L.push([y,()=>{ if(b.hide) g.globalAlpha=b.al; g.drawImage(a.img,Math.round(x-a.ax),Math.round(y-a.ay)); if(b.gate&&S.sealed){ const p2=A.S.port; g.drawImage(p2.img,Math.round(x-p2.ax),Math.round(y-p2.ay)); } g.globalAlpha=1; }]);
    if(b.b){ lights.push([x+b.win*a.W*.45,y-44,a.W*1.15,.5]); lights.push([x+b.win*a.W*.4,y-130,a.W*1.1,.3]); } else if(b.glow){ lights.push([x,y-60,130,.55],[x,y-170,130,.45]); if(b.door&&S.open2) lights.push([x,y-30,150,1,1]); } else if(b.gate) lights.push([x-150,y-150,90,.6],[x+150,y-150,90,.6],[x,y-30,130,.5]); }
  for(const q of CQ.solids){ if(!q.k) continue; const x=X(q.x),y=Y(q.z); if(!vis(x,y,170)) continue; const a=A.P[q.k]; L.push([y,()=>{ if(q.k!=='coffin'&&q.r) shadow(x,y,q.r*.7+3); g.drawImage(a.img,Math.round(x-a.ax),Math.round(y-a.ay)); }]); if(q.k==='lamp') lights.push([x,y-61,140+Math.sin(time*7+q.x)*6,1,1],[x,y,105,.85]); if(q.k==='candles'||q.k==='altar') lights.push([x,y-58,105+Math.sin(time*9+q.x)*5,.85,1]); }
  for(const q of S.gems){ const x=X(q.x),y=Y(q.z); if(vis(x,y,20)) L.push([y-4,()=>{ const i=q.big?CQ.fx.gemB:CQ.fx.gem; g.drawImage(i,x-(i.width>>1),y-i.height-2+Math.round(Math.sin(time*5+q.x)*2)); }]); }
  for(const f of S.foes){ const x=X(f.x),y=Y(f.z); if(!vis(x,y,230)) continue; const a=A.F[f.k]; L.push([y,()=>{ shadow(x,y,f.d.r*.8); let i; const w=Math.floor(f.anim)%a.walk.length; if(f.k==='crusader') i=f.st==='rush'?a.charge[0]:f.pose?a[f.pose][0]:a.walk[w]; else if(f.k==='brute'&&f.wind) i=a.atk[f.wind-1]; else if(f.atk>0) i=a.atk[0]; else i=a.walk[w]; if(f.flash>0&&(f.k!=='crusader'||!f.pose)) i=a.walkF[w]; const dy=f.leap>0?Math.round(Math.sin(f.leap/.36*3.14)*11):f.crouch>0?-3:0; spr(i,x,y-dy,a.ax,a.ay,f.flip); embers.push([i,x,y-dy,a,f.flip]); if(f.k==='brute'){ g.fillStyle='#0d0910'; g.fillRect(x-17,y-a.ay+1,34,4); g.fillStyle=C.blood; g.fillRect(x-16,y-a.ay+2,32*f.hp/f.max,2); } }]); if(f.k==='hunter') lights.push([x+(f.flip?10:-10),y-13,40,.6]); if(f.k==='crusader') lights.push([x,y-45,130,.85]); }
  for(const f of S.dead){ const x=X(f.x),y=Y(f.z),a=A.F[f.k],q=Math.min(1,f.t/.35); L.push([y-2,()=>{ g.save(); g.globalAlpha=Math.min(1,(.9-f.t)*3); g.translate(x,y); g.scale(f.flip?-1:1,1); g.rotate(-q*1.35); g.scale(1,1-q*.25); g.drawImage(a.hit?a.hit[0]:a.walk[0],-a.ax,-a.ay); g.restore(); }]); }
  const qx=X(p.x), qy=Y(p.z), her=pose(S); for(const f of S.fx) if(f.k==='ghost') L.push([Y(f.z)-1,()=>{ g.globalAlpha=.3*(1-f.t/f.d); if(her.painted) g.drawImage(SHEET.walk[her.row][0],X(f.x)-32,Y(f.z)-60); else spr(A.Q[S.cls][f.dir].dash[0],X(f.x),Y(f.z),32,59,f.flip); g.globalAlpha=1; }]);
  L.push([qy,()=>{ shadow(qx,qy,15); const armed=S.mode!=='dying'; if(armed) weapon(S,her,qx,qy,false); drawQueen(her,qx,qy); if(armed) weapon(S,her,qx,qy,true); }]);
  for(const s of S.arrows) L.push([Y(s.z)+2,()=>{ g.save(); g.translate(X(s.x),Y(s.z)-20); g.rotate(Math.atan2(Math.sin(s.a)*K,Math.cos(s.a))); g.drawImage(CQ.fx.bolt,-9,-3); g.restore(); }]);
  // A shot is drawn leaving the painted hand and eases onto its true path, so aim is unaffected.
  for(const s of S.shots) L.push([Y(s.z)+2,()=>{ let x=X(s.x),y=Y(s.z)-22; if(s.gun&&painted()&&SHEET[S.cls]){ if(!s.off){ const o=(s.k==='hex'?PALM:MUZZLE)[rowOf(p.swing?p.swing.a:p.face)]; s.off=[qx+o[0]-x,qy+o[1]-y,time]; } const q=Math.max(0,1-(time-s.off[2])/.12); x+=s.off[0]*q; y+=s.off[1]*q; } if(s.k==='hex'){ g.drawImage(CQ.fx.hex,x-8,y-8); return; } g.save(); g.translate(x,y); g.rotate(Math.atan2(Math.sin(s.a)*K,Math.cos(s.a))); const z=s.r/7; g.drawImage(CQ.fx.shot,-6*z,-3*z,13*z,6*z); g.restore(); }]);
  L.sort((a,b)=>a[0]-b[0]); for(const l of L) l[1]();
  for(const s of S.arrows) lights.push([X(s.x),Y(s.z)-20,34,.7]); for(const s of S.shots) lights.push([X(s.x),Y(s.z)-22,50,.8]);
  for(const q of S.parts){ g.fillStyle=q.col; g.fillRect(X(q.x),Y(q.z)-q.y*Z|0,q.s-1,q.s-1); }
  // Night, lifted by lamps
  dg.globalCompositeOperation='source-over'; dg.clearRect(0,0,dark.width,dark.height); dg.fillStyle='#0b0806'; dg.globalAlpha=S.area===2?.74:.6; dg.fillRect(0,0,dark.width,dark.height); dg.globalCompositeOperation='destination-out';
  if(S.area===2){ for(const[x,y,w,h,sk]of PANES) lights.push([ox+x+sk*h*.5,oy+y+h*.5,h*.95,.8]); for(const x of[-170,0,170]) lights.push([ox+x,oy+6270,150,.8]); }
  const cut=(x,y,r,a)=>{ dg.globalAlpha=a; dg.drawImage(A.cut,(x-r)/4,(y-r*.8)/4,r/2,r*.4); }; cut(qx,qy-22,190,.9); for(const[x,y,r,a]of lights) cut(x,y,r,a); for(const t of S.tells) cut(X(t.x),Y(t.z),(t.r||200)*Z,.6);
  g.imageSmoothingEnabled=true; g.globalAlpha=1; g.drawImage(dark,0,0,dark.width*4,dark.height*4); g.globalCompositeOperation='lighter'; for(const[x,y,r,a,lamp]of lights) if(lamp){ g.drawImage(A.warm,x-r*.8,y-r*.8,r*1.6,r*1.6); g.drawImage(A.warm,x-34,y-34,68,68); if(S.area<2){ g.globalAlpha=.55; g.drawImage(A.warm,x-15,y+55,30,66); g.globalAlpha=1; } } for(const s of S.shots) if(s.k==='hex'){ g.globalAlpha=.4; g.drawImage(A.red,X(s.x)-28,Y(s.z)-50,56,56); g.globalAlpha=1; }
  g.globalCompositeOperation='source-over'; for(const[i,x,y,a,f]of embers){ for(const k of['walk','atk','arc','arc2','charge','slam','slam2']){ const n=a[k]?a[k].indexOf(i):-1; if(n>=0&&a[k+'E']){ spr(a[k+'E'][n],x,y,a.ax,a.ay,f); break; } } }
  if(S.area===2) moonlight(ox,oy);
  // Fog thickens with distance up the screen; ash drifts down through it
  for(let i=0;i<(S.area===2?5:14);i++){ const w=W+520, x=((i*397+time*(calm?0:6+i%5*3)-CQ.cam.x*(.75+i%3*.2))%w+w)%w-260, h=H+260,y=((i*211-CQ.cam.y*(.75+i%3*.2))%h+h)%h-130; g.drawImage(A.fog,x-240,y-80,480,160); }
  if(S.area<2) g.drawImage(A.haze,0,0,W,H); g.imageSmoothingEnabled=false;
  if(!calm) for(let i=0;i<(S.area===2?26:60);i++){ const s=1+i%3, x=((i*173.3+Math.sin(time*.7+i)*14-time*(8+s*5)-CQ.cam.x*(.6+s*.25))%W+W)%W, y=((i*97.7+time*(9+s*7)-CQ.cam.y*(.6+s*.25))%H+H)%H; g.globalAlpha=.16+s*.1; g.fillStyle=i%11?'#b5a78e':'#e8953a'; g.fillRect(x|0,y|0,s>2?2:1,s>1?2:1); } g.globalAlpha=1;
  for(const f of S.fx){ const q=f.t/f.d; if(f.k==='sweep'&&painted()&&SHEET.fang){ // a blood-red slash through the painted parasol's tip, across the ground it hits
      const tip=TIPS[rowOf(f.a)], tx=tip[0]/Z, ty=(tip[1]+16)/KZ, tr=Math.hypot(tx,ty), s=Math.cos(f.a)<-.01?-1:1, n=24, grow=Math.min(1,f.t/.07), fade=q<.45?1:1-(q-.45)/.55; let da=Math.atan2(ty,tx)-f.a; da=Math.atan2(Math.sin(da),Math.cos(da));
      const outer=Math.max(f.R,tr+6), at=(t,o)=>{ const b=Math.sin(t*Math.PI), a=f.a+s*(-f.h+2*f.h*t)+da*b, r=f.R+(outer-f.R)*b-o*b; return [Math.cos(a)*r,Math.sin(a)*r]; };
      g.save(); g.setTransform(Z,0,0,KZ,qx,qy-16); for(const[col,o0,o1,al]of[[C.wine,0,34,.85],[C.blood,2,23,.95],[C.bright,6,13,.9]]){ g.globalAlpha=al*fade; g.fillStyle=col; g.beginPath(); for(let k=0;k<=n;k++) g.lineTo(...at(k/n*grow,o0)); for(let k=n;k>=0;k--) g.lineTo(...at(k/n*grow,o1)); g.fill(); } g.restore();
      g.globalAlpha=fade; for(let k=0;k<10;k++){ const t=(k+.5)/10; if(t>grow) break; const [x,y]=at(t,-4-(k*37%9)-q*26); g.fillStyle=k%3?C.blood:C.red; const z=k%4?1:2; g.fillRect(qx+x*Z|0,qy-16+y*KZ+q*q*12|0,z,z); } g.globalAlpha=1; }
    else if(f.k==='sweep'){ // a wet red crescent, thick at the parasol's tip and thinning behind it
      const w=swing(f), a0=f.a-f.s*f.h, n=18, fat=t=>t**.8*Math.min(1,.25+(1-t)*6), fade=f.t/f.d<.59?1:1-(f.t/f.d-.59)/.41, pt=(t,r)=>{ const a=a0+(w.a-a0)*t; return [Math.cos(a)*r,Math.sin(a)*r]; }; g.save(); g.setTransform(Z,0,0,KZ,qx,qy-16);
      for(const[col,out,inn,al]of[[C.wine,f.R,w.r-16,.85],[C.blood,f.R-3,w.r-6,.95],[C.bright,w.r+7,w.r,.9]]){ const mid=(out+inn)/2, hw=(out-inn)/2; g.globalAlpha=al*fade; g.fillStyle=col; g.beginPath(); for(let k=0;k<=n;k++) g.lineTo(...pt(k/n,mid+hw*fat(k/n))); for(let k=n;k>=0;k--) g.lineTo(...pt(k/n,mid-hw*fat(k/n))); g.fill(); } g.restore();
      g.globalAlpha=fade; for(let k=0;k<9;k++){ const t=(k+.5)/9, [x,y]=pt(t,f.R+(k*37%11)+q*26*t); g.fillStyle=k%3?C.blood:C.red; const s=k%4?1:2; g.fillRect(qx+x*Z|0,qy-16+y*KZ+q*q*10|0,s,s); } g.globalAlpha=1; }
    else if(['boom','hex','nova'].includes(f.k)){ g.save(); g.setTransform(Z,0,0,KZ,X(f.x),Y(f.z)); const r=f.r*Math.min(1,.45+q*1.1); g.globalAlpha=(1-q)*.45; g.fillStyle=f.k==='boom'?C.red:C.blood; g.beginPath(); g.arc(0,0,r,0,7); g.fill(); g.globalAlpha=1-q; g.strokeStyle=f.k==='boom'?C.goldL:C.bright; g.lineWidth=6*(1-q)+1; g.stroke(); if(f.k!=='boom'){ g.lineWidth=2; g.beginPath(); for(let i=0;i<6;i++){ const a=i*2*6.283/5+q*2; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.stroke(); } g.restore(); }
    else if(f.k==='link'){ g.globalAlpha=1-q; g.strokeStyle=C.bright; g.lineWidth=3; g.beginPath(); g.moveTo(X(f.x),Y(f.z)-12); g.lineTo(X(f.x2),Y(f.z2)-12); g.stroke(); } else if(f.k==='sip'){ g.globalAlpha=1-q; g.fillStyle=C.bright; for(let i=0;i<5;i++) g.fillRect(X(f.x+(p.x-f.x)*q)+i*5-10|0,Y(f.z+(p.z-f.z)*q)-q*50-i%2*6|0,3,3); } } g.globalAlpha=1;
  g.textAlign='center'; for(const n of S.nums){ const big=n.kind==='crit'; g.font=(big?'700 17px':n.kind==='dmg'?'600 12px':'700 14px')+' Grenze,Georgia,serif'; g.globalAlpha=Math.min(1,(.7-n.t)*4); const x=X(n.x),y=Y(n.z)-(n.kind==='dmg'||big?4:58)-n.t*24|0,s=(n.kind==='heal'?'+':n.kind==='hurt'?'-':'')+n.v; g.fillStyle='#0d0910'; g.fillText(s,x+1,y+1); g.fillStyle=n.kind==='heal'?'#ff8d9b':n.kind==='hurt'?C.bright:big?C.goldL:C.ivoryL; g.fillText(s,x,y); } g.globalAlpha=1;
  const goal=S.boss&&!S.boss.dead?S.boss:S.exit; if(goal&&!(S.pan>0)){ const x=X(goal.x),y=Y(goal.z)-30; if(!vis(x,y,-20)){ const a=Math.atan2(y-H/2,x-W/2), q=Math.min((W/2-34)/Math.abs(Math.cos(a)||.001),(H/2-60)/Math.abs(Math.sin(a)||.001)); g.save(); g.translate(W/2+Math.cos(a)*q,H/2+Math.sin(a)*q); g.rotate(a); g.fillStyle=C.goldL; g.strokeStyle='#0d0910'; g.lineWidth=3; g.beginPath(); g.moveTo(16,0); g.lineTo(-10,-11); g.lineTo(-4,0); g.lineTo(-10,11); g.closePath(); g.stroke(); g.fill(); g.restore(); } }
  const at=CQ.input.at; if(at) g.drawImage(CQ.fx.sight,Math.floor(at.x*CQ.px2)-13,Math.floor(at.y*CQ.px2)-13); // manual aim
  const low=p.hp/p.max; if(p.hit>0||low<.3){ g.globalAlpha=Math.max(p.hit*1.6,low<.3?.22+.1*Math.sin(time*5):0); const v=g.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.85); v.addColorStop(0,'#b0182c00'); v.addColorStop(1,'#b0182c'); g.fillStyle=v; g.fillRect(0,0,W,H); g.globalAlpha=1; } if(S.trans>0){ g.globalAlpha=Math.min(1,(1-Math.abs(S.trans-.5)*2)*1.5); g.fillStyle='#050403'; g.fillRect(0,0,W,H); g.globalAlpha=1; } };
}
