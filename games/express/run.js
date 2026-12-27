'use strict';
function state(){
 if(!s)return {ui,frame:title,sel,mode:ui}
 return {ui,frame:title,t:s.t,mode:s.mode,stage:s.n+1,age:s.age,x:+s.x.toFixed(2),y:+s.y.toFixed(2),vx:s.v,vy:s.dy,ground:s.ground,hook:target(s),pulled:s.arc>0,score:s.score,edgeChain:s.chain,bestChain:s.top||0,tickets:total(s),cards:s.cards,falls:s.falls,time:s.time,save:s.save,finish:maps[s.n].finish,cam,cy,replay:!!movie}
}
function process(actions){
 if(actions.length)audioOn()
 update(actions)
}
let startTime=0,acc=0
function frame(t){
 if(!startTime)startTime=t
 acc+=clamp(t-startTime,0,125)*60;startTime=t
 let count=0
 while(acc>=1000){
  acc-=1000
  let ev=queue;queue=[];process(ev);count++
 }
 if(count||!buttons.length)paint()
 requestAnimationFrame(frame)
}
function leave(){
 if(film)return
 if(ui==='play'){
  if(!movie&&s.mode!=='end')doIt('back')
  persist()
 }
 clearKeys();startTime=0
}
function bind(){
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
  if(e.code in keys||['Enter','Escape'].includes(e.code))e.preventDefault()
  cursor=[-1,-1];audioOn();queue.push(['down',e.code])
 })
 window.addEventListener('keyup',e=>queue.push(['up',e.code]))
 function pt(e){
  let q=canvas.getBoundingClientRect()
  return [round((e.clientX-q.left)*W/q.width),round((e.clientY-q.top)*H/q.height)]
 }
 canvas.onpointerdown=e=>{
  e.preventDefault()
  if(e.pointerType==='touch')touch=true
  canvas.setPointerCapture(e.pointerId);audioOn();queue.push(['press',...pt(e),e.pointerId])
 }
 canvas.onpointermove=e=>{
  let v=pt(e),hot=at(...v)
  canvas.style.cursor=hot?'pointer':'default'
  cursor=v
  if(pointer[e.pointerId]&&typeof hot==='number')queue.push(['press',...v,e.pointerId])
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>queue.push(['release',...pt(e),e.pointerId])
 canvas.oncontextmenu=e=>e.preventDefault()
 window.addEventListener('blur',leave);window.addEventListener('pagehide',leave)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
}
async function init(){
 await Promise.all(['poster','bay','storm','dawn'].map(async k=>{let im=new Image();im.src=k+'.webp';await im.decode();pics[k]=im}))
 document.querySelector('aside').remove()
 touch=!film&&matchMedia('(pointer: coarse)').matches
 paint()
 if(film||qa)window.showcase={step(actions=[]){process(actions);paint()},demo:rideDemo,state}
 if(!film){bind();requestAnimationFrame(frame)}
}
init().catch(e=>{console.error(e);let el=document.querySelector('aside');if(el)el.textContent='请从完整解压的文件夹启动游戏。'})
