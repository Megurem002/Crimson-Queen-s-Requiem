// Where the game is, where pictures go, and the browser, shared by every script here.
const fs=require('fs'), path=require('path'), os=require('os'), { pathToFileURL }=require('url');
const WEB=path.resolve(__dirname,'../../web'), OUT=process.env.OUT||path.join(os.tmpdir(),'web-test'); fs.mkdirSync(OUT,{recursive:true});
module.exports={ WEB, OUT, PAGE:pathToFileURL(path.join(WEB,'index.html')).href, get chromium(){ return require('playwright').chromium; } };
