#!/usr/bin/env node
// Plays the browser game to a chosen moment, then captures one second of it as a strip of frames to look at.
// Flicker, popping and broken animation show up across a strip but not in a single screenshot.
//
//   node tools/web-test/look.js [--class fang|hunt|hex] [--at street|yard|boss] [--frames 8] [--ms 1000] [--seed 1] [--out DIR]
//
// Writes strip.png (close on the queen, left to right, top to bottom) and screen.png (the whole window with the HUD).
// Exits 1 on a page error, a missing file, a broken number in the game state, or a scene that draws differently twice.
// The game clock is driven by hand and randomness is seeded, so the same command gives the same run.
'use strict';
const fs=require('fs'), http=require('http'), path=require('path'), os=require('os'), { chromium }=require('playwright');
const arg=(k,d)=>{ const i=process.argv.indexOf('--'+k); return i<0?d:process.argv[i+1]; };
const cls=arg('class','fang'), at=arg('at','street'), frames=+arg('frames',8), ms=+arg('ms',1000), seed=+arg('seed',1);
if(!['fang','hunt','hex'].includes(cls)||!['street','yard','boss'].includes(at)||!(frames>0)||!(ms>0)){ console.error('Bad option. See the top of this file.'); process.exit(2); }
const out=path.resolve(arg('out',path.join(os.tmpdir(),`look-${cls}-${at}`))), root=path.resolve(__dirname,'../../web');
const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2'};

(async()=>{
  const server=http.createServer((q,r)=>{ const f=path.join(root,decodeURIComponent(new URL(q.url,'http://x').pathname).replace(/\/$/,'/index.html'));
    if(f.startsWith(root+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile()){ r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r); } else { r.writeHead(404); r.end(); } });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base=`http://127.0.0.1:${server.address().port}/`, problems=new Set(), browser=await chromium.launch();
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    await page.route(u=>!u.href.startsWith(base),r=>r.abort());
    page.on('pageerror',e=>problems.add('Page error: '+(e.stack||e.message)));
    page.on('console',m=>{ if(m.type()==='error'&&!/Failed to load resource/.test(m.text())) problems.add('Console: '+m.text()); });
    page.on('response',r=>{ if(r.status()>=400&&!r.url().endsWith('/favicon.ico')) problems.add('Missing file: '+r.url().slice(base.length)); });
    await page.addInitScript(seed=>{
      // Seeded numbers are for the game only. Sound runs on real time, so it keeps its own, or runs would drift apart.
      let s=seed, seeded=false; const real=Math.random; Math.random=()=>{ if(!seeded) return real(); s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
      let queue=[], now=1000; window.requestAnimationFrame=f=>queue.push(f); window.__seeded=(on,f)=>{ const was=seeded; seeded=on; try{ return f(); } finally{ seeded=was; } };
      window.__tick=(n=1)=>{ for(;n>0;n--){ now+=1000/60; const q=queue; queue=[]; __seeded(true,()=>q.forEach(f=>f(now))); } };
    },seed);
    await page.goto(base);
    await page.waitForFunction(()=>!document.querySelector('#classes button').disabled);
    await page.waitForLoadState('networkidle');
    const state=await page.evaluate(({cls,at})=>{
      CQ.save.hunt='short'; CQ.save.shake=false; CQ.save.mute=true; const play=CQ.audio.play; CQ.audio.play=n=>__seeded(false,()=>play.call(CQ.audio,n));
      // Walks the route and circles the boss. It is kept alive, because this checks looks, not balance.
      CQ.bot=(S,I)=>{ const p=S.p, M=CQ.MAP, far=Math.sin(S.clock*1.3)*120; p.hp=p.max; if(S.mode!=='play') return;
        let to; if(S.boss) to=[S.boss.x+Math.cos(S.clock)*90,S.boss.z+Math.sin(S.clock)*90]; else { const g=S.area?M.door:S.sealed?M.yardGate:[0,-200], w=CQ.P2W(...g); to=[w.x+(S.area||!S.sealed?0:far),w.z]; if(S.area&&!S.open2) to=[w.x,CQ.P2W(0,M.mid).z]; }
        const dx=to[0]-p.x, dz=to[1]-p.z, d=Math.hypot(dx,dz)||1; I.mx=d>12?dx/d:0; I.mz=d>12?dz/d:0; if(S.clock%3<.02) I.dash=true; };
      __seeded(true,()=>CQ.uiStart(cls));
      const draw=CQ.draw; CQ.draw=()=>{}; const there=()=>{ const S=CQ.S; return S&&S.foes.length>2&&(at==='street'?S.sealed&&S.t>20:at==='yard'&&S.area===1&&S.t>65)||at==='boss'&&S&&S.boss&&S.bt>6; };
      let n=0; for(;n<60*400&&!there();n++){ __tick(); if(CQ.uiState()==='cards') __seeded(true,()=>document.querySelector('#cardrow button').click()); if(CQ.uiState()==='over') break; }
      CQ.draw=draw; const S=CQ.S; return { ok:!!there(), screen:CQ.uiState(), clock:S&&+S.clock.toFixed(1), area:S&&S.area, x:S&&Math.round(S.p.x), z:S&&Math.round(S.p.z) };
    },{cls,at});
    if(!state.ok) problems.add(`Never reached "${at}": ${JSON.stringify(state)}`);
    else {
      const shot=await page.evaluate(({frames,ms})=>{
        __tick(60); const v=document.getElementById('view'), W=Math.min(480,v.width), H=Math.min(360,v.height), cols=Math.min(4,frames);
        const c=document.createElement('canvas'); c.width=cols*W; c.height=Math.ceil(frames/cols)*H; const g=c.getContext('2d'), cost=[]; let moved=0;
        for(let i=0;i<frames;i++){ if(i) for(let k=Math.max(1,Math.round(ms*60/1000/(frames-1)));k>0;k--){ const t=performance.now(); __tick(); cost.push(performance.now()-t); if(CQ.uiState()==='cards') __seeded(true,()=>document.querySelector('#cardrow button').click()); }
          g.drawImage(v,(v.width-W)/2,(v.height-H)/2,W,H,i%cols*W,(i/cols|0)*H,W,H); }
        // The same moment drawn twice must match. If it doesn't, something is flickering or sorting unstably.
        const grab=()=>v.getContext('2d').getImageData(0,0,v.width,v.height).data; CQ.draw(0); const a=grab(); CQ.draw(0); const b=grab(); for(let i=0;i<a.length;i+=4) if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]) moved++;
        const bad=[], scan=(o,p,d)=>{ for(const k in o){ const x=o[k]; if(typeof x==='number'&&Number.isNaN(x)) bad.push(p+k); else if(x&&typeof x==='object'&&d<3) scan(x,p+k+'.',d+1); } }; scan(CQ.S,'S.',0);
        cost.sort((x,y)=>x-y); return { png:c.toDataURL().split(',')[1], moved, bad:bad.slice(0,8), cost:cost[cost.length>>1], foes:CQ.S.foes.length, screen:CQ.uiState() };
      },{frames,ms});
      if(shot.moved) problems.add(`The same moment drew differently twice (${shot.moved} pixels): look for flicker`);
      if(shot.bad.length) problems.add('Broken numbers in the game state: '+shot.bad.join(', '));
      fs.mkdirSync(out,{recursive:true}); fs.writeFileSync(path.join(out,'strip.png'),Buffer.from(shot.png,'base64')); await page.screenshot({path:path.join(out,'screen.png')});
      console.log(`${cls} at ${at}: ${frames} frames over ${ms} ms, ${shot.foes} enemies, about ${shot.cost?shot.cost.toFixed(1):'?'} ms a frame here (compare runs only)\n${out}/strip.png\n${out}/screen.png`);
    }
  } finally { await browser.close(); server.close(); }
  if(problems.size){ console.error([...problems].map(p=>'FAIL '+p).join('\n')); process.exitCode=1; } else console.log('OK');
})().catch(e=>{ console.error(e); process.exit(1); });
