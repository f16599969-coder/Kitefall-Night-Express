const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core'),guide=require('../solution/routes.json');
const dir=path.resolve(__dirname,'..'),local=f=>pathToFileURL(path.join(dir,f)).href,out=process.env.KITE_CAPTURE;
const issues=[],requests=[],report=[];
if(out)fs.mkdirSync(out,{recursive:true});
async function capture(d,name){
 if(out)await d.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});
}
async function session(browser,w,h,touch=false,clock=false,start=false){
 const ctx=await browser.newContext({viewport:{width:w,height:h},offline:true,serviceWorkers:'block',hasTouch:touch,isMobile:touch});
 const page=await ctx.newPage();page.setDefaultTimeout(10500);
 if(clock){
  const n=Date.parse('2026-12-28T00:00:00.000Z');
  await page.clock.install({time:new Date(n)});await page.clock.pauseAt(new Date(n+1000));
 }
 page.on('request',r=>{if(/^https?:/i.test(r.url()))requests.push(r.url())});
 page.on('pageerror',e=>issues.push(e.message));
 await page.goto(local(start?'Workshop.html':'Kitefall.html'));
 if(clock)await page.clock.runFor(220);
 else await page.waitForTimeout(460);
 const state=()=>page.evaluate(()=>({...document.getElementById('app').dataset}));
 const t=await state();
 assert.equal(t.engine,'Cocos2d-JS v3.17');assert.equal(t.layers,'4');assert.deepEqual(issues,[]);
 assert.equal(await page.evaluate(()=>document.documentElement.lang),'en');
 if(!start)assert.equal((await page.locator('[data-act=map]').first().innerText()).trim(),'Stages');
 const click=async act=>page.locator('[data-act="'+act+'"]').last().click({timeout:6800});
 return {page,ctx,state,click};
}
async function desktop(b){
 const {ctx,page:p,state,click}=await session(b,1280,720);
 try{
  assert.equal((await state()).scene,'title');await capture(p,'01_invitation');
  await click('help');assert.equal((await state()).menu,'help');assert.equal(await p.locator('.inset h2').innerText(),'How to play');await click('dismiss');
  await click('map');assert.equal(await p.locator('button.boardtile:disabled').count(),7);
  await click('demo7');await click('slow');await p.waitForTimeout(370);
  assert.equal((await state()).demo,'true');
  await click('slow');await p.waitForTimeout(4055);await capture(p,'02_eighth');
  await p.waitForSelector('#app[data-scene=won]',{state:'attached',timeout:37000});
  let d=await state();assert.equal(+d.stars,0);assert.equal(+d.unlocked,1);assert.equal(+d.tick,guide[7].expected.ticks);
  await click('map');await click('home');await p.keyboard.press('Enter');
  await p.keyboard.down('ArrowRight');await p.waitForTimeout(290);await p.keyboard.down('Space');await p.waitForTimeout(145);await p.keyboard.press('x');await p.waitForTimeout(111);
  await p.keyboard.up('Space');await p.keyboard.up('ArrowRight');
  let a=await state();assert.ok(+a.x>117);assert.equal(+a.jumps,1);assert.equal(+a.bursts,1);
  await p.keyboard.press('p');let stop=await state();await p.waitForTimeout(175);
  assert.equal(stop.scene,'pause');assert.equal((await state()).tick,stop.tick);
  await p.keyboard.press('Escape');await p.keyboard.press('r');await p.waitForTimeout(103);
  assert.equal((await state()).jumps,'0');await p.keyboard.press('m');
  assert.equal((await state()).muted,'true');
  await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
  assert.equal((await state()).scene,'pause');
  await p.reload();await p.waitForTimeout(264);assert.equal((await state()).muted,'true');
  report.push({path:'desktop',demoTicks:+d.tick,starsAfterDemo:0,focus:'pause',soundSaved:true,keyboard:true});
 }finally{await ctx.close()}
}
async function touch(b){
 const {ctx,page:p,state,click}=await session(b,390,844,true);
 try{
  await click('map');
  const size=await p.locator('.mapbox').boundingBox();assert.ok(size.y>=0&&size.y+size.height<845);
  await capture(p,'03_portrait');await click('level0');
  const center=async n=>{const o=await p.locator('[data-hold="'+n+'"]').boundingBox();return {x:o.x+o.width*.5,y:o.y+o.height*.5,id:n}};
  const cd=await ctx.newCDPSession(p),send=(type,l)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:l});
  const R=await center(2),J=await center(4),D=await center(8);
  await send('touchStart',[R]);await p.waitForTimeout(255);
  await send('touchStart',[R,J]);await p.waitForTimeout(205);
  await send('touchStart',[R,J,D]);await p.waitForTimeout(109);
  let a=await state();await send('touchEnd',[]);
  assert.ok(+a.x>131);assert.equal(+a.jumps,1);assert.equal(+a.bursts,1);
  await p.setViewportSize({width:844,height:390});await p.waitForTimeout(247);await capture(p,'04_touch');
  assert.equal(await p.locator('.pad.down').count(),0);
  await click('pause');assert.equal((await state()).scene,'pause');await click('restart');
  assert.equal((await state()).level,'1');
  report.push({path:'portrait-to-landscape',points:3,position:+a.x,jump:+a.jumps,dash:+a.bursts});
 }finally{await ctx.close()}
}
// Exercise the same visible recovery path a player takes after a missed jump.
async function recovery(b){
 const {ctx,page:p,state,click}=await session(b,1024,576);
 try{
  await click('map');await click('demo7');
  await p.keyboard.press('p');assert.equal((await state()).scene,'pause');
  await p.keyboard.press('r');
  const replay=await state();assert.equal(replay.demo,'true');assert.equal(replay.level,'8');
  await click('stopdemo');assert.equal(await p.locator('button.boardtile:disabled').count(),7);
  await click('level0');await p.keyboard.down('ArrowRight');
  await p.waitForSelector('#app[data-deaths="1"]',{state:'attached',timeout:9500});
  await p.keyboard.up('ArrowRight');
  const message=await p.locator('#flash').textContent();assert.match(message,/Fell off the roof/);
  await p.waitForSelector('#app[data-floor="0"][data-x="98"]',{state:'attached',timeout:6000});
  assert.equal((await state()).deaths,'1');await p.keyboard.press('r');
  const after=await state();assert.equal(after.deaths,'0');assert.equal(after.mask,'0');assert.equal(after.stars,'0');
  assert.equal(after.unlocked,'1');assert.equal(after.demo,'false');
  report.push({path:'locked demo retry and fall recovery',lockedReplay:true,message,retryClearsRun:true,stars:+after.stars});
 }finally{await ctx.close()}
}
async function workshop(b){
 const {ctx,page:p}=await session(b,816,459,false,false,true);
 try{
  await p.keyboard.down('ArrowRight');await p.waitForTimeout(126);
  assert.ok(await p.evaluate(()=>cc.director.getRunningScene() instanceof cc.Scene));
  await capture(p,'05_starter');await p.keyboard.up('ArrowRight');report.push({path:'starter',director:true});
 }finally{await ctx.close()}
}
// The clock is virtual. Only the keyboard is used to move. The game exposes no setter or testing API.
async function keyboard(b){
 const {ctx,page:p,state}=await session(b,816,459,false,true);
 try{
  const results=[];
  const key=async (k,down)=>down?p.keyboard.down(k):p.keyboard.up(k);
  for(let id=0;id<guide.length;id++){
   const tape=guide[id].tape;
   await p.keyboard.press('Enter');
   if(id===0)await p.keyboard.press('m');
   let mask=0,step=0;
   const send=async now=>{
    for(const [m,k] of [[2,'ArrowRight'],[4,'Space'],[8,'x']])if((now^mask)&m)await key(k,now&m);
    mask=now;
   };
   let a=await state();
   assert.equal(a.scene,'play');assert.equal(+a.level,id+1);assert.equal(a.demo,'false');
   const advance=async n=>{
    while(+a.tick<n&&a.scene==='play'){
     const prev=+a.tick;
     await p.clock.runFor(Math.max(16,Math.floor((n-prev-1.5)*1000/120/16)*16));
     a=await state();if(prev===+a.tick)throw Error('Scheduler stalled at '+a.tick);
    }
   };
   for(const [ticks,command] of tape){
    await send(command);step+=ticks;await advance(step);
    if(a.scene==='won')break;
   }
   await advance(step+8);await send(0);
   console.log('KEY',id+1,a.scene,a.tick,a.jumps,a.bursts,a.mask,a.deaths,a.x);
   assert.equal(a.scene,'won');assert.equal(+a.mask,7);assert.equal(+a.deaths,0);assert.equal(+a.stars,3*(id+1));
   results.push({stage:id+1,ticks:+a.tick,seals:3,stars:+a.stars,deaths:+a.deaths,jumps:+a.jumps,bursts:+a.bursts});
  }
  assert.equal(await p.locator('.box h2').innerText(),'All letters delivered');
  await p.clock.runFor(101);await capture(p,'06_finish');await p.reload();await p.clock.runFor(175);
  const saved=await state();assert.equal(saved.stars,'24');assert.equal(saved.unlocked,'8');
  report.push({path:'keyboard all levels virtual clock',keys:results,reloadStars:+saved.stars});
 }finally{await ctx.close()}
}
(async()=>{
 const b=await chromium.launch({headless:true,channel:process.env.KITE_BROWSER||'msedge',args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run']});
 try{
  for(const f of [keyboard,touch,desktop,recovery,workshop]){
   if(process.argv[2]&&f.name!==process.argv[2])continue;
   await f(b);console.log('PASS',f.name);
  }
  if(!report.length)throw Error('Unknown session. Choose keyboard, touch, desktop, recovery or workshop.');
  assert.deepEqual(issues,[]);assert.deepEqual(requests,[]);
  const proof={engine:'Cocos2d-JS v3.17',browser:b.version(),test:'Playwright offline file URLs',network:requests,exceptions:issues,report};
  if(out)fs.writeFileSync(path.join(out,'sessions.json'),JSON.stringify(proof,null,2)+'\n');
  console.log('PASS',report.length,'sessions',requests.length,'remote requests',issues.length,'page errors');
 }finally{await b.close()}
})().catch(err=>{console.error(err.message,err.stack?.split('\n').slice(1,4),issues.slice(0,3));process.exitCode=1});
