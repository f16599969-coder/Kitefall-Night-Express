import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MAPS,LEFT,RIGHT,JUMP,BURST} from '../start/charts.mjs';
import {LIMITS as C,seed,step,at,active,grade,snap,count,medals,run,distance2,intersects,landTime,wheel} from '../solution/model.mjs';
import {blank,write,record,read,decode,total,unlocked} from '../solution/journal.mjs';
const tape=JSON.parse(readFileSync(new URL('../solution/routes.json',import.meta.url)));
const tick=(s,n,i=0)=>{for(let j=0;j<n;j++)step(s,i);return s};
const place=(id,k,t=0)=>{
 const a=seed(id),o=at(a.map.tiles[k],t);return Object.assign(a,{tick:t,x:o.x+o.w*.5,y:o.y,floor:k})
};
test('R1 Immutable input and eight separate routes',()=>{
 assert.equal(MAPS.length,8);assert.equal(new Set(MAPS.map(m=>m.name)).size,8);
 for(const m of MAPS){assert.equal(m.seals.length,3);assert.ok(m.tiles.length>=8&&m.end>2100&&m.post>0)}
 assert.throws(()=>seed(8),RangeError);assert.throws(()=>seed(-1));assert.throws(()=>seed(1.25));
});
test('R1 Snapshot isolation and deterministic replay',()=>{
 const x=seed(4),copy=snap(x);copy.cracks[1]=0;assert.equal(x.cracks[1],-1);
 assert.deepEqual(run(7,tape[7].tape),run(7,tape[7].tape));
});
test('R2 Move, brake, reverse and opposite-direction cancellation',()=>{
 const s=tick(seed(),48,RIGHT);assert.equal(s.vx,C.run);tick(s,20,3);assert.equal(s.vx,0);
 tick(s,75,LEFT);assert.equal(s.vx,-C.run);assert.equal(s.facing,-1);
 const still=tick(seed(),100,3);assert.equal(still.x,98);
});
test('R2 Long and short release heights differ',()=>{
 function h(release){const s=seed();let y=s.y;for(let i=0;i<116;i++){step(s,i<release?JUMP:0);y=Math.min(y,s.y)}return 453-y}
 assert.ok(h(1)<35);assert.ok(h(49)>121);
});
test('R2 No implicit repeat for held jump or dash',()=>{
 let s=tick(seed(),119,JUMP);assert.equal(s.jumps,1);assert.equal(s.floor,0);
 s=seed();step(s,BURST);assert.equal(s.bursts,0);
 s=tick(seed(),20,JUMP);tick(s,42,JUMP|BURST);assert.equal(s.bursts,1);
 step(s,0);step(s,BURST);assert.equal(s.bursts,1);
});
test('R2 Ground restores a single charge',()=>{
 const s=tick(seed(),26,JUMP);tick(s,130,BURST|JUMP);assert.equal(s.ready,true);assert.equal(s.floor,0);
 step(s,0);step(s,JUMP|BURST);assert.equal(s.bursts,2);
});
test('R2 Coyote boundary on both sides',()=>{
 const s=seed();s.x=345;s.vx=C.run;step(s,RIGHT);assert.equal(s.floor,-1);assert.equal(s.coyote,11);
 const a=snap(s),b=snap(s);tick(a,10,RIGHT);step(a,JUMP);assert.equal(a.jumps,1);
 tick(b,11,RIGHT);step(b,JUMP);assert.equal(b.jumps,0);
});
test('R2 A pre-landing press is queued then consumed once',()=>{
 const s=seed();Object.assign(s,{y:s.y-19,vy:291,floor:-1});
 tick(s,14,JUMP);assert.equal(s.jumps,1);assert.ok(s.vy<0);assert.equal(s.buffer,0);
});
test('R3 A one-way top ignores upward crossing and feet outside span',()=>{
 const a={x:100,y:400,w:150};
 assert.equal(landTime(127,422,127,361,a,a),Infinity);
 assert.equal(landTime(277,377,277,425,a,a),Infinity);
 assert.equal(landTime(119,350,119,450,a,a),.5);
 assert.equal(landTime(255,390,255,409,a,{...a,y:399}),.5);
});
test('R3 Horizontal and vertical ferry carry a still player',()=>{
 for(const i of [1,3]){
  const s=place(3,i);tick(s,109);const p=at(s.map.tiles[i],s.tick);
  assert.ok(Math.abs(s.x-p.x-p.w*.5)<1e-8);assert.ok(Math.abs(s.y-p.y)<1e-8);
 }
});
test('R3 Crumble surrenders contact and returns exactly on schedule',()=>{
 const s=place(4,1);s.cracks[1]=s.tick;tick(s,85);assert.ok(active(s,1));step(s,0);
 assert.equal(s.floor,-1);assert.equal(active(s,1),false);
 const other=seed(4);other.cracks[1]=0;tick(other,C.returnAt-1);assert.equal(active(other,1),false);
 step(other,0);assert.equal(other.cracks[1],-1);assert.equal(active(other,1),true);
});
test('R3 Swept collision includes tangents and fast crossings',()=>{
 assert.ok(intersects(0,15,155,15,77,15,2,5));assert.equal(intersects(0,14,155,14,77,15,2,5),false);
 assert.equal(distance2(-77,9,75,9),81);assert.equal(distance2(7,24,7,24),625);
});
test('R4 Falling, spikes and a moving wheel trigger different reasons',()=>{
 let s=seed();s.y=699;s.vy=600;s.floor=-1;step(s,0);assert.equal(s.reason,'Fell off the roof');
 s=place(1,1);const a=s.map.traps[0];s.x+=a.x-s.map.tiles[1].w/2+10;step(s,0);assert.equal(s.reason,'Hit the spikes');
 s=seed(6);const p=wheel(s.map.wheels[0],0);s.x=p.x;s.y=p.y+20;s.floor=-1;step(s,0);assert.equal(s.reason,'Hit a spinning blade');
});
test('R4 Checkpoint waits for earlier seals, then revives and keeps progress',()=>{
 let s=place(0,3);step(s,0);assert.equal(s.checkpoint,0);assert.equal(s.events[0].kind,'postlocked');
 s.seals=1;step(s,0);assert.equal(s.checkpoint,3);
 s.y=703;s.floor=-1;step(s,0);assert.equal(s.deaths,1);tick(s,C.revive);
 assert.equal(s.floor,3);assert.equal(s.seals,1);assert.equal(s.deaths,1);assert.equal(s.ready,true);
 const fresh=seed(0);assert.equal(fresh.seals+fresh.checkpoint+fresh.deaths,0);
});
test('R4 Recharge trigger is single-use until touchdown',()=>{
 const s=seed(5),a=s.map.crystals[0];s.x=a.x;s.y=a.y+19;s.ready=false;s.floor=-1;
 step(s,RIGHT);assert.ok(s.ready);assert.equal(s.renewed,1);
 s.ready=false;step(s,RIGHT);assert.equal(s.renewed,1);assert.equal(s.ready,false);
});
test('R5 The gate requires all three bits. Victory freezes the timer',()=>{
 for(let n=0;n<8;n++){
  const s=place(0,7);s.seals=n;s.x=s.map.end;step(s,0);
  assert.equal(s.mode==='won',n===7);
  if(n===7){const u=s.tick;tick(s,350,JUMP);assert.equal(s.tick,u)}
 }
});
test('R5 No route solves itself with idle or right only',()=>{
 for(let i=0;i<8;i++)for(const k of [0,RIGHT])assert.equal(run(i,[[2750,k]]).mode,'running');
});
for(const plan of tape)test('R5/R8 Input-only clear #'+(plan.level+1),()=>{
 let posts=new Set(),s=run(plan.level,plan.tape,o=>{if(o.floor>=0)posts.add(o.floor)});
 assert.equal(count(s.seals),3);assert.equal(s.deaths,0);assert.equal(medals(s),3);assert.equal(s.checkpoint,s.map.post);
 assert.deepEqual(grade(s),plan.expected);assert.equal(posts.size,s.map.tiles.length);
 if(plan.level<2)assert.equal(s.bursts,0);if(s.map.crystals.length)assert.equal(s.renewed,s.map.crystals.length);
});
test('R6 Sequential unlock, no demonstration scores, no future record changes',()=>{
 const b=blank(),win=id=>run(id,tape[id].tape);
 assert.equal(record(b,win(0),true),false);assert.equal(record(b,win(2),false),false);assert.equal(total(b),0);
 for(let i=0;i<8;i++){assert.equal(unlocked(b),i);assert.ok(record(b,win(i),false));assert.equal(total(b),3*(i+1))}
 const slow=win(0);slow.tick+=990;slow.deaths=1;assert.equal(record(b,slow,false),false);assert.equal(total(b),24);
 assert.deepEqual(decode(JSON.stringify(b)),b);
});
test('R6 Scores at timing cutoff',()=>{
 let s=run(0,tape[0].tape);s.tick=s.map.par*120;assert.equal(medals(s),3);
 s.tick++;assert.equal(medals(s),2);s.deaths=1;assert.equal(medals(s),1);assert.equal(medals(seed()),0);
});
test('R6 Bad records and restricted storage fail closed',()=>{
 const fail=()=>{throw Error('blocked')};
 assert.deepEqual(read(fail),blank());assert.equal(write(fail,blank()),false);
 for(const x of [null,'','[','{}','{"v":1,"rows":[{"best":1,"stars":99}]}','{"v":1,"rows":[null,{"best":3,"stars":3}]}'])assert.deepEqual(decode(x),blank());
});
test('R8 Malformed tape is never interpreted as a state edit',()=>{
 for(const tape of [[[0,2]],[[4,-1]],[[1,'go']],[[1,16]],[[Infinity,3]]])assert.throws(()=>run(2,tape),RangeError);
});
