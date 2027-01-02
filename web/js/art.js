// All in-game art is drawn here, then snapped to one palette so it reads as pixel art.
'use strict';
const CQ = window.CQ = {};
{
const C = CQ.C = {
  ink:'#0e0c0b', black:'#181513', coal:'#25211e', soot:'#36312c', ash:'#4d4641',
  stoneD:'#413c37', stone:'#5d5650', stoneL:'#7c736c', stoneH:'#9b938d',
  wine:'#4a0f1f', red:'#7c1529', blood:'#b0182c', bright:'#e2344a',
  ivoryD:'#a8977f', ivory:'#d9cbb0', ivoryL:'#f4ead4',
  hairD:'#9f9078', hair:'#d2c5a5', hairL:'#f2e9cf',
  skinD:'#b98d80', skin:'#e6c2b0', iron:'#8e837a', ironL:'#c4bdb7', ironD:'#564e47',
  gold:'#b9803a', goldL:'#eebc62', flame:'#ffe9a6', brown:'#48352a', brownL:'#6f543f', brownD:'#2a1e19',
  blue:'#3e3630', blueL:'#61564c', moss:'#332f2b', mossL:'#48423d', rust:'#4a2e27', rustL:'#65423a', rustD:'#33221f', glassB:'#4a78ba', glassV:'#73509f', glassT:'#3f8c84', moon:'#bccdea', silverD:'#6c737f', silver:'#b3bac6', silverH:'#eef2f8'
};
const pal = Object.values(C).map(h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16)));
const near = new Map();
function snap(r,g,b){
  const k=(r>>2)<<12|(g>>2)<<6|(b>>2); let v=near.get(k); if(v) return v;
  let bd=1e9; for(const p of pal){ const d=(p[0]-r)**2*.9+(p[1]-g)**2*1.2+(p[2]-b)**2; if(d<bd){bd=d;v=p;} }
  near.set(k,v); return v;
}
const mk = CQ.mk = (w,h) => { const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
// Draw with fn, harden the edges, snap colours, add a one-pixel dark outline.
// scale draws a painter at a smaller native size; rim lights the top edge so dark figures stay readable in fog.
const px = CQ.px = (w,h,fn,outline=true,scale=1,rim=0) => {
  w=Math.ceil(w*scale); h=Math.ceil(h*scale);
  const cv=mk(w,h), c=cv.getContext('2d',{willReadFrequently:true}); c.scale(scale,scale); fn(c);
  c.setTransform(1,0,0,1,0,0);
  const im=c.getImageData(0,0,w,h), d=im.data, a=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++){ const j=i*4;
    if(d[j+3]>120){ const s=snap(d[j],d[j+1],d[j+2]); d[j]=s[0];d[j+1]=s[1];d[j+2]=s[2];d[j+3]=255;a[i]=1; } else d[j+3]=0; }
  if(rim) for(let y=1;y<h;y++) for(let x=1;x<w-1;x++){ const i=y*w+x,j=i*4; if(!a[i]||(a[i-w]&&a[i+1])) continue; const t=a[i-w]?rim*.5:rim; d[j]+=(206-d[j])*t; d[j+1]+=(184-d[j+1])*t; d[j+2]+=(150-d[j+2])*t; }
  if(outline) for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const i=y*w+x; if(a[i]) continue;
    if((x&&a[i-1])||(x<w-1&&a[i+1])||(y&&a[i-w])||(y<h-1&&a[i+w])){ const j=i*4; d[j]=12;d[j+1]=9;d[j+2]=8;d[j+3]=255; } }
  c.putImageData(im,0,0); return cv;
};
const tint = CQ.tint = (cv,col) => { const o=mk(cv.width,cv.height), c=o.getContext('2d'); c.drawImage(cv,0,0); c.globalCompositeOperation='source-in'; c.fillStyle=col; c.fillRect(0,0,o.width,o.height); return o; };
const poly=(c,col,...p)=>{ c.fillStyle=col; c.beginPath(); for(let i=0;i<p.length;i+=2) c.lineTo(p[i],p[i+1]); c.closePath(); c.fill(); };
const ell=(c,col,x,y,rx,ry,r=0)=>{ c.fillStyle=col; c.beginPath(); c.ellipse(x,y,rx,ry,r,0,7); c.fill(); };
const line=(c,col,w,...p)=>{ c.strokeStyle=col; c.lineWidth=w; c.lineCap='round'; c.lineJoin='round'; c.beginPath(); for(let i=0;i<p.length;i+=2) c.lineTo(p[i],p[i+1]); c.stroke(); };
// Small rectangles land on whole pixels, so eyes and buttons stay crisp at 64x64.
const rect=(c,col,x,y,w,h)=>{ c.fillStyle=col; const m=c.getTransform(); if(m.b||m.c||m.a>=1){ c.fillRect(x,y,w,h); return; } const s=m.a, X=Math.round(x*s+m.e),Y=Math.round(y*m.d+m.f); c.save(); c.setTransform(1,0,0,1,0,0); c.fillRect(X,Y,Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*m.d))); c.restore(); };
// The parts of a sprite that glow in the dark: eyes, lanterns, polished gold.
const GLOW=[C.flame,C.goldL,C.bright].map(h=>parseInt(h.slice(1),16));
const ember = CQ.ember = cv => { const o=mk(cv.width,cv.height),c=o.getContext('2d'); c.drawImage(cv,0,0); const im=c.getImageData(0,0,o.width,o.height),d=im.data; for(let i=0;i<d.length;i+=4) if(!GLOW.includes(d[i]<<16|d[i+1]<<8|d[i+2])) d[i+3]=0; c.putImageData(im,0,0); return o; };
const rng = CQ.rng = s => () => { s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };

// ---------- The Crimson Queen: 128x128, feet at y=118 ----------
// Where her weapon hand is, before lean and bob. The arm is foreshortened when she strikes toward or away from us.
const handAt=(dir,arm)=>dir==='s'?[73+arm*13,76-arm*23]:dir==='d'?[79-arm*7,76-arm*4]:[79-arm*3,76-arm*19];
function queen(c, dir, o){
  const {ph=0,step=0,bob=0,lean=0,arm=0,shut=false}=o, side=dir==='s', up=dir==='u';
  const sw=Math.sin(ph)*step, X=64;
  // boots
  const f=Math.sin(ph)*4*step;
  ell(c,C.black,X-6+(side?f:0),115+(side?0:-Math.max(0,f)*.6),5,3.4); ell(c,C.black,X+6-(side?f:0),115+(side?0:-Math.max(0,-f)*.6),5,3.4);
  c.translate(0,bob); c.transform(1,0,-lean,1,lean*112,0);
  const hx=X+(side?3:0), hy=37;
  const cape=()=>{ const l=side?X-5:X-9, w=sw*3;
    c.fillStyle=C.wine; c.beginPath(); c.moveTo(l+9,53); c.quadraticCurveTo(l-9,54,l-12,70); c.quadraticCurveTo(l-17+w,88,l-22+w*1.6,105); c.lineTo(l-12+w,102); c.lineTo(l-7+w,106); c.lineTo(l+5,82); c.closePath(); c.fill();
    c.fillStyle=C.red; c.beginPath(); c.moveTo(l+8,54); c.quadraticCurveTo(l-7,55,l-9,70); c.quadraticCurveTo(l-12+w,86,l-15+w*1.3,100); c.lineTo(l-10+w,98); c.quadraticCurveTo(l-5,80,l+3,64); c.closePath(); c.fill();
    line(c,C.blood,1.4,l+3,56,l-5,61,l-8,74); line(c,C.gold,1.2,l-21+w*1.6,104,l-12+w,101,l-7+w,105); };
  const backHair=()=>{ c.fillStyle=C.hairD; c.beginPath(); c.moveTo(hx,hy-13); c.bezierCurveTo(hx-17,hy-13,hx-15,hy+6,hx-17,hy+18); c.quadraticCurveTo(hx-20+sw*2,hy+30,hx-13+sw*2,hy+37); c.quadraticCurveTo(hx,hy+30,hx+(side?2:13)+sw*2,hy+(side?28:37)); c.quadraticCurveTo(hx+(side?8:20),hy+26,hx+(side?9:17),hy+14); c.bezierCurveTo(hx+14,hy+2,hx+15,hy-13,hx,hy-13); c.fill(); };
  if(!up){ backHair(); cape(); }
  // tiered skirt
  const T=[[C.coal,C.black],[C.red,C.wine],[C.coal,C.black],[C.red,C.wine]];
  for(let i=3;i>=0;i--){ const y0=68+i*9, y1=82+i*10, a=8+i*5.2, b=15+i*6.2, s=sw*(i+1)*.9, n=5+i*2;
    c.fillStyle=T[i][1]; c.beginPath(); c.moveTo(X-a+s*.5,y0); c.quadraticCurveTo(X-b+2+s,y0+5,X-b+s,y1);
    for(let k=0;k<n;k++){ const x0=X-b+s+2*b*k/n,x1=X-b+s+2*b*(k+1)/n,cv=3*Math.sin((k+.5)/n*3.14); c.quadraticCurveTo((x0+x1)/2,y1+5+cv,x1,y1+(k===n-1?0:2.4*Math.sin((k+1)/n*3.14))); }
    c.quadraticCurveTo(X+b-2+s,y0+5,X+a+s*.5,y0); c.closePath(); c.fill();
    c.save(); c.clip(); // pleats and light edge
    for(let k=0;k<n;k++){ const x=X-b+s+2*b*(k+.45)/n; poly(c,T[i][0],X+(x-X)*.55+s*.3,y0-2,x-2.2,y1+6,x+2.4,y1+6); }
    if(i%2) for(let k=1;k<n-1;k+=2){ const x=X-b+s+2*b*(k+.4)/n; line(c,C.blood,1,X+(x-X)*.65,y0+6,x,y1+2); }
    c.restore();
    for(let k=0;k<n;k++){ const t=(k+.5)/n, x=X-b+s+2*b*t; rect(c,i%2?C.ivory:C.ivoryD,Math.round(x)-1,Math.round(y1+2+3*Math.sin(t*3.14)),2,1); } }
  if(up) cape();
  // torso
  poly(c,C.ivory,X-9,54,X+9,54,X+8,66,X-8,66);
  poly(c,C.ivoryL,X-4,54,X+5,54,X+3,62,X-3,62);
  poly(c,C.black,X-8,60,X-3,62,X+3,62,X+8,60,X+7,69,X+9,74,X-9,74,X-7,69);
  poly(c,C.coal,X-6,62,X-2,63,X-2,73,X-6,73);
  if(!up) for(let i=0;i<4;i++) rect(c,i%2?C.gold:C.blood,X-1+(side?3:0),63+i*3,2,1);
  // arms. arm: 0 rest, 1 raised/attacking
  const ax=X+(side?4:10), hand=handAt(dir,arm);
  line(c,C.ivoryD,6,X-9,57,X-13,66,X-10,74); line(c,C.ivory,4,X-9,57,X-12,66,X-9,73);
  line(c,C.ivoryD,7,X+(side?2:9),57,ax+4+arm*4,65-arm*6,...hand); line(c,C.ivory,5,X+(side?2:9),57,ax+4+arm*4,64-arm*6,...hand); ell(c,C.ivoryL,ax+2,59,4,3.5); ell(c,C.skin,...hand,2.6,2.6);
  // collar, head
  poly(c,C.ivory,hx-6,47,hx+6,47,hx+8,54,hx-8,54); poly(c,C.ivoryL,hx-3,48,hx+4,48,hx+2,56,hx-2,56); ell(c,C.gold,hx,53,2.4,2.4); ell(c,C.bright,hx,53,1.4,1.4);
  if(up){ backHair(); c.fillStyle=C.hair; c.beginPath(); c.moveTo(hx,hy-12); c.bezierCurveTo(hx-15,hy-12,hx-12,hy+10,hx-13,hy+30); c.quadraticCurveTo(hx,hy+24,hx+12,hy+31); c.bezierCurveTo(hx+13,hy+8,hx+14,hy-12,hx,hy-12); c.fill();
    for(const k of[-8,-3,3,8]) line(c,C.hairD,1,hx+k*.5,hy-4,hx+k,hy+10,hx+k*.9+sw,hy+27); line(c,C.hairL,2,hx-5,hy-8,hx-7,hy+6); }
  else {
    const e=side?4:0;
    ell(c,C.hair,hx-(side?2:0),hy-1,13,13);
    c.fillStyle=C.skin; c.beginPath(); c.moveTo(hx-8+e,hy-5); c.lineTo(hx+8+e*.6,hy-5); c.lineTo(hx+8+e*.6,hy+4); c.quadraticCurveTo(hx+6+e*.5,hy+9,hx+1+e,hy+11); c.quadraticCurveTo(hx-6+e,hy+9,hx-8+e,hy+3); c.fill();
    poly(c,C.skinD,hx-8+e,hy+4,hx+1+e,hy+11,hx-1+e,hy+7);
    for(const s of side?[1,6.4]:[-4.4,4.4]){ const x=Math.round(hx+s); if(shut) rect(c,C.ink,x-2,hy+3,4,1); else { rect(c,C.ink,x-1,hy-1,2,2); rect(c,C.bright,x-1,hy+1,2,3); } }
    rect(c,C.blood,hx-1+e,hy+7,3,1);
    // fringe and long locks
    c.fillStyle=C.hairL; c.beginPath(); c.moveTo(hx-12,hy+4); c.bezierCurveTo(hx-15,hy-17,hx+15,hy-17,hx+12,hy+3); c.lineTo(hx+9,hy-2); c.lineTo(hx+6,hy-1); c.lineTo(hx+3,hy-4); c.lineTo(hx,hy-1); c.lineTo(hx-4,hy-4); c.lineTo(hx-7,hy); c.closePath(); c.fill();
    line(c,C.hair,1.4,hx-3,hy-11,hx-7,hy-3); line(c,C.hair,1.4,hx+3,hy-11,hx+7,hy-4);
    for(const s of side?[-1]:[-1,1]){ const w=sw*1.5; line(c,C.hair,5,hx+s*11,hy,hx+s*13,hy+11,hx+s*10+w,hy+20,hx+s*13+w,hy+30); line(c,C.hairL,2,hx+s*11,hy,hx+s*13,hy+11,hx+s*10+w,hy+20,hx+s*12+w,hy+28); }
  }
  // tiara
  poly(c,C.ironD,hx-10,hy-9,hx-10,hy-14,hx-6,hy-12,hx-4,hy-18,hx,hy-14,hx,hy-21,hx+1,hy-14,hx+4,hy-18,hx+6,hy-12,hx+10,hy-14,hx+10,hy-9,hx,hy-11);
  line(c,C.iron,1.4,hx-9,hy-10,hx,hy-12,hx+9,hy-10);
  rect(c,C.bright,hx-1,hy-15,3,3); rect(c,C.blood,hx-5,hy-13,2,2); rect(c,C.blood,hx+4,hy-13,2,2);
}
// Her sprites carry no weapon. Every frame has .hand, the pixel her weapon hand is on, and the game draws the weapon there.
// Any other sprite sheet works the same way once its frames are given a .hand.
CQ.makeQueen = () => { const out={};
  for(const d of['d','u','s']){ const P=(o)=>{ const i=px(128,128,c=>queen(c,d,o),true,.5,.12), [x,y]=handAt(d,o.arm||0), l=o.lean||0; i.hand=[(x-l*y+l*112)/2,(y+(o.bob||0))/2]; return i; };
    out[d]={ idle:[0,1,2,3].map(i=>P({bob:i===1||i===2?-1:0,ph:i*1.57,step:.25,shut:false})),
      walk:[...Array(8)].map((_,i)=>P({ph:i/8*6.283,step:1,bob:-Math.abs(Math.sin(i/8*6.283))*2})),
      atk:[P({arm:1,ph:.6,step:1,lean:.08}),P({arm:.75,ph:1,step:.8})], dash:[P({ph:1.5,step:2,lean:.34,bob:3})], hit:[P({ph:4,step:1.3,lean:-.16,shut:true})] }; }
  out.death=[...Array(5)].map((_,i)=>px(128,128,c=>{ c.translate(64,118); c.rotate(-i*.3); c.scale(1,1-i*.07); c.translate(-64,-118); queen(c,'s',{ph:2,step:1,shut:true}); },true,.5,.12));
  return out; };
// ---------- Her weapons: painted pointing right with the grip at 0,0, then drawn afresh at 48 angles so the pixels stay crisp
const WEAPON = {
  // closed parasol: crook handle, furled black silk with a wine ribbon, long steel tip
  parasol(c){ c.strokeStyle=C.gold; c.lineWidth=3; c.lineCap='round'; c.beginPath(); c.arc(-8,4,4.5,-1.5,2.6); c.stroke(); line(c,C.gold,3,-7,-.5,4,0); rect(c,C.goldL,3,-3,3,6);
    poly(c,C.coal,6,-2.5,13,-6,26,-6.5,40,-4,51,-1.5,51,1.5,40,4,26,6.5,13,6,6,2.5); poly(c,C.black,6,.5,26,2,51,.5,40,4,26,6.5,13,6); poly(c,C.ash,12,-5,26,-5.6,42,-3,26,-3.4); line(c,C.wine,1.6,14,4,30,2,46,1);
    rect(c,C.blood,16,-7.5,4,15); rect(c,C.bright,16,-7.5,4,4); poly(c,C.red,17,6,22,14,15,12); poly(c,C.silver,50,-2.2,64,0,50,2.2); line(c,C.silverH,1.4,51,-1,62,0); },
  // engraved silver revolver, black grip: 13 pixels from grip to muzzle and 7 tall on screen, the size the painted attack uses
  revolver(c){ poly(c,C.coal,-5,-4,1,-4,-1,5,-5,5); rect(c,C.silver,-4,-5,8,4); rect(c,C.silverD,-5,-6,3,2); rect(c,C.ash,2,-4,4,4); rect(c,C.silverD,2,-4,4,2); rect(c,C.silver,6,-5,11,3); rect(c,C.silverH,0,-5,17,1.4); rect(c,C.ash,10,-3.4,2,1.4); rect(c,C.silverD,1,0,4,1.6); },
};
const TURN=48;
CQ.makeWeapons = () => { const set=fn=>[...Array(TURN)].map((_,i)=>{ const a=i/TURN*6.283; return px(160,160,c=>{ c.translate(80,80); c.rotate(a); if(Math.cos(a)<-.01) c.scale(1,-1); fn(c); },true,.5); });
  // thick dark blood that drips, with only a glint of red
  const orb=f=>px(40,48,c=>{ const w=Math.sin(f*1.57); poly(c,C.wine,13,26,16,26,15.5,34+f*2,13.5,33+f*2); poly(c,C.wine,22,26,26,26,24.5,31+(f+2)%4*2,23,30+(f+2)%4*2); ell(c,C.ink,20,19,11.5,11.5+w*.5); ell(c,C.wine,20,18.6,10.4,10.4); ell(c,C.red,18.5+w,16.5,7,6.2,.4); ell(c,C.wine,20-w,19,5.5,2.6,.5); ell(c,C.blood,16.5,13,3,2.2,-.5); ell(c,C.bright,15.6,12.4,1.3,1.1); for(let i=0;i<4;i++){ const a=f*.39+i*1.57; ell(c,i%2?C.red:C.blood,20+Math.cos(a)*16,19+Math.sin(a)*7,1.6,1.6); } },true,.5);
  return { at:(k,a)=>W[k][((Math.round(a/6.283*TURN)%TURN)+TURN)%TURN], parasol:W.parasol=set(WEAPON.parasol), revolver:W.revolver=set(WEAPON.revolver), orb:[0,1,2,3].map(orb) }; };
const W={};

// ---------- Hunters of the steps ----------
function hunter(c,{ph=0,atk=0}){ const X=48,f=Math.sin(ph)*5,b=-Math.abs(Math.sin(ph))*1.5;
  line(c,C.black,6,X-3,72,X-4-f,88); line(c,C.brownD,6,X+4,72,X+4+f,88); ell(c,C.ink,X-3-f,90,5,2.6); ell(c,C.ink,X+6+f,90,5,2.6);
  c.translate(0,b);
  poly(c,C.brownD,X-9,44,X+9,44,X+11,64,X+13+f*.5,82,X+5,79,X,83,X-6,79,X-15+f*.5,83,X-11,62);
  poly(c,C.brown,X-7,45,X+7,45,X+8,62,X+9+f*.4,79,X+3,77,X+1,60,X-6,76,X-9,62); line(c,C.brownL,1.3,X+6,47,X+8,62,X+9,76);
  rect(c,C.ivoryD,X-2,45,5,11); rect(c,C.rust,X-10,61,21,4); rect(c,C.gold,X-1,61,4,4);
  poly(c,C.rust,X-9,41,X+8,40,X+11,48,X-12,49); line(c,C.rustL,1.5,X-8,43,X+8,43); poly(c,C.rust,X-9,45,X-20-f*.4,56,X-15,58,X-6,49);
  ell(c,C.skinD,X+2,35,7,7.6); ell(c,C.skin,X+4,35,5.4,6.4); poly(c,C.brownD,X-5,38,X+9,38,X+7,44,X-3,44); rect(c,C.flame,X+3,34,2,2); rect(c,C.flame,X+7,34,2,2);
  poly(c,C.ink,X-15,31,X+18,29,X+10,25,X+7,18,X-6,18,X-8,26); poly(c,C.soot,X-12,30,X+14,28.6,X+8,26,X+5,20,X-4,20,X-6,27); line(c,C.rustL,1.3,X-7,26,X+8,25);
  // lantern hand and blade hand
  line(c,C.brown,5,X-8,50,X-15,58,X-17,63); line(c,C.ironD,1,X-17,63,X-17,67); rect(c,C.gold,X-20,67,7,9); rect(c,C.flame,X-19,69,5,6);
  const a=atk?-.15:-1.15, hx=X+14+atk*6, hy=58-atk*8; line(c,C.brown,5,X+7,50,X+12,58-atk*3,hx,hy);
  c.translate(hx,hy); c.rotate(a); rect(c,C.brownD,-5,-1.5,8,3); rect(c,C.gold,2,-4,2,8); poly(c,C.iron,4,-3,24,-3,31,1,4,3); poly(c,C.ironL,4,-3,24,-3,30,0,4,-.5);
}
function hound(c,{ph=0,atk=0}){ const a=Math.sin(ph)*9,b=Math.cos(ph)*2; c.translate(0,b);
  const leg=(x,o,col)=>{ line(c,col,5,x,40,x+o*.3+2,50,x+o,61-b); line(c,col,3,x+o,61-b,x+o+4,62-b); };
  leg(26,-a,C.black); leg(60,a,C.black);
  line(c,C.coal,4,20,34,9,28+b,3,20+b);
  c.fillStyle=C.coal; c.beginPath(); c.moveTo(16,33); c.quadraticCurveTo(28,22,48,26); c.quadraticCurveTo(62,20,70,28); c.quadraticCurveTo(74,44,62,48); c.quadraticCurveTo(46,40,34,44); c.quadraticCurveTo(18,48,16,33); c.fill();
  c.fillStyle=C.soot; c.beginPath(); c.moveTo(20,31); c.quadraticCurveTo(34,24,48,28); c.quadraticCurveTo(60,23,67,30); c.quadraticCurveTo(50,35,40,34); c.closePath(); c.fill();
  for(let i=0;i<5;i++) line(c,C.black,1,48+i*3.5,31,46+i*3.5,42);
  for(let i=0;i<8;i++) poly(c,C.black,22+i*5.5,29-Math.sin(i/7*3.1)*4,25+i*5.5,20-Math.sin(i/7*3.1)*4+(i%2)*3,28+i*5.5,29-Math.sin(i/7*3.1)*4);
  leg(22,a,C.soot); leg(64,-a,C.soot);
  poly(c,C.coal,62,24,72,14,80,16,84,22,95,25,95,29,84,33,72,38); poly(c,C.soot,66,23,73,16,80,18,84,23,94,26,82,28);
  poly(c,C.black,70,17,69,5,76,15); poly(c,C.soot,75,16,77,5,81,17); rect(c,C.bright,82,21,3,2); rect(c,C.flame,83,21,1,1);
  poly(c,C.wine,80,31,95,29+atk*1,92,34+atk*5,78,37+atk*3); for(let i=0;i<4;i++) poly(c,C.ivoryL,83+i*3,29,84.5+i*3,34,86+i*3,29);
  line(c,C.rust,3,66,24,70,39); rect(c,C.goldL,69,36,3,4);
}
function acolyte(c,{ph=0,atk=0}){ const X=48,s=Math.sin(ph)*3,b=-Math.abs(Math.sin(ph))*1.5; ell(c,C.ink,X-4-s,90,5,2.6); ell(c,C.ink,X+5+s,90,5,2.6); c.translate(0,b);
  poly(c,C.blue,X-9,42,X+9,42,X+12,66,X+16+s,90,X+5,87,X-4,90,X-16+s,88,X-11,64); poly(c,C.blueL,X-4,44,X+7,43,X+10,66,X+12+s,87,X+5,85,X+2,64,X-2,86,X-9,85,X-6,62);
  poly(c,C.brown,X-3,46,X+5,46,X+6+s*.5,82,X-4+s*.5,82); rect(c,C.goldL,X,54,2,9); line(c,C.brownL,2,X-9,62,X+9,62);
  ell(c,C.blue,X,33,12,13); poly(c,C.blue,X-13,46,X-11,32,X+11,32,X+13,46,X,51); ell(c,C.blueL,X+1,31,9,10); ell(c,C.ink,X+4,35,6.5,7.5); ell(c,C.skinD,X+5,38,4,4); rect(c,C.goldL,X+2,34,2,2); rect(c,C.goldL,X+7,34,2,2);
  const y=60-atk*9; line(c,C.blue,6,X-6,52,X+4,y+3,X+14,y); line(c,C.brownL,3,X+2,y+1,X+27,y-2); line(c,C.iron,2,X+21,y-13,X+26,y-7,X+26,y+4,X+21,y+10); line(c,C.ivoryL,1,X+21,y-13,X+(atk?22:12),y,X+21,y+10); if(!atk) line(c,C.ironL,1.5,X+12,y-1,X+32,y-3);
}
function brute(c,{ph=0,atk=0}){ const X=72,s=Math.sin(ph)*5,b=-Math.abs(Math.sin(ph))*2; line(c,C.coal,12,X-10,98,X-12-s,120); line(c,C.coal,12,X+9,98,X+10+s,120); ell(c,C.ink,X-11-s,124,10,4); ell(c,C.ink,X+13+s,124,10,4); c.translate(0,b);
  poly(c,C.brownD,X-24,56,X+24,56,X+20,84,X+24+s*.4,112,X+8,106,X-2,113,X-12,106,X-25+s*.4,112,X-20,82); poly(c,C.rustD,X-9,62,X+13,62,X+15,108,X-9,108); for(let i=0;i<5;i++) ell(c,C.red,X-4+i*4,72+i*7%23,2,3);
  line(c,C.brown,15,X-21,62,X-31,78,X-25,92); ell(c,C.ironD,X-24,58,12,9); ell(c,C.iron,X-26,55,8,5); for(let i=0;i<3;i++) poly(c,C.ironL,X-33+i*7,54,X-31+i*7,43,X-28+i*7,53);
  rect(c,C.brown,X-21,84,43,6); ell(c,C.gold,X+2,87,5,5); for(let i=0;i<6;i++) ell(c,i%2?C.iron:C.ironD,X-18+i*7,64+Math.sin(i/5*3.1)*12,3.4,2.4);
  poly(c,C.coal,X-12,55,X-13,34,X+1,20,X+14,34,X+15,56,X+1,61); poly(c,C.soot,X-3,54,X-6,35,X+2,23,X+12,36,X+12,54); rect(c,C.flame,X+2,39,3,2); rect(c,C.flame,X+9,39,3,2); line(c,C.ink,1,X+6,44,X+6,58);
  const a=atk===1?-2.1:atk===2?.5:-1.1, hx=X+25, hy=atk===1?58:82; line(c,C.brown,15,X+20,62,X+31,72,hx,hy); ell(c,C.skinD,hx,hy,6,6);
  c.translate(hx,hy); c.rotate(a); rect(c,C.brownL,-18,-2.5,56,5); poly(c,C.ironD,24,-5,40,-5,48,-24,32,-28,22,-20); poly(c,C.iron,30,-7,39,-7,46,-24,34,-26); line(c,C.ironL,2,32,-28,48,-24); poly(c,C.ironD,26,5,36,5,31,16); rect(c,C.red,27,-18,8,3);
}
// ---------- Elite crusader: 224x224, feet at y=206 ----------
function crusader(c,{ph=0,pose='idle',k=0}){ const X=104,s=Math.sin(ph)*7,b=-Math.abs(Math.sin(ph))*2.5;
  const boot=(x,f)=>{ line(c,C.ironD,17,x,158,x+f*.5,178,x+f,198); line(c,C.iron,9,x-2,160,x+f*.5-2,178,x+f-2,196); ell(c,C.ironD,x+f*.5,178,10,8); ell(c,C.ironL,x+f*.5-2,175,5,4); poly(c,C.ironD,x+f-10,206,x+f-8,194,x+f+8,194,x+f+17,206); line(c,C.iron,2,x+f-5,198,x+f+10,203); };
  boot(X-15,-s); boot(X+15,s); c.translate(0,b); if(pose==='charge') c.transform(1,0,-.22,1,42,0); if(pose==='slam2') c.translate(5,7);
  // banner
  line(c,C.brown,4,X-34,150,X-40,14); poly(c,C.goldL,X-40,4,X-35,14,X-40,22,X-45,14); const w=Math.sin(ph+1)*4; poly(c,C.wine,X-41,24,X-92,28+w,X-88,50,X-94,84+w,X-78,76,X-62,86+w,X-39,76); poly(c,C.red,X-41,27,X-86,31+w,X-82,50,X-86,74+w,X-64,70,X-40,71); rect(c,C.ivory,X-67,36,5,32); rect(c,C.ivory,X-77,45,25,5);
  // cloak, mail, tabard
  poly(c,C.wine,X-32,76,X+22,74,X+18,150,X+4,190,X-18,182,X-34,194+w,X-50,186+w); poly(c,C.red,X-30,80,X-16,80,X-26,182,X-42,182+w);
  poly(c,C.ironD,X-29,80,X+31,80,X+26,126,X+34,164,X-32,164,X-25,126);
  for(let y=132;y<164;y+=4) for(let x=-28+(y%8);x<32;x+=7) ell(c,C.iron,X+x,y,2.3,1.4);
  poly(c,C.ivoryD,X-20,82,X+25,82,X+20,124,X+25+s*.4,178,X+10,172,X+3,182,X-6,172,X-20+s*.4,178,X-17,124); poly(c,C.ivory,X-6,82,X+22,82,X+17,124,X+20+s*.4,172,X+9,168,X+3,176,X-5,168,X-6,124);
  rect(c,C.blood,X+1,90,8,58); rect(c,C.blood,X-10,102,30,8); rect(c,C.red,X+1,112,8,36); rect(c,C.brown,X-22,124,46,8); rect(c,C.goldL,X+1,122,9,12);
  // off arm and shield
  line(c,C.ironD,16,X-29,88,X-40,108,X-32,126); const sx=pose==='charge'?X+32:X-40, sy=pose==='charge'?116:126;
  const pau=(x)=>{ ell(c,C.ironD,x,86,18,14); ell(c,C.iron,x-1,83,14,10); ell(c,C.ironL,x-3,79,8,4); line(c,C.gold,2,x-15,92,x,98,x+15,92); };
  // helm
  poly(c,C.ironD,X-17,78,X-18,46,X-8,32,X+14,32,X+22,46,X+21,78,X+4,86); poly(c,C.iron,X-6,80,X-8,46,X-2,35,X+12,35,X+19,47,X+18,77,X+4,83); poly(c,C.ironL,X+1,35,X+10,35,X+12,50,X+5,50);
  rect(c,C.gold,X+3,36,5,46); rect(c,C.gold,X-14,54,34,5); rect(c,C.ink,X-9,55,11,3); rect(c,C.ink,X+9,55,10,3); rect(c,C.bright,X+12,55,3,2); rect(c,C.bright,X-4,55,3,2); for(let i=0;i<3;i++){rect(c,C.ink,X+11,65+i*4,5,1.6);rect(c,C.ink,X-5,65+i*4,5,1.6);}
  for(const q of[-1,1]) for(let i=0;i<4;i++) line(c,i%2?C.ivory:C.ivoryL,3.4,X+3+q*19,44+i*3,X+3+q*(33-i*3),26+i*6);
  pau(X-28);
  poly(c,C.ironD,sx-20,sy-26,sx+20,sy-26,sx+19,sy+8,sx,sy+32,sx-19,sy+8); poly(c,C.ivory,sx-16,sy-22,sx+16,sy-22,sx+15,sy+6,sx,sy+26,sx-15,sy+6); rect(c,C.blood,sx-3,sy-22,7,46); rect(c,C.blood,sx-16,sy-12,32,7); ell(c,C.goldL,sx,sy-8,4,4);
  // sword arm
  const P={idle:[X+50,122,-1.25],arc:[X+16,70,-2.75],arc2:[X+58,110,.35],charge:[X+52,128,.05],slam:[X+36,44,-1.75],slam2:[X+56,134,.95],hit:[X+50,126,-.9]}[pose];
  line(c,C.ironD,17,X+31,88,X+44,(88+P[1])/2+6,P[0],P[1]); line(c,C.iron,8,X+31,86,X+43,(88+P[1])/2+3,P[0],P[1]-2); pau(X+33); ell(c,C.ironD,P[0],P[1],9,8);
  c.translate(P[0],P[1]); c.rotate(P[2]); rect(c,C.brown,-18,-3,24,6); ell(c,C.goldL,-20,0,5,5); rect(c,C.gold,6,-15,6,30); poly(c,C.iron,12,-8,88,-7,102,0,88,7,12,8); poly(c,C.ironL,12,-8,88,-7,101,-1,12,-1); rect(c,C.ironD,14,-1.5,66,2); rect(c,C.blood,16,-4,5,7);
}
CQ.makeFoes = () => {
  const set=(w,h,fn,n=6,atk=[1])=>{ const o={w,h,walk:[...Array(n)].map((_,i)=>px(w,h,c=>fn(c,{ph:i/n*6.283}),true,.6,.42)),atk:atk.map(a=>px(w,h,c=>fn(c,{atk:a}),true,.6,.42))}; o.walkE=o.walk.map(ember); o.atkE=o.atk.map(ember); o.walkF=o.walk.map(x=>tint(x,'#ffe9dc')); return o; };
  const f={ hunter:{...set(104,96,hunter),ax:29,ay:55}, hound:{...set(100,68,hound),ax:28,ay:38}, acolyte:{...set(96,96,acolyte),ax:29,ay:55}, brute:{...set(152,132,brute,6,[1,2]),ax:43,ay:75} };
  const CR=o=>px(272,256,c=>{ c.translate(0,34); crusader(c,o); },true,.6,.3); const cr={ax:62,ay:144,walk:[...Array(6)].map((_,i)=>CR({ph:i/6*6.283}))};
  for(const p of['arc','arc2','charge','slam','slam2','hit']) cr[p]=[CR({pose:p})];
  for(const p of Object.keys(cr)) if(Array.isArray(cr[p])) cr[p+'E']=cr[p].map(ember); cr.walkF=cr.walk.map(x=>tint(x,'#ffe9dc')); f.crusader=cr; return f; };

// ---------- Buildings. n = footprint in tiles, always square so depth sorting stays exact ----------
const arch=(c,col,x,y,w,h)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(x,y+h); c.lineTo(x,y+w*.7); c.quadraticCurveTo(x+w*.1,y+w*.2,x+w/2,y); c.quadraticCurveTo(x+w*.9,y+w*.2,x+w,y+w*.7); c.lineTo(x+w,y+h); c.fill(); };
const win=(c,x,y,w,h,lit)=>{ arch(c,C.stoneL,x-2,y-3,w+4,h+4); arch(c,lit?C.gold:C.ink,x,y,w,h); if(lit){ arch(c,C.goldL,x+1,y+3,w-2,h-4); c.fillStyle=C.flame; c.fillRect(x+w*.3,y+h*.55,w*.4,h*.35); } rect(c,C.black,x+w/2-.7,y,1.4,h); rect(c,C.black,x,y+h*.5,w,1.4); rect(c,C.stoneH,x-3,y+h,w+6,2); };
// wall space: u along the wall (0..len), v up from the ground
const onWall=(c,x0,y0,sl,fn)=>{ c.save(); c.transform(1,sl,0,1,x0,y0); fn(); c.restore(); };
const bricks=(c,L,h,base,hi,lo,R)=>{ rect(c,base,0,-h,L,h); for(let y=0;y<h;y+=7) for(let x=-(y/7%2)*7;x<L;x+=14){ const r=R(); if(r<.3){ c.fillStyle=r<.14?hi:lo; c.fillRect(Math.max(0,x),-y-6,Math.min(12,L-x),5);} } for(let y=7;y<h;y+=7) if(R()<.9) rect(c,lo,0,-y,L,.8); };
const roofQuad=(c,a,b,d,e,col,hi,lo,R)=>{ poly(c,col,...a,...b,...d,...e); c.save(); c.beginPath(); for(const p of[a,b,d,e]) c.lineTo(...p); c.clip();
  const n=Math.round(Math.hypot(a[0]-e[0],a[1]-e[1])/7); for(let i=0;i<=n;i++){ const t=i/n, p=[a[0]+(e[0]-a[0])*t,a[1]+(e[1]-a[1])*t], q=[b[0]+(d[0]-b[0])*t,b[1]+(d[1]-b[1])*t]; line(c,lo,1.2,...p,...q);
    const m=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/8); for(let k=0;k<m;k++){ const u=(k+(i%2)*.5)/m, x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u; if(R()<.28) line(c,R()<.6?hi:lo,2.4,x+1,y-3,x+5,y-3+5*(q[1]-p[1])/(q[0]-p[0])); else line(c,lo,1,x,y,x,y-5); } } c.restore(); };
function building(n,h,rh,seed,o={}){ const W=32*n,H=16*n,ov=7,top=o.top||0,w=2*W+40,ht=2*H+h+rh+30+top, cx=w/2, cy=ht-H-8, R=rng(seed);
  const pal2=o.pal||[C.stone,C.stoneD], rf=o.roof||[C.rustD,C.rust,C.black];
  const cv=px(w,ht,c=>{ c.translate(cx,cy);
    onWall(c,-W,0,.5,()=>{ bricks(c,W,h,pal2[0],C.stoneL,C.stoneD,R); rect(c,C.stoneD,0,-9,W,9); o.left&&o.left(c,W,h); });
    onWall(c,0,H,-.5,()=>{ bricks(c,W,h,pal2[1],C.stone,C.coal,R); rect(c,C.coal,0,-9,W,9); o.right&&o.right(c,W,h); });
    if(o.spire){ const A=[0,-h-rh]; roofQuad(c,[-W-ov,-h],[0,H-h+ov/2],[.1,-h-rh],[-.1,-h-rh],rf[1],C.rustL,rf[2],R); roofQuad(c,[0,H-h+ov/2],[W+ov,-h],[.1,-h-rh],[-.1,-h-rh],rf[0],rf[1],rf[2],R); line(c,C.ironL,2,A[0],A[1]+4,A[0],A[1]-14); line(c,C.ironL,2,A[0]-5,A[1]-8,A[0]+5,A[1]-8);
      for(const q of[[-W,0],[W,0],[0,H]]){ poly(c,C.stoneL,q[0]-5,q[1]-h+4,q[0],q[1]-h-24,q[0]+5,q[1]-h+4); } }
    else { const B=[W/2,H/2-h-rh],A=[-W/2,-H/2-h-rh]; poly(c,pal2[1],0,H-h,W,-h,...B); o.gable&&o.gable(c,B,W,H,h,rh); line(c,C.ink,3,0,H-h,...B,W,-h); line(c,C.brownL,1.5,0,H-h-1,B[0],B[1]-1,W,-h-1);
      roofQuad(c,[-W-ov,-h+ov*.4],[0-ov*.2,H-h+ov*.9],[B[0],B[1]],[A[0]-ov,A[1]-ov/2],rf[1],o.roofHi||C.rustL,rf[2],R); line(c,C.ash,3,A[0]-ov,A[1]-ov/2,...B); for(const q of[A,B]){ poly(c,C.stoneD,q[0]-4,q[1]+4,q[0],q[1]-20,q[0]+4,q[1]+4); line(c,C.ironL,1.3,q[0],q[1]-18,q[0],q[1]-28); } for(let i=1;i<6;i++){ const t=i/6,x=A[0]+(B[0]-A[0])*t,y=A[1]+(B[1]-A[1])*t; line(c,C.ironD,1.5,x,y,x,y-6); } if(!o.nave){ rect(c,C.stoneD,-W*.28,-h-rh*.9,13,26); rect(c,C.stone,-W*.28,-h-rh*.9,5,26); rect(c,C.stoneL,-W*.28-2,-h-rh*.9-3,17,4); } }
    o.extra&&o.extra(c,W,H,h,rh); });
  return {img:cv,ax:cx,ay:cy,n,W,H,h:h+rh}; }
const timber=(c,L,h)=>{ for(const x of[0,L*.33,L*.66,L-5]) rect(c,C.brownD,x,-h,5,h); rect(c,C.brownD,0,-h*.52,L,5); rect(c,C.brownD,0,-h,L,5); };
CQ.pen={poly,ell,line,rect,arch,win,bricks};
CQ.makeBuildings = () => { const B={}, door=(c,x,w,h,col=C.brown)=>{ arch(c,C.stoneL,x-3,-h-4,w+6,h+4); arch(c,col,x,-h,w,h); for(let i=1;i<4;i++) rect(c,C.ink,x+w*i/4,-h+6,1,h-6); rect(c,C.iron,x,-h*.6,w*.7,2); rect(c,C.iron,x,-h*.25,w*.7,2); ell(c,C.goldL,x+w*.8,-h*.42,1.6,1.6); };
  const gwin=(c,B,w,h,lit)=>{ c.save(); c.transform(1,-.5,0,1,B[0]-w/2,B[1]+26); win(c,0,0,w,h,lit); c.restore(); };
  B.house=building(3,98,64,11,{pal:[C.ash,C.soot],left:(c,L,h)=>{ timber(c,L,h); win(c,10,-h+10,14,26,1); win(c,40,-h+10,14,26,0); win(c,70,-h+10,14,26,0); win(c,66,-38,16,26,1); door(c,18,26,48,C.wine); },right:(c,L,h)=>{ timber(c,L,h); win(c,13,-h+12,14,26,0); win(c,43,-h+12,14,26,1); win(c,73,-h+12,14,26,0); win(c,28,-40,18,28,0); win(c,62,-40,18,28,1); },gable:(c,B)=>gwin(c,B,13,22,1)});
  B.tall=building(2,136,62,23,{roof:[C.coal,C.blue,C.ink],roofHi:C.blueL,left:(c,L,h)=>{ for(const y of[12,48]) for(const x of[10,38]) win(c,x,-h+y,14,26,x<20&&y<20); rect(c,C.stoneL,0,-h+42,L,3); rect(c,C.stoneL,0,-h+80,L,3); door(c,20,24,48); },right:(c,L,h)=>{ for(const y of[12,48,92]) for(const x of[10,38]) win(c,x,-h+y,14,26,x>20&&y===48); rect(c,C.stone,0,-h+42,L,3); rect(c,C.stone,0,-h+80,L,3); },gable:(c,B)=>gwin(c,B,12,20,0)});
  B.small=building(2,76,56,37,{roof:[C.rustD,C.brown,C.brownD],roofHi:C.brownL,left:(c,L,h)=>{ timber(c,L,h); door(c,8,24,48); win(c,42,-46,14,26,1); },right:(c,L,h)=>{ timber(c,L,h); win(c,14,-48,14,28,0); win(c,40,-48,14,28,0); },gable:(c,B)=>gwin(c,B,10,17,1)});
  // Tall street fronts for the avenue: shop floor, stacked storeys, iron balconies
  const storeys=(L,cols,rows,lit,sign)=>(c,_,h)=>{ const gx=(L-cols*15)/(cols+1); for(let r=0;r<rows;r++){ const y=-h+14+r*42; rect(c,C.stoneL,0,y-9,L,3); rect(c,C.coal,0,y-6,L,1.5); for(let i=0;i<cols;i++) win(c,gx+i*(15+gx),y,15,28,lit(i,r)); if(r===1){ rect(c,C.ironD,4,y+30,L-8,2); rect(c,C.ironD,4,y+18,L-8,2); for(let x=5;x<L-4;x+=5) rect(c,C.ironD,x,y+18,1.5,13); } } for(const x of[0,L-7]){ rect(c,C.stoneL,x,-h,3,h); rect(c,C.stone,x+3,-h,4,h); } if(sign){ rect(c,C.ironD,L*.5-2,-66,18,2); rect(c,C.brown,L*.5+2,-62,14,13); rect(c,C.goldL,L*.5+6,-58,6,5); } };
  const shop=(c,L,dx)=>{ rect(c,C.brownD,2,-60,L-4,4); door(c,dx,24,50,C.wine); };
  B.townA=building(3,182,70,61,{pal:[C.ash,C.soot],left:(c,L,h)=>{ storeys(L,4,3,(i,r)=>(i*3+r)%4===0,1)(c,L,h); shop(c,L,14); win(c,54,-46,16,28,1); win(c,76,-46,16,28,0); },right:(c,L,h)=>{ storeys(L,4,3,(i,r)=>(i+r*2)%5===1)(c,L,h); shop(c,L,58); win(c,12,-46,16,28,1); win(c,34,-46,16,28,1); },gable:(c,B)=>gwin(c,B,14,24,1)});
  B.townB=building(2,216,76,67,{roof:[C.coal,C.blue,C.ink],roofHi:C.blueL,left:(c,L,h)=>{ storeys(L,2,4,(i,r)=>(i+r)%3===0)(c,L,h); shop(c,L,20); },right:(c,L,h)=>{ storeys(L,2,4,(i,r)=>(i+r)%3===1)(c,L,h); shop(c,L,20); },gable:(c,B)=>gwin(c,B,12,22,0)});
  B.townC=building(3,140,84,71,{roof:[C.rustD,C.brown,C.brownD],roofHi:C.brownL,left:(c,L,h)=>{ timber(c,L,h); storeys(L,3,2,(i,r)=>i===r,1)(c,L,h); shop(c,L,36); },right:(c,L,h)=>{ timber(c,L,h); storeys(L,3,2,(i,r)=>i!==1)(c,L,h); shop(c,L,10); win(c,48,-46,16,28,1); win(c,72,-46,16,28,0); },gable:(c,B)=>gwin(c,B,14,26,1)});
  const tower=building(2,206,112,51,{spire:1,roof:[C.coal,C.blue,C.ink],left:(c,L,h)=>{ for(const y of[16,84]) win(c,20,-h+y,24,48,y<20); rect(c,C.stoneL,0,-h+2,L,4); rect(c,C.stoneL,0,-h+74,L,4); rect(c,C.stoneL,0,-62,L,4); rect(c,C.stoneL,0,-h,7,h); },right:(c,L,h)=>{ for(const y of[16,84]) win(c,20,-h+y,24,48,y>20); rect(c,C.stone,0,-h+2,L,4); rect(c,C.stone,0,-h+74,L,4); rect(c,C.stone,0,-62,L,4); rect(c,C.stone,L-7,-h,7,h); }});
  const nave=building(7,150,128,77,{nave:1,roof:[C.coal,C.blue,C.ink],roofHi:C.blueL,left:(c,L,h)=>{ for(let i=0;i<5;i++){ win(c,20+i*41,-h+24,22,86,i%3!==1); rect(c,C.stoneL,8+i*41-5,-h*.86,8,h*.86); poly(c,C.stoneH,8+i*41-6,-h*.86,8+i*41-1,-h*.86-18,8+i*41+4,-h*.86); } },right:(c,L,h)=>{ arch(c,C.stoneH,78,-98,68,98); arch(c,C.stoneD,84,-90,56,90); arch(c,C.stoneL,90,-82,44,82); arch(c,C.wine,95,-74,34,74); rect(c,C.ink,111,-70,2,70); for(let i=0;i<4;i++) rect(c,C.iron,95,-60+i*15,34,2); for(const x of[72,146]) rect(c,C.stoneL,x,-h,6,h); },
    gable:(c,B,W,H,h)=>{ c.save(); c.transform(1,-.5,0,1,B[0],B[1]+104); ell(c,C.stoneL,0,0,37,37); ell(c,C.ink,0,0,32,32); for(let i=0;i<12;i++){ const a=i*.5236; ell(c,i%2?C.blood:C.goldL,Math.cos(a)*22,Math.sin(a)*22,5.5,5.5); ell(c,i%2?C.gold:C.red,Math.cos(a+.26)*12,Math.sin(a+.26)*12,3.4,3.4); } ell(c,C.flame,0,0,6,6); c.restore(); }});
  // Two towers on the facade corners
  const W=32*8+30, H2=150+tower.h+70, cv=mk(W*2,H2+150), c=cv.getContext('2d'), cx=W, cy=H2; const at=(b,x,y)=>c.drawImage(b.img,Math.round(cx+x-b.ax),Math.round(cy+y-b.ay));
  at(nave,0,0); at(tower,32*6,-16*0); at(tower,0+32*.5,16*6+8); B.cathedral={img:cv,ax:cx,ay:cy,n:8,W:256,H:128,h:330}; B.tower=tower;
  return B; };

// ---------- Props ----------
CQ.makeProps = () => { const P={}, small={lamp:.85,statue:.8,tree:.85,grave:.75,cross:.8,coffin:.75,banner:.72,post:.75}, add=(k,w,h,ax,ay,fn,r=9)=>{ const s=small[k]||1; P[k]={img:px(w,h,fn,true,s),ax:Math.round(ax*s),ay:Math.round(ay*s),r}; };
  add('lamp',40,104,20,98,c=>{ rect(c,C.ironD,18,28,4,70); rect(c,C.iron,18,28,1.5,70); poly(c,C.ironD,11,100,14,92,26,92,29,100); line(c,C.ironD,2,20,40,10,34); line(c,C.ironD,2,20,40,30,34); poly(c,C.ironD,9,13,20,2,31,13); poly(c,C.goldL,11,13,29,13,26,30,14,30); poly(c,C.flame,16,16,24,16,23,28,17,28); rect(c,C.ironD,19,12,1.5,18); rect(c,C.ironD,12,29,16,3); });
  add('grave',34,48,17,42,c=>{ arch(c,C.stoneD,5,6,24,37); arch(c,C.stoneL,5,6,19,37); rect(c,C.stoneD,13,15,3,16); rect(c,C.stoneD,9,19,11,3); ell(c,C.moss,10,42,7,3); });
  add('cross',40,70,20,64,c=>{ rect(c,C.stoneD,8,54,24,10); rect(c,C.stoneL,8,54,18,4); rect(c,C.stone,16,8,8,48); rect(c,C.stone,6,18,28,8); rect(c,C.stoneH,16,8,3,46); rect(c,C.stoneH,6,18,28,2); });
  add('coffin',74,48,37,34,c=>{ poly(c,C.brownD,6,22,20,12,64,26,68,36,54,43,10,31); poly(c,C.brown,6,18,20,8,64,22,68,32,54,39,10,27); poly(c,C.ink,13,19,22,12,58,24,61,31,53,35,16,26); poly(c,C.red,18,20,24,15,54,26,55,30,50,32,20,25); },18);
  add('statue',60,124,30,114,c=>{ poly(c,C.stoneD,8,116,11,92,49,92,52,116); poly(c,C.stone,8,116,11,92,30,92,30,116); rect(c,C.stoneL,8,88,44,6); poly(c,C.stone,18,88,22,48,38,48,42,88); poly(c,C.stoneL,22,86,24,50,31,50,29,86); for(const s of[-1,1]){ poly(c,C.stoneL,30+s*6,52,30+s*25,22,30+s*24,52,30+s*16,72); line(c,C.stoneD,1.4,30+s*9,54,30+s*23,34); line(c,C.stoneD,1.4,30+s*10,60,30+s*22,48);} ell(c,C.stoneL,30,38,8,9); poly(c,C.stone,21,42,22,28,30,23,38,28,39,42,35,36,25,36); line(c,C.stoneH,4,24,58,30,64,36,58); },16);
  add('banner',56,112,10,106,c=>{ rect(c,C.brown,8,8,4,98); poly(c,C.wine,12,14,50,16,46,40,51,72,40,64,30,74,12,66); poly(c,C.red,12,18,45,20,42,40,45,64,12,60); rect(c,C.ivory,26,26,4,30); rect(c,C.ivory,18,35,20,4); ell(c,C.goldL,10,7,4,4); });
  add('fence',40,62,20,52,c=>{ for(let i=0;i<5;i++){ const x=4+i*8,y=44-i*4+8; rect(c,C.ironD,x,y-38,2.4,40); poly(c,C.iron,x-2,y-37,x+1.2,y-46,x+4.4,y-37); } line(c,C.ironD,2.4,2,24,38,6); line(c,C.ironD,2.4,2,48,38,30); },0);
  add('tree',120,150,58,142,c=>{ const b=(x,y,a,l,w)=>{ const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l; line(c,w>4?C.brownD:C.black,w,x,y,X,Y); if(w>4) line(c,C.brown,w*.3,x-w*.2,y,X-w*.2,Y); if(w>1.4){ b(X,Y,a-.48,l*.76,w*.62); b(X,Y,a+.42,l*.7,w*.6);} }; b(58,142,-1.62,44,13); poly(c,C.brownD,46,144,54,118,64,118,74,144); },10);
  add('post',46,70,22,64,c=>{ rect(c,C.brown,20,14,5,50); poly(c,C.brownL,4,18,42,14,42,42,4,45); rect(c,C.ivory,10,21,17,19); rect(c,C.blood,13,24,10,2); for(let i=0;i<3;i++) rect(c,C.ash,13,29+i*3,11,1); });
  return P; };
// The crosshair for aiming by hand: a ring with four ticks and a centre dot, outlined so it shows on any ground.
const sight=()=>{ const n=27, cv=mk(n,n), c=cv.getContext('2d'), m=13, on=[]; for(let y=0;y<n;y++) for(let x=0;x<n;x++){ const d=Math.hypot(x-m,y-m), axis=x===m||y===m; if(Math.round(d)===9&&!axis) on.push([x,y,C.ivoryL]); if((axis&&d>=6&&d<=12)||d===0) on.push([x,y,C.bright]); }
  c.fillStyle=C.ink; for(const[x,y]of on) c.fillRect(x-1,y-1,3,3); for(const[x,y,col]of on){ c.fillStyle=col; c.fillRect(x,y,1,1); } return cv; };
CQ.fx = { sight:sight(), pool:px(44,22,c=>{ ell(c,C.wine,22,11,21,9); ell(c,C.blood,21,11,16,6.6); ell(c,C.bright,16,8.6,5,1.8); },false,.7),
  gem:px(13,17,c=>{ poly(c,C.red,6.5,1,12,8,6.5,16,1,8); poly(c,C.bright,6.5,2,10,8,6.5,9); rect(c,C.ivoryL,5,5,2,2); },true,.7),
  gemB:px(19,25,c=>{ poly(c,C.gold,9.5,1,18,12,9.5,24,1,12); poly(c,C.goldL,9.5,2,15,12,9.5,14); rect(c,C.flame,7,7,3,3); },true,.7),
  bolt:px(26,9,c=>{ line(c,C.brownL,2,3,4.5,20,4.5); poly(c,C.ironL,17,1,25,4.5,17,8); poly(c,C.ivory,1,1,7,4.5,1,8); },true,.7),
  shot:px(18,8,c=>{ ell(c,C.gold,9,4,8,3); ell(c,C.flame,12,4,4,2); },true,.7), hex:px(26,26,c=>{ ell(c,C.ink,13,13,11.5,11.5); ell(c,C.wine,13,13,10,10); ell(c,C.red,11.5,11.5,6.4,5.6,.4); ell(c,C.wine,14,13.5,4.6,2.2,.5); ell(c,C.blood,9.5,8.5,2.8,2); ell(c,C.bright,8.8,8,1.2,1.2); },true,.7) };
}
