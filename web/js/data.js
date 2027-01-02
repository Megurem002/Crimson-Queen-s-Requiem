// Tuning lives here: classes, weapon upgrades, skill tree, enemies, waves, map.
'use strict';
CQ.HUNTS = { full:{name:'Full hunt',secs:600,note:'Five minutes of street, five of graveyard, then the cathedral'}, short:{name:'Quick test',secs:100,note:'A short street and graveyard, two free upgrades and softer hits'} };
// pool is the share of her full health one blood pool gives back; no pool ever gives more than CQ.POOL_MAX.
CQ.POOL_MAX = .03;
CQ.CLASSES = {
  fang:{name:'Fang',art:'img/class-fang.png',weapon:'Parasol',hp:135,armor:.34,speed:158,leech:.07,pool:.01,rate:.6,dmg:20,
    blurb:'Fight inside the pack. Every hit feeds her.',facts:['Toughest','Heals on every hit','Shortest reach']},
  hunt:{name:'Hunt',art:'img/class-hunt.png',weapon:'Revolver',hp:100,armor:.1,speed:164,leech:0,pool:.015,rate:.3,dmg:18.5,
    blurb:'Shoot from the edge, then step in to drink.',facts:['Long reach','Heals from blood pools','Six shots, then reload']},
  hex:{name:'Hex',art:'img/class-hex.png',weapon:'Blood hex',hp:82,armor:.04,speed:160,leech:0,pool:.02,rate:1.08,dmg:19,
    blurb:'Burst whole packs. Nothing protects her but distance.',facts:['Hits groups','Heals from blood pools','Most fragile']}
};
// In-run upgrades change only how the chosen weapon works.
CQ.UPGRADES = {
  fang:[{id:'arc',name:'Open canopy',max:3,text:'The sweep covers a wider arc.'},
    {id:'multi',name:'Return stroke',max:2,text:'Each swing is followed by another slash behind her.'},
    {id:'quick',name:'Quick wrist',max:3,text:'She swings 18% faster.'},
    {id:'burst',name:'Blood burst',max:3,text:'Slain enemies may explode, wounding others and healing her.'},
    {id:'reach',name:'Long ferrule',max:3,text:'The parasol reaches 18% farther.'},
    {id:'edge',name:'Razor lace',max:3,text:'Struck enemies bleed for three seconds.'}],
  hunt:[{id:'pierce',name:'Silver core',max:3,text:'Shots pass through one more enemy.'},
    {id:'ricochet',name:'Ricochet',max:2,text:'Shots bounce to another nearby enemy.'},
    {id:'multi',name:'Twin barrel',max:3,text:'Fires one more shot at once.'},
    {id:'quick',name:'Hair trigger',max:3,text:'She fires 20% faster.'},
    {id:'reload',name:'Speed loader',max:3,text:'Reloading takes 30% less time.'},
    {id:'big',name:'Heavy rounds',max:3,text:'Bigger shots that burst on impact.'}],
  hex:[{id:'wide',name:'Wider hex',max:3,text:'The burst covers 22% more ground.'},
    {id:'chain',name:'Chaining hex',max:3,text:'Each burst leaps to one more enemy.'},
    {id:'linger',name:'Lingering mark',max:3,text:'Bursts leave cursed ground that keeps wounding.'},
    {id:'quick',name:'Quicker pulse',max:3,text:'She casts 18% faster.'},
    {id:'twin',name:'Twin hex',max:2,text:'Casts one more hex at a second target.'},
    {id:'rich',name:'Rich blood',max:2,text:'Enemies slain by a hex leave fuller blood pools.'}]
};
// Permanent. One point a rank; points come back in full if she resets the tree.
CQ.TREE = [
  {id:'crit',side:'Offense',name:'Cruel precision',max:3,per:'+6% critical chance'},
  {id:'critdmg',side:'Offense',name:'Deep wound',max:3,per:'+30% critical damage'},
  {id:'haste',side:'Offense',name:'Restless hand',max:3,per:'Weapon recovers 7% faster'},
  {id:'leech',side:'Defense',name:'Old thirst',max:3,per:'+20% healing from all blood'},
  {id:'stride',side:'Defense',name:'Night stride',max:3,per:'+5% movement speed'},
  {id:'clot',side:'Defense',name:'Slow to dry',max:3,per:'Blood pools last 0.7 seconds longer'},
  {id:'vigor',side:'Defense',name:'Old blood',max:3,per:'+14 maximum health'}
];
CQ.FOES = {
  hunter:{hp:30,speed:76,dmg:12,r:15,xp:1,mass:1,h:72}, hound:{hp:20,speed:130,dmg:10,r:15,xp:1,mass:.8,h:46},
  acolyte:{hp:26,speed:62,dmg:12,r:14,xp:2,mass:1,h:72}, brute:{hp:300,speed:60,dmg:32,r:28,xp:14,mass:6,h:105},
  crusader:{hp:3400,speed:80,dmg:20,r:36,xp:40,mass:99,h:170}
};
// Seconds of warning before each of the crusader's blows lands. Short enough that walking clear from close up is too slow; a dash makes it.
// arc2 and wave are his follow-ups once he is below half health; the others also come 12% faster then.
CQ.TELLS = { arc:.6, charge:.55, slam:.68, arc2:.5, wave:.65 };
// p runs 0..1 across the hunt. rate = spawns a second, cap = most alive at once.
CQ.WAVES = [
  {p:0,rate:1.2,cap:15,mix:{hunter:1}}, {p:.1,rate:1.6,cap:22,mix:{hunter:3,hound:1}}, {p:.25,rate:2,cap:28,mix:{hunter:3,hound:2,acolyte:.6}},
  {p:.42,rate:2.5,cap:38,mix:{hunter:3,hound:3,acolyte:1}}, {p:.6,rate:3.3,cap:52,mix:{hunter:3,hound:3,acolyte:1.3}}, {p:.8,rate:4.4,cap:72,mix:{hunter:4,hound:4,acolyte:1.5}}
];
CQ.ELITES = [.22,.4,.56,.7,.82,.9];
// The Ascent. Map units are screen pixels at 1x; up the screen is negative.
// The route: city gate, main street, graveyard, then the cathedral interior (stored far below and reached through its doors).
// Lengths are set so that fighting her way along takes about as long as the clock: see street and yard below.
CQ.MAP = {};
CQ.makeMap = hunt => { const full=hunt!=='short', L=full?11000:1500, XL=full?14000:2300, W=320, H=430, top=-L-44-H, bot=-L-44, mid=(top+bot)/2, door=XL-260;
  let sd=full?11:5; const R=()=>{ sd=sd+0x6D2B79F5|0; let t=Math.imul(sd^sd>>>15,1|sd); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }, pick=a=>a[R()*a.length|0], j=n=>Math.round((R()-.5)*2*n);
  const steps=[], plazas=[], holes=[], props=[], P=(k,x,y)=>props.push([k,Math.round(x),Math.round(y)]);
  for(let y=-820;y>-L+500;y-=1120) steps.push([y-70,y]); steps.push([-L+60,-L+150]);
  const onSteps=y=>steps.some(s=>y>s[0]-16&&y<s[1]+26);
  // Main street: lamps down both kerbs and the middle, a landmark every block, clutter against the walls
  for(let y=-150,i=0;y>-L+170;y-=150,i++){ if(onSteps(y)) continue; P('lamp',i%2?292:-292,y); if(i%2) P('lamp',(i>>1)%2?104:-104,y-60); if(i%3===1) P('banner',i%2?-306:296,y-20); }
  for(let y=-400,i=0;y>-L+330;y-=430,i++){ if(onSteps(y)||onSteps(y-50)||onSteps(y+50)) y-=130; const k=['fountain','stalls','obelisk','wagons','well','trees'][i%6]; plazas.push([0,y]);
    if(k==='fountain'){ P('fountain',0,y); for(const q of[-1,1]) P('statue',q*116,y-4); } else if(k==='stalls'){ P('stall',-66,y-26); P('stall',58,y+18); P('crates',-118,y+22); P('barrels',112,y-22); }
    else if(k==='obelisk'){ P('obelisk',0,y); for(const q of[-1,1]) P('grave',q*40,y+20); } else if(k==='wagons'){ P('carriage',-70,y); P('carriage',84,y-46); P('coffin',20,y+30); P('coffin',-10,y+52); } else if(k==='well'){ P('well',0,y); P('barrels',46,y-14); P('post',-54,y+10); } else { P('tree',-74,y); P('tree',70,y-30); P('statue',0,y+10); } }
  for(let y=-230,i=0;y>-L+330;y-=118,i++){ if(onSteps(y)||R()<.12) continue; P(pick(['barrels','crates','crates','stall','carriage','coffin','post','barrels']),(i%2?1:-1)*(206+R()*56),y+j(20)); }
  for(const q of[-1,1]){ P('statue',q*92,-L+34); P('lamp',q*64,-L+170); P('lamp',q*250,-L+190); P('tree',q*190,-L+110-j(20)); P('tree',q*276,-L+50); }
  // Graveyard: plots of 340 pixels, each with its own character, either side of a long path
  const clear=(x,y)=>Math.abs(y-mid)<30||(Math.abs(x)<52&&y>mid)||(Math.abs(x-door)<78);
  for(let x0=-330,i=0;x0<XL-40;x0+=340,i++){ const kind=['rows','tomb','rows','grove','crosses','tomb','angels','open'][i%8], big=[];
    const B=(k,x,y,r)=>{ if(Math.abs(x-door)<140||Math.abs(x)<90&&y>mid) return; P(k,x,y); big.push([x,y,r]); };
    for(const s of[-1,1]){ const cy=mid+s*118, cx=x0+170+j(40); if(kind==='tomb') B(s===(i%2?1:-1)?'tomb':'obelisk',cx,cy+(s>0?24:0),96); else if(kind==='grove'){ for(let n=0;n<3;n++) B('tree',x0+60+n*105+j(18),cy+j(44),46); } else if(kind==='angels') for(const q of[-1,1]) B('statue',cx+q*74,cy+j(20),44); else if(kind==='open') B(pick(['obelisk','tomb','well']),cx,cy,90); }
    if(R()<.75){ const h=[x0+60+R()*220,mid+(R()<.5?-1:1)*(70+R()*90)]; if(!clear(...h)&&!big.some(b=>Math.hypot(b[0]-h[0],b[1]-h[1])<b[2])){ holes.push(h.map(Math.round)); big.push([...h,50]); } }
    const dx=kind==='open'?92:58, odds={rows:.8,crosses:.7,tomb:.55,grove:.5,angels:.55,open:.5}[kind];
    for(let x=x0+28;x<x0+330;x+=dx) for(let y=top+58;y<bot-22;y+=66){ if(R()>odds) continue; const X=x+j(7),Y=y+j(9); if(X>XL-20||clear(X,Y)||big.some(b=>Math.hypot(b[0]-X,(b[1]-Y)*1.3)<b[2]*.8)) continue; const r=R(); P(kind==='crosses'?(r<.75?'cross':'grave'):r<.8?'grave':r<.94?'cross':'coffin',X,Y); }
    P('lamp',x0+90,mid+(i%2?26:-22)); if(Math.abs(x0+250-door)>90) P('lamp',x0+250,top+22); }
  for(const q of[-1,1]){ P('statue',door+q*92,top+40); P('lamp',door+q*56,top+20); P('lamp',door+q*76,mid-40); }
  // Fronts are laid outward from the cathedral so that its doors land exactly on the path
  const half={crypt:108,cloister:113,chapel:101,ossuary:110,belfry:70}, kinds=['ossuary','belfry','cloister','crypt','chapel','cloister','belfry','crypt','ossuary','chapel'], fronts=[['cathedral',door]];
  for(const s of[-1,1]){ let x=door+s*252; for(let i=0;s<0?x>-720:x<XL+620;i++){ const k=kinds[i%kinds.length]; x+=s*half[k]; fronts.push([k,Math.round(x)]); x+=s*half[k]; } }
  return Object.assign(CQ.MAP,{ L, XL, W, top, bot, mid, start:[0,86], boss:[0,6530], nave:[0,6960], yardGate:[0,-L-36], yardIn:-L-50, door:[door,top+4], steps, plazas, holes, fronts, props,
    rects:{ out:[-90,12,90,150], arch:[-46,-90,46,60], street:[-W,-L,W,-30], ygate:[-38,-L-90,38,-L+50], yard:[-340,top,XL,bot], nave:[-192,6408,192,7000] },
    nave_props:[['candles',-150,6940],['candles',150,6940],['candles',-150,6700],['candles',150,6700],['candles',-96,6438],['candles',96,6438],['pew',-146,6870],['pew',146,6870],['pew',-146,6820],['pew',146,6820],['altar',0,6428]] }); };
CQ.makeMap('full');
