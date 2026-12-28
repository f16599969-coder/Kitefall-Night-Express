import {MAPS} from './charts.mjs';
export function create(id=0){
 const m=MAPS[id];
 return {map:m,x:98,y:m.tiles[0].y,tick:0,seals:0,mode:'running'};
}
export function step(state,mask){
 // TODO R2–5. Consume a held key mask per 1/120 second and handle edges inside the model.
 state.tick++;
}
