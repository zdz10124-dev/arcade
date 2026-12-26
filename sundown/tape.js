"use strict";
const SAVE='sundown.record.full.2';
const slot=n=>SAVE+'.'+n;
let record={build:BUILD,steps:0,events:[],trace:[]},state=begin(),pending=[],stored=1,saved=[],replaying=null,replayP=0,rate=1,replayEnd=false,offline=false, paused=false, muted=false;
let exportData=null,movieSounds=[],catchup=0,prev=0,recordAge=0;
let canvas=document.querySelector('canvas'),c=canvas.getContext('2d',{alpha:false});
const file=document.getElementById('file'),hash=s=>{
 let n=2166136261,t=JSON.stringify(s);
 for(let i=0;i<t.length;i++){n^=t.charCodeAt(i);n=Math.imul(n,16777619)}
 return n>>>0
};
function read(){
 try{let v=JSON.parse(localStorage.getItem(SAVE));if(Array.isArray(v))saved=v.filter(r=>r?.build===BUILD).slice(0,6)}
 catch{stored=0}
}
function movieData(){
 return {...record,stage:state.stage,score:state.money,final:hash(state),mode:state.mode}
}
function save(){
 if(replaying||!state.started||offline)return;
 const r=movieData(),stack=[r,...saved.filter(a=>a.id!==record.id)].slice(0,6);
 while(stack.length){
  try{localStorage.setItem(SAVE,JSON.stringify(stack));saved=stack;stored=1;return}
  catch{stack.pop()}
 }
 stored=0
}
function stash(){
 save();const r=replaying||movieData();
 const url=URL.createObjectURL(new Blob([JSON.stringify(r)],{type:'application/json'}));
 let a=document.createElement('a');a.href=url;a.download='落日扳机-完整版-'+r.id+'-'+r.steps+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)
}
function run(s,r,j){
 const a=[];while(j<r.events.length&&r.events[j][0]===s.t+1)a.push(r.events[j++].slice(1));
 tick(s,a);return j
}
function verify(r,collect=false){
 if(!r||r.build!==BUILD||!Number.isInteger(r.steps)||r.steps<1||r.steps>216000||!Array.isArray(r.events)||r.events.length>450000||!Array.isArray(r.trace)||r.trace.length!==div(r.steps,120))throw Error('回放文件或游戏版本不匹配');
 let last=0,n=0;
 for(let a of r.events){
  if(!Array.isArray(a)||a.length!==4||!a.every(Number.isInteger)||a[0]<1||a[0]<last||a[0]>r.steps||a[1]<0||a[1]>7||a[2]<0||a[2]>W||a[3]<0||a[3]>H||a[1]===7&&(a[2]<1||a[2]>7||a[3]>31))throw Error('轨迹数据有误');
  if(last!==a[0])n=0;last=a[0];if(++n>512)throw Error('轨迹过密')
 }
 let s=begin(),p=0;
 if(collect)movieSounds=[[0,'scene',0]];
 while(s.t<r.steps){
  p=run(s,r,p);if(collect)for(let e of s.sfx)movieSounds.push([s.t-1,e[1],e[2]]);
  if(s.t%120===0&&hash(s)!==r.trace[s.t/120-1])throw Error('回放偏移 · 第 '+s.t+' 帧')
 }
 if(hash(s)!==r.final)throw Error('回放终点未通过校验');
 return r.steps
}
function seek(n){
 state=begin();replayP=0;replayEnd=false;
 while(state.t<Math.min(n,replaying.steps))replayP=run(state,replaying,replayP);
 Snd.scene(sceneNumber(state))
}
let lastLive=null,toast='',until=0,menu='',hud=true;
function say(t){toast=t;until=performance.now()+2300}
function replay(r){
 try{verify(r)}catch(e){say(e.message);return}
 if(!replaying){save();lastLive={state,paused,menu,pending}}
 replaying=r;rate=1;menu='';pending=[];seek(0);paused=false;Snd.pause(false);hud=true
}
function closeReplay(){
 state=lastLive.state;menu=lastLive.menu;paused=lastLive.paused;replaying=null;replayEnd=false;rate=1;pending=lastLive.pending;hud=true;
 Snd.scene(sceneNumber(state));Snd.pause(paused)
}
function newRun(){
 if(replaying)closeReplay();
 save();state=begin();record={id:Date.now(),build:BUILD,steps:0,events:[],trace:[]};
 pending=[];paused=false;menu='';Snd.pause(false);Snd.scene(0)
}
function update(){
 if(replaying){
  replayP=run(state,replaying,replayP);
  if(state.t>=replaying.steps){paused=true;replayEnd=true;hud=true;Snd.pause(true)}
 }else{
  let before=state.mode,chapter=state.stage,base=state.checkpoint[0];
  if(!state.started&&!pending.some(e=>e[0]===1||e[0]===7)){
    if(pending.length){let [,x,y]=pending.at(-1);state.x=x;state.y=y}pending=[];return
  }
  if(!state.started){pending=pending.slice(pending.findIndex(e=>e[0]===1||e[0]===7));record.id=Date.now()}
  for(let e of pending)record.events.push([state.t+1,...e]);
  tick(state,pending);pending=[];record.steps=state.t;
  if(state.t%120===0)record.trace.push(hash(state));
  if(chapter!==state.stage&&before==='play'&&state.t!==1)journal.goals[chapter]=Math.max(journal.goals[chapter],state.money-base);
  if(before!==state.mode||chapter!==state.stage||state.t===1)remember(state);
  if(before!==state.mode||chapter!==state.stage||state.t%180===0||state.t===1)save()
 }
 for(let [,id,v] of state.sfx)id==='scene'?Snd.scene(v):Snd.play(id,v)
}
function enableMovie(){window.movie=true}
