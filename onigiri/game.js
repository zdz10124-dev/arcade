'use strict';
let game,loaded=false,paused=false,heldId=null,armed='',keyAim=false,stamp=0;
const mouse={x:1008,y:338,active:false,inside:false,touch:false,at:-3};
const findButton=(x,y)=>buttons.find(b=>Math.abs(x-b.x)<=b.w/2&&Math.abs(y-b.y)<=b.h/2)?.id;
function size(){
 const rc=cv.getBoundingClientRect(),ratio=Math.min(2,window.devicePixelRatio||1);
 cv.width=Math.min(2560,Math.max(1000,Math.round(rc.width*ratio)));
 cv.height=Math.round(cv.width/16*9);c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
}
function reset(){
 paused=false;Snd.pause(false);game=new Battle(event);fx=[];shake=frozen=flare=wound=pulse=0;
 keyAim=false;heldId=null;armed='';shieldHint=0;mouse.active=false;mouse.inside=false;mouse.x=1008;mouse.y=338;buttons=[];clock=0
}
function stopAim(){
 heldId=null;keyAim=false;armed='';if(game)game.hold=false
}
function pause(on){
 if(!loaded||page||['win','lost','solved'].includes(game.phase))return;
 stopAim();paused=on;Snd.pause(on);buttons=[];render()
}
function full(){
 try{let a=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();a?.catch(()=>{})}catch{}
}
function act(id){
 Snd.start();
 if(id!=='sound')Snd.play('click');
 if(id==='pause')pause(true);
 else if(id==='continue')pause(false);
 else if(id==='sound')adjust('mute',0);
 else if(id==='full')full();
 else action(id);
 render()
}
function point(e){
 const r=cv.getBoundingClientRect();
 mouse.x=clamp((e.clientX-r.left)*W/r.width,0,W);mouse.y=clamp((e.clientY-r.top)*H/r.height,0,H);
 if(!page&&!game.shots&&game.phase==='start'&&!paused&&Math.abs(mouse.x-832)<236&&Math.abs(mouse.y-630)<42){mouse.x=797;mouse.y=417}
 mouse.active=true;mouse.inside=true;mouse.touch=e.pointerType==='touch';mouse.at=clock
}
cv.onpointermove=e=>{if(heldId===null||heldId===e.pointerId)point(e)};
cv.onpointerleave=()=>{if(heldId===null){mouse.inside=false;mouse.active=false}};
cv.oncontextmenu=e=>{e.preventDefault();if(game?.hold)stopAim()};
cv.onpointerdown=e=>{
 if(!loaded||e.button!==0||heldId!==null||keyAim)return;
 e.preventDefault();cv.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);Snd.start();heldId=e.pointerId;
 point(e);armed=findButton(mouse.x,mouse.y)||'';
 if(!page&&!armed&&!paused&&herald<=0){if(game.phase==='start'&&hasProgress()){armed='confirmOpening'}else game.begin()}
};
cv.onpointerup=e=>{
 if(e.pointerId!==heldId||e.button!==0)return;
 point(e);heldId=null;let id=armed;armed='';
 if(id==='confirmOpening'){openPage('restart');return}
 if(id){if(id===findButton(mouse.x,mouse.y))act(id)}
 else if(!page&&!paused&&game.hold)game.fire(mouse.x,mouse.y)
};
cv.onpointercancel=cv.onlostpointercapture=e=>{if(e.pointerId===heldId)stopAim()};
window.addEventListener('keydown',e=>{
 if(!loaded||e.altKey||e.ctrlKey||e.metaKey)return;
 if(['Space','Escape','KeyP','KeyF','KeyM'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 if(e.code==='Escape'||e.code==='KeyP'){
  if(page==='settings')act('setback');
  else if(page==='restart')act('backPause');
  else if(page==='library'||page==='replace'||page==='deck')act('leave');
  else if(page)act('home');
  else if(game.phase==='solved')act('library');
  else pause(!paused)
 }
 if(e.code==='KeyF')act('full');
 if(e.code==='KeyM')act('sound');
 if(e.code==='Space'&&!page&&!paused&&heldId===null&&herald<=0){Snd.start();if(game.phase==='start'&&hasProgress())openPage('restart');else keyAim=game.begin()}
 if(e.code==='Enter'&&paused)act('continue')
});
window.addEventListener('keyup',e=>{if(e.code==='Space'&&keyAim){keyAim=false;if(!page&&!paused&&game.hold)game.fire(mouse.x,mouse.y)}});
function hide(){if(!loaded)return;stopAim();if(game.phase==='fight'||game.phase==='gap'||game.shots>0&&game.live)pause(true);if(document.hidden)Snd.pause(true)}
window.addEventListener('blur',hide);document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();else Snd.pause(paused)});
window.addEventListener('resize',size);
function tick(t){
 let dt=Math.max(0,Math.min(.05,(t-stamp)*.001));stamp=t;
 if(!paused){
  clock+=dt;menuAge+=dt;stepIn=Math.max(0,stepIn-dt);
  const f=Math.min(1,dt*14);shieldHint=Math.max(0,shieldHint-dt);
  pulse=Math.max(0,pulse-dt);flare=Math.max(0,flare-dt*1.8);wound=Math.max(0,wound-dt*1.15);shake*=1-f;
  for(let e of fx)e.t+=dt;
  fx=fx.filter(e=>e.t<e.l);
  if(page||frozen>0)frozen=Math.max(0,frozen-dt);
  else if(herald>0)herald=Math.max(0,herald-dt);
  else if(game.night&&game.phase==='win'&&game.ch<4&&game.timer>1.47)rushRound(game.ch+1);
  else if(game.sun&&game.phase==='solved'&&game.timer>1.93)openPage('ending');
  else{
   const n=Math.ceil(dt*120);
   for(let i=0;i<n;i++){game.update(dt/n);if(frozen>0)break}
  }
 }
 render();requestAnimationFrame(tick)
}
hallLayers(art,Object.keys(hallPreview),'rice red blue bomb title stage fire'.split(' '),p=>document.querySelector('progress').value=p*28).then(()=>{
 size();reset();loaded=true;applySound();audioScene();document.getElementById('loading').remove();render();requestAnimationFrame(tick)
}).catch(e=>{console.error(e);document.getElementById('loading').textContent='请检查网络后刷新重试。'});
