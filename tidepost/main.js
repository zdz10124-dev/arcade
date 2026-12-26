'use strict';
function goBack(){
 audio.fx('close');
 if(modal){
  if(modal==='report')return;
  if(modal==='mail'){chart(selected,letterFrom==='album'?3:0);return}
  if(page==='play'&&modal!=='pause'){
   if(report)results();else{hide();pause()}return
  }
  hide();return
 }
 if(page==='garden'){if(submerged)surfaceGarden();else dry();return}
 if(page==='play')pause();
 else if(page==='chart')section?chart(selected):title();
 else if(page==='ending')chart(15)
}
const touchName=()=>window.matchMedia('(pointer:coarse)').matches;
function run(cmd){
 const [a,b]=cmd.split(':'),i=Number(b);
 if(a!=='slow')audio.fx(a==='tab'||a==='area'||a==='plate'?'page':'click');
 switch(a){
 case 'home':title();break;
 case 'pool':garden();break;
 case 'dry':dry();break;
 case 'hide':surfaceGarden();break;
 case 'garden':openGarden(i);break;
 case 'dock':dock();break;
 case 'hull':switchHull(i);break;
 case 'start':for(const id of ['cove','boat','bottle','hook','desk','f0','f1','f2','f3','f4','f5'])void imgs[id];start();break;
 case 'first':book.intro=true;save();launch(0,-1);break;
 case 'chart':zone=unlocked()>>2;chart(unlocked());break;
 case 'close':goBack();break;
 case 'settings':settings();break;
 case 'guide':guide();break;
 case 'hall':location.assign('../');break;
 case 'full':
  if(native)native.toggleFullscreen();
  else if(document.fullscreenElement)document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>toast('请使用浏览器的全屏功能'));
  break;
 case 'assist':case 'reduce':
  book[a]=!book[a];document.body.classList.toggle('still',book.reduce);save();
  if(page==='chart'&&!section)route();settings();break;
 case 'tab':$('toast').classList.remove('visible');zone=selected>>2;plate=0;chart(selected,i);break;
 case 'zone':if(i*4<=unlocked()){selected=Math.min(i*4+3,unlocked());route()}else toast('先完成上一片海域的投递');break;
 case 'station':if(i<=unlocked()){selected=i;route()}else toast('请先完成第 '+num(unlocked()+1)+' 站');break;
 case 'sail':preflight(selected);break;
 case 'perk':launch(viewLevel,i);break;
 case 'night':if(!book.marks[3])toast('完成第 4 站，解锁八钩计分挑战');else preflight(15,true);break;
 case 'shift':launch(12+Math.floor(rand(0,4)),-1,true);break;
 case 'area':zone=i;plate=0;section===2?album():letters();break;
 case 'plate':plate=i;album();break;
 case 'buy':{
  const cost=gears[i][4][book.up[i]];
  if(cost===undefined)toast('已经升到最高级了');
  else if(cost>book.gold)toast('还差 '+(cost-book.gold)+' 枚邮币');
  else{
   book.gold-=cost;book.up[i]++;save();audio.fx('buy');chart(selected,1);
   toast(gears[i][0]+'　升级至 '+book.up[i]+' 级',1450)
  }break;
 }
 case 'read':if(book.marks[i]){selected=i;readMail(i,'album')}else toast('完成第 '+num(i+1)+' 站后拆信');break;
 case 'pause':pause();break;
 case 'resume':hide();nextAction=performance.now()+140;break;
 case 'restart':case 'leave':confirmLeave(a==='restart');break;
 case 'again':launch(trip.n,trip.perk,trip.arcade);break;
 case 'backchart':chart(selected);break;
 case 'forge':chart(report&&report.clear&&!report.s.arcade?Math.min(15,report.n+1):selected,1);break;
 case 'letter':readMail(report.n,'end');break;
 case 'aftermail':
  if(letterFrom==='album'){chart(viewLevel,3);break}
  if(viewLevel===15)ending();else chart(viewLevel+1);
  if(viewLevel===0&&letterFrom!=='album')toast('信已存入信匣。造船铺可以永久升级装备。',3700);
  break;
 case 'ending':ending();break;
 case 'sing':
  if(!trip.sing())toast(trip.sang?'每次出航只能使用一次鲸歌':trip.resonance?'下钩后按 E 唱响鲸歌':'拍够 8 张照片就能使用鲸歌',1450);break;
 case 'easy':book.assist=true;save();launch(trip.n,trip.perk,trip.arcade);toast('轻松模式已开启，可在设置中关闭');break;
 case 'retry':launch(trip.n,trip.perk,trip.arcade);break;
 case 'finish':if(trip.won&&trip.ready)settle();break
 }
}
function seaPoint(e){
 let bounds=stage.getBoundingClientRect();
 return [(e.clientX-bounds.left)/bounds.width*W,(e.clientY-bounds.top)/bounds.height*H]
}
function live(){return trip&&page==='play'&&!modal}
function inBounds(e){return stage.contains(e.target)&&!e.target.closest('button,input')}
stage.addEventListener('pointermove',e=>{
 if(page==='garden')mouseHere=seaPoint(e);
 if(live()&&inBounds(e)&&(e.pointerType==='mouse'||e.pointerId===touchId)){
  const [x,y]=seaPoint(e);
  if(y>=148&&y<741||touchId!==null)input.pointer=x
 }
});
stage.addEventListener('pointerdown',e=>{
 if(page==='garden'&&inBounds(e)){gardenTap(...seaPoint(e));return}
 if(!live())return;
 if(e.target.closest('[data-cmd="slow"]')){held=true;e.preventDefault();return}
 if(!inBounds(e))return;
 if(e.button===2){held=true;return}
 if(e.button===1&&trip.n>=4){e.preventDefault();trip.sing();return}
 if(e.button!==0||performance.now()<nextAction)return;
 let [x,y]=seaPoint(e);if(y<148||y>=745)return;
 if(e.pointerType!=='mouse'){
  if(touchId!==null)return;
  touchId=e.pointerId;
  if(!trip.ready){input.pointer=x;return}
 }
 input.pointer=x;trip.action();nextAction=performance.now()+220
});
function up(e){if(e.pointerId===touchId)touchId=null;if(e.pointerType!=='mouse'||e.button===2||e.button===0)held=false}
window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
document.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!e.repeat){e.preventDefault();goBack();return}
 if(e.code==='KeyF'&&e.target.tagName!=='INPUT'&&!e.ctrlKey&&!e.metaKey&&!e.repeat){run('full');return}
 if(page==='garden'&&e.code==='Space'){e.preventDefault();if(!e.repeat)surfaceGarden();return}
 if(!live()){
  if(e.code==='Enter'&&!e.repeat&&e.target.tagName!=='BUTTON'&&e.target.tagName!=='INPUT'){
   const root=modal?overlay:ui,action=root.querySelector('.primary');
   if(action&&!(modal==='confirm'||page==='chart'&&section===1))action.click()
  }
  return
 }
 if(e.code==='KeyE'&&!e.repeat&&trip.n>=4){if(trip.resonance&&trip.live)trip.sing();else run('sing');return}
 if(e.code==='KeyP'&&!e.repeat){pause();return}
 if(['ArrowLeft','ArrowRight','KeyA','KeyD','Space','ArrowDown','ShiftLeft','ShiftRight','KeyW','ArrowUp','Enter'].includes(e.code)){
  e.preventDefault();keys.add(e.code);if(e.repeat)return;
  if(['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code))input.pointer=null;
  if(['Space','ArrowDown'].includes(e.code))trip.action();
  if(['KeyW','ArrowUp'].includes(e.code)&&trip.phase==='down')trip.action();
  if(e.code==='Enter'&&trip.ready&&trip.won)settle();
 }
});
window.addEventListener('keyup',e=>keys.delete(e.code));
document.addEventListener('click',e=>{const el=e.target.closest('button');if(el&&!el.disabled&&!el.closest('[inert]'))run(el.dataset.cmd)});
document.addEventListener('pointerover',e=>{const el=e.target.closest('button');if(el&&!el.contains(e.relatedTarget)&&e.pointerType==='mouse')audio.fx('hover')});
document.addEventListener('input',e=>{
 let k=e.target.dataset.vol;if(k){book[k]=e.target.value/100;textAt(k+'val',e.target.value);audio.set(book.music,book.sfx);save()}
});
document.addEventListener('change',e=>{if(e.target.dataset.vol==='sfx')audio.fx('page')});
function suspend(){clearInput();if(live())pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();prev=performance.now()});
window.addEventListener('blur',suspend);
let lastDraw='',lastFrame=0;
function render(now){
 const dt=clamp((now-prev)*.001,0,.075);prev=now;tick+=dt;
 if(page==='garden')drawPool(tick,dt);
 if(page==='title'||page==='ending')titleScene(book.reduce?0:tick,page==='ending');
 if(page==='chart'){
  const bg=section===1?'workshop':'desk';
  if(lastDraw!==bg+'-'+canvas.width)stamp(bg,720,405,W,H);
  lastDraw=bg+'-'+canvas.width;
 }else lastDraw='';
 if(page==='play'){
  const step=modal?0:dt,s=trip;
  if(!modal){
   input.axis=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
   input.focus=held||keys.has('ShiftLeft')||keys.has('ShiftRight');
   for(let rem=step;rem>0&&!modal;rem-=1/120)s.step(Math.min(rem,1/120),input);
   audio.focus?.(s.slow&&!modal);audio.motor(modal?'idle':s.live?s.phase:'idle');
   if(!modal)refresh();
  }
  drawSea(s,step,book.reduce)
 }
 requestAnimationFrame(render)
}
async function boot(){
 try{
  await loadArt();audio.set(book.music,book.sfx);document.body.classList.toggle('still',book.reduce);
  title();prev=performance.now();requestAnimationFrame(render)
 }catch(e){ui.textContent='未能装船，请检查网络后刷新。 '+e.message;console.error(e)}
}
boot()