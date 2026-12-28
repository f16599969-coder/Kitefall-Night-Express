// [gap before landing, width, surface Y, flags, oscillation radius, period in ticks].
// S wax seal, C post, H/V ferry, B splinter, A thorns near far edge,
// K charge in incoming gap, W moving cutter at that crossing.
const descriptors=[
 ['Lantern Walk','Hold Jump to leap higher.',44,[
 [0,336,453],[84,222,399,'S'],[106,195,440],[95,161,374,'C'],[112,188,336,'S'],[134,157,387],[103,209,427,'S'],[141,291,384]]],
 ['Thorn Bridge','Jump before the red spikes.',40,[
 [0,329,448],[132,218,387,'SA'],[73,164,423],[83,215,375,'C'],[115,190,339,'SA'],[76,180,410],[125,164,368,'S'],[139,277,401]]],
 ['Tailwind','Dash in midair to cross wide gaps.',45,[
 [0,316,442],[208,188,401,'S'],[191,160,367],[172,176,439,'C'],[240,162,430,'S'],[195,190,361],[231,145,387,'S'],[221,310,369]]],
 ['Sky Ferries','Ride the teal roofs. Jump as they near the edge.',51,[
 [0,291,462],[135,168,409,'H',45,338],[146,152,374,'S'],[136,156,428,'V',48,331],
 [160,185,398,'C'],[155,136,385,'HS',57,263],[161,162,315],[168,172,401,'VS',38,248],[176,268,397]]],
 ['Clay Tiles','Orange tiles crumble. Keep moving.',40,[
 [0,307,446],[143,137,393,'B'],[133,147,348,'SB'],[182,126,416,'B'],[185,196,391,'C'],
 [205,154,373,'S'],[163,126,316,'B'],[191,154,396,'SB'],[167,129,346,'B'],[171,282,381]]],
 ['Foxfire','Dash through blue fire. Release, then dash again.',46,[
 [0,315,432],[346,192,438,'KS'],[205,156,391],[153,138,362,'B'],[224,187,402,'C'],
 [355,166,427,'KS'],[137,137,370,'V',33,309],[153,156,406,'S'],[339,287,395,'K']]],
 ['Night Watch','Let the spinning blade pass before you jump.',54,[
 [0,299,458],[182,192,401,'WS'],[134,142,370,'H',32,248],[164,170,421,'W'],[160,202,385,'C'],
 [177,142,329,'SB'],[180,164,396,'B'],[192,159,418,'WS'],[143,144,407,'V',44,330],[169,289,365,'W']]],
 ['Daybreak','Find all three seals before dawn.',62,[
 [0,308,440],[207,153,389,'S'],[155,130,352,'H',43,301],[158,144,401,'WB'],[182,184,398,'C'],
 [349,177,414,'KS'],[169,136,355,'V',34,285],[164,176,406,'SA'],[114,154,382,'B'],[179,184,409,'W'],[339,310,400,'K']]]
];
export function course(spec,id){
 const [name,tip,par,raw]=spec,tiles=[],seals=[],crystals=[],wheels=[],traps=[];
 let x=0,post=-1;
 for(const [i,[gap,w,y,flags='',amp=0,period=1]] of raw.entries()){
  x+=gap;
  const src=tiles.at(-1);
  const t={i,x,y,w,flags,dx:flags.includes('H')?amp:0,dy:flags.includes('V')?amp:0,period,phase:i*.87+id*1.33};
  tiles.push(t);
  if(flags.includes('C'))post=i;
  if(flags.includes('S'))seals.push({tile:i,x:w*(flags.includes('A')?.309:.474),y:-41,bit:1<<seals.length});
  if(flags.includes('A'))traps.push({tile:i,x:w-76,w:46});
  if(flags.includes('K'))crystals.push({x:x-gap*.49,y:src.y-103,bit:1<<crystals.length});
  if(flags.includes('W'))wheels.push({x:x-gap*.51,y:(y+src.y)*.5-81,period:247+(i%4)*21,amp:112,phase:1.37*i+id});
  x+=w;
 }
 if(seals.length!==3||post<1||tiles[post].dx||tiles[post].dy)throw Error('Invalid route');
 return {id,name,en:name,tip,par,tiles,seals,crystals,wheels,traps,post,end:x-117,width:x};
}
export const MAPS=descriptors.map(course);
export const W=1088,H=612,HZ=120;
export const LEFT=1,RIGHT=2,JUMP=4,BURST=8;
