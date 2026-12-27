'use strict';
const canvas=document.getElementById('game'),c=canvas.getContext('2d',{alpha:false}),film=new URLSearchParams(location.search).has('film'),qa=location.search.includes('qa')
const root='starbound.1.',pics={},W=1600,H=900
const read=(k,d)=>{if(film||qa)return d;try{return JSON.parse(localStorage.getItem(root+k))??d}catch{return d}}
function put(k,d){if(!film&&!qa)try{localStorage.setItem(root+k,JSON.stringify(d))}catch{}}
let save=read('book',{best:0,tix:0,done:0,stars:[0,0,0,0,0],times:[0,0,0,0,0]}),tape=read('last',null),muted=read('mute',false)
window.FestivalMusic?.bindMuted(()=>muted)
let ac,mainGain,noises=[]
function audioOn(){
 if(muted)return
 try{
  if(!ac){
   ac=new AudioContext();mainGain=ac.createGain();mainGain.gain.value=.55;mainGain.connect(ac.destination)
   let seed=128
   for(let k of [0,.83,.96]){
    let b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),a=b.getChannelData(0),v=0
    for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;v=k*v+(1-k)*(seed/2147483648-1);a[i]=v*(1+k*1.25)}
    noises.push(b)
   }
  }
  if(ac.state==='suspended')ac.resume()?.catch(()=>{})
 }catch{}
}
function snd(k,n=0){
 if(muted||!ac)return
 const t=ac.currentTime
 function voice(w,a,z,d,g,l=0,att=.005){
  let noise=typeof w==='number',o=noise?ac.createBufferSource():ac.createOscillator(),v=ac.createGain(),s=t+l
  if(noise)o.buffer=noises[w];else o.type=w
  let p=noise?o.playbackRate:o.frequency
  p.setValueAtTime(a,s);p.exponentialRampToValueAtTime(z,s+d)
  v.gain.setValueAtTime(.0001,s);v.gain.linearRampToValueAtTime(g,s+att);v.gain.exponentialRampToValueAtTime(.0001,s+d)
  o.connect(v);v.connect(mainGain);o.start(s);o.stop(s+d+.01)
 }
 const tone=(...a)=>voice('sine',...a)
 if(k==='edge'){voice(2,1.8,.42,.34,.66);tone(152,38,.22,.244)}
 if(k==='jump'){voice(1,.52,1.25,.22,.22);tone(280,680,.13,.095)}
 if(k==='land'||k==='puff'){tone(153,50,.16,.23);voice(1,1,.3,.25,.28)}
 if(k==='foot'){voice(0,1,.65,.062,.063);tone(128,69,.083,.103)}
 if(k==='bell'||k==='gold'||k==='save'){
  let a=k==='bell'?1090:k==='gold'?818:695
  for(let b of [1,1.999,2.72,3.91])tone(a*b,a*b*.997,.7/b,.14/b)
  voice(0,1,.3,.15,.125)
  if(k==='gold')tone(1227,1227,.55,.12,.096)
  if(k==='bell')voice(2,.65,2,.38,.72)
 }
 if(k==='spark')tone(1330+n*189,1600+n*200,.118,.052)
 if(k==='fling')voice(1,2,.3,.61,.39)
 if(k==='crack'){voice(0,1.2,.55,.21,.16);voice(1,.88,.4,.12,.35,.11)}
 if(k==='bounce'){voice('triangle',133,681,.33,.22);voice(1,.4,1,.25,.3)}
 if(k==='ouch'){voice(0,1,.42,.29,.2);tone(294,71,.4,.25)}
 if(k==='click'){voice(0,.9,.4,.065,.17);tone(317,225,.125,.14)}
 if(k==='train'||k==='win'||k==='finish'){
  for(let start of [0,.296])for(let a of [398,505,604])voice('triangle',a,a*.94,start?.88:.34,.089,start,.052)
  voice(2,1,.3,1.1,.61,0,.067);voice(1,1,.5,.86,.23,.175,.082)
 }
 if(k==='rain')voice(1,.78,.83,1.05,.085,0,.29)
 if(k==='wheel'){voice(2,.31,.2,.42,.32);voice(1,.65,.38,.126,.19,.063);voice(1,.57,.34,.126,.17,.14)}
}
let ghost=null,best=read('best',null),race=false,againGhost=false,showMap=0
let ui='menu',title=0,sel=0,s=null,hold={},pointer={},cursor=[-1,-1],queue=[],buttons=[],movie=null,run=null,mi=0,cam=0,cy=0,touch=false,error='',born=0,over=null,filmTick=0,blinkAt=-500
function clearKeys(){hold={};pointer={};queue=[]}
function start(first=0,solo=false,replay=null,against=false){
 race=against||!!replay?.race;ghost=race&&best?{g:newRun(),i:0,tape:best}:null
 if(!replay)againGhost=race
 movie=replay;mi=0;ui='play';run={ver:1,first,solo,race,at:Date.now(),events:[],frames:0,done:false,stars:0}
 s=newRun(first,solo);cam=0;cy=0;clearKeys();snd('train');sel=0;born=title
}
function persist(out=false){
 if(!s||movie||run.frames<1){if(out&&tape)exportRun(tape);return}
 run.stars=total(s);run.done=s.mode==='end';tape=run;put('last',run)
 if(out)exportRun(run)
}
function normalized(record){
 const events=record.solo?[[48,'down','ArrowDown'],[54,'up','ArrowDown'],[68,'down','Enter'],[74,'up','Enter'],[111,'down','Digit'+(record.first+1)],[115,'up','Digit'+(record.first+1)]]:[[111,'down','Enter'],[115,'up','Enter']]
 let previous=0
 for(let [t,m] of record.events){
  for(let [bit,k] of [[1,'ArrowRight'],[2,'ArrowLeft'],[4,'Space'],[8,'KeyX'],[16,'KeyR']])if((previous^m)&bit)events.push([112+t,m&bit?'down':'up',k])
  previous=m
 }
 events.sort((a,b)=>a[0]-b[0])
 return {game:'express',frames:112+record.frames+(record.done?60:0),events:events.filter(e=>e[0]<112+record.frames),original:record}
}
function exportRun(run){
  let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(normalized(run))],{type:'application/json'}));a.download='追星特快-'+run.at+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)
}
function book(){
 for(let q of s.awards){
  save.done|=1<<q.n;save.stars[q.n]|=q.mask
  if(!save.times[q.n]||q.t<save.times[q.n])save.times[q.n]=q.t
 }
 if(s.mode==='end'&&!s.solo){save.best=!save.best? s.time:min(s.time,save.best);save.tix=max(save.tix,total(s))}
 put('book',save)
}
function pickPage(p){ui=p;sel=0;born=title;clearKeys()}
function doIt(id){
 if(!id)return
 if(id==='mute'){muted=!muted;put('mute',muted);audioOn();if(mainGain)mainGain.gain.value=muted?0:.55;snd('click');return}
 snd('click')
 if(id==='menu'){if(ui==='pause')persist();movie=null;s=null;pickPage('menu')}
 if(id==='begin')start()
 if(id==='resume')pickPage('play')
 if(id==='again')start(s.first,s.solo,null,againGhost)
 if(id==='race'&&best)start(0,false,null,true)
 if(id==='repeat'&&tape)start(tape.first,tape.solo,tape)
 if(id==='choose')pickPage('choose')
 if(id.startsWith('map'))start(+id.slice(-1),true)
 if(id==='save')persist(true)
 if(id==='back'){if(movie){s=null;movie=null;pickPage('menu')}else{persist();pickPage('pause')}}
 if(id==='retry'){s.bad='回到上一盏信号灯';pickPage('play');hold['retry']=16}
}
function options(){
 return ui==='menu'?['begin','choose',...(tape?['repeat']:[]),...(best?['race']:[])]:ui==='choose'?['map0','map1','map2','map3','map4','menu']:ui==='pause'?['resume','retry','again','save','menu']:ui==='result'?['again','choose','repeat','save','menu']:[]
}
function at(x,y){return buttons.find(b=>abs(b.x-x)<b.w/2+1&&abs(b.y-y)<b.h/2+1)?.id}
function input(ev){
 let [a,k,y,idx=0]=ev
 if(a==='move'){cursor=[k,y];return}
 if(a==='up'){delete hold[k];return}
 if(a==='release'){delete pointer[idx];return}
 if(a==='press'){
  cursor=[k,y];let id=at(k,y)
  if(typeof id==='number'){pointer[idx]=id;return}
  if(id)doIt(id)
  else if(ui==='play'&&!movie&&k>580)pointer[idx]=4
  return
 }
 if(a!=='down')return
 if(k==='KeyM'){doIt('mute');return}
 if(k==='Escape'||k==='KeyP'){
  if(ui==='pause')doIt('resume');else if(ui==='play')doIt('back');else if(ui!=='menu')doIt('menu')
  return
 }
 if(ui==='play'){
  if(movie)return
  if(k==='KeyR')hold.retry=16
  else hold[k]=keys[k]||0
 }else{
  let list=options()
  if(k==='Enter'||k==='Space')doIt(list[sel])
  if(ui==='choose'&&/^Digit[1-5]$/.test(k))doIt('map'+(Number(k.slice(-1))-1))
  if(/^Arrow/.test(k)&&list.length){sel=(sel+(['ArrowUp','ArrowLeft'].includes(k)?-1:1)+list.length)%list.length;snd('click')}
 }
}
function update(inputList=[]){
 let touched=0;
 title++;let was=ui
 for(let ev of inputList){input(ev);if(ev[0]==='down')touched|=keys[ev[1]]||0;if(ev[0]==='press')touched|=pointer[ev[3]??0]||0}
 if(ui!=='play'||was!=='play')return
 let m=0
 if(movie){
  while(mi<movie.events.length&&movie.events[mi][0]<=s.t)m=movie.events[mi++][1]
  m=mi?movie.events[mi-1][1]:0
 }else{
  m=touched;for(let v of Object.values(hold))m|=v
  for(let v of Object.values(pointer))m|=v
  if((run.events.at(-1)?.[1]||0)!==m)run.events.push([s.t,m])
 }
 delete hold.retry
 let prev=s.mode,last=s.n,walk=s.walk
 if((m&16)&&s.mode==='go')fail(s,'回到上一盏信号灯')
 physics(s,m)
 if(ghost){
  const {g,tape:q}=ghost
  while(ghost.i<q.events.length&&q.events[ghost.i][0]<=g.t)ghost.i++
  let v=ghost.i?q.events[ghost.i-1][1]:0
  if((v&16)&&g.mode==='go')fail(g,'')
  physics(g,v)
 }
 if(!movie)run.frames=s.t
 if(walk>0&&s.walk>walk&&floor(walk/PI)!==floor(s.walk/PI))snd('foot')
 if(s.t%36===22&&s.n!==3)snd('wheel')
 if(s.n===2&&s.t%28===0)snd('rain')
 for(let [k,,,t,n] of s.items)if(t===s.t)snd(k,n)
 if(s.n!==last){cam=cy=0;snd('train')}
 if(s.mode==='go'){
   let follow=max(0,s.x-497+clamp(s.v*8,-66,76))
   if(prev==='miss')cam=follow;else cam=mix(cam,follow,.13)
   cy=mix(cy,clamp(min((s.y-505)*.23,s.y-333),-163,31),.13)
 }
 if(!movie){
  if(prev!==s.mode){book();persist()}
  if(s.t%155===0)persist()
  if(s.mode==='end'&&s.age===105){persist();if(!s.solo&&(!best||run.frames<best.frames)){best=run;put('best',run)}pickPage('result')}
 }else if(s.t>=movie.frames){
  if(s.mode==='end'){againGhost=movie.race;movie=null;pickPage('result')}
  else{s=null;movie=null;pickPage('menu')}
 }
}
