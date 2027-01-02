const {chromium,PAGE,OUT}=require('./paths.cjs'),fs=require('fs');(async()=>{const b=await chromium.launch();const ok=(n,v,x='')=>console.log(v?'ok':'FAIL',n,x);
await Promise.all(['fang','hunt','hex'].map(async c=>{const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>console.log('ERR',c,e.message));await p.goto(PAGE);await p.click('#bstart');await p.click('#class-'+c+':enabled');await p.waitForTimeout(300);
await p.evaluate(()=>{const S=CQ.S,w=CQ.P2W(0,-700);S.sealed=true;S.p.x=w.x;S.p.z=w.z;CQ.god=true;S.pend=0;window.n=0;const o=CQ.step;window.hold=[];CQ.step=dt=>{S.spawn=9;S.elite=9;S.foes=hold;const k=S.p.out;o(dt);if(S.p.out<k)n++;}});
const shot=async t=>fs.writeFileSync(`${OUT}/calm_${c}_${t}.png`,await p.screenshot({clip:{x:400,y:160,width:480,height:400}}));
const count=async ms=>{const a=await p.evaluate(()=>n);await p.waitForTimeout(ms);return await p.evaluate(()=>n)-a};
await p.waitForTimeout(1200);ok(c+' quiet with nobody there',await count(1500)===0);await shot('idle');
await p.keyboard.down('KeyD');await p.waitForTimeout(500);await shot('walk');await p.keyboard.up('KeyD');
await p.mouse.move(900,300);await p.mouse.down();ok(c+' holds to attack',await count(1300)>0);await shot('hold');await p.mouse.up();await p.waitForTimeout(500);ok(c+' stops on release',await count(1200)===0);
await p.evaluate(()=>{const S=CQ.S,w={x:S.p.x,z:S.p.z+300};hold=[{k:'hunter',d:CQ.FOES.hunter,x:w.x,z:w.z,hp:1e6,max:1e6,speed:0,anim:0,flash:0,cd:9,side:1,flip:false}]});ok(c+' ignores an enemy off the bottom edge',await count(1300)===0);
await p.evaluate(()=>{hold[0].x=CQ.S.p.x+75;hold[0].z=CQ.S.p.z});ok(c+' attacks a near enemy',await count(1300)>0);
await p.waitForFunction(()=>CQ.S.p.out<.17);await shot('near');
// mouse released outside the window
await p.evaluate(()=>{hold=[]});await p.mouse.down();await p.waitForTimeout(100);await p.evaluate(()=>{dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',buttons:0,clientX:600,clientY:300}))});await p.waitForTimeout(700);ok(c+' mouse cannot stick',await count(1200)===0);await p.mouse.up();}));await b.close()})().catch(e=>{console.log('STOP',e.message);process.exit(1)})
