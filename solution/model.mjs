// One deterministic step per 1/120 second. Positive Y points down in world space.
import {MAPS,HZ,LEFT,RIGHT,JUMP,BURST} from '../start/charts.mjs';
export const LIMITS=Object.freeze({
 radius:12,height:41,run:259,acc:1830,airAcc:1390,friction:2270,
 launch:677,g:1770,cut:274,terminal:890,boost:715,boostTicks:18,
 grace:11,buffer:14,breakAt:86,returnAt:313,revive:61,bottom:702
});
const C=LIMITS;
export const tickSeconds=t=>t/HZ;
export const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const stepTo=(a,b,n)=>a+clamp(b-a,-n,n);
export const count=n=>(n&1)+((n>>1)&1)+((n>>2)&1);
export const seconds=t=>(t/HZ).toFixed(2);
export function at(tile,t){
 const k=tile.dx||tile.dy?Math.sin(tile.phase+Math.PI*2*t/tile.period):0;
 return {i:tile.i,x:tile.x+k*tile.dx,y:tile.y+k*tile.dy,w:tile.w};
}
export function wheel(o,t){return {x:o.x,y:o.y+o.amp*Math.sin(Math.PI*2*t/o.period+o.phase)}}
export function seed(id=0){
 if(!Number.isInteger(id)||id<0||id>=MAPS.length)throw RangeError('Unknown route');
 const map=MAPS[id];
 return {map,tick:0,x:98,y:map.tiles[0].y,vx:0,vy:0,facing:1,floor:0,
  air:0,coyote:0,buffer:0,dash:0,ready:true,prev:0,heldJump:false,checkpoint:0,respawn:0,
  cracks:map.tiles.map(()=>-1),seals:0,used:0,mode:'running',deaths:0,jumps:0,bursts:0,
  renewed:0,lock:0,events:[],reason:''};
}
export function snap(s){return {...s,events:[],cracks:s.cracks.slice()}}
export function active(s,i){let u=s.cracks[i];return u<0||s.tick-u<C.breakAt}
export function postMarks(map){return map.seals.filter(v=>v.tile<map.post).reduce((a,b)=>a|b.bit,0)}
function emit(s,kind,x=s.x,y=s.y-18){s.events.push({kind,x,y,tick:s.tick})}
function wipe(s,reason){
 s.respawn=C.revive;s.reason=reason;s.deaths++;s.dash=0;s.buffer=0;s.vx=0;s.vy=0;s.floor=-1;
 emit(s,'miss');
}
function restore(s){
 const base=s.map.tiles[s.checkpoint];
 Object.assign(s,{x:s.checkpoint===0?98:base.x+base.w*.51,y:base.y,vx:0,vy:0,facing:1,floor:s.checkpoint,air:0,coyote:0,buffer:0,dash:0,ready:true,heldJump:false,used:0,lock:0});
 s.cracks.fill(-1);emit(s,'return');
}
function launch(s){
 s.vy=-C.launch;s.floor=-1;s.coyote=0;s.buffer=0;s.heldJump=true;s.jumps++;emit(s,'rise',s.x,s.y);
}
export function intersects(ax,ay,bx,by,x,y,w,h){
 // Slab intersection over a tick, including tangencies and a stationary point.
 let lo=0,hi=1;
 for(const [a,delta,m,M] of [[ax,bx-ax,x,x+w],[ay,by-ay,y,y+h]]){
  if(!delta){if(a<m||a>M)return false}
  else {let e=(m-a)/delta,l=(M-a)/delta;if(e>l)[e,l]=[l,e];lo=Math.max(lo,e);hi=Math.min(hi,l);if(lo>hi)return false}
 }
 return true;
}
export function distance2(x0,y0,x1,y1){
 const dx=x1-x0,dy=y1-y0,d=dx*dx+dy*dy;
 const u=d?clamp(-(x0*dx+y0*dy)/d,0,1):0;
 return (x0+u*dx)**2+(y0+u*dy)**2;
}
export function landTime(ax,ay,bx,by,p,q){
 const from=ay-p.y,to=by-q.y,span=to-from;
 if(from>.0001||to<-.0001||span<=0)return Infinity;
 const enter=clamp(-from/span,0,1);
 const rel=(ax-p.x)+enter*(bx-ax-q.x+p.x);
 return rel>=-C.radius+2&&rel<=p.w+C.radius-2?enter:Infinity;
}
export function step(s,input){
 if(s.mode!=='running'){s.events.length=0;return s}
 const m=s.map,current=input&15,pressed=current&~s.prev;
 s.prev=current;s.tick++;s.events.length=0;
 const t=s.tick,dir=((current&RIGHT)?1:0)-((current&LEFT)?1:0);
 if(s.respawn){if(--s.respawn===0)restore(s);return s}
 const startX=s.x,startY=s.y;
 s.lock=Math.max(0,s.lock-1);
 for(const o of m.tiles){
  if(s.cracks[o.i]<0)continue;
  const elapsed=t-s.cracks[o.i];
  if(elapsed===C.breakAt)emit(s,'crumble',o.x+o.w/2,o.y);
  if(elapsed>=C.returnAt)s.cracks[o.i]=-1;
 }
 if(s.floor>=0){
  const o=m.tiles[s.floor],p=at(o,t-1),q=at(o,t);
  if(active(s,o.i)){
   s.x+=q.x-p.x;s.y=q.y;s.vy=0;
  } else {s.floor=-1;s.coyote=C.grace}
 }
 if(dir&&!s.dash)s.facing=dir;
 if(pressed&JUMP)s.buffer=C.buffer;
 if(!s.dash&&s.buffer>0&&(s.floor>=0||s.coyote>0))launch(s);
 if((pressed&BURST)&&s.floor<0&&s.ready&&!s.dash){
  s.dash=C.boostTicks;s.ready=false;s.heldJump=false;s.vy=0;s.coyote=0;s.bursts++;emit(s,'dash');
 }
 if(s.heldJump&&!(current&JUMP)){
  s.vy=Math.max(-C.cut,s.vy);s.heldJump=false;
 }
 const oldX=s.x,oldY=s.y,prevFloor=s.floor;
 if(s.dash){
  s.vx=C.boost*s.facing;s.x+=s.vx/HZ;
  if(--s.dash===0)s.vx=C.run*s.facing;
 }else{
  const rate=s.floor>=0?(dir?C.acc:C.friction):C.airAcc;
  s.vx=stepTo(s.vx,dir*C.run,rate/HZ);
  s.x+=s.vx/HZ;
  if(s.floor<0){s.vy=Math.min(C.terminal,s.vy+C.g/HZ);s.y+=s.vy/HZ}
 }
 s.x=clamp(s.x,16,m.width-18);
 if(s.floor>=0){
  const q=at(m.tiles[s.floor],t);
  if(s.x<q.x-C.radius+2||s.x>q.x+q.w+C.radius-2){s.floor=-1;s.coyote=C.grace+1}
 } else if(!s.dash&&s.vy>=0) {
  let best=Infinity,land;
  for(const o of m.tiles){
   if(!active(s,o.i)||s.x<o.x-Math.abs(o.dx)-30||s.x>o.x+o.w+Math.abs(o.dx)+30)continue;
   const p=at(o,t-1),q=at(o,t);
   const u=landTime(oldX,oldY,s.x,s.y,p,q);
   if(u<best){best=u;land=q}
  }
  if(land){
   s.y=land.y;s.vy=0;s.floor=land.i;s.ready=true;s.coyote=0;s.heldJump=false;s.used=0;
   if(prevFloor<0&&s.air>3)emit(s,'land',s.x,s.y);
   if(m.tiles[land.i].flags.includes('B')&&s.cracks[land.i]<0)s.cracks[land.i]=t;
  }
 }
 s.air=s.floor<0?s.air+1:0;
 if(s.coyote>0)s.coyote--;
 if(s.buffer>0)s.buffer--;
 if(s.y>C.bottom){wipe(s,'Fell off the roof');return s}
 for(const v of m.traps){
  const p=at(m.tiles[v.tile],t-1),q=at(m.tiles[v.tile],t);
  if(intersects(startX-p.x,startY-p.y,s.x-q.x,s.y-q.y,v.x-8,-18,v.w+16,31)){wipe(s,'Hit the spikes');return s}
 }
 for(const v of m.wheels){
  const p=wheel(v,t-1),q=wheel(v,t);
  if(distance2(startX-p.x,startY-20-p.y,s.x-q.x,s.y-20-q.y)<30**2){wipe(s,'Hit a spinning blade');return s}
 }
 for(const v of m.seals){
  if((s.seals&v.bit)||!active(s,v.tile))continue;
  const p=at(m.tiles[v.tile],t-1),q=at(m.tiles[v.tile],t);
  if(distance2(startX-p.x-v.x,startY-21-p.y-v.y,s.x-q.x-v.x,s.y-21-q.y-v.y)<37**2){
   s.seals|=v.bit;emit(s,'seal',q.x+v.x,q.y+v.y);
  }
 }
 if(!s.ready)for(const v of m.crystals){
  if(s.used&v.bit)continue;
  if(distance2(startX-v.x,startY-19-v.y,s.x-v.x,s.y-19-v.y)<45**2){
   s.used|=v.bit;s.ready=true;s.renewed++;emit(s,'charge',v.x,v.y);
  }
 }
 if(s.floor===m.post&&!s.checkpoint){
  const needs=postMarks(m);
  if((s.seals&needs)===needs){s.checkpoint=m.post;emit(s,'post')}
  else if(!s.lock){s.lock=185;emit(s,'postlocked')}
 }
 if(s.floor===m.tiles.length-1&&s.x>=m.end-23){
  if(s.seals===7){s.mode='won';emit(s,'win')}
  else if(!s.lock){s.lock=200;emit(s,'locked')}
 }
 return s;
}
export function medals(s){return s.mode==='won'?1+Number(!s.deaths)+Number(!s.deaths&&s.tick<=s.map.par*HZ):0}
export function grade(s){return {ticks:s.tick,seals:s.seals,deaths:s.deaths,jumps:s.jumps,bursts:s.bursts,renewed:s.renewed,medals:medals(s),won:s.mode==='won'}}
export function run(id,tape,cb){
 let s=seed(id);
 for(const [n,input] of tape){
  if(!Number.isInteger(n)||n<1||n>7200||!Number.isInteger(input)||input<0||input>15)throw RangeError('Bad tape');
  for(let k=0;k<n;k++){step(s,input);cb?.(s)}
 }
 return s;
}
