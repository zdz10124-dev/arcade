'use strict';
let journal={top:4,goals:[0,0,0,0,0,0,0,0],won:0,record:0};
let startAt=0, loadBits=0, oldMenu='', beforeMap=false;
const progressKey='sundown.map.full';
function readBook(){
 try{
 let m=JSON.parse(localStorage.getItem(progressKey));
 if(m&&Number.isInteger(m.top)&&m.top>=4&&m.top<=7&&Array.isArray(m.goals)&&m.goals.length===8&&m.goals.every(x=>Number.isInteger(x)&&x>=0))journal=m
 }catch{}
}
function remember(s){
 const done=s.mode==='won'||s.mode==='draft';
 journal.top=Math.max(journal.top,Math.min(7,s.stage+Number(done)));
 if(done)journal.goals[s.stage]=Math.max(journal.goals[s.stage],s.money-s.checkpoint[0]);
 if(s.mode==='won'){journal.won=1;if(!s.origin)journal.record=Math.max(journal.record,s.money)}
 try{localStorage.setItem(progressKey,JSON.stringify(journal))}catch{}
}
const continuable=()=>saved[0]&&['play','draft','draw','lost'].includes(saved[0].mode)?saved[0]:null;
function resumeRun(){
 const r=continuable();if(!r)return;
 try{verify(r)}catch{say('无法恢复，请从地图选关');return}
 let p=0;state=begin();while(state.t<r.steps)p=run(state,r,p);
 record=JSON.parse(JSON.stringify(r));delete record.final;
 pending=[[4,state.x,state.y]];menu='';paused=false;Snd.pause(false);Snd.scene(sceneNumber(state))
}
function sceneNumber(s){return s.mode==='won'?4:s.mode==='lost'?5:s.mode==='draft'||!s.started?0:scenes[s.stage]}
function openTrip(i){
 if(i===0){newRun();return}
 menu='gear';startAt=i;loadBits=0;paused=true
}
function journey(){
 newRun();
 pending.push([7,startAt,loadBits]);update()
}
function mapActions(k){
 if(k==='atlas'||k==='mine'){
  cancel();save();beforeMap=paused;oldMenu=menu;menu='atlas';paused=true;Snd.pause(true);
  if(k==='mine')openTrip(4)
 }else if(k==='mapback'){
  if(menu==='gear')menu='atlas';else{menu=oldMenu;paused=beforeMap;Snd.pause(paused)}
 }else if(k.startsWith('go:'))openTrip(+k.slice(3));
 else if(k.startsWith('gear:')){
  let [,j,i]=k.split(':');loadBits=(loadBits&~(1<<j))|(i<<j)
 }else if(k==='ride')journey();
 else if(k==='resume')resumeRun();
}
function mapScreen(){
 const t=cycle;
 img('poster',800+6*sin(t*.012),450,1635,0,921);
 if(menu==='gear'){
  rect(0,0,W,H,'#20111cd9');
  words(titles[startAt],800,108,64,gold,6);
  words('每行选一件带走',800,181,27);
  const pick=drafts.filter(j=>j<startAt);
  pick.forEach((a,i)=>{
    for(let b=0;b<=1;b++){
     let x=526+b*550,y=451+(i-(pick.length-1)/2)*95,hot=hit('gear:'+i+':'+b,x,y,515,84);
     let active=(loadBits>>i&1)===b;
     push(x,y-(hot?4:0),.005*sin(t*.054+i));
     strip(0,4,512,78,ink);strip(0,0,512,78,active?gold:milk);
     circle(-202,0,18,ink);if(active)img('star',-202,-1,32,t*.024);
     words(hands[a][b][0],-127,0,26,ink);
     words(hands[a][b][1],86,0,22,ink);c.restore()
    }
  });
  btn('ride','出  发',925,778,293,true,29,69);btn('mapback','地图',602,779,210);return
 }
 strip(800,108,519,102,ink);
 words('西 部 地 图',800,103,54,gold,0,'center','italic');
 const pts=[[230,318],[588,283],[941,345],[1312,300],[1321,576],[979,600],[613,552],[266,602]];
 c.save();c.setLineDash([13,10]);c.lineDashOffset=-t*.35;path(pts,'#7a311c',7);c.restore();
 const icons=['fox','loco','watch','boss','miner','eagle','star','face'];
 pts.forEach(([x,y],i)=>{
  const open=i<=journal.top,hot=open&&hit('go:'+i,x,y,243,200),lit=journal.goals[i];
  push(x,y+sin(t*.039+i)*5-(hot?8:0),.022*sin(t*.042+i),hot?1.075:1);
  circle(0,-9,87,ink);circle(0,-9,80,open?hot?gold:'#92361f':'#50343a');
  if(open){img(icons[i],0,-19,i===1?205:137,.026*sin(t*.033+i))}
  else lockShape(0,-20,.75);
  strip(0,63,215,56,ink);words(titles[i],0,61,29,open?gold:milk);
  if(lit){img('star',81,-69,58,.14*sin(t*.04));words('$'+lit,0,111,24,milk,6)}
  c.restore()
 });
 btn('mapback','返 回',384,789,218);
 const cont=continuable();
 btn(cont?'resume':journal.won?'go:7':'go:'+journal.top,cont?'续战 · '+titles[cont.stage]:journal.won?'再战白头鹰':'前往 · '+titles[journal.top],800,789,355,true,27,68);
 btn('hall','回游戏厅',1216,789,232);
 if(journal.record)words('全程最高赏金  $ '+journal.record,800,855,22,milk,6)
 dust(t,true)
}