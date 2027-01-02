// Every sound is synthesised here, so there are no audio files to license.
'use strict';
{ let ac,master,music,noise,mutedState=false,next=0,bar=0,timer,boss=false;
const level=()=>mutedState?0:.005*CQ.save.vol;
const A=CQ.audio={
  start(){ if(ac){ ac.resume(); return; } try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){ return; }
    master=ac.createGain(); master.gain.value=level(); const cp=ac.createDynamicsCompressor(); master.connect(cp).connect(ac.destination);
    music=ac.createGain(); music.gain.value=.003*CQ.save.music; music.connect(master);
    noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); const d=noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    next=ac.currentTime+.2; timer=setInterval(sched,200); },
  mute(v){ mutedState=v; if(master) master.gain.setTargetAtTime(level(),ac.currentTime,.03); },
  levels(){ if(!ac) return; master.gain.setTargetAtTime(level(),ac.currentTime,.03); music.gain.setTargetAtTime(.003*CQ.save.music,ac.currentTime,.03); },
  pause(v){ if(ac) v?ac.suspend():ac.resume(); }, boss(v){ boss=v; },
  play(n){ if(!ac||mutedState||ac.state!=='running') return; const t=ac.currentTime; if(t-(last[n]||0)<(gap[n]||.03)) return; last[n]=t; (S[n]||(()=>{}))(t); } };
const last={},gap={hit:.05,kill:.06,gem:.05,hurt:.15,drink:.07};
const tone=(t,f,f2,d,type,v,out=master)=>{ const o=ac.createOscillator(),g=ac.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(f2!==f) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v,t+.006); g.gain.exponentialRampToValueAtTime(.0008,t+d); o.connect(g).connect(out); o.start(t); o.stop(t+d+.02); };
const hiss=(t,d,f,v,q=1,type='bandpass',f2=f)=>{ const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(); s.buffer=noise; b.type=type; b.Q.value=q; b.frequency.setValueAtTime(f,t); b.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.0008,t+d); s.connect(b).connect(g).connect(master); s.start(t,Math.random()*.5); s.stop(t+d); };
const S={ swing:t=>hiss(t,.16,900,.2,1.2,'bandpass',2600), shot:t=>{hiss(t,.14,1400,.35,.6,'lowpass',300);tone(t,190,60,.1,'square',.1);}, cast:t=>tone(t,240,520,.18,'sine',.16), boom:t=>{tone(t,150,42,.3,'sine',.35);hiss(t,.22,700,.18,.7,'lowpass',160);},
  hit:t=>hiss(t,.06,1900,.13,1), kill:t=>{hiss(t,.13,620,.2,.9);tone(t,130,60,.12,'triangle',.12);}, hurt:t=>{tone(t,210,85,.22,'sawtooth',.16);hiss(t,.12,500,.2);}, dash:t=>hiss(t,.2,500,.22,.8,'bandpass',1900), gem:t=>tone(t,880+Math.random()*160,1320,.09,'sine',.05),
  drink:t=>{tone(t,300,520,.14,'sine',.12);tone(t+.05,420,700,.12,'sine',.07);}, level:t=>[392,466,587,784].forEach((f,i)=>tone(t+i*.08,f,f,.6,'triangle',.12)), pick:t=>{tone(t,523,523,.3,'triangle',.12);tone(t+.06,784,784,.4,'triangle',.1);}, reload:t=>{hiss(t,.04,3000,.12);hiss(t+.09,.05,2200,.14);},
  tell:t=>{tone(t,98,98,.8,'sawtooth',.09);tone(t,104,104,.8,'sawtooth',.07);}, slam:t=>{tone(t,110,28,.6,'sine',.6);hiss(t,.4,400,.4,.6,'lowpass',80);}, hunger:t=>{tone(t,70,260,.5,'sawtooth',.16);hiss(t,.5,300,.3,.8,'bandpass',2400);}, bell:t=>{for(const[m,v]of[[1,.25],[2.01,.13],[2.76,.1],[5.4,.04]])tone(t,98*m,98*m,3.4,'sine',v);}, death:t=>{[294,233,196,147].forEach((f,i)=>tone(t+i*.28,f,f,1.3,'triangle',.14));} };
// A slow organ progression in G minor with a music-box line; drums join for the boss.
const CH=[[55,58,62],[51,55,58],[48,51,55],[50,54,57],[55,58,62],[46,50,53],[48,51,55],[50,54,57]], hz=m=>440*2**((m-69)/12);
function sched(){ if(ac.state!=='running') return; while(next<ac.currentTime+.6){ const c=CH[bar%8], L=boss?2:3.2;
  for(const m of[c[0]-12,...c]){ const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(); o.type='sawtooth'; o.frequency.value=hz(m); o.detune.value=Math.random()*10-5; f.type='lowpass'; f.frequency.value=boss?900:520; g.gain.setValueAtTime(0,next); g.gain.linearRampToValueAtTime(.085,next+L*.25); g.gain.linearRampToValueAtTime(0,next+L*1.12); o.connect(f).connect(g).connect(music); o.start(next); o.stop(next+L*1.15); }
  const n=8; for(let i=0;i<n;i++) if(boss||(bar*5+i*3)%7<4) tone(next+i*L/n,hz(c[(i*2+bar)%3]+12+(i%4===3?12:0)),hz(c[(i*2+bar)%3]+12+(i%4===3?12:0)),boss?.4:.9,'triangle',.1,music);
  if(boss) for(let i=0;i<4;i++) tone(next+i*L/4,i%2?70:95,34,.22,'sine',.9,music);
  next+=L; bar++; } }
}
