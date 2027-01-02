// The title picture: her throne room, the lettering in the windows, and candlelight.
'use strict';
{
const W=1024, H=576, calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Everything that belongs to the background. To change the room, swap the picture and move these to suit it.
const ROOM={ picture:'img/throne-room.png', queen:{picture:'img/queen-throne.png',x:437,y:188}, shadow:{x:512,y:450,w:105,h:15}, moon:[512,190,150],
  // word, button id, window centre, top of first letter, step between letters, size, clickable window [x,y,w,h]
  words:[['START','bstart',101,180,44,50,[54,120,94,316]],['SKILL TREE','btree',262,194,20.5,24,[226,150,70,262]],['QUIT','bquit',770,232,33,38,[735,150,70,262]],['SETTINGS','bsettings',923,136,35.5,42,[876,120,94,316]]],
  name:{x:512,y:551,size:64}, candles:[[187,378,62],[351,368,44],[674,368,44],[837,378,62]] };
const WORDS=ROOM.words;
const $=i=>document.getElementById(i), mk=(w,h)=>{ const c=document.createElement('canvas'); c.width=w; c.height=h; return c; };
const load=src=>new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=src; }); let base, cv,g,art,ag,lit=null,text={},t=0,timer=0,ready=false;
// Lettering is drawn at the picture's own resolution with hard edges, so it matches the pixels around it.
function letters(draw,col,hi){ const a=mk(W,H),c=a.getContext('2d',{willReadFrequently:true}); c.textAlign='center'; c.textBaseline='alphabetic'; c.fillStyle='#fff'; draw(c); const d=c.getImageData(0,0,W,H),o=mk(W,H),q=o.getContext('2d'),out=q.createImageData(W,H),n=[col,hi].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))), on=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&d.data[(y*W+x)*4+3]>120;
  for(let y=0;y<H;y++) for(let x=0;x<W;x++){ const i=(y*W+x)*4; let p=null,al=255; if(on(x,y)) p=on(x,y-1)||!hi?n[0]:n[1]; else if(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)||on(x-1,y-1)||on(x-2,y-2)) { p=[16,8,10]; al=235; } if(p){ out.data[i]=p[0]; out.data[i+1]=p[1]; out.data[i+2]=p[2]; out.data[i+3]=al; } } q.putImageData(out,0,0); return o; }
function build(){ for(const[w,id,x,y,step,size]of WORDS){ const draw=c=>{ c.font=`${size}px "Pirata One"`; [...w].forEach((ch,i)=>c.fillText(ch,x,y+size*.68+i*step)); }; text[id]=[letters(draw,'#e6d8bd','#fff6e0'),letters(draw,'#ff4a5c','#ffb0a8')]; }
  text.name=letters(c=>{ c.font=`${ROOM.name.size}px "Pirata One"`; c.fillText("Crimson Queen's Requiem",ROOM.name.x,ROOM.name.y); },'#c9283a','#f0616b'); }
// Room, a stepped shadow under the throne, then the queen.
function compose(room,queen){ base=mk(W,H); const c=base.getContext('2d'), q=ROOM.shadow, o=mk(q.w*2,q.h*2), oc=o.getContext('2d'), d=oc.createImageData(o.width,o.height); c.drawImage(room,0,0);
  for(let y=0;y<o.height;y++) for(let x=0;x<o.width;x++) d.data[(y*o.width+x)*4+3]=Math.ceil(Math.max(0,1-((x-q.w)/q.w)**2-((y-q.h)/q.h)**2)*3)/3*153; oc.putImageData(d,0,0); c.drawImage(o,q.x-q.w,q.y-q.h); c.drawImage(queen,ROOM.queen.x,ROOM.queen.y); }
const glow=(x,y,r,a,col)=>{ const q=ag.createRadialGradient(x,y,0,x,y,r); q.addColorStop(0,col); q.addColorStop(1,'#0000'); ag.globalAlpha=a; ag.fillStyle=q; ag.fillRect(x-r,y-r,r*2,r*2); };
function paint(){ if(!ready||$('room').hidden) return; t+=.12; ag.globalCompositeOperation='source-over'; ag.globalAlpha=1; ag.drawImage(base,0,0); ag.globalCompositeOperation='lighter';
  const f=i=>calm?.5:.5+.28*Math.sin(t*5+i*2.3)+.22*Math.sin(t*11.7+i*5); ROOM.candles.forEach(([x,y,r],i)=>glow(x,y,r,.16+.14*f(i),'#d9792c')); glow(...ROOM.moon,calm?.12:.12+.08*Math.sin(t*.9),'#c01828');
  if(!document.body.classList.contains('tall')&&!$('title').hidden){ const b=WORDS.find(w=>w[1]===lit); if(b) glow(b[2],280,130,.5,'#8a1224'); ag.globalCompositeOperation='source-over'; ag.globalAlpha=1; for(const w of WORDS) ag.drawImage(text[w[1]][lit===w[1]?1:0],0,0); ag.drawImage(text.name,0,0); }
  ag.globalCompositeOperation='source-over'; ag.globalAlpha=1; g.imageSmoothingEnabled=false; g.drawImage(art,0,0,cv.width,cv.height); }
// Fill the window without losing a word. Whole-number scales are used when one is close; otherwise the picture is enlarged crisply, then eased down.
function fit(){ const d=window.devicePixelRatio||1, w=innerWidth, h=innerHeight, tall=w/h<1.15; document.body.classList.toggle('tall',tall);
  let s=(tall?Math.max(h*.66/H,w/560):Math.min(Math.max(w/W,h/H),h/540,w/940))*d; const n=Math.round(s), whole=n>0&&n/s>.9&&n/s<1.06; if(whole) s=n; const k=Math.max(1,Math.ceil(s-.001)); cv.width=W*k; cv.height=H*k; s/=d;
  const x=Math.round((w-W*s)/2), y=Math.round(tall?0:Math.min((h-H*s)/2,h-562*s)); Object.assign(cv.style,{width:W*s+'px',height:H*s+'px',left:x+'px',top:y+'px',imageRendering:whole?'pixelated':'auto'});
  for(const[,id,,,,,r]of WORDS) Object.assign($(id).style,tall?{left:'',top:'',width:'',height:''}:{left:x+r[0]*s+'px',top:y+r[1]*s+'px',width:r[2]*s+'px',height:r[3]*s+'px'}); cv.classList.toggle('bars',!tall&&x>4); paint(); }
CQ.room=on=>{ $('room').hidden=!on; clearInterval(timer); if(on){ paint(); if(!calm) timer=setInterval(paint,120); } };
CQ.initTitle=()=>{ cv=$('room'); g=cv.getContext('2d',{alpha:false}); art=mk(W,H); ag=art.getContext('2d');
  for(const[,id]of WORDS){ const b=$(id), on=()=>{ lit=id; paint(); }, off=()=>{ if(lit===id) lit=null; paint(); }; b.addEventListener('pointerenter',on); b.addEventListener('pointerleave',off); b.addEventListener('focus',on); b.addEventListener('blur',off); }
  Promise.all([load(ROOM.picture),load(ROOM.queen.picture),document.fonts.load('40px "Pirata One"').catch(()=>{})]).then(([room,queen])=>{ compose(room,queen); CQ.titleBase=base; build(); ready=true; paint(); }); addEventListener('resize',fit); fit(); CQ.room(true); };
}
