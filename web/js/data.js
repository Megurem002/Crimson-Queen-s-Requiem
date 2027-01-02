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
CQ.MAP = { size:34, start:[29,16.5], boss:[15.5,13], plaza:[11,8,19,17], stair:[20,10,22,15], road:[23,10,29,20],
  dirt:[[11,24,18,28],[0,0,33,1],[0,0,1,33]],
  buildings:[['cathedral',6,13],
    ['tall',3,4],['house',6.6,4.6],['tall',10,4],['house',13.4,4.2],['tall',16.5,4.4],['tall',19,4],['house',22.3,5],['small',25.4,4.4],['tall',28,4.6],['house',31.2,6],
    ['tall',32,10],['small',32,13.4],['house',31.4,21],['small',25.4,8],
    ['house',4,21],['tall',7.2,21.4],['small',10.4,21.2],['house',14,21.6],['tall',17.4,21.4],['house',21.4,22.6],['small',25,23],['tall',28,24],
    ['house',4,26.6],['tall',7.6,26.4],['tall',22,27],['house',25.6,27.6],['small',29.4,27.6],
    ['tall',4,31],['house',8,31.2],['small',11.4,31.4],['house',15,31.4],['tall',18.4,31.2],['house',22,31.4],['tall',25.6,31.6],['house',29.4,31.2]],
  props:[['lamp',12,9],['lamp',19.5,17.3],['lamp',23.4,9.4],['lamp',23.4,16],['lamp',29.3,12],['lamp',27.5,20.8],['lamp',10.6,18.8],['lamp',14.5,25.4],['lamp',19.6,26.6],['lamp',5.8,24],['lamp',22.4,19],
    ['statue',12.6,17.4],['statue',18.6,8.2],['banner',20.3,9.3],['banner',20.3,16],['banner',11.2,10.4],['banner',11.2,15.6],['coffin',17.4,10],['coffin',16.6,16.4],['coffin',25.5,19.5],['post',25.2,11.4],['post',29.6,18.6],['post',13.6,19],
    ['grave',12,26.5],['grave',13.2,27.6],['cross',15.8,26.8],['grave',17,25.6],['grave',17.4,27.8],['cross',11.6,28.2],['grave',16,24.4],['grave',19.6,24.6],
    ['tree',18.9,28.3],['tree',11,24.4],['tree',22.4,8],['tree',28.4,8.4],['tree',7,7.4]] };
