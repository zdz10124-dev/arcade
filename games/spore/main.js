'use strict'
const params=new URLSearchParams(location.search),film=params.has('film'),dry=film||params.has('qa')||params.has('test'),storeKey='spore.20261227.run.v1'
let previous='menu',logged=null,current=null,queue=[],ctx,noiseBuffer,substate=0,activeFrame=0,acc=0,prevMs=0,pauseHold=0
function audioInit(){
 try{
  if(!ctx){
   ctx=new AudioContext()
   noiseBuffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   let a=noiseBuffer.getChannelData(0)
   for(let j=0;j<a.length;j++)a[j]=noise(760114+j)*2-1
  }
  if(!film&&ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{}
}
function sound(k){
 if(muted||!ctx)return
 let t=ctx.currentTime
 function wood(f,end,d,s=0,v=.104){
  let n=ctx.createOscillator(),g=ctx.createGain(),u=t+s;
  n.type='sine';n.frequency.setValueAtTime(f,u);n.frequency.exponentialRampToValueAtTime(end,u+d)
  g.gain.setValueAtTime(.001,u);g.gain.exponentialRampToValueAtTime(v,u+.006);g.gain.exponentialRampToValueAtTime(.0001,u+d)
  n.connect(g);g.connect(ctx.destination);n.start(u);n.stop(u+d+.001)
 }
 function rub(f,d,v=.14,s=0,q=.8){
  let n=ctx.createBufferSource(),g=ctx.createGain(),b=ctx.createBiquadFilter(),u=t+s;
  n.buffer=noiseBuffer;b.type='bandpass';b.Q.value=q;
  b.frequency.setValueAtTime(f,u);b.frequency.exponentialRampToValueAtTime(max(40,f*.22),u+d)
  g.gain.setValueAtTime(0,u);g.gain.linearRampToValueAtTime(v,u+min(.02,d*.15));g.gain.exponentialRampToValueAtTime(.0001,u+d)
  n.connect(b);b.connect(g);g.connect(ctx.destination);n.start(u);n.stop(u+d)
 }
 switch(k){
 case 'rescue':rub(430,1.42,.54);wood(193,47,.74,0,.25);rub(4500,.88,.41,.12);rub(1420,.54,.27,.35);break
 case 'tap':rub(3900,.09);wood(540,193,.12);break
 case 'start':rub(1260,.53,.38);rub(6700,.37,.22,.09);wood(219,101,.413);break
 case 'grain':wood(1240,683,.083,0,.049);rub(4200,.15,.12);break
 case 'call':wood(610,1520,.133,0,.06);rub(2850,.23,.19);wood(1170,1977,.12,.133,.045);break
 case 'hit':rub(5400,.42,.55);wood(283,43,.42,0,.21);rub(614,.34,.5,.116);break
 case 'snap':rub(5500,.092,.36);wood(280,84,.15,0,.125);break
 case 'thud':rub(730,.165,.25);wood(115,43,.25,0,.18);break
 case 'dig':for(let i=0;i<3;i++)rub(1850+i*1600,.29,.27,i*.135);break
 case 'break':rub(2100,.32,.36);rub(6290,.24,.33,.072);wood(476,163,.24);break
 case 'egg':wood(700,300,.097);wood(535,357,.14,.072);break
 case 'born':wood(441,848,.11);rub(3230,.2,.17);break
 case 'rain':rub(159,.96,1);rub(233,1.74,.66,.125);rub(8965,1.8,.26);break
 case 'win':case 'done':rub(5600,.6,.31);for(let i=0;i<(k==='win'?7:3);i++)wood(1370+i*180,3270,.24,i*.092,.025);break
 case 'roar':case 'warn':wood(133,41,.8,0,.27);rub(295,1,.76);rub(781,.33,.19,.26);break
 case 'no':rub(352,.22,.4);wood(166,109,.24)
 }
}
function clockStr(n){return [floor(n/3600),floor(n/60)%60].map(x=>String(x).padStart(2,'0')).join(':')}
function save(){
 if(!current||replay||dry)return
 try{logged=current;localStorage.setItem(storeKey,JSON.stringify(current))}catch{}
}
function fresh(hard=0){
 reset(hard);pauseHold=0;current={v:1,frames:0,events:[],hard}
 px=-500;py=-500;pressed='';sound('start')
}
function playlog(){
 if(!logged||!logged.frames)return
 reset(logged.hard);current=null;replay={i:0,p:0};sound('start')
}
function exit(){
 if(!replay)save()
 replay=false;current=null;mode='menu';screenT=0;S=null;fast=1
}
function order(id,x,y){
 if(id==='mute'){muted=!muted;if(!muted)sound('tap');return}
 if(id==='replay'){playlog();return}
 if(id==='leave'||id==='menu'){exit();return}
 if(id==='play'||id==='hard'||id==='again'){if(current)save();fresh(id==='hard'||id==='again'&&S.hard?1:0);return}
 if(current&&!replay)current.events.push([current.frames,id,x,y])
 if(id==='help'){previous=mode;mode='help';sound('tap');return}
 if(id==='back'){mode=mode==='help'?previous:'play';sound('tap');return}
 if(mode!=='play')return
 if(id==='pause'){mode='pause';sound('tap');save();return}
 if(id==='speed'){fast=fast%3+1;sound('tap');return}
 if(!S.phase){
  if(id==='map'&&y>=172&&y<461){
   let j=[2,3,4,5].sort((i,j)=>abs(N[i][0]-x)-abs(N[j][0]-x))[0];goFood(j)
  }else if(id==='start')goFood(2)
  else say('先点一颗野草莓。')
  return
 }
 if(id==='worker'||id==='guard')hatch(id==='guard'?1:0)
 if(id==='home')rally(800)
 if(id==='boost')cast()
 if(id==='rescue')rescue()
 if(id[0]==='b'&&id!=='boost'&&visible(+id.slice(1)))beginDig(+id.slice(1))
 if(id==='map'){
  if(y>220&&y<298&&(x<145||x>1455)){
   let n=x<145?6:7;if(!S.claimed[n]&&S.amb[n]!==3){raid(n);return}
  }
  let [target,dist]=close({x,y:y+18},S.insects)
  if(target&&dist<target.r+62){shoot(target);return}
  if(target&&dist<157&&y<408&&y>241&&!S.resin){shoot(target);return}
  if(y>=176&&y<=437&&(x<145||x>1455)){
   let n=x<145?6:7;if(!S.claimed[n]){raid(n);return}
  }
  if(y>220&&y<=400)for(let j of [2,3,4,5])if(abs(x-N[j][0])<86){goFood(j);return}
  if(y>=160&&y<447)rally(x)
  else if(y>452&&y<699&&abs(x-800)<165)rescue()
 }
}
function aim(x,y){return buttons.find(b=>abs(x-b.x)<b.w/2&&abs(y-b.y)<b.h/2)?.id||''}
function input([action,x,y]){
 if(action==='release'){pressed='';return}
 if(action==='move'){px=x;py=y;onKey=aim(x,y);return}
 if(action==='press'){
  pressed=aim(x,y);px=x;py=y
  if(replay){if(pressed==='leave')exit();return}
  order(pressed||'map',x,y);return
 }
 if(action!=='down')return
 if(x==='KeyM'){order('mute');return}
 if(replay){if(x==='Escape'||x==='Enter')exit();return}
 if(mode==='menu'){
  if(x==='Enter'||x==='Space')order('play')
  if(x==='KeyH')order('help')
 }else if(mode==='play'){
  let id={KeyP:'pause',Escape:'pause',KeyW:'guard',KeyQ:'worker',KeyE:'boost',KeyR:'home',KeyH:'help',KeyF:'rescue',Tab:'speed',Space:S.phase?'pause':'start',Digit1:'b8',Digit2:'b9',Digit3:'b12',Digit4:'b13'}[x]
  if(id)order(id)
 }else if(mode==='pause'||mode==='help'){
  if(['Space','KeyP','Escape','Enter','KeyH'].includes(x))order('back')
 }else if(screenT>19){
  if(x==='Enter')order('again')
  if(x==='Escape')order('menu')
 }
}
function frame(actions){
 for(let e of actions)input(e)
 if(replay){
  if(replay.i>=logged.frames)return
  while(replay.p<logged.events.length&&logged.events[replay.p][0]===replay.i)order(...logged.events[replay.p++].slice(1))
  replay.i++
 }
 screenT++;
 if(mode==='play')for(let j=0;j<fast;j++)sim()
 if(mode==='play')pauseHold=0;
 if(current&&!replay&&(!(mode==='pause'||mode==='help')||pauseHold++<90)&&(mode==='play'||mode==='pause'||mode==='help'||screenT<150)){
  current.frames++
  if(current.frames%150===0||S.finished&&(screenT===0||screenT===149)||pauseHold===90)save()
 }
}
function state(){
 let a={mode,fast,muted,replay:!!replay,frame:activeFrame,buttons:buttons.map(b=>[b.id,b.x,b.y])}
 if(!S)return a
 return {...a,t:S.t,phase:S.phase,time:S.time,day:S.day,night:S.daily>=1890,hp:S.hp,food:S.food,workers:S.work.length,army:S.army.length,seeds:S.seeds,amb:S.amb,eggs:S.egg.length,build:S.built,dig:S.dig,progress:S.progress,focus:S.focus,boost:S.boost,resin:S.resin,rescue:S.flared,up:S.up,kills:S.kills,loss:S.loss,boss:S.boss,harvest:S.harvest,foes:S.insects.map(e=>[e.j,e.x,e.y,e.hp]),status:mode==='play'?advice():mode}
}
function mainLoop(now){
 if(film)return
 acc+=min(150,max(0,now-prevMs))*60;prevMs=now
 let drawn=false;
 while(acc>=1000){frame(queue);queue=[];acc-=1000;drawn=true;activeFrame++}
 if(drawn)draw()
 requestAnimationFrame(mainLoop)
}
function events(){
 function add(t,e){
  let r=canvas.getBoundingClientRect();queue.push([t,round((e.clientX-r.left)*W/r.width),round((e.clientY-r.top)*H/r.height)])
 }
 canvas.onpointerdown=e=>{e.preventDefault();if(e.button!==0)return;audioInit();canvas.setPointerCapture(e.pointerId);add('press',e)}
 canvas.onpointermove=e=>{if(queue.at(-1)?.[0]==='move')queue.pop();add('move',e)}
 canvas.onpointerup=e=>add('release',e)
 canvas.onpointercancel=e=>add('release',e)
 canvas.oncontextmenu=e=>e.preventDefault()
 window.onkeydown=e=>{if(e.altKey||e.ctrlKey||e.metaKey)return;if(e.repeat)return;if(e.code==='Tab'||e.code==='Space')e.preventDefault();audioInit();queue.push(['down',e.code])}
 window.onkeyup=e=>queue.push(['up',e.code])
 function blur(){
  if(!replay&&mode==='play'){order('pause');draw()}
  queue=[];save()
 }
 window.addEventListener('blur',blur);window.addEventListener('pagehide',blur);document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
}
async function boot(){
 for(let key of ['march','grove']){let im=new Image;im.src=key+'.webp';I[key]=im;await im.decode()}
 if(!dry){try{let r=JSON.parse(localStorage.getItem(storeKey));if(r?.v===1&&r.frames&&Array.isArray(r.events))logged=r}catch{}}
 window.FestivalMusic?.bindMuted(()=>muted)
 document.getElementById('load').remove()
 cacheAnts();earth();draw()
 if(film){audioInit();window.showcase={step(a=[]){frame(a);activeFrame++;draw()},state,demo:demo()}}
 else{events();prevMs=performance.now();requestAnimationFrame(mainLoop)}
 if(params.has('qa'))window.probe={state}
}
boot().catch(e=>console.error(e.stack))
function demo(){
 let a=[]
 function tap(sec,x,y){
  let f=round(sec*60);a.push([f-7,'move',x,y],[f,'press',x,y],[f+5,'release',x,y])
 }
 tap(2,310,541);tap(3.56,547,334);tap(5,1206,44)
 tap(8.7,528,849);tap(8.22,1108,841);tap(10.6,461,545);tap(13,518,848)
 tap(13.8,71,324);tap(15.3,126,385);tap(16.9,485,838);tap(18.3,1146,539)
 tap(20.4,789,845);tap(23.3,295,379);tap(25.5,487,846);tap(26.8,1112,840)
 tap(29,1447,612);tap(30.6,512,844);tap(32.5,1388,358);tap(33.4,1528,348)
 tap(35.2,1475,377);tap(36.2,192,846);tap(38.4,1032,713);tap(40,509,846)
 tap(41,810,844);tap(42.6,508,846);tap(43.5,1121,840);tap(45,513,844)
 tap(45.41,1352,363);tap(48.5,550,712);tap(51.4,1038,715);tap(52.5,1433,560);tap(53,509,847)
 tap(55,196,619);tap(57,489,849);tap(59,242,337);tap(61,500,844);tap(62.5,518,841)
 tap(60.1,1143,511);tap(63.6,176,602);tap(64.3,540,680);tap(65.7,510,844);tap(66.3,515,846);tap(68.8,812,840);tap(69.9,523,853);tap(70.6,513,841);tap(73,1063,360)
 tap(72,517,843);tap(75.6,1088,847);tap(77.8,1377,351);tap(78.56,782,567);tap(79.28,513,849)
 a.push([5339,'up','KeyZ']);return a.sort((a,b)=>a[0]-b[0])
}