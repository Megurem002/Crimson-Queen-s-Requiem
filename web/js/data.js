// Tuning lives here: classes, weapon upgrades, skill tree, enemies, waves, map.
'use strict';
CQ.HUNTS = { full:{name:'Full hunt',secs:480,note:'The crusader arrives at 8:00'}, short:{name:'Quick test',secs:100,note:'Two free upgrades, softer hits, and the crusader arrives at 1:40'} };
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
CQ.MAP = { size:46, start:[39,24], boss:[19,18.5], plaza:[15,12,27,25], stair:[28,15,31,22], road:[32,16,43,30],
  buildings:[['cathedral',10,18],['tall',5,6],['house',11,7],['house',18,5],['tall',25,5],['small',31,5],['house',37,6],['tall',42,11],['house',5,28],['tall',6,35],['house',12,31],['small',13,39],['house',20,41],['tall',27,42],['house',34,40],['small',40,36],['house',32,10],['small',36,35],['house',22,31],['small',29,28]],
  props:[['lamp',16,13],['lamp',26,13],['lamp',16,24],['lamp',26,24],['lamp',32,15],['lamp',32,23],['lamp',38,20],['lamp',42,28],['lamp',36,29],['lamp',17,35],['lamp',26,36],['lamp',9,23.5],['lamp',28,9],['lamp',38,14],
    ['statue',21,12.5],['statue',21,24.5],['banner',27.5,14.5],['banner',27.5,22.5],['banner',16,16],['banner',16,21],['coffin',24,14],['coffin',23.5,23],['coffin',34,27],['post',33,18],['post',41,22],['post',18,28],
    ['grave',33,32],['grave',34.5,32],['grave',36,32],['grave',33,30.5],['cross',37.5,30.5],['grave',16,36.5],['grave',17.5,37.5],['cross',19,36],['grave',21,37],['grave',23,36],['cross',24,38],['grave',9,40],['cross',8,42],
    ['tree',22,35],['tree',31,35],['tree',41,32],['tree',15,28],['tree',8,12],['tree',29,12],['tree',10,42],['tree',39,42],['tree',43,17]] };
