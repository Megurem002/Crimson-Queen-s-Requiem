#!/usr/bin/env node
// Runs any of the scripts here at the same time and gives one answer.
//   node tools/web-test/check.cjs flow title
// Exits 1 if any fails. Pictures from each script are joined into one sheet.png, which is cheaper to open than dozens of files.
const { spawn }=require('child_process'), fs=require('fs'), path=require('path'), os=require('os'), { chromium }=require('./paths.cjs');
const ALL=['flow','title','way','dodge','dash','calm','walk','wide','wpn','fang','fight'], names=process.argv.slice(2), root=path.join(os.tmpdir(),'web-test');
if(!names.length||names.some(n=>!ALL.includes(n))){ console.error('Choose from: '+ALL.join(', ')+'\n(run look.js, perf.cjs and sim.cjs on their own)'); process.exit(2); }
const run=n=>new Promise(done=>{ const dir=path.join(root,n), t=Date.now(); fs.rmSync(dir,{recursive:true,force:true}); fs.mkdirSync(dir,{recursive:true});
  const p=spawn(process.execPath,[path.join(__dirname,n+'.cjs')],{env:{...process.env,OUT:dir}}); let text=''; p.stdout.on('data',d=>text+=d); p.stderr.on('data',d=>text+=d);
  p.on('close',code=>{ const bad=text.split('\n').filter(l=>/^(FAIL|ERR|STOP)\b|BLOCKED/.test(l)||(n==='dodge'&&+(/dash hit (\d+)%/.exec(l)||[])[1]>25));
    done({n,dir,text,bad:code&&!bad.length?['exit code '+code]:bad,secs:Math.round((Date.now()-t)/1000)}); }); });
(async()=>{ const results=await Promise.all(names.map(run)); let browser;
  for(const r of results){ const pics=fs.readdirSync(r.dir).filter(f=>f.endsWith('.png')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true}));
    if(pics.length){ browser??=await chromium.launch(); const page=await browser.newPage({viewport:{width:1600,height:200}}), cols=pics.length>16?8:3;
      await page.setContent(`<body style="margin:0;background:#222;color:#ddd;font:11px sans-serif;display:grid;grid-template-columns:repeat(${cols},1fr);gap:4px">`+pics.map(f=>`<div>${f}<img style="width:100%;max-height:480px;object-fit:contain;display:block" src="data:image/png;base64,${fs.readFileSync(path.join(r.dir,f)).toString('base64')}"></div>`).join(''));
      await page.screenshot({path:path.join(r.dir,'sheet.png'),fullPage:true}); await page.close(); }
    console.log(`${r.bad.length?'FAIL':'ok  '} ${r.n} (${r.secs} s)${pics.length?`  ${r.dir}/sheet.png`:''}`); r.bad.forEach(l=>console.log('     '+l)); }
  await browser?.close(); process.exitCode=results.some(r=>r.bad.length)?1:0; })();
