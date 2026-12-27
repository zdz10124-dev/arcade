'use strict';
const film=new URLSearchParams(location.search).has('film'), keyStore='caravan.13.v1'
const art={},limit=x=>Math.min(1,Math.max(0,x)),ease=x=>x*x*(3-2*x)
let best={normal:0,hard:0},g=null, f=0, panel='', confirmId='', before='', effects=[], hoverId='', buttons=[], rollAt=-80, flipped=-80, flippedId=-1, pointer={x:-300,y:-300}, drag=null, held=null, toast=null, journey=null,showAt=0,block=0, last='',lastEvent=0, audioCtx=null, muted=false, noise, recent=null,replay=null,tape=null,queue=[], serial=0,finished=0;
window.FestivalMusic?.bindMuted(()=>muted)
function hit(id,x,y,w,h){buttons.push({id,x,y,w,h});if(inside(x,y,w,h)){hoverId=id;return true}return false}
function wake(){
 if(!audioCtx)try{
  audioCtx=new AudioContext()
  noise=audioCtx.createBuffer(1,24000,audioCtx.sampleRate)
  let d=noise.getChannelData(0),s=8821
  for(let i=0;i<d.length;i++){s=(Math.imul(1664525,s)+1013904223)>>>0;d[i]=s/2147483648-1}
 }catch{}
 if(audioCtx?.state==='suspended')audioCtx.resume?.().catch(()=>{})
}
function snd(name){
 if(muted||!audioCtx)return
 const A=audioCtx,now=A.currentTime
 function layer(b,t,p,k,v,type='sine'){
  let start=now+b,amp=A.createGain(),n
  if(type==='grain'){
   n=A.createBufferSource();n.buffer=noise
   let filt=A.createBiquadFilter();filt.type='bandpass';filt.frequency.setValueAtTime(p,start);filt.frequency.exponentialRampToValueAtTime(k,start+t)
   n.connect(filt);filt.connect(amp)
  }else{
   n=A.createOscillator();n.type=type;n.frequency.setValueAtTime(p,start);n.frequency.exponentialRampToValueAtTime(k,start+t);n.connect(amp)
  }
  amp.gain.setValueAtTime(.0001,start);amp.gain.linearRampToValueAtTime(v,start+.003);amp.gain.exponentialRampToValueAtTime(.0001,start+t)
  amp.connect(A.destination);n.start(start);n.stop(start+t+.005)
 }
 function wood(b=0,s=1){layer(b,.064,375*s,164*s,.14);layer(b,.082,1680*s,440*s,.32,'grain');layer(b,.046,1780*s,910*s,.027)}
 function bell(b,s=1){for(let [k,v] of [[1,.067],[2.27,.035],[3.41,.021],[4.4,.015]])layer(b,.68/k,913*s*k,897*s*k,v)}
 switch(name){
 case 'roll': for(let i=0;i<11;i++)wood(i*.023+i*i*.00165,.64+(i*7%5)*.18);layer(0,.31,1400,270,.17,'grain');break
 case 'trade':wood();bell(.04,1.54);bell(.11,1.45);break
 case 'walk':for(let i=0;i<5;i++){wood(i*.142,.48);layer(.018+i*.142,.21,533,163,.41,'grain')}bell(.18,.88);bell(.58,1.08);break
 case 'water':layer(0,.43,1680,4200,.22,'grain');for(let i=0;i<4;i++)layer(.05+i*.069,.084,388+i*101,729+i*171,.081);break
 case 'double':bell(.11);bell(.23,1.5);break
 case 'deny':layer(0,.14,127,64,.11,'triangle');layer(.035,.17,437,180,.23,'grain');break
 case 'win':layer(0,.48,137,49,.28);bell(.04,.7);bell(.3,1.2);bell(.58,1.3);layer(.02,.39,320,2700,.31,'grain');break
 default:wood(0,name==='flip'?1.52:1)
 }
}
function puff(x,y,col=gold,txt='',n=11){
 if(txt)effects.push({x,y,t:f,life:53,label:txt,col,dx:0,dy:-67})
 for(let i=0;i<n;i++)effects.push({x,y,t:f,life:28+i%6,col:i%3?col:paper,r:3+i%5,dx:99*sin(i*2.576),dy:73*cos(i*4.98)})
}
function note(s,d=106){toast={s,until:f+d}}
function ended(){return g&&(g.mode==='lost'||g.mode==='won')&&f>=showAt}
function reset(){
 panel=before=confirmId='';effects=[];held=journey=drag=toast=null;rollAt=0;block=0;flipped=-50;showAt=0;pointer={x:-300,y:-300};finished=0
}
function start(hard=false,seed=serial++,watch=false){
 if(!watch)saveTape()
 reset();f=0;g=makeGame(seed,hard,watch?replay.r.v:RULE_VERSION);rollAt=f;block=f+26
 snd('roll')
 if(!watch){
  tape={v:RULE_VERSION,seed,hard,events:[],frames:1,origin:f};replay=null
 }
}
function leave(){
 if(!replay)saveTape()
 reset();tape=replay=g=null;buttons=[];snd('tap')
}
function saveTape(){
 if(film||replay||!g||!tape||tape.frames<1)return
 recent=JSON.parse(JSON.stringify(tape))
 try{localStorage.setItem(keyStore,JSON.stringify(recent))}catch{}
}
function use(id,force=false){
 if(id==='audio'){muted=!muted;window.FestivalMusic?.setMuted(muted);snd('tap');return}
 if(id==='back'){
  panel=panel==='manual'?before:panel==='ask'?before:''
  before='';snd('tap');return
 }
 if(id==='manual'){before=panel;panel='manual';snd('tap');return}
 if(id==='watch'){
  if(g)saveTape()
  if(recent){
   let r=recent;replay={r,i:0,origin:0};tape=null;start(r.hard,r.seed,true)
  }else snd('deny')
  return
 }
 if(id==='next'){start(!g.hard&&g.mode==='won'||g.hard);return}
 if(!g){if(id==='start'||id==='hard')start(id==='hard');return}
 if(id==='pause'){panel=panel?'':'pause';held=drag=null;snd('tap');return}
 if(id==='yes'&&panel==='ask'){
  panel=before='';use(confirmId,true);return
 }
 if(!force&&(id==='restart'||id==='menu'&&!ended()||id==='camp'&&g.dice.some(Boolean)&&g.mode==='play'&&f>=block)){
  before=panel;confirmId=id;panel='ask';snd('tap');return
 }
 if(id==='menu'){leave();return}
 if(id==='restart'){start(g.hard,g.seed);return}
 if(panel||f<block||ended())return
 if(g.mode!=='play'){
  if(id?.startsWith('o')&&f>=showAt+12){
   let s=offer(g,+id[1]);if(s){snd('double');puff(731,462,gold,s);toast=null;block=f+7}else snd('deny')
  }
  return
 }
 if(id?.startsWith('perk')){note(talents[+id.slice(4)][1]);return}
 if(id?.startsWith('d')){
  let i=+id[1]
  if(g.dice[i]){g.sel=i;snd('tap');toast=null}return
 }
 if(!['a','b','camp','water','sell','buy','flip'].includes(id))return
 let why=check(g,id)
 if(why){note(why);snd('deny');return}
 let prev={pending:g.nextFlip,gold:g.gold,water:g.water,silk:g.silk,loc:g.pos,lane:g.lane,sel:g.sel}
 let outcome=consume(g,id)
 toast=null
 block=f+7
 if(id==='flip'){
  snd('flip');flipped=f;flippedId=g.sel;block=f+12
 }else if(id==='camp'){
  if(g.mode==='lost'){snd('deny');showAt=f+6;block=showAt+22}
  else{snd('roll');rollAt=f;block=f+24;if(prev.pending)note('昨夜奖励到账，今夜可翻面 '+g.flip+' 次。',95)}
 }else{
  let trip=id==='a'||id==='b'
  if(trip){
   snd('walk');journey={start:f,from:prev.lane};block=f+58;showAt=block+8
   if(g.mode!=='play')block=showAt+14
  }else snd(id==='water'?'water':'trade')
  for(let [code,name,x,col] of [['silk',' 丝',1150,paper],['gold',' 金',710,gold],['water',' 水',956,jade]]){
   let d=g[code]-prev[code];if(!d)continue
   puff(x,174,d>0?col:'#ffb587',(d>0?'+':'')+d+name)
  }
  if(outcome==='双响'){snd('double');puff(263,566,gold,'连响 · 骰 +1');note('两枚同点，送一枚骰！每夜一次。',95)}
  else puff(89+129*prev.sel,754,jade,'',8)
 }
}
function at(m){
 for(let i=buttons.length-1;i>=0;i--){let b=buttons[i];if(inside(b.x,b.y,b.w,b.h,m))return b.id}
 return ''
}
function act(a){
 const [type,x,y]=a
 if(type==='down'){
  if(x==='KeyM'){use('audio');return}
  if(x==='Escape'||x==='KeyP'){if(panel)use('back');else if(g&&!ended())use('pause');else if(ended())leave();return}
  if(panel){if(x==='Enter'||x==='Space')use(panel==='ask'?'yes':'back');return}
  if(!g){if(x==='Enter'||x==='Space')use('start');if(x==='KeyH')use('manual');if(x==='KeyR')use('watch');return}
  if(ended()){if(f-showAt<(g.mode==='won'?114:36))return;if(x==='Enter')use('next');if(x==='KeyR')use('watch');return}
  if(g.mode!=='play'){
   if(/^Digit[123]$/.test(x))use('o'+(+x.slice(-1)-1))
   if(x==='Enter')use('o0')
   return
  }
  if(/^Digit[1234]$/.test(x))use('d'+(+x.slice(-1)-1))
  let id={ArrowUp:'a',ArrowDown:'b',KeyQ:'water',KeyW:'buy',KeyE:'sell',KeyF:'flip',Space:'camp',KeyH:'manual'}[x]
  if(id)use(id)
  return
 }
 if(type==='up')return
 pointer={x,y}
 if(type==='press'){
  held={x,y,id:at(pointer)}
  if(held.id.startsWith('d')){if(f<block)held.id='';else use(held.id)}
 }
 if(type==='move'&&held&&held.id.startsWith('d')&&abs(x-held.x)+abs(y-held.y)>13)drag={i:+held.id[1]}
 if(type==='release'){
  let b=held,id=at(pointer);held=null
  let d=drag||b?.id.startsWith('d');drag=null
  if(!b)return
  if(d&&!panel&&+b.id[1]===g?.sel&&['a','b','water','buy','sell','flip'].includes(id)){use(id);return}
  if(b.id===id&&!id.startsWith('d')&&id)use(id)
 }
}
let frameCount=0
function step(actions=[]){
 f++;frameCount++
 if(replay){
  if(actions.some(a=>a[0]==='press'||a[0]==='down'&&a[1]==='Escape')||f-replay.origin>replay.r.frames+255){leave();draw();return}
  while(replay.i<replay.r.events.length&&replay.r.events[replay.i][0]<=f-replay.origin){
   act(replay.r.events[replay.i++].slice(1))
  }
 }else for(let a of actions){
  if(g&&tape&&!ended()&&(a[0]!=='move'||held)&&!(a[0]==='down'&&a[1]==='KeyM')&&!(a[0]==='press'&&at({x:a[1],y:a[2]})==='audio'))
   tape.events.push([f-tape.origin,...a])
  act(a)
 }
 if(g&&tape&&!replay&&!finished){tape.frames=f-tape.origin;if(ended()){
   finished=f;saveTape()
   if(!film&&g.mode==='won'){
    let key=g.hard?'hard':'normal'
    best[key]=Math.max(best[key],g.score)
    try{localStorage.setItem(keyStore+'.records',JSON.stringify(best))}catch{}
   }
  }else if(tape.frames%120===0)saveTape()}
 if(g?.mode==='won'&&f===showAt)snd('win')
 effects=effects.filter(o=>f-o.t<o.life)
 draw()
}
function state(){return {frame:frameCount,local:f,screen:panel||g?.mode||'menu',ready:f>=block,replay:!!replay,muted,game:g?JSON.parse(JSON.stringify(g)):null,buttons:buttons.map(b=>[b.id,b.x,b.y]),hint:g?suggestion():''}}
let previous=0,acc=0
function raf(t){
 if(!previous)previous=t-17
 acc+=min(100,t-previous);previous=t
 if(acc>=1000/60){
  while(acc>=1000/60){step(queue);queue=[];acc-=1000/60}
 }
 requestAnimationFrame(raf)
}
function hand(e){
 let b=canvas.getBoundingClientRect()
 return [round((e.clientX-b.left)*1600/b.width),round((e.clientY-b.top)*900/b.height)]
}
function init(){
 c.imageSmoothingQuality='high'
 draw()
 if(film){wake();window.showcase={step,state,demo:DEMO};return}
 try{let r=JSON.parse(localStorage.getItem(keyStore));if((r?.v===1||r?.v===RULE_VERSION)&&Array.isArray(r.events)){recent=r;serial=r.seed+1}best=JSON.parse(localStorage.getItem(keyStore+'.records'))||best}catch{}
 canvas.addEventListener('pointerdown',e=>{wake();canvas.setPointerCapture(e.pointerId);queue.push(['press',...hand(e)])})
 canvas.addEventListener('pointermove',e=>{let a=['move',...hand(e)];if(queue.at(-1)?.[0]==='move')queue.pop();queue.push(a)})
 canvas.addEventListener('pointerup',e=>queue.push(['release',...hand(e)]))
 canvas.addEventListener('pointercancel',e=>queue.push(['release',-1,-1]))
 canvas.oncontextmenu=e=>e.preventDefault()
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  if(['ArrowDown','ArrowUp','Space','Enter'].includes(e.code))e.preventDefault()
  wake();queue.push(['down',e.code])
 })
 function blur(){if(g&&!panel&&!replay&&!ended()){step([['down','Escape']]);saveTape();queue=[]}}
 window.onblur=blur;document.onvisibilitychange=()=>{if(document.hidden)blur()}
 window.onpagehide=saveTape
 requestAnimationFrame(raf)
}
Promise.all(['title','map','pieces','gate'].map(name=>{let im=art[name]=new Image();im.src=name+'.webp';return im.decode()})).then(init)
