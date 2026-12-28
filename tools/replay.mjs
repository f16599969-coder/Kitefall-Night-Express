// Independent checks for moving one-way top crossings with a rational time of impact.
// Denominator stays positive. No call to the runtime to get the expected value.
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {run,grade,landTime,intersects} from '../solution/model.mjs';
const list=JSON.parse(readFileSync(new URL('../solution/routes.json',import.meta.url)));
const sha=s=>createHash('sha256').update(s).digest('hex');
let found=0,miss=0,segments=0;
for(let x=-43;x<=111;x+=7)for(let v=-19;v<=19;v+=2)for(let y=-8;y<=2;y++)for(let vy=-5;vy<=15;vy+=2)for(const [mx,my] of [[0,0],[4,1],[-5,-2]]){
 const a={x:0,y:400,w:64},b={x:mx,y:400+my,w:64};
 const h=vy-my,den=h,numerator=x*den-y*(v-mx);
 const ok=h>0&&y<=0&&y+h>=0&&numerator>=-10*den&&numerator<=74*den;
 const t=landTime(x,400+y,x+v,400+y+vy,a,b);
 if(ok){found++;assert.ok(Math.abs(t+y/den)<1e-12)}else{miss++;assert.equal(t,Infinity)}
}
for(let x=-14;x<14;x+=2)for(let y=-14;y<14;y+=2)for(let u=-14;u<14;u+=2)for(let v=-14;v<14;v+=2){
 // Collinear segment-edge intersections via signed products, with edge bounds.
 const inside=(x,y)=>Math.abs(x)<=5&&Math.abs(y)<=7;
 let ok=inside(x,y)||inside(u,v);
 for(const s of [-1,1]){
  const ax=5*s,ay=7*s,dx=u-x,dy=v-y;
  if(dx&&(ax-x)*(ax-u)<=0&&Math.abs(y*dx+(ax-x)*dy)<=Math.abs(7*dx))ok=true;
  if(dy&&(ay-y)*(ay-v)<=0&&Math.abs(x*dy+(ay-y)*dx)<=Math.abs(5*dy))ok=true;
 }
 assert.equal(intersects(x,y,u,v,-5,-7,10,14),ok);segments++;
}
console.log(JSON.stringify({oneWayCases:found+miss,found,miss,segmentBoxCases:segments,total:found+miss+segments}));
let totalTicks=0,jumps=0,dashes=0,stops=0;
for(const {level,tape,expected} of list){
 const samples=[],touched=new Set();
 let prior=0;
 const s=run(level,tape,o=>{
  if(o.floor>=0)touched.add(o.floor);
  assert.ok((o.seals|prior)===o.seals);prior=o.seals;
  assert.equal(o.deaths,0);assert.equal(o.respawn,0);
  assert.ok(Number.isFinite(o.x+o.y+o.vx+o.vy)&&o.y<702);
  samples.push([o.tick,Math.round(o.x*1000),Math.round(o.y*1000),o.floor,o.seals,o.bursts,o.ready,o.mode]);
 });
 assert.equal(samples.length,s.tick);assert.equal(touched.size,s.map.tiles.length);
 assert.equal(s.mode,'won');assert.equal(s.seals,7);assert.equal(s.checkpoint,s.map.post);
 assert.deepEqual(grade(s),expected);
 totalTicks+=s.tick;jumps+=s.jumps;dashes+=s.bursts;stops+=touched.size;
 console.log(JSON.stringify({route:level+1,...grade(s),surfaces:touched.size,motionSha256:sha(JSON.stringify(samples))}));
}
console.log('PASS '+JSON.stringify({totalTicks,jumps,dashes,stops,stamps:24,deaths:0}));
