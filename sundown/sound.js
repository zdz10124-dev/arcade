'use strict';
// Web tracks load by scene. The same scheduling graph
// is used for real-time and for 60 Hz replays. No timer feeds back into gameplay.
const Snd=(()=>{
 const cue={"focus": [0.105, 0.3605], "mark": [0.5705, 0.123771], "click": [0.799271, 0.215146], "empty": [1.119417, 0.330167], "shot": [1.554583, 0.912729], "crit": [2.572312, 0.322833], "armor": [3.000146, 0.313521], "boom": [3.418667, 1.832271], "ouch": [5.355937, 0.554562], "reload": [6.0155, 0.507167], "upgrade": [6.627667, 1.846479], "train": [8.579146, 2.829646], "warn": [11.513792, 0.287], "win": [11.905792, 1.05], "miss": [13.060792, 0.342667], "shield": [13.508458, 0.680833], "card": [14.294292, 0.330188], "coin": [14.729479, 0.269833], "perfect": [15.104313, 0.960271], "m0": [0.105, 13.326], "m1": [13.536, 40.004], "m2": [53.645, 39.999], "m3": [93.749, 22.888], "m4": [116.742, 6.86], "m5": [123.707, 4.334646], "m6": [128.146646, 39.986], "m7": [168.237646, 37.243], "m8": [205.585646, 29.091]};
 const gains={shield:.50,card:.44,coin:.385,perfect:.58,focus:.23,mark:.49,empty:.31,shot:.71,crit:.46,armor:.42,boom:.87,ouch:.58,reload:.285,upgrade:.52,train:.29,warn:.44,win:.59,miss:.24,click:.24};
 const spacing={shield:.105,card:.092,coin:.095,perfect:.19,focus:.1,mark:.024,empty:.19,shot:.022,crit:.07,armor:.089,boom:.124,ouch:.082,reload:.16,upgrade:.21,train:1,warn:.32,win:.45,miss:.095,click:.039};
 const rates={shield:[1,.94,1.05,.87,1.08,.965],card:[1,.92,1.035,1.07,.96,1.01],coin:[1,1.02,.95,1.075,.99,1.03],shot:[1,.947,1.028,.971,1.06,.906],mark:[.91,.972,1.039,1.112,1.19,1.274],crit:[1,1.083,.964,1.035,.903,.895],armor:[.93,1.088,1,.94,1.13,1.08]};
 const defaults=[.72,.88],hz=48000;
 let ctx,live,want=0,waiting=[],muted=false,paused=false,vol=defaults.slice(),bank;
 const clamp=v=>Number.isFinite(v)?Math.min(1,Math.max(0,v)):0;
 const musicBank=new Map();
 function decode(key){
  return fetch('music/'+key+'.mp3').then(r=>{if(!r.ok)throw Error('音频');return r.arrayBuffer()}).then(b=>new OfflineAudioContext(2,1,hz).decodeAudioData(b))
 }
 const ready=typeof OfflineAudioContext==='function'?decode('fx').then(b=>{bank=[b];attach();return bank}).catch(()=>null):null;
 function prepare(id){
  if(!musicBank.has(id))musicBank.set(id,decode(id).catch(()=>{musicBank.delete(id);return null}));
  return musicBank.get(id)
 }
 function graph(ac,volume,offline=false){
  const gain=(n,dest)=>{let g=ac.createGain();g.gain.value=n;g.connect(dest);return g};
  const mix=ac.createWaveShaper(),curve=new Float32Array(8193);
  for(let i=0;i<curve.length;i++)curve[i]=.944*Math.tanh(1.32*(i/4096-1));
  mix.curve=curve;mix.connect(ac.destination);
  const sum=gain(1,mix),music=gain(volume[0],sum),sfx=gain(volume[1],sum),duck=gain(1,music);
  // Bake the mono Foley stem in fixed event order. This keeps offline
  // mixing linear in the number of fired samples, with integer phase and
  // accumulation, even when the browser reorders simultaneous inputs.
  const stem=offline?new Int32Array(ac.length):null;
  function stamp(t,from,len,rate,level){
   const data=bank[0].getChannelData(0),start=Math.round(from*hz);
   const advance=Math.round(65536*rate),stop=Math.round(len*hz)*65536;
   let j=Math.round(t*hz);
   for(let phase=0;phase<stop&&j<stem.length;phase+=advance){
    const k=start+Math.floor(phase/65536);
    const sample=data[k]+(data[k+1]-data[k])*((phase&65535)/65536);
    stem[j++]+=Math.round(sample*level*4194304)
   }
  }
  // Keep music crossfades in a balanced tree with at most two inputs per node.
  const sums=new Map();
  function inputSlot(root,start,end){
   if(!offline)return root;
   if(!sums.has(root))sums.set(root,[]);
   const list=sums.get(root);
   let slot=list.find(q=>q.free<=start);
   if(!slot){slot={input:ac.createGain()};list.push(slot)}
   slot.free=end+.01;
   return slot.input
  }
  function wire(){
   const mono=ac.createBuffer(1,stem.length,hz),dst=mono.getChannelData(0);
   for(let i=0;i<stem.length;i++)dst[i]=stem[i]/4194304;
   const s=ac.createBufferSource();s.buffer=mono;s.connect(sfx);s.start(0);
   for(let [dest,slots] of sums){
    let nodes=slots.map(q=>q.input);
    while(nodes.length>1){
     let next=[];
     for(let i=0;i<nodes.length;i+=2){
      if(!nodes[i+1]){next.push(nodes[i]);continue}
      const mix=ac.createGain();nodes[i].connect(mix);nodes[i+1].connect(mix);next.push(mix)
     }
     nodes=next
    }
    nodes[0].connect(dest)
   }
  }
  let track=null,sceneNo=-1,last={},fxNum=0;
  function source(i,dest,rate=1){
   const s=ac.createBufferSource();
   s.buffer=bank[i];s.playbackRate.value=rate;s.connect(dest);return s;
  }
  let desired=-1;
  function scene(id,t){
   desired=id;
   if(sceneNo===id||!cue['m'+id])return;
   prepare(id).then(buffer=>{
    if(!buffer||desired!==id||sceneNo===id)return;
    bank[1]=buffer;launch(id,ac.currentTime)
   })
  }
  function launch(id,t){
   if(sceneNo===id||!cue['m'+id])return;
   if(track){
    const {bus,s,at,level,duration}=track;
    const v=level*Math.min(1,Math.max(0,(t-at)/duration));
    bus.gain.cancelScheduledValues(t);bus.gain.setValueAtTime(v,t);
    bus.gain.linearRampToValueAtTime(0,t+.235);s.stop(t+.25);
   }
   sceneNo=id;
   let [from,len]=cue['m'+id],bus=gain(0,inputSlot(duck,t,Infinity)),s=source(1,bus);
   const duration=id===3||id===4||id===8?.037:.15,level=[.32,.36,.36,.39,.46,.385,.456,.394,.418][id];
   from=.08;
   if(id<4||id>=6){s.loop=true;s.loopStart=from;s.loopEnd=from+len;s.start(t,from)}
   else s.start(t,from,len);
   bus.gain.setValueAtTime(0,t);bus.gain.linearRampToValueAtTime(level,t+duration);
   track={bus,s,at:t,level,duration};
  }
  function event(id,n,t){
   if(!Object.hasOwn(gains,id))return;
   let prev=last[id]??-10,dt=t-prev;
   // Every mark gives the hammer its own brief travel even if one pointer
   // event swept across multiple targets. Consecutive explosions share a tail.
   if(dt<spacing[id]){
    if(id==='mark'||id==='shot'){t=prev+spacing[id];dt=0}
    else return
   }
   last[id]=t;
   if(id==='focus'||id==='boom'||id==='ouch'){
    let a=duck.gain;a.cancelScheduledValues(t);a.setTargetAtTime(id==='focus'?.68:.61,t,.04);a.setTargetAtTime(1,t+(id==='focus'?.34:.18),.153);
   }
   const [from,len]=cue[id],idx=Math.min(5,Math.max(0,n|0));
   const rate=rates[id]?.[idx]??(id==='reload'||id==='focus'?[1,.962,1.04][fxNum++%3]:1);
   const level=gains[id]*(dt<.19?(id==='shot'?.88:.85):1);
   if(offline){stamp(t,from,len,rate,level);return}
   const s=source(0,gain(level,sfx),rate);s.start(t,from,len);
  }
  function adjust(m,e,quiet){
   const t=ac.currentTime;
   sum.gain.setTargetAtTime(quiet?0:1,t,.009);
   music.gain.setTargetAtTime(m,t,.025);sfx.gain.setTargetAtTime(e,t,.025);
  }
  return {scene,event,adjust,wire};
 }
 function attach(){
  if(!ctx||!bank||live)return;
  live=graph(ctx,vol);live.adjust(...vol,muted);
  live.scene(want,ctx.currentTime);
  for(const [id,n,at] of waiting)if(ctx.currentTime-at<.215)live.event(id,n,ctx.currentTime);
  waiting=[];
 }
 function start(){
  if(!muted&&typeof OfflineAudioContext==="function")prepare(want);
  try{
   if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});attach()}
   if(!paused&&ctx.state!=='running')ctx.resume().catch(()=>{});
  }catch{}
 }
 function play(id,n=0){
  if(!ctx||paused)return;
  if(live)live.event(id,n,ctx.currentTime);
  else if(waiting.length<12)waiting.push([id,n,ctx.currentTime])
 }
 function scene(i){want=i;live?.scene(i,ctx.currentTime)}
 function pause(b){paused=!!b;if(ctx)(paused?ctx.suspend():ctx.resume()).catch(()=>{})}
 function levels(m,e){vol=[clamp(m),clamp(e)];live?.adjust(...vol,muted)}
 function mute(b){muted=!!b;live?.adjust(...vol,muted)}
 return {start,play,scene,pause,mute,levels};
})();
