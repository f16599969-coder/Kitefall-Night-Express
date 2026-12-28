import {MAPS} from '../start/charts.mjs';
import {medals} from './model.mjs';
const key='kitefall.mail.v1';
export const blank=()=>({v:1,quiet:false,rows:MAPS.map(()=>({best:0,stars:0}))});
export function decode(data){
 let a;try{a=JSON.parse(data)}catch{return blank()}
 const b=blank();
 if(a?.v!==1||!Array.isArray(a?.rows))return b;
 b.quiet=a.quiet===true;
 for(let i=0;i<MAPS.length;i++){
  const r=a.rows[i];
  if(!Number.isSafeInteger(r?.best)||r.best<1||r.best>10368000||![1,2,3].includes(r?.stars))break;
  b.rows[i]={best:r.best,stars:r.stars};
 }
 return b;
}
export function read(storage){
 try{return decode(storage().getItem(key))}catch{return blank()}
}
export function write(storage,book){
 try{storage().setItem(key,JSON.stringify(book));return true}catch{return false}
}
export function unlocked(book){const i=book.rows.findIndex(r=>!r.best);return i<0?MAPS.length-1:i}
export function record(book,s,demo){
 const id=s.map.id;if(demo||s.mode!=='won'||s.seals!==7||unlocked(book)<id)return false;
 const r=book.rows[id];const fresh=!r.best||s.tick<r.best;
 if(fresh)r.best=s.tick;
 r.stars=Math.max(r.stars,medals(s));return fresh;
}
export const total=book=>book.rows.reduce((k,v)=>k+v.stars,0);
