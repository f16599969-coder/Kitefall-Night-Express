// Short non-musical cues, generated in Web Audio only after input. No recordings.
let synth;
export function enable(){
 try{
  if(!synth)synth=new (window.AudioContext||window.webkitAudioContext)();
  if(synth.state==='suspended')synth.resume().catch(()=>{});
 }catch{}
}
const patches={
 rise:[239,561,.094,.065,'sine'],land:[132,65,.068,.065,'sine'],dash:[658,139,.13,.039,'triangle'],
 seal:[1511,1856,.162,.081,'sine'],charge:[863,1638,.132,.051,'sine'],post:[436,739,.18,.066,'triangle'],
 miss:[234,45,.27,.073,'triangle'],return:[333,479,.112,.055,'sine'],crumble:[168,55,.117,.043,'triangle'],
 win:[522,1372,.33,.055,'sine'],tap:[557,411,.049,.059,'sine']
};
export function cue(kind,off){
 if(off||!synth||synth.state!=='running'||!patches[kind])return;
 try{
  const [a,b,d,p,w]=patches[kind],t=synth.currentTime;
  const osc=synth.createOscillator(),v=synth.createGain();
  osc.type=w;osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+d);
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(p,t+.007);
  v.gain.exponentialRampToValueAtTime(.0001,t+d);
  osc.connect(v);v.connect(synth.destination);osc.start(t);osc.stop(t+d+.004);
 }catch{}
}
