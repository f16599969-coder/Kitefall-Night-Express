const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),rd=name=>fs.readFileSync(path.join(root,name),'utf8');
const sha=s=>crypto.createHash("sha256").update(s).digest("hex");
const m=JSON.parse(rd('vendor/source.json')),cocos=rd('vendor/cocos-lite.js');
if(m.bundleSha256!=='ca04eaee9ae12b5b21d6ca1aa8c9fc98c9ce20cecfd35aeeafaa717f89a3b8ba'||sha(cocos)!==m.bundleSha256||m.scripts!==77)throw Error('Engine provenance mismatch');
if(esbuild.version!=='0.28.2')throw Error('Restore pinned build tools first');
const src=process.argv.includes('--start')?'start':'solution',out=src==='start'?'Workshop.html':'Kitefall.html';
const app=esbuild.buildSync({absWorkingDir:root,bundle:true,write:false,platform:'browser',target:['es2021'],format:'iife',minify:true,charset:'utf8',legalComments:'inline',entryPoints:[src+'/app.mjs']}).outputFiles[0].text;
const css=rd(src+'/style.css').replace(/\r\n/g,'\n');
const result=rd(src+'/index.html').replace(/\r\n/g,'\n').replace('/*COCOS*/',()=>cocos.replace(/<\/script/gi,'<\\/script'))
 .replace('/*APP*/',()=>app.replace(/<\/script/gi,'<\\/script')).replace('/*INLINE_CSS*/',()=>css);
if(/<script\s+src=|<link[^>]*href=|<iframe/i.test(result))throw Error('No external resources permitted');
fs.writeFileSync(path.join(root,out),result,'utf8');
console.log(out,Buffer.byteLength(result),sha(result));
