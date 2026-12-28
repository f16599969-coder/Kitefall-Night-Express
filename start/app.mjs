import {stage} from './engine.mjs';
import {create,step} from './model.mjs';
import {HZ,LEFT,RIGHT,JUMP,BURST} from './charts.mjs';
const game=create(0);let debt=0,mask=0;
const keys={ArrowLeft:LEFT,ArrowRight:RIGHT,Space:JUMP,KeyX:BURST};
window.addEventListener('keydown',e=>{mask|=keys[e.code]||0});
window.addEventListener('keyup',e=>{mask&=~(keys[e.code]||0)});
stage({advance(dt){debt+=dt*HZ;while(debt>=1){step(game,mask);debt--}},
 draw(layer,g){
  if(layer===0){g.fillStyle='#102a40';g.fillRect(0,0,1088,612)}
  if(layer===1){g.fillStyle='#76bead';for(const p of game.map.tiles)g.fillRect(p.x,p.y,p.w,28)}
  if(layer===2){g.fillStyle='#ff9a63';g.fillRect(game.x-13,game.y-40,26,40)}
  if(layer===3){g.fillStyle='#fff3cb';g.font='23px sans-serif';g.fillText('Kitefall    /    Starter workshop    •    '+game.map.name,44,69);
   g.font='17px monospace';g.fillText('Cocos2d-JS    |    input '+mask+'    |    tick '+game.tick,44,106)}
 }
});
