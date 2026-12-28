// All art is drawn at run time. World coordinates in the 1088 by 612 logical viewport.
import {W,H} from '../start/charts.mjs';
import {at,active,wheel,clamp,LIMITS} from './model.mjs';
const PI=Math.PI,T=PI*2,{sin,cos,abs,floor}=Math;
const hash=n=>{const v=sin(n*1971.719+2.13)*23671.377;return v-floor(v)};
const ink='#122536',cream='#ffedc2',gold='#ffbb51',bright='#fff7da',mint='#85f9cf',rouge='#fb5033';
function shape(c,d,f,s,w=1){
 const p=typeof d==='string'?new Path2D(d):d;
 if(f){c.fillStyle=f;c.fill(p)}
 if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
}
function poly(c,p,f,s,w=1,close=true){
 const d=new Path2D();d.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)d.lineTo(p[i],p[i+1]);
 if(close)d.closePath();shape(c,d,f,s,w);
}
function drawLine(c,p,s,w=1){poly(c,p,null,s,w,false)}
function oval(c,x,y,w,h,f,s=null,z=1){
 const d=new Path2D();d.ellipse(x,y,w,h,0,0,T);shape(c,d,f,s,z);
}
function rect(c,x,y,w,h,r,f,s=null,l=1){
 const d=new Path2D();d.roundRect(x,y,w,h,r);shape(c,d,f,s,l);
}
function glow(c,x,y,r,col,p=.76){
 const v=c.createRadialGradient(x,y,0,x,y,r);
 v.addColorStop(0,col);v.addColorStop(1,col.slice(0,7)+'00');
 c.save();c.globalAlpha*=p;c.fillStyle=v;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
}
function grad(c,y,b,colors){const v=c.createLinearGradient(0,y,0,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v}
function star(c,x,y,r,col=cream,n=4,k=.265){
 let p=[];
 for(let i=0;i<n*2;i++){let a=i*PI/n,b=i%2?r*k:r;p.push(x+b*sin(a),y-b*cos(a))}
 poly(c,p,col);
}
function glyph(c,txt,x,y,size=16,color=cream,align='center',serif=false){
 c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
 c.font='bold '+size+'px '+(serif?'Georgia,serif':'system-ui,sans-serif');
 c.fillText(txt,x,y);
}
function tx(c,x,y,angle=0,z=1,h=z){c.save();c.translate(x,y);c.rotate(angle);c.scale(z,h)}
function lamp(c,x,y,z,t,rope=0){
 tx(c,x,y,0,z);
 if(rope>0)drawLine(c,[0,-rope,0,0],'#301e32',2);
 c.rotate(.106*sin(t*1.51+x));
 glow(c,0,13,34,'#ff7724',.32);
 rect(c,-6,-2,12,4,1,'#301c2a');
 oval(c,0,10,10,12,grad(c,0,23,['#972137','#fd6d2b','#ffae36','#b32f28']),'#641c23',1.1);
 oval(c,0,10,5.7,11,'#ffbd45');oval(c,-1,10,3.1,10,'#fff496');
 for(let y of [2,5,14,18])drawLine(c,[-8,y,8,y],'#b6332e89',.93);
 rect(c,-6,20,12,3.4,.61,'#421f2a');drawLine(c,[0,23,0,36],'#ff9041',2);
 poly(c,[0,28,-2,37,2,37],'#ff5230');c.restore();
}
function pavilion(c,x,y,z,depth=0,k=3){
 tx(c,x,y,0,z);
 const roof=['#4c5872','#2b415e','#182e48','#112238'][depth],wall=['#917179','#674556','#5b343e','#402333'][depth];
 rect(c,-29,-32,58,34,0,wall);rect(c,-36,-4,72,6,0,roof);
 for(let j=0;j<k;j++){
  const w=1-j*.15;tx(c,0,-j*29,0,w,1);
  rect(c,-27,-35,54,35,1,wall);
  for(let b=-2;b<=2;b++){
   rect(c,b*10-3.4,-22,6.8,16,0,b%2?'#f79747':'#ffe194');
   drawLine(c,[b*10,-22,b*10,-6],roof,1.3);
  }
  rect(c,-32,-7,64,4,1,roof);
  shape(c,'M-49 -31 Q-23 -28 -2 -51 L2 -51 Q20 -28 49 -31 L33 -20 L-33 -20Z',roof);
  shape(c,'M-48 -33 Q-46 -26 -32 -26 L32 -26 Q46 -26 48 -33',null,'#fc9f5e',1.76);
  for(const q of [-1,1]){
   drawLine(c,[q*31,-22,q*31,-8],roof,3.4);
   oval(c,q*46,-31,2,2,'#fba35c');
  }
  c.restore();
 }
 const peak=-(k-1)*29-50;drawLine(c,[0,peak+4,0,peak-25],roof,3);
 for(let i=0;i<3;i++)oval(c,0,peak-i*7,4-i*.59,2.3,'#cf7844');
 star(c,0,peak-25,3.8,cream);c.restore();
}
function cloud(c,x,y,w,col){
 tx(c,x,y,0,w);
 shape(c,'M-128 0 Q-127 -5 -106 -5 H-74 Q-78 -13 -57 -14 H-33 Q-22 -30 4 -20 Q25 -39 44 -16 H73 Q83 -15 80 -8 H105 Q127 -7 127 0Z',col);
 drawLine(c,[-38,6,71,6],col,1.7);
 c.restore();
}
const skies=[
 ['#102948','#314a70','#c87b81','#ffc080','#ffdd96'],
 ['#181c3e','#50375d','#c56371','#ffa85b','#ffcf84'],
 ['#091a3b','#2d4670','#736498','#db8d96','#fdd9a4'],
 ['#082543','#17496b','#28878e','#94d6b0','#ffd895'],
 ['#201c49','#44386c','#9e5785','#fa8572','#ffdf9f'],
 ['#071935','#1a3f58','#367092','#5bc8c0','#ffd59e'],
 ['#10152f','#382951','#82537f','#f2706d','#ffe0a9'],
 ['#411d45','#913d5b','#e46151','#ff985b','#ffe7ab']
];
function hills(c,z,scroll,t,title){
 const size=[241,327,407][z],base=[364,441,548][z]+(title?48:0);
 const px=(title?62:scroll)*[.084,.177,.356][z];
 const off=floor(px/size),cols=['#594c6d','#2b3f60','#142e46'];
 for(let i=off-1;i<=off+6;i++){
  let k=hash(i+z*18),x=i*size-px+size/2,h=72+k*151,half=size*.68;
  if(title&&x>400&&x<830)h*=.648;
  const fill=grad(c,base-h,base+119,[cols[z],z===0?'#d17a77':z===1?'#66516a':'#253956']);
  const y=base-h;
  tx(c,x,y);
  const p=new Path2D();
  p.moveTo(-half,h);p.lineTo(-half*.68,h*.58);p.quadraticCurveTo(-half*.42,h*.54,-half*.283,h*.127);
  p.lineTo(-half*.149,3);p.lineTo(0,0);p.lineTo(half*.116,3);p.lineTo(half*.206,11);
  p.lineTo(half*.27,h*.24);p.bezierCurveTo(half*.31,h*.76,half*.7,h*.51,half,h);
  p.lineTo(half,760);p.lineTo(-half,760);p.closePath();
  shape(c,p,fill);
  for(let j=0;j<15;j++){
   let u=(hash(i*433+j+z)-.5)*.668*half,yy=abs(u)*1.06+40*hash(i*241+j+1);
   poly(c,[u,yy,u+4,yy+13,u*.87+3,yy+40+24*hash(33+j),u*.87,yy+43],'#10143919');
  }
  if((z===0||i%2===0)&&!(title&&x>440&&x<845))pavilion(c,0,3,.44+.66*k,z,2+(i&1));
  for(let j=0;j<4;j++){
   let u=-half*.64+j*size*.059;
   for(let k=0;k<3;k++)poly(c,[u,h*.52+k*13,u-16,h*.86+k*7,u+16,h*.86+k*7],cols[z]);
  }
  c.restore();
 }
}
function wire(c,x,y,w,k,t){
 const bob=15+sin(t*.41)*3;
 let pts=[];for(let i=0;i<=36;i++){let u=i/36;pts.push(x+w*u,y+sin(PI*u)*bob)}
 drawLine(c,pts,'#2c2438',1.38);
 for(let i=1;i<=k;i++){
  let u=i/(k+1),px=x+w*u,py=y+sin(PI*u)*bob;
  lamp(c,px,py+8,.49+.14*hash(i*13+w),t,13);
 }
}
function birds(c,x,y,z,t){
 tx(c,x,y,0,z);
 for(let i=0;i<5;i++){
  const u=sin(t*5+i*.742);tx(c,i*21,i%2*8-abs(i-2)*9,.15);
  shape(c,'M-11 '+u*7+' Q-7 -3 0 1 Q6 -3 11 '+u*7+' Q5 -1 0 3 Q-4 0 -11 '+u*7,'#3d3b56');c.restore();
 }
 c.restore();
}
export function background(c,S){
 const {time:t,view:scroll,scene,g}=S,home=scene==='title',id=home?1:g.map.id,sky=skies[id];
 const px=home?787:796-(scroll*.036),py=home?224:178+14*cos(t*.138),r=home?141:93;
 c.fillStyle=grad(c,0,540,sky);c.fillRect(0,0,W,H);
 for(let j=0;j<119;j++){
  const n=hash(j+1),x=hash(j*533+31)*W,y=hash(j*135+17)*272;
  c.globalAlpha=(.455+.313*sin(t*1.785+n*121))*(1-y/379);
  if(j%8===0)star(c,x,y,2+n*4.4,'#fff4d0');else oval(c,x,y,.66+n*.955,.66+n*.955,'#fff6cf');
 }
 c.globalAlpha=1;
 glow(c,px,py,r*1.98,'#ffa263',.914);
 for(let k=0;k<3;k++)oval(c,px,py,r+11+10*k,r+11+10*k,null,k===0?'#ffe1a179':'#ffe3a327',1.25);
 oval(c,px,py,r,r,grad(c,py-r,py+r,['#fff8c6','#ffe69f','#ffaf59']));
 c.save();c.beginPath();c.arc(px,py,r,0,T);c.clip();
 for(let j=0;j<9;j++){let x=hash(45+j)*r*1.87-r,y=hash(78+j)*r*2-r;
  oval(c,px+x,py+y,r*hash(199+j)*.29,r*hash(199+j)*.29,'#ec77310e')}
 c.restore();
 for(let j=0;j<13;j++){
  const x=((hash(j*63+8)*1458+4.71*t-scroll*.061)%1458+1458)%1458-194;
  cloud(c,x,126+hash(17*j+29)*184,.442+hash(173+j)*.917,'#ffccb43e');
 }
 birds(c,(t*18.6+153-scroll*.173+W*6)%(W+260)-180,189+sin(t*.196)*26,.73,t);
 for(let z=0;z<3;z++){
  hills(c,z,scroll,t,home);
  if(z===1)for(let j=0;j<6;j++)cloud(c,(j*301+t*8-scroll*.288+9200)%1806-148,369+hash(j*7)*106,1.386,'#ffd6a32b');
 }
 for(let j=-1;j<6;j++)wire(c,352*j-(scroll*.5%352),489+22*(j&1),357,6,t);
 for(let j=0;j<68;j++){
  let x=(hash(j+124)*W-scroll*.48-13*t+9*W)%W,y=455+hash(998+j)*137;
  rect(c,x,y,hash(j)*5+1,6+hash(j*177)*7,.8,j%3?'#ff94433b':'#ffcf7c69');
 }
 c.fillStyle=grad(c,410,H,['#0b203700','#081c35bd','#081225']);c.fillRect(0,410,W,H-410);
 if(home){
  c.fillStyle=grad(c,390,H,['#091e3000','#101b33aa']);c.fillRect(0,390,W,222);
  let d=c.createLinearGradient(0,0,707,0);d.addColorStop(0,'#071b3199');d.addColorStop(.58,'#17213961');d.addColorStop(1,'#131c3400');c.fillStyle=d;c.fillRect(0,0,707,H);
 }
}

function kite(c,x,y,z,t,angle=.1){
 tx(c,x,y,angle+.078*sin(t*1.634),z);
 shape(c,'M 0 42 Q 18 65 0 84 Q -19 103 8 118',null,'#f1c97e',1.265);
 for(let i=0;i<3;i++){tx(c,7*cos(i*1.939),57+i*22,.48*sin(t*2+i));poly(c,[-6,-3,6,3,6,-3,-6,3],i%2?cream:rouge);c.restore()}
 poly(c,[0,-36,-37,-4,0,45,37,-4],cream,'#612736',2.3);
 for(const q of [-1,1]){poly(c,[0,-35,q*36,-4,0,18],q<0?'#e84b31':'#ff732e');poly(c,[0,19,q*36,-3,0,43],q<0?'#8a2430':'#c03a27')}
 drawLine(c,[0,-36,0,44],'#ffe297',2);drawLine(c,[-36,-4,36,-4],'#ffdc91',1.53);
 star(c,0,-4,14,cream,4,.53);oval(c,0,-4,3.775,3.775,'#9d2d22');
 c.restore();
}
function tail(c,t,speed,air){
 tx(c,-9,-16,-.29+sin(5*t)*.185-speed*.11+(air?.283:0));
 shape(c,'M 1 -1 C -17 12 -38 4 -38 -21 C -31 -15 -35 -31 -40 -37 C -23 -30 -9 -26 -11 -14 Q -9 -7 1 -5Z','#ffeac0','#602938',1.89);
 shape(c,'M-2 -2 Q-37 9 -37 -21 Q-29 -14 -36 -31 Q-27 -19 -27 -17 Q-20 -20 -18 -16 Q-25 -7 -2 -2','#f5ae54');
 shape(c,'M-2 -8 Q-9 -6 -12 -21 L-19 -14 L-21 -20 L-25 -16 Q-23 0 -3 -1Z','#d55a36');
 c.restore();
}
export function fox(c,x,y,z,t,v=0,face=1,air=false,fall=false,dash=false,happy=false){
 const pace=t*16.27,run=Math.min(1,abs(v)/259),bob=air?0:sin(t*3.3)*.815-abs(sin(pace))*2.18*run;
 tx(c,x,y,0,z*face,z);
 tx(c,0,bob,run*.061+(dash?.224:0));
 tail(c,t,run,air);
 for(let j of [-1,1]){
  let power=run*sin(pace)*j;
  tx(c,j*4,-11,air?(j<0?1.27:-.77):power*1.185);
  rect(c,-3.1,0,6.2,8.3,3,'#724336');
  rect(c,-3.6,5.12,10.65,5.67,2.4,'#351d2e');
  drawLine(c,[-2,9.8,5.62,9.8],'#f8b552',1.1);
  c.restore();
 }
 const ripple=3.15*sin(t*8.516);
 shape(c,'M -2 -29 Q -24 '+(-31+ripple)+' -31 -26 T -58 '+(-29-ripple)+' L -52 -22 L -60 -19 Q-39 '+(-12+ripple)+' -27 -19 T -2 -22Z','#9d212e','#512339',1);
 shape(c,'M -2 -28 Q -20 '+(-37-ripple)+' -36 -30 T -65 '+(-38+ripple)+' L -57 -31 L -66 -26 Q -56 '+(-19+ripple)+' -36 -25 T -2 -23Z','#ff522d','#8e2933',.86);
 drawLine(c,[-52,-25,-44,-24,-31,-27],'#ffb559',.98);
 shape(c,'M -10 -27 Q-1 -31 8 -24 L11 -9 Q 3 -4 -12 -9Z','#2b6266','#302537',2.071);
 shape(c,'M-7 -23 Q-4 -14 -11 -10 L-6 -8 L5 -8 Q 0 -11 2 -21Z','#48958a');
 poly(c,[-1,-22,5,-12,-4,-14],'#d7ebd6');
 drawLine(c,[-8,-26,7,-9],'#f9b855',2.19);
 rect(c,-15,-20,11,10,2,'#b7522c','#492431',1.2);
 rect(c,-15,-20,11,4,1,'#f39c41','#773c27',.79);oval(c,-10,-16,1,1,cream);
 tx(c,2,-20,air?(fall?-1.21:-1.672):-.43+sin(pace+PI)*run*1.143);
 rect(c,-3,-1,6.9,10.3,3,'#29616a','#302438',1.1);
 oval(c,.6,8.53,3.4,3.1,'#63312e','#3b2832',.766);
 c.restore();
 tx(c,1,-35,.076*sin(t*2.686)+(air?fall?.128:-.093:.024));
 for(let q of [-1,1]){
  tx(c,9*q,-5,q*.189,q,1);
  shape(c,'M -5 -1 Q -2 -10 5 -19 Q10 -20 8 3Z','#ffeac0','#5c2e35',1.75);
  shape(c,'M-1 -2 Q 3 -13 5 -14 L6 1Z','#ef784a');
  poly(c,[.9,-14.4,6,-20,8,-12,5,-14],'#682637');c.restore();
 }
 shape(c,'M-17 -2 Q-14 -13 0 -13 Q12 -13 15 -2 L20 5 L17 6 L21 8 Q 0 21 -19 8 L-15 5 L-20 4Z','#ffe7b5','#55283a',1.73);
 shape(c,'M-16 -2 Q-9 -16 1 -12 Q9 -11 15 -3 Q6 -7 0 1 Q -5 -5 -16 -2','#f89047');
 shape(c,'M-10 1 Q-5 -4 1 4 Q6 -3 13 0 L20 7 Q8 16 -16 8Z','#fff9de');
 for(let q of [-1,1]){
  if(happy||sin(t*2.593+1.6)>.994){shape(c,'M '+(q*8-1)+' 2 q2.5 -4.5 5 0',null,'#341e2b',1.35)}
  else{oval(c,q*8+1,1,1.822,2.938,'#351f2d');oval(c,q*8+1.6,.1,.618,.934,'#fff9dc')}
  drawLine(c,[q*12-1.5,4.21,q*12+2.19,4.47],'#ff855c',1.893);
  shape(c,'M '+(q*8-2.35)+' -4.34 q2.75 -1.74 5.29 -.17',null,'#8e2025',.961);
 }
 oval(c,1.67,4.97,2.03,1.325,'#4b2026');
 shape(c,'M -.78 7.19 Q1.4 8.88 3.6 7.23',null,'#703537',.93);
 star(c,.28,-6.127,3.8,'#bb3421',4,.41);
 c.restore();
 shape(c,'M-13 -25 Q -4 -20 11 -25 L9 -21 Q 1 -18 -12 -21Z','#fc4025','#8c2732',.838);
 oval(c,7.39,-21.34,2.98,2.79,gold,'#7e2621',.85);
 c.restore();c.restore();
}
function bloom(c,x,y,z,col){
 tx(c,x,y,.31,z);for(let i=0;i<5;i++){c.rotate(T/5);oval(c,0,3.65,3,4.2,col)}
 oval(c,0,0,2.6,2.6,'#ffd98b');c.restore();
}
function tree(c,x,y,z,t,side=1){
 tx(c,x,y,0,z*side,z);
 shape(c,'M-23 11 Q-26 -31 -51 -61 L-93 -93 L-56 -72 L-59 -107 L-40 -64 Q-17 -12 18 3Z','#201d33');
 shape(c,'M-12 -11 Q18 -19 21 -74 L42 -132 L32 -81 L65 -113 L45 -82 L89 -88 L42 -72 Q27 -61 23 -29 L3 -4Z','#412338');
 shape(c,'M-11 -5 Q17 -16 20 -54 L16 -10 Q14 -1 2 7Z','#773144');
 for(let j=0;j<55;j++){
  let x=-114+hash(j*76)*224,y=-72-hash(j*177)*67;
  oval(c,x,y,9+hash(j+114)*24,13+hash(j*3)*12,['#5f263e','#9a3341','#cb3e35','#fd7140'][j%4]);
 }
 for(let j=0;j<71;j++){
  let x=-128+hash(j*6)*257,y=-91-hash(j*53)*59;
  bloom(c,x+2*sin(t+j),y,.31+hash(j*97)*.71,j%3?'#ff9356':'#ffce7b');
 }
 c.restore();
}
function pennant(c,x,y,lit,t,z=1){
 tx(c,x,y,0,z);
 rect(c,-2.25,-88,4.5,88,1,'#6c3b31','#2b2732',1.41);
 oval(c,0,-89,4,5,gold);star(c,0,-96,6,cream);
 const n=4*sin(t*4.414+x);
 shape(c,'M0 -84 Q19 -78 44 '+(-83+n)+' L37 -69 L43 '+(-54+n)+' Q22 -49 0 -57Z',lit?'#2a9992':rouge,'#902b26',1.74);
 shape(c,'M1 -81 Q20 -75 41 '+(-80+n),null,'#ffd872',1.86);
 star(c,18,-68+n*.3,8.5,'#ffe9ab',4,.459);
 if(lit)glow(c,0,-86,37,mint,.43);c.restore();
}
function tile(c,o,p,s,t,fake=false){
 const x=p.x,y=p.y,w=p.w,f=o.flags,broken=f.includes('B'),moving=!!(o.dx||o.dy),falling=broken&&s.cracks[o.i]>=0;
 if(moving){
  const dx=o.dx,dy=o.dy;
  drawLine(c,[o.x+w*.5-dx,o.y-dy+24,o.x+w*.5+dx,o.y+dy+24],'#64e6df88',3.25);
  for(let q of [-1,1])oval(c,o.x+w*.5+dx*q,o.y+24+dy*q,4.85,4.85,mint,'#164355',1.6);
 }
 if(!fake&&!active(s,o.i)){
  const left=LIMITS.returnAt-(s.tick-s.cracks[o.i]);
  c.save();c.globalAlpha=.21+clamp((46-left)/46,0,.514);
  c.setLineDash([8,8]);rect(c,x,y,w,14,3,null,cream,2);c.restore();return;
 }
 tx(c,x+(falling?1.721*sin(t*86):0),y);
 const amount=broken||moving?0:1;
 if(amount){
  shape(c,'M 9 6 L'+(w-11)+' 8 L'+(w-30)+' 65 L'+(w-44)+' 62 L'+(w*.67)+' 104 L'+(w*.34)+' 85 L26 73Z',grad(c,15,101,['#18333e','#17223d','#12203800']));
  for(let j=0;j<7;j++){
   const a=(j+.8)*w/8;
   poly(c,[a,15,a+w/6,15,a+18,51+hash(o.i*9+j)*53,a+6,48],'#10203392');
  }
  for(let k of [19,w-19]){rect(c,k-6,10,13.7,34,1,'#622533','#251f33',1.89);rect(c,k-5,20,11,6,2,gold)}
  rect(c,4,20,w-8,8,2,'#9d3a27','#35233c',1.5);
  if(o.i%2===0||fake)lamp(c,w-26,42,.874,t,22);
  lamp(c,24,35,.637,t,20);
 }
 let top=broken?'#ffae52':moving?'#61e1e3':'#eeb057';
 rect(c,-2,0,w+4,20,5,broken?'#723033':moving?'#134e69':'#293944','#122039',2.1);
 let chunks=Math.max(3,Math.round(w/(broken?33:20)));
 for(let j=0;j<chunks;j++){
  const d=w/chunks;
  rect(c,j*d+1.44,1,d-2.41,13.62,2,broken?j%2?'#cc5737':'#e56e3c':moving?'#247d89':j%2?'#487177':'#456371','#243644',1.1);
  drawLine(c,[j*d+2,10,j*d+d-2,10],moving?'#38a6a0':broken?'#94402f':'#22394b',2.031);
  if(broken)drawLine(c,[j*d+7,1,j*d+14,6,j*d+10,9,j*d+16,14],'#6d292e',1.68);
  else oval(c,j*d+d*.5,10,1.93,1.93,top);
 }
 rect(c,-2.5,-2,w+5,5,2.51,top,'#412736',.886);rect(c,0,-1,w,1.8,.73,bright);
 if(moving||broken){
  const pos=w*.5;
  poly(c,[pos-21,17,pos+21,17,pos+14,30,pos-14,30],'#143247',top,1.56);
  if(broken)drawLine(c,[pos+3,18.5,pos-.8,22,pos+1.8,23.7,pos-3.9,28.3],top,1.9);
  else glyph(c,o.dx?'↔':'↕',pos,23.4,13,top);
  if(falling){const r=1-(s.tick-s.cracks[o.i])/LIMITS.breakAt;rect(c,0,-4,w*r,3,1,rouge)}
 }
 c.restore();
}
function goal(c,m,t,lit){
 tx(c,m.end,m.tiles.at(-1).y);
 if(lit)glow(c,0,-64,92,'#fdec8a',.71);
 for(let q of [-1,1]){
  const x=q*44;rect(c,x-5,-112,10,112,2,'#aa3830','#48263a',2.11);
  rect(c,x-6.5,-20,13,20,1.46,'#29354a',gold,1);lamp(c,x+q*11,-88,.89,t,22);
 }
 rect(c,-59,-108,118,13,1,'#7b2a36','#512639',2.6);
 shape(c,'M-78 -121 Q-42 -104 0 -139 Q42 -104 78 -121 L56 -102 H-56Z','#21384a','#462334',2.187);
 shape(c,'M -78 -122 Q-52 -111 0 -137 Q52 -111 78 -122',null,'#ffe395',2.585);
 rect(c,-19,-116,38,28,3,lit?'#137675':'#b13435',cream,1.773);
 rect(c,-12,-110,24,16,1.65,null,cream,1.85);
 drawLine(c,[-11,-109,0,-101,11,-109],cream,1.72);
 drawLine(c,[-11,-95,-4,-102],cream,1.44);
 drawLine(c,[11,-95,4,-102],cream,1.44);
 if(lit){
  for(let j=0;j<9;j++)star(c,-27+hash(j*817)*54,-5-(hash(j)*67+t*18)%84,2+hash(j)*3,cream);
 }else{
  for(let q=-1;q<2;q++){
   const active=!!(m.gateMask&(1<<(q+1)));
   star(c,q*19,-65,8.662,active?gold:'#623f4e',4,.55);
  }
 }
 c.restore();
}
function stamp(c,x,y,z,t,blue=false){
 const l=blue?mint:gold;
 tx(c,x,y+2.51*sin(t*3.716+x),0,z);
 glow(c,0,0,33,l,.572);
 if(blue){
  shape(c,'M-12 -3 Q-4 -7 1 -22 Q0 -14 11 -8 Q19 3 1 14 Q-16 10 -12 -3Z','#0aa8a7',mint,1.818);
  poly(c,[3,-11,-7,2,-1,2,-5,11,9,-3,3,-3],bright);
 }else{
  poly(c,[-3,9,-9,23,-4,21,0,25,5,19,9,22,4,9],rouge);
  oval(c,0,0,13.571,13.571,'#c66229','#622932',1.893);
  oval(c,0,0,11.758,11.758,'#feab3d','#ffed94',2.83);
  star(c,0,0,8.62,cream,4,.47);oval(c,0,0,2.57,2.57,'#df7329');
 }
 star(c,-12+sin(t*4)*2,-11,4.81,bright);c.restore();
}
function cutter(c,x,y,t){
 tx(c,x,y,t*3.93);glow(c,0,0,43,'#fa3424',.484);
 for(let k=0;k<9;k++){
  poly(c,[-6,-11,2,-25,7,-11],'#f3473b','#ffe5bf',1.66);c.rotate(T/9)
 }
 oval(c,0,0,15,15,'#952d3f','#411d34',1.983);oval(c,0,0,9.5,9.5,'#ef4136','#ffb666',1.71);
 star(c,0,0,7,cream);c.restore();
}
export function landscape(c,S){
 const {time:t,view,scene,g:s}=S;
 if(scene==='title'){
  tree(c,1107,427,1.31,t,-1);tree(c,609,487,.626,t,1);
  tile(c,{flags:'',i:0},{x:565,y:487,w:523},s,t,true);
  pennant(c,979,486,true,t,1.66);
  return;
 }
 tx(c,-view,0);
 const m=s.map;
 for(const o of m.tiles){
  if(o.x+o.w+112<view||o.x-112>view+W)continue;
  const p=at(o,s.tick);
  if(o.i===0)tree(c,7,p.y,.814,t,1);
  if(o.i===m.post)pennant(c,p.x+34,p.y,!!s.checkpoint,t,.819);
  tile(c,o,p,s,t);
 }
 if(m.end<view+W+100)goal(c,{...m,gateMask:s.seals},t,s.seals===7);
 for(const a of m.traps){
  let p=at(m.tiles[a.tile],s.tick);
  for(let j=0;j<3;j++){
   let x=p.x+a.x+j*a.w/3;
   poly(c,[x,p.y,x+7,p.y-22,x+15,p.y],rouge,'#ffe0bf',1.435);
   poly(c,[x,p.y,x+7,p.y-22,x+9,p.y],'#ff9450');
  }
 }
 for(const a of m.seals)if(!(a.bit&s.seals)){
  let p=at(m.tiles[a.tile],s.tick);
  if(active(s,a.tile))stamp(c,p.x+a.x,p.y+a.y,1,t)
 }
 for(const a of m.crystals)if(!(s.used&a.bit))stamp(c,a.x,a.y,1.129,t,true);
 for(const a of m.wheels){let p=wheel(a,s.tick);drawLine(c,[p.x,a.y-a.amp,p.x,a.y+a.amp],'#ff685c66',2.34);cutter(c,p.x,p.y,t)}
 c.restore();
}

export function actor(c,S){
 const {time:t,view,scene,g:s}=S;
 if(scene==='title'){
  const x=767+sin(t*.764)*7,y=413+9*sin(t*2);
  shape(c,'M '+(x+21)+' '+(y-71)+' Q 887 273 909 135',null,'#ffe69f',1.825);
  kite(c,913,127,1.566,t,.421);glow(c,x,y+32,110,'#ff7721',.184);
  oval(c,754,478,99,8.9,'#07102771');
  fox(c,x,y,3.743,t,179,1,true,false,false,false);
  return;
 }
 if(s.respawn)return;
 tx(c,-view,0);
 if(s.floor>=0)oval(c,s.x,s.y-1,17,3.38,'#2d203d6e');
 for(let j=0;j<S.trail.length;j++){
  const p=S.trail[j],u=p.life/.22;if(u<=0)continue;
  c.globalAlpha=clamp(u,0,1)*.316;fox(c,p.x,p.y,1.019,t,277,p.facing,true,false,true)
 }
 c.globalAlpha=1;
 if(s.dash){
  drawLine(c,[s.x-s.facing*129,s.y-26,s.x,s.y-26],'#88fff294',12);
  drawLine(c,[s.x-s.facing*108,s.y-14,s.x,s.y-14],'#fff7baec',2.1);
  kite(c,s.x-s.facing*44,s.y-59,.546,t,.7*s.facing)
 }
 fox(c,s.x,s.y,1.053,t,s.vx,s.facing,s.floor<0,s.vy>0,!!s.dash,s.mode==='won');
 if(s.ready&&s.floor<0)star(c,s.x-s.facing*23,s.y-42,5.48,mint);
 c.restore();
}
export function effects(c,S){
 const {time:t,view,scene,g:s}=S;
 for(let j=0;j<28;j++){
  const x=(W*8+hash(j+314)*W-t*(12+29*hash(27*j))-view*.423)%W;
  const y=(hash(j+726)*H+t*22+sin(t*1.49+j)*8)%H;
  tx(c,x,y,t*1.57+j,.417+.652*hash(j*25));
  oval(c,0,0,4.437,1.931,j%2?'#ffe5a695':'#f9854fed');c.restore()
 }
 if(scene==='title'){
  for(let j=0;j<14;j++)star(c,609+hash(341*j)*249,255+hash(487*j)*215,2.61+1.81*cos(t*3.08+j),cream);
  return;
 }
 for(const p of S.fx){
  const r=Math.min(1,Math.max(0,p.life/p.total));
  c.globalAlpha=r;
  tx(c,p.x-view,p.y,p.turn*t,r*p.size);
  if(p.kind==='dust')oval(c,0,0,3.14,2.57,p.col);
  else if(p.kind==='leaf')poly(c,[-4,-3,5,-2,2,5,-5,4],p.col);
  else star(c,0,0,4.64,p.col,4,.412);
  c.restore();
 }
 c.globalAlpha=1;
 if(s.respawn){
  c.fillStyle='#a92035'+Math.max(0,Math.round(53*(s.respawn/LIMITS.revive)**2)).toString(16).padStart(2,'0');
  c.fillRect(0,0,W,H)
 }
}
