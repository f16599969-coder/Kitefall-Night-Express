// Offline authoring search. Each candidate consists of right, jump and dash button edges only.
// No teleport or custom physics. Save the best exact input tape as a teaching route.
import {seed,snap,step,grade,at,run} from '../solution/model.mjs';
import {MAPS,JUMP,BURST,RIGHT} from '../start/charts.mjs';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const record=[];
function compact(commands){
 const a=[];
 for(const k of commands){if(a.length&&a.at(-1)[1]===k) a.at(-1)[0]++;else a.push([1,k])}
 return a;
}
function route(map){
 let active=[{state:seed(map.id),history:[],line:[],score:0}];
 for(let i=0;i<map.tiles.length-1;i++){
  const target=map.tiles[i+1],tile=map.tiles[i],spike=tile.flags.includes('A'),recharge=target.flags.includes('K');
  const flags=map.seals.filter(s=>s.tile<=i).reduce((a,b)=>a|b.bit,0);
  let next=[],candidates=0;
  for(const node of active){
   const lead=snap(node.state),controls=[];
   const launchPositions=spike?[117,112,107,103,99,95]:[58,46,36,29,22,17,11,6,1,-4,-10];
   let sub=0;
   for(let k=0;k<215;k++){
    const p=at(tile,lead.tick);
    const away=p.x+p.w-lead.x;
    if(away<-13||lead.respawn||lead.floor>i||lead.y>p.y+21)break;
    if(sub<launchPositions.length&&away<=launchPositions[sub]){
     sub++;
     if((lead.seals&flags)===flags){
      let pulses=recharge?[[22,44],[24,46],[26,48],[28,50],[30,52],[32,54],[34,56],[36,58],[39,63],[41,62],[43,67],[48,69],[34,62],[29,55],[25,54],[31,68],[28,59]]:map.id<=1?[[]]:[[],[23],[30],[36],[42],[50],[60],[69],[75],[14],[18]];
      if(!recharge&&map.id!==0&&map.id!==1)pulses.push([8],[26],[32],[45],[56],[64]);
      for(const q of pulses){
       const s=snap(lead),air=[];
       for(let j=0;j<191;j++){
        const mask=RIGHT+(j<53?JUMP:0)+(q.includes(j)?BURST:0);
        step(s,mask);air.push(mask);
        if(s.floor>=0||s.respawn||s.y>554)break;
       }
       candidates++;
       if(s.floor!==i+1||s.respawn||(recharge&&s.renewed<=node.state.renewed))continue;
       const pos=at(target,s.tick);
       const rel=s.x-pos.x;
       const wanted=target.flags.includes('A')?.108:.216;
       if(rel>pos.w*(target.flags.includes('A')?.313:.58))continue;
       const margin=Math.min(away+(spike?-90:0),rel,pos.w-rel);
       let cost=node.score+Math.abs(rel-pos.w*wanted)*.6+Math.abs((spike?108:30)-away)*.491;
       cost+=Math.max(0,14-margin)*2.8+q.length*5+(q.length===1?Math.abs(q[0]-35)*.109:0);
       if(map.id===1&&q.length&&!spike)cost+=126;
       const path=[...node.history,...controls,...air];
       const line=[...node.line,[lead.tick+1,Math.round(away),q,s.tick,Math.round(rel)]];
       next.push({state:s,history:path,line,score:cost});
      }
     }
    }
    step(lead,RIGHT);controls.push(RIGHT);
   }
  }
  next.sort((a,b)=>a.score-b.score);
  const unique=new Set(),trim=[];
  for(const x of next){
   const slot=Math.round(x.state.tick/3)+'/'+Math.round(x.state.x/7)+'/'+x.state.seals;
   if(!unique.has(slot)){unique.add(slot);trim.push(x)}
   if(trim.length>=10)break;
  }
  if(!trim.length){console.log('Blocked',map.id+1,i,'to',i+1,candidates,'tried',JSON.stringify(active[0]?.line));return null}
  active=trim;
 }
 for(const o of active){
  for(let k=0;k<236&&o.state.mode!=='won';k++){o.history.push(RIGHT);step(o.state,RIGHT)}
  if(o.state.mode!=='won'||o.state.deaths||o.state.seals!==7)continue;
  const tape=compact(o.history),check=grade(run(map.id,tape));
  if(!check.won||check.deaths||check.ticks!==o.history.length)throw Error('Tape drift');
  console.log('PASS',map.id+1,check.ticks,check.jumps,check.bursts,check.renewed,JSON.stringify(o.line));
  return {level:map.id,tape,expected:check};
 }
 console.log('Portal did not activate',map.id+1);return null;
}
for(const map of MAPS)record.push(route(map));
if(record.every(Boolean)){
 const p=fileURLToPath(new URL('../solution/routes.json',import.meta.url));
 writeFileSync(p,JSON.stringify(record,null,1)+'\n');
}else process.exitCode=1;
