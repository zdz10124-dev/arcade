"use strict";
let pointer=null,pressed='',back='',captured=false;
function action(k){
 Snd.start();Snd.play('click');
 if(k==='full'){
  try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch(()=>{})}catch{}
 }else if(k==='pause'){
  paused=!paused;cancel();save();Snd.pause(paused)
 }else if(k==='mute'){muted=!muted;Snd.mute(muted)}
 else if(k==='hall'){save();location.assign('../');return}
 else if(k==='archive'){save();back=paused?'pause':'';paused=true;menu='archive';Snd.pause(true)}
 else if(k==='back'){menu='';paused=back==='pause';Snd.pause(paused)}
 else if(k==='watch')replay(movieData());
 else if(k.startsWith('history'))replay(saved[+k.slice(7)]);
 else if(k==='save')stash();
 else if(k==='new')newRun();
 else if(k==='retry')pending.push([6,0,0]);
 else if(k==='pick0'||k==='pick1')pending.push([5,+k.at(-1),0]);
 else if(k==='import')file.click();
 else if(k==='hide'){hud=false;say('轻点画面可恢复控制栏')}
 else if(k==='show')hud=true;
 else if(k==='quit')closeReplay();
 else if(k==='speed')rate=rate===2?.5:rate===.5?1:2;
 else if(k==='play'){if(replayEnd)seek(0);paused=!paused;Snd.pause(paused)}
 else if(k==='rewind'||k==='ff'){seek(clip(state.t+(k==='ff'?300:-300),0,replaying.steps-1))}
 else mapActions(k);
 draw(state)
}
file.onchange=async()=>{
 const f=file.files[0];if(!f)return;
 try{if(f.size>16000000)throw Error();replay(JSON.parse(await f.text()))}
 catch{say('轨迹文件无效')}file.value=''
};
function pos(e){
 const b=canvas.getBoundingClientRect();mouseX=clip(Math.round((e.clientX-b.left)*W/b.width),0,W);mouseY=clip(Math.round((e.clientY-b.top)*H/b.height),0,H);
 return buttons.find(o=>Math.abs(o.x-mouseX)<=o.w/2&&Math.abs(o.y-mouseY)<=o.h/2)?.id||''
}
function add(k){
 if(pending.length<450||k!==0)pending.push([k,mouseX,mouseY])
}
function cancel(){
 if(!replaying&&(state.drag||pointer!==null||pending.length))pending.push([4,state.x,state.y]);
 pointer=null;pressed='';captured=false
}
canvas.onpointerdown=e=>{
 if(!window.movie||offline||e.button!==0||pointer!==null)return;
 e.preventDefault();pointer=e.pointerId;Snd.start();canvas.setPointerCapture(pointer);pressed=pos(e);
 if(replaying&&!hud)pressed='show';
 if(!pressed&&!paused&&!replaying&&(state.mode==='play'||state.mode==='won'||state.mode==='draw')){captured=true;add(1)}
};
canvas.onpointermove=e=>{
 if(pointer!==null&&pointer!==e.pointerId)return;
 hover=pos(e);
 if(!paused&&!replaying&&!pressed&&(state.mode==='play'||state.mode==='draft')&&!offline){
  if(captured||!pending.length||pending.at(-1)[0]!==0)add(0);
  else pending[pending.length-1]=[0,mouseX,mouseY]
 }
};
canvas.onpointerup=e=>{
 if(e.pointerId!==pointer)return;
 const id=pos(e),k=pressed;pressed='';pointer=null;
 if(captured){add(2);captured=false}
 else if(k&&(k===id||k==='show'))action(k)
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===pointer)cancel()};
canvas.oncontextmenu=e=>{e.preventDefault();cancel()};
window.onkeydown=e=>{
 if(offline||!window.movie||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
 let k={KeyF:'full',KeyM:'mute',Escape:replaying?'quit':menu==='gear'||menu==='atlas'?'mapback':menu?'back':'pause',KeyP:replaying?'play':'pause'}[e.code];
 if(replaying)k=({Space:'play',ArrowRight:'ff',ArrowLeft:'rewind',KeyH:hud?'hide':'show'})[e.code]||k;
 if(menu&&e.code==='KeyP')return;
 if(!replaying&&!paused&&state.mode==='draft')k=({Digit1:'pick0',Digit2:'pick1'})[e.code]||k;
 if(k){e.preventDefault();action(k)}
};
function blurGame(){
 if(offline||!window.movie)return;
 cancel();save();
 if(state.started&&!paused&&(state.mode==='play'||state.mode==='draw')||replaying){paused=true;Snd.pause(true)}
}
window.addEventListener('blur',blurGame);window.addEventListener('pagehide',blurGame);document.addEventListener('visibilitychange',()=>{if(document.hidden)blurGame()});
function loop(t){
 if(offline)return;
 cycle=Math.trunc(t*.06);
 catchup+=Math.min(160,t-prev)*60*(replaying?rate:1);prev=t;
 while(catchup>=1000){catchup-=1000;if(!paused)update()}
 draw(state);
 canvas.style.cursor=buttons.some(o=>Math.abs(o.x-mouseX)<=o.w/2&&Math.abs(o.y-mouseY)<=o.h/2)?'pointer':!replaying&&!paused&&state.mode==='play'?(state.started?'none':'crosshair'):'default';
 requestAnimationFrame(loop)
}
hallLayers(art,Object.keys(bank),'street logo fox fox1 coon coon1 star wood box'.split(' '),n=>document.getElementById('loading').textContent='上膛中　'+Math.round(n*100)+'%').then(()=>{
 document.querySelector('#loading').remove();read();readBook();newRun();draw(state);enableMovie();requestAnimationFrame(loop)
}).catch(e=>{console.error(e);document.querySelector('#loading').textContent='载入失败，请重新打开游戏'})