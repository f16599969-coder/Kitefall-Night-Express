// Builds a concatenated engine from a separate, local checkout. No execution of repository build scripts.
const fs=require("node:fs"),path=require("node:path"),{execFileSync}=require("node:child_process"),crypto=require("node:crypto");
const upstream="https://github.com/cocos2d/cocos2d-html5",ref="c0324ad511b7e327a597d9a0d27e5a7d9f4fbc07";
if(!process.argv[2]) throw Error("Usage: node tools/vendor.cjs path-to-cocos2d-html5-repo");
const src=path.resolve(process.argv[2]);
const blob=p=>execFileSync("git",["-C",src,"show",ref+":"+p],{maxBuffer:16*1024*1024,windowsHide:true});
const sha=b=>crypto.createHash("sha256").update(b).digest("hex");
const mod=JSON.parse(blob("moduleConfig.json")).module,paths=[];
function gather(m) {
 for(const s of mod[m]){
  if(typeof s!=="string"||!/^[\w/.~-]+$/.test(s)||s.includes(".."))throw Error("Invalid path");
  if(mod[s])gather(s);
  else if(s!=="Base64Images.js"&&!paths.includes(s))paths.push(s);
 }
}
paths.push("CCBoot.js");gather("actions");
const root=path.resolve(__dirname,"../vendor"),bundle=[],files=[];
for(const file of paths) {
 const b=blob(file),txt=b.toString("utf8");
 if(!file.endsWith(".js")||!Buffer.from(txt).equals(b))throw Error(file);
 files.push({file,bytes:b.length,sha256:sha(b)});
 bundle.push(Buffer.from("\n// ---- "+file+" ----\n"),b,Buffer.from("\n;\n"));
}
for(const lic of ["LICENSE_cocos2d-html5.txt","LICENSE_cocos2d-x.txt"]){
 const file="licenses/"+lic,b=blob(file);fs.writeFileSync(path.join(root,lic),b);
 files.push({file,bytes:b.length,sha256:sha(b)});
}
const lib=Buffer.concat(bundle);
fs.writeFileSync(path.join(root,"cocos-lite.js"),lib);
const report={upstream,commit:ref,engine:"Cocos2d-JS v3.17",module:"CCBoot + core and actions",omit:"Base64Images.js (loading art and counter). No other engine module assets are bundled.",scripts:paths.length,bundleSha256:sha(lib),files};
fs.writeFileSync(path.join(root,"source.json"),JSON.stringify(report,null,2)+"\n");
console.log(report.engine,report.scripts,lib.length,report.bundleSha256);
