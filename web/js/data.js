// Tuning lives here: classes, weapon upgrades, skill tree, enemies, waves, map.
'use strict';
CQ.HUNTS = { full:{name:'Full hunt',secs:480,note:'Four minutes of street, four of graveyard, then the cathedral'}, short:{name:'Quick test',secs:100,note:'Two free upgrades, softer hits, and the cathedral opens in under two minutes'} };
CQ.CLASSES = {
  fang:{name:'Fang',weapon:'Parasol',hp:120,armor:.18,speed:158,leech:.11,pool:3.5,rate:.62,dmg:17,
    blurb:'Fight inside the pack. Every hit feeds her.',facts:['Toughest','Heals on every hit','Shortest reach']},
  hunt:{name:'Hunt',weapon:'Revolver',hp:100,armor:.1,speed:164,leech:.015,pool:6,rate:.3,dmg:18.5,
    blurb:'Shoot from the edge, then step in to drink.',facts:['Long reach','Heals from blood pools','Six shots, then reload']},
  hex:{name:'Hex',weapon:'Blood hex',hp:82,armor:.04,speed:160,leech:0,pool:7,rate:1.08,dmg:19,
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
  hunter:{hp:30,speed:74,dmg:10,r:15,xp:1,mass:1,h:72}, hound:{hp:20,speed:128,dmg:8,r:15,xp:1,mass:.8,h:46},
  acolyte:{hp:26,speed:62,dmg:9,r:14,xp:2,mass:1,h:72}, brute:{hp:300,speed:56,dmg:22,r:28,xp:14,mass:6,h:105},
  crusader:{hp:3300,speed:78,dmg:16,r:36,xp:40,mass:99,h:170}
};
// p runs 0..1 across the hunt. rate = spawns a second, cap = most alive at once.
CQ.WAVES = [
  {p:0,rate:1.3,cap:16,mix:{hunter:1}}, {p:.1,rate:1.8,cap:26,mix:{hunter:3,hound:1}}, {p:.25,rate:2.3,cap:36,mix:{hunter:3,hound:2,acolyte:.6}},
  {p:.42,rate:2.9,cap:48,mix:{hunter:3,hound:3,acolyte:1}}, {p:.6,rate:3.9,cap:64,mix:{hunter:3,hound:3,acolyte:1.3}}, {p:.8,rate:5,cap:84,mix:{hunter:4,hound:4,acolyte:1.5}}
];
CQ.ELITES = [.22,.4,.56,.7,.82,.9];
// The Ascent. Map units are screen pixels at 1x; up the screen is negative.
// The route: city gate, main street, graveyard, then the cathedral interior (stored far above and reached through its doors).
CQ.MAP = { start:[0,86], boss:[0,-5470], nave:[0,-5040], yardGate:[0,-1826], door:[860,-1984],
  rects:{ out:[-90,12,90,150], arch:[-46,-90,46,60], street:[-108,-1790,108,-30], ygate:[-38,-1880,38,-1740], yard:[-170,-1988,1070,-1834], nave:[-192,-5592,192,-5000] },
  steps:[[-620,-560],[-1130,-1070],[-1740,-1640]],
  fronts:[['cloister',-330],['chapel',-120],['crypt',90],['cloister',312],['ossuary',530],['cathedral',860],['crypt',1230]],
  props:[
    ['lamp',-94,-150],['lamp',94,-250],['lamp',-94,-450],['lamp',94,-545],['lamp',-94,-760],['lamp',94,-900],['lamp',-94,-1060],['lamp',94,-1200],['lamp',-94,-1390],['lamp',94,-1500],['lamp',-70,-1620],['lamp',70,-1620],
    ['carriage',54,-392],['barrels',-82,-262],['crates',82,-690],['coffin',-78,-880],['coffin',-70,-905],['carriage',-50,-1250],['barrels',80,-1010],['crates',-82,-1165],['post',82,-160],['post',-80,-590],['post',78,-1330],
    ['banner',-98,-340],['banner',88,-800],['banner',-98,-980],['banner',88,-1420],['statue',-88,-1755],['statue',88,-1755],
    ['grave',-130,-1900],['grave',-96,-1936],['grave',-60,-1890],['cross',-20,-1940],['grave',70,-1900],['grave',112,-1944],['grave',160,-1888],['cross',200,-1930],['statue',262,-1950],['grave',310,-1895],['grave',350,-1940],['coffin',405,-1880],['grave',450,-1930],['cross',496,-1892],['grave',540,-1942],['grave',590,-1900],['cross',640,-1940],['grave',690,-1880],['statue',770,-1950],['statue',950,-1950],['grave',1010,-1890],['cross',1040,-1940],['lamp',150,-1968],['lamp',420,-1968],['lamp',640,-1968],['lamp',806,-1972],['lamp',914,-1972],['lamp',1040,-1968],['lamp',-150,-1968],
    ['tree',-156,-1962],['tree',706,-1966]],
  nave_props:[['candles',-150,-5060],['candles',150,-5060],['candles',-150,-5300],['candles',150,-5300],['candles',-96,-5562],['candles',96,-5562],['pew',-146,-5130],['pew',146,-5130],['pew',-146,-5180],['pew',146,-5180],['altar',0,-5572]] };
