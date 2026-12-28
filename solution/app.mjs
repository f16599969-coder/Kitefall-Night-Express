import {stage} from './engine.mjs';
import {W,H,HZ,MAPS,LEFT,RIGHT,JUMP,BURST} from '../start/charts.mjs';
import {seed,step,grade,clamp,seconds,medals,count} from './model.mjs';
import {read,write,record,total,unlocked} from './journal.mjs';
import {background,landscape,actor,effects} from './paint.mjs';
import {enable,cue} from './effects.mjs';
import guide from './routes.json';
const $=x=>document.getElementById(x),app=$('app'),hud=$('hud'),deck=$('deck');
const storage=()=>window.localStorage,book=read(storage);
const hand=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('hand',hand);
const ctx={scene:'title',g:seed(),view:0,fx:[],trail:[],time:0,demo:false,mask:0,slowed:false};
let ids=new Map(),latch=0,debt=0,prompt=0,slot=0,remaining=0,overlay='',saved=true,pr=false;
const pad=n=>String(n).padStart(2,'0');
const number=n=>seconds(n)+'s';
const colors=['#ffcd68','#f35e32','#96e8dd','#fff2c8'];
const SVG={
 moon:'M17 3 3 10l10 3z M3 10l7 10 3-7M12 17q4-2 5 2t5 2',
 help:'M9 8a3.3 3.3 0 1 1 5.2 2.7Q12 12 12 14 M12 18h.01',
 on:'M4 9h4l5-5v16l-5-5H4zM16 8q4 4 0 8M19 5q7 7 0 14',
 off:'M4 9h4l5-5v16l-5-5H4zM16 9l6 6m0-6-6 6',
 close:'M5 5l14 14M5 19 19 5',pause:'M8 4v16M16 4v16',
 right:'M4 12h16M12 4l8 8-8 8',left:'M20 12H4M12 4l-8 8 8 8',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7z',
 clock:'M12 4a9 9 0 1 1-.1 0M12 8v5l4 2',play:'M6 3l14 9-14 9z',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16'
};
function icon(k){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+SVG[k]+'"/></svg>'}
function btn(code,title,style='',opts=''){return '<button data-act="'+code+'" class="btn '+style+'" '+opts+'>'+title+'</button>'}
function round(key,ico,title){return '<button class="round" aria-label="'+title+'" title="'+title+'" data-act="'+key+'">'+icon(ico)+'</button>'}
function sound(){return round('sound',book.quiet?'off':'on',book.quiet?'Unmute':'Mute')}
function say(line){$('readout').textContent=line}
function fx(k){cue(k,book.quiet)}
function save(){saved=write(storage,book)}
function held(){let m=0;for(const i of ids.values())m|=i;return m}
function release(){ids.clear();latch=0;deck.querySelectorAll('.down').forEach(b=>b.classList.remove('down'))}
function rate(n){return [1,2,3].map(v=>'<span class="gem '+(n>=v?'lit':'')+'">✦</span>').join('')}
function mod(html,clazz=''){return '<div class="shade"><div class="box '+clazz+'">'+html+'</div></div>'}
function mapPanel(){
 const level=unlocked(book);
 return mod(round('home','close','Home')+'<div class="em">Night Express</div><h2>Stages  <span class="stamps">✦ '+total(book)+' / 24</span></h2><div class="routes">'+MAPS.map(m=>{
  const a=book.rows[m.id],open=m.id<=level;
  return '<div class="location '+(open?'open ':'')+(m.id===level?'live':'')+'"><button class="boardtile" data-act="level'+m.id+'" '+(open?'':'disabled')+'><span>'+pad(m.id+1)+' · '+(open?'Open':'Locked')+'</span>'+m.name+'<small>'+(a.best?number(a.best)+' · '+'✦'.repeat(a.stars):'Par '+m.par+'s')+'</small></button><button class="preview" data-act="demo'+m.id+'">▷  Watch demo</button></div>'
 }).join('')+'</div><div class="sub">Finish a stage to unlock the next. Demos never change your scores.</div>','mapbox');
}
function paintUI(){
 
 const {g:s,scene,demo}=ctx,m=s.map,progress=unlocked(book),complete=book.rows.at(-1).best>0;
 app.dataset.scene=scene;app.dataset.demo=String(demo);app.dataset.menu=overlay;
 deck.classList.toggle('live',scene==='play'&&!demo&&!overlay);
 let html='';
 if(scene==='title'){
  html='<div class="mark"><div class="tag">'+icon('moon')+' NIGHT EXPRESS</div><h1>Kitefall<span class="seal" aria-hidden="true"><svg viewBox="0 0 26 25"><path d="M2 5h22v15H2z M2 5l11 9L24 5 M2 20l8-8m14 8-8-8"/></svg></span></h1><p>Eight stops. One last letter before dawn.</p></div>'+
  '<div class="menu">'+btn('play',complete?'Fly again':progress?'Continue':'Start run','main')+btn('map',icon('map')+' Stages')+'</div>'+
  '<div class="radios">'+round('help','help','How to play')+sound()+'</div>'+
  '<div class="keyhelp">'+(hand?'Use both hands · Play in landscape for a wider view':'<span><b>←</b><b>→</b> Move</span><span><b>Space</b> Jump</span><span><b>X</b> Dash</span><span><b>P</b> Pause</span>')+'</div>'+
  '<div class="meta">Delivered  '+book.rows.filter(r=>r.best).length+' / 8  ·  ✦ '+total(book)+'</div>';
 }else if(scene==='map'){html=mapPanel()}
 else{
  const controls=demo?btn('stopdemo','Exit demo','exit-demo'):round('pause','pause','Pause');
  html='<div class="topleft"><div class="tagger"><span>'+pad(m.id+1)+'</span>'+m.name+'</div><div id="gems" class="stampcount"></div><div id="charge" class="paper charge"></div></div>'+
   '<div class="radios"><div class="paper ticker" id="clock"></div>'+sound()+controls+'</div>'+
   '<div class="progress">'+m.seals.map(v=>'<span class="pips" style="left:'+((m.tiles[v.tile].x+v.x)/m.end*100).toFixed(2)+'%"></span>').join('')+'<i id="bar"><strong></strong></i></div>'+
   '<div class="info" id="flash"></div><div class="hint" id="hint">'+
   (demo?'<span class="demobadge">Demo · No score  </span>'+btn('slow',ctx.slowed?'Full speed':'Half speed'):'Collect all three seals to open the gate.')+'</div>'+
   (demo?'<div class="keypic"><span id="r">Right</span><span id="j">Jump</span><span id="b">Dash</span></div>':'');
  if(scene==='pause'){
   html+=mod('<div class="em">Night Express</div><h2>Paused</h2><p class="sub">Stage '+pad(m.id+1)+' · '+m.name+' · '+number(s.tick)+'<br>'+m.tip+'</p>'+
    '<div class="row">'+btn('resume','Resume','main')+(demo?btn('redemo','Replay demo'):btn('restart','Restart'))+btn('map','Stages')+'</div><div class="row">'+btn('help','How to play')+btn('home','Home')+'</div>')
  }
  if(scene==='won'){
   const last=m.id===7;
   html+=mod('<div class="em">'+(demo?'Flight school':last?'Night Express · 08 / 08':'Stage complete')+'</div><h2>'+
     (demo?'Demo complete':last?'All letters delivered':'Letter delivered')+'</h2><div class="rating">'+rate(medals(s))+'</div>'+
     '<div class="plaque"><div><small>Time</small><b>'+number(s.tick)+'</b></div><div><small>Falls</small><b>'+s.deaths+'</b></div><div><small>Seals</small><b>3 / 3</b></div></div>'+
     '<p class="sub">'+(demo?'Practice flight. Your records are unchanged.':(pr?'New best!  ':'')+total(book)+' / 24 stars · '+(medals(s)===3?'Clean run within par ('+m.par+'s)':s.deaths?'Earn a second star with a clean run.':'Finish in '+m.par+'s or less for three stars.'))+(saved?'':'<br>Storage is off. Scores last until you close this tab.')+'</p>'+
     '<div class="row">'+(demo?(m.id<=progress?btn('restart','Try it','main'):''):last?btn('home','Home','main'):btn('next','Next stage','main'))+btn('map','Stages')+(demo?btn('redemo','Watch again'):btn('restart','Retry'))+'</div>');
  }
 }
 if(overlay==='help')html+=mod(round('dismiss','close','Back')+'<div class="em">Courier guide</div><h2>How to play</h2>'+
  '<div class="detail"><b>01  Run and jump</b>  Move with ← → or A and D. Press Space, ↑ or Z to jump. Take a running start and hold to jump higher.</div>'+
  '<div class="detail"><b>02  Dash</b>  Press X or Shift in the air. Land or cross a blue flame to recharge. Teal roofs move. Orange roofs crumble. Avoid spikes and blades.</div>'+
  '<div class="detail"><b>03  Deliver</b>  Collect every seal before the flag to save your place. All three open the gate. Finish for one star, go without a fall for two, and finish clean within par for three.</div>'+
  '<div class="detail"><b>04  Practice</b>  Watch demos in Stages. P or Esc pauses, R retries, M toggles sound. On touchscreens hold a direction while tapping Jump or Dash.</div><div class="row">'+btn('dismiss','Got it','main')+'</div>','inset');
 hud.innerHTML=html;
 app.dataset.unlocked=String(progress+1);app.dataset.stars=String(total(book));app.dataset.muted=String(book.quiet);
 if(['play','pause','won'].includes(scene))refresh(true);
}
function updateText(el,text){if(el&&el.textContent!==text)el.textContent=text}
function refresh(rebuild=false){
 const s=ctx.g,m=s.map;
 const gems=$('gems'),charge=$('charge');
 if(!gems||!charge)return;
 if(gems.dataset.mask!==String(s.seals)||rebuild){
  gems.dataset.mask=String(s.seals);gems.innerHTML=[1,2,4].map(i=>'<span class="gem '+(s.seals&i?'lit':'')+'">✦</span>').join('');
  gems.setAttribute('aria-label',count(s.seals)+' of 3 seals collected')
 }
 if(charge.dataset.state!==String(s.ready)||rebuild){
  charge.dataset.state=String(s.ready);charge.classList.toggle('off',!s.ready);charge.setAttribute('aria-label',s.ready?'Dash ready':'Dash unavailable');charge.innerHTML=icon('bolt')+'<span>'+(s.ready?'Dash ready':'Dash spent')+'</span>'
 }
 if(!ctx.demo){
  const line=s.tick<HZ*5?m.tip:s.checkpoint?'Checkpoint saved · Bring all three seals to the gate.':m.id===0?'Collect all three seals. The flag saves your place.':m.tip;
  updateText($('hint'),line);
 }
 if(ctx.demo)for(const [i,v] of [['r',2],['j',4],['b',8]])$(i)?.classList.toggle('lit',!!(ctx.mask&v));
 $('bar').style.width=(Math.min(1,s.mode==='won'?1:s.x/m.end)*100).toFixed(3)+'%';
 updateText($('clock'),number(s.tick));updateText($('flash'),prompt>0?ctx.message:'');
 Object.assign(app.dataset,{tick:s.tick,mask:s.seals,floor:s.floor,x:Math.floor(s.x),level:m.id+1,deaths:s.deaths,bursts:s.bursts,jumps:s.jumps,checkpoint:s.checkpoint,ready:s.ready?1:0});
}
function page(name){
 release();overlay='';debt=0;ctx.scene=name;prompt=0;
 if(['title','map'].includes(name)){ctx.demo=false;ctx.g=seed();ctx.fx=[];ctx.trail=[];ctx.view=0}
 paintUI();say(name==='title'?'Kitefall':name==='map'?'Choose a stage':ctx.g.map.name);
}
function go(id,preview=false){
 if(id<0||id>=MAPS.length||(!preview&&id>unlocked(book)))return;
 ctx.g=seed(id);ctx.demo=preview;ctx.fx=[];ctx.trail=[];ctx.view=0;ctx.mask=0;ctx.slowed=false;pr=false;
 slot=0;remaining=guide[id].tape[0][0];page('play');
}
function pause(){
 if(ctx.scene==='play'){page('pause');say('Paused')}
}
function action(code){
 if(overlay&&code!=='dismiss')return;
 const id=ctx.g.map.id;
 if(code==='sound'){book.quiet=!book.quiet;save();if(!book.quiet)enable();paintUI();fx('tap');return}
 if(!book.quiet)enable();fx('tap');
 if(code==='help'){overlay='help';paintUI();return}
 if(code==='dismiss'){overlay='';paintUI();return}
 if(code==='play')go(book.rows.at(-1).best?0:unlocked(book));
 else if(code==='resume'&&ctx.scene==='pause')page('play');
 else if(code==='restart')go(id);
 else if(code==='map'||code==='stopdemo')page('map');
 else if(code==='home')page('title');
 else if(code==='pause')pause();
 else if(code==='redemo')go(id,true);
 else if(code==='slow'){ctx.slowed=!ctx.slowed;paintUI()}
 else if(code==='next')go(id+1);
 else if(/^level\d$/.test(code))go(Number(code.slice(-1)));
 else if(/^demo\d$/.test(code))go(Number(code.slice(-1)),true);
}
hud.addEventListener('click',e=>{const node=e.target.closest('[data-act]');if(node&&!node.disabled){node.blur();action(node.dataset.act)}});
const keys={ArrowLeft:LEFT,KeyA:LEFT,ArrowRight:RIGHT,KeyD:RIGHT,ArrowUp:JUMP,KeyZ:JUMP,Space:JUMP,ShiftLeft:BURST,ShiftRight:BURST,KeyX:BURST};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;
 if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(k))return;
 if(k in keys||['Escape','KeyP','KeyM','KeyR','Enter'].includes(k))e.preventDefault();else return;
 if(e.repeat)return;
 if(overlay){if(k==='Escape'||k==='Enter'||k==='Space')action('dismiss');return}
 const a=ctx.scene;
 if(k==='KeyM'){action('sound');return}
 if(k==='Escape'||k==='KeyP'){
  if(a==='play')pause();else if(a==='pause')action('resume');else if(a==='map'||a==='won')page('title');return;
 }
 if(k==='KeyR'&&['won','pause','play'].includes(a)){action(ctx.demo?'redemo':'restart');return}
 if(k==='Enter'||(k==='Space'&&a==='title')){
  if(a==='title')action('play');
  else if(a==='pause')action('resume');
  else if(a==='won')action(ctx.demo?'map':ctx.g.map.id===7?'home':'next');return;
 }
 if(a==='play'&&!ctx.demo&&k in keys){
  ids.set(k,keys[k]);latch|=keys[k];
 }
});
window.addEventListener('keyup',e=>ids.delete(e.code));
window.addEventListener('blur',()=>{release();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){release();pause()}});
const arrows=[['left',1,'Left'],['right',2,'Right'],['burst',8,'Dash'],['go',4,'Jump']];
function control(i){
 let [a,v,title]=arrows[i];
 return '<button class="pad '+a+'" aria-label="'+title+'" data-hold="'+v+'">'+(i<2?icon(a):title)+'</button>'
}
deck.innerHTML='<section>'+control(0)+control(1)+'</section><section>'+control(2)+control(3)+'</section>';
for(const b of deck.querySelectorAll('button')){
 const end=e=>{ids.delete(e.pointerId);b.classList.toggle('down',!!(held()&Number(b.dataset.hold)))};
 b.addEventListener('pointerdown',e=>{
  if(ctx.scene!=='play'||ctx.demo)return;e.preventDefault();b.setPointerCapture(e.pointerId);
  ids.set(e.pointerId,+b.dataset.hold);latch|=+b.dataset.hold;b.classList.add('down');
 });
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,end);
}
function notify(text,dur=1.14){ctx.message=text;prompt=dur;say(text)}
function event(e){
 const s=ctx.g;fx(e.kind);
 const m={locked:(3-count(s.seals))+(count(s.seals)===2?' seal':' seals')+' missing · '+(hand?'Pause to retry':'Press R to retry'),postlocked:'Missed a seal. Go back to activate the flag.',
  charge:'Dash restored · Press again!',post:'Checkpoint saved',miss:s.reason+' · Try again'};
 if(!ctx.demo&&m[e.kind])notify(m[e.kind],e.kind==='miss'?.63:1.33);
 const n={rise:4,land:5,dash:13,miss:17,win:50,post:16,seal:14,charge:13,crumble:13,return:8}[e.kind]||0;
 for(let j=0;j<n;j++){
  const a=Math.random()*Math.PI*2,life=.16+Math.random()*.46;
  const speed=67+Math.random()*99;
  ctx.fx.push({x:e.x,y:e.y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-66,turn:Math.random()*6-3,
    life,total:life,col:e.kind==='dash'||e.kind==='charge'?'#68eddb':colors[j%4],size:.7+Math.random()*1.46,
    kind:['rise','land'].includes(e.kind)?'dust':['miss','crumble'].includes(e.kind)?'leaf':'glint'});
 }
}
function update(dt){
 if(ctx.scene==='pause'||overlay)return;
 ctx.time+=dt;
 if(ctx.scene!=='play')return;
 prompt-=dt;
 const s=ctx.g;
 const active=ctx.demo&&ctx.slowed?dt*.5:dt;
 debt+=active*HZ;
 while(debt>=1){
  let mask=held()|latch;latch=0;
  if(ctx.demo){
   const tape=guide[s.map.id].tape;
   if(remaining===0)remaining=tape[++slot]?.[0]??0;
   if(!remaining){notify('Demo stopped before the gate.');page('map');return}
   mask=tape[slot][1];remaining--;
  }
  ctx.mask=mask;step(s,mask);debt--;
  if(s.dash&&s.tick%3===0)ctx.trail.push({life:.22,x:s.x,y:s.y,facing:s.facing});
  for(const e of s.events)event(e);
  if(s.mode==='won'){
   if(!ctx.demo){pr=record(book,s,false);save()}
   page('won');return;
  }
 }
 const aim=clamp(s.x-W*.293+clamp(s.vx,-259,259)*.184,0,s.map.width-W);
 ctx.view+=(aim-ctx.view)*(1-Math.exp(-active*9.521));
 if(Math.abs(aim-ctx.view)>W*.55)ctx.view=aim;
 for(const p of ctx.fx){p.life-=active;p.x+=p.vx*active;p.y+=p.vy*active;p.vy+=337*active}
 ctx.fx=ctx.fx.filter(p=>p.life>0);
 ctx.trail=ctx.trail.filter(p=>(p.life-=active)>0);
 refresh();
}
const phases=[background,landscape,actor,effects];
paintUI();
stage({advance:update,draw(index,g){g.lineJoin='round';g.lineCap='round';phases[index](g,ctx)}});
