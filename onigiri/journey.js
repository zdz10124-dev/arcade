'use strict';
const saveKey='onigiri.arcade.five-realms.1';
let page='',backPage='',notice='',storageOK=true,scrollCh=0,stepIn=0,herald=0;
const freshBook=()=>({scores:[0,0,0,0,0],crowns:[0,0,0,0,0],puzzle:Array(10).fill(false),unlocked:1,loadouts:[[]],resume:null,music:.7,sound:.8,quiet:false,calm:false,nightBest:0,chapter:0});
const okInt=(a,m=1e9)=>Number.isInteger(a)&&a>=0&&a<=m;
function validSkills(arr){return Array.isArray(arr)&&arr.length<=5&&arr.every((s,j)=>moves[j]?.some(v=>v[0]===s))}
function validPoint(q){
 return q&&okInt(q.ch,4)&&okInt(q.wave,4)&&okInt(q.hp,5)&&q.hp>0&&validSkills(q.skills)&&q.skills.length===q.ch+(q.wave>=2?1:0)&&['score','kills','banks','best','shots','leaks','tries','charge'].every(k=>okInt(q[k]))
}
function restore(){
 for(let key of [saveKey,saveKey+'.prev']){
  try{
   const b=JSON.parse(localStorage.getItem(key));
   if(!b||!okInt(b.unlocked,4)||!Array.isArray(b.puzzle)||b.puzzle.length!==10||![b.scores,b.crowns].every(a=>Array.isArray(a)&&a.length===5&&a.every(n=>okInt(n)))||!Array.isArray(b.loadouts)||!b.loadouts.every(s=>!s||validSkills(s)))continue;
   if(!validPoint(b.resume))b.resume=null;
   let v=Object.assign(freshBook(),b);
   for(let k of ['music','sound'])if(!Number.isFinite(v[k])||v[k]<0||v[k]>1)v[k]=.7;
   return v
  }catch{}
 }
 return freshBook()
}
const book=restore();
function keep(){
 try{
   let t=localStorage.getItem(saveKey);if(t&&t[0]==='{')localStorage.setItem(saveKey+'.prev',t);
   localStorage.setItem(saveKey,JSON.stringify(book));storageOK=true
 }catch{storageOK=false}
}
function audioScene(){
 if(page||game.phase==='win'||game.phase==='lost'||game.phase==='choice')Snd.scene(6);
 else Snd.scene(game.wave===4&&!game.puzzle?5:game.ch)
}
function applySound(){Snd.levels(book.music,book.sound);if(book.quiet===Snd.enabled)Snd.toggle()}

function closePages(){
 page='';backPage='';paused=false;stopAim();buttons=[];Snd.pause(false);mouse.active=false;mouse.inside=false;fx=[];frozen=shake=pulse=shieldHint=wound=flare=0;notice='';stepIn=0;herald=0
}
function openPage(dest){
 if(dest==='restart')backPage=paused?'paused':game.phase==='lost'?'lost':'home';
 stopAim();page=dest;buttons=[];menuAge=0;notice='';paused=false;mouse.active=false;Snd.pause(false);audioScene()
}
function home(){
 closePages();reset();audioScene()
}
function lastBuild(ch){
 return Array.from({length:ch},(_,i)=>book.loadouts[ch]?.[i]||book.loadouts[i+1]?.[i]||moves[i][0][0])
}
function startChapter(ch,skills=null,night=false){
 closePages();
 game=new Battle(event,ch);game.p.x=720;game.p.y=627;game.en=[];game.night=night;
 game.skills=skills?[...skills]:lastBuild(ch);game.buff=game.skills[0]||'';
 game.startWave(0);game.update(.01);stepIn=.4
}
function resumeAt(q,retry=false){
 if(!validPoint(q)){home();return}
 closePages();game=new Battle(event,q.ch);
 Object.assign(game,q);game.skills=[...q.skills];game.en=[];game.p.x=720;game.p.y=625;
 if(retry){game.hp=5;game.tries++}
 game.startWave(q.wave);game.update(.01);stepIn=.25
}
function hasProgress(){return !!book.resume&&(book.resume.wave>0||book.resume.ch>0)}
function requestChapter(ch){
 scrollCh=ch;if(hasProgress()){openPage('replace');return}
 if(ch===1&&!book.scores[0])openPage('startBuild');
 else startChapter(ch)
}
function startFromTrial(style){startChapter(1,[style])}
function complete(){
 const g=game;
 if(g.night){
  if(g.ch===4){g.record=g.score>book.nightBest;book.nightBest=Math.max(g.score,book.nightBest);keep();audioScene()}
  return
 }
 let tier=1+(g.tries===0?1:0)+(g.leaks===0&&g.tries===0?1:0);
 g.tier=tier;g.record=g.score>book.scores[g.ch];book.scores[g.ch]=Math.max(g.score,book.scores[g.ch]);book.crowns[g.ch]=Math.max(tier,book.crowns[g.ch]);
 book.resume=null;book.unlocked=Math.max(book.unlocked,Math.min(4,g.ch+1));
 if(g.ch<4)book.loadouts[g.ch+1]=[...g.skills];
 if(g.ch===4)book.loadouts[5]=[...g.skills];
 keep();audioScene()
}
function chapterEvent(k,e){
 if(k==='boss'||k==='wave'){
   herald=k==='boss'?1.35:0;if(!game.night){book.resume=game.checkpoint;book.chapter=game.ch;keep()}audioScene()
 }else if(k==='win')complete();
 else if(k==='choice'||k==='lost')audioScene();
 else if(k==='intro')audioScene();
 else if(k==='seal'){Snd.play('boss');effect('shock',e.x,e.y,.47,JADE,160)}
 else if(k==='blocked'){Snd.play('parry');shout('结界',e.x,e.y+96,JADE,30,.45)}
 else if(k==='break'){Snd.play('break');shout('破！',e.x,e.y+96,GOLD,58,.74);burst(e.x,e.y,JADE,29,1.4);shake=8;frozen=.09}
 else if(k==='drum'||k==='gate'||k==='crack'||k==='lamp'||k==='ice'){
   let col=(k==='gate'||k==='ice')?JADE:k==='crack'?RED:GOLD;
   Snd.play(({drum:'parry',gate:'gate',crack:'crack',lamp:'bell',ice:'switch'})[k]);
   effect('shock',e.x,e.y,k==='ice'?.57:.29,col,k==='ice'?e.r:96);
   burst(e.x,e.y,col,15);
   if(k==='crack'){shake=6;frozen=.039}
 }else if(k==='split'){burst(e.x,e.y,'#f77bff',17);Snd.play('switch')}
 else if(k==='heal'||k==='ward'||k==='lights'){
   Snd.play('heal');shout(k==='ward'?'不倒':k==='heal'?'+1':'灯火通明',e.x,e.y-64,GOLD,37,.78);
   if(k!=='heal')flare=.18
 }
}
class LanternRun extends Battle{
 constructor(i){
  super(event,Math.floor(i/2));this.index=i;this.spec=puzzles[i];this.phase='fight';this.en=[];this.wave=0;this.puzzle=true;this.tries=0;this.tip=false;this.fresh()
 }
 fresh(){
  this.p={...this.spec.p,vx:0,vy:0};this.phase='fight';this.hold=false;this.path=[];this.trail=[];this.timer=0;this.since=0;
  this.props=this.spec.lamps.map(a=>({...a,kind:a.gold?'G':'L',r:33,lit:false,flash:0}))
 }
 get canAim(){return this.phase==='fight'&&!this.moving}
 get reach(){return 1600}
 route(x,y){return plan(this.p.x,this.p.y,x,y,1600)}
 fire(x,y){
  if(!this.hold||!this.canAim)return false;
  this.path=this.route(x,y);this.hold=false;this.tries++;this.shots++;this.hitN=0;this.left=0;this.since=0;
  event('fire',{...this.p});return true
 }
 lightLamp(v){v.lit=true;v.flash=.25;event('lamp',v);this.hitN++}
 update(dt){
  this.timer+=dt;this.time+=dt;this.since+=dt;
  for(let t of this.trail)t.t+=dt;
  this.trail=this.trail.filter(t=>t.t<.18);
  for(let v of this.props)v.flash=Math.max(0,v.flash-dt);
  if(this.phase==='miss'&&this.timer>.68){this.fresh();if(this.sun)this.tip=true}
  if(this.moving){
   this.flight(dt);
   if(!this.moving){
    this.timer=0;
    if(this.needsLamp){this.phase='miss';Snd.play('wall')}
    else {this.phase='solved';if(!this.sun){book.puzzle[this.index]=true;keep()}else{Snd.scene(6);this.p.x=1205;this.p.y=460}Snd.play('win');burst(720,351,GOLD,40,2)}
   }
  }
 }
}
function practice(i){closePages();game=new LanternRun(i);audioScene()}
function adjust(key,d){
 if(key==='motion')book.calm=!book.calm;
 else if(key==='mute')book.quiet=!book.quiet;
 else{book[key]=Number(clamp(book[key]+d,0,1).toFixed(2));if(d>0)book.quiet=false}
 applySound();keep()
}
function action(key){
 if(key==='hall'){location.assign('../');return}
 let g=game;
 if(key==='skipEnd')openPage('ending');
 if(key==='home')home();
 if(key==='leave')openPage('map');
 if(key==='library')openPage('library');
 if(key==='settings'){backPage=page||'paused';openPage('settings')}
 if(key==='setback'){
  if(backPage==='paused'){page='';pause(true);audioScene()}
  else openPage(backPage)
 }
 if(key==='resume')resumeAt(book.resume);
 if(key==='skip')requestChapter(1);
 if(key==='nextChapter'){if(g.ch===4)finalShot();else startChapter(g.ch+1,g.skills)}
 if(key==='retryWave')resumeAt(g.checkpoint,true);
 if(key==='revisit')requestChapter(g.ch);
 if(key==='restart')openPage('restart');
 if(key==='yesRestart'){book.resume=null;keep();home()}
 if(key==='backPause'){if(backPage==='home')home();else{page='';if(backPage==='paused')pause(true);audioScene()}}
 if(key==='replaceOK'){
  if(scrollCh===1&&!book.scores[0])openPage('startBuild');else startChapter(scrollCh)
 }
 if(key==='tier'){deck=lastBuild(5);openPage('deck')}
 if(key.startsWith('deck:')){const [,j,l]=key.split(':');deck[+j]=moves[+j][+l][0];Snd.play('switch')}
 if(key==='rush')rushRound(0);
 if(key==='againRush')openPage('deck');
 if(key==='sunrise')finalShot();
 if(key.startsWith('volume:')){let [,k,n]=key.split(':');adjust(k,+n/10-book[k])}
 if(key==='againLamp')practice(g.index);
 if(key==='lampHint')g.tip=!g.tip;
 if(key==='lampNext'){if(g.index===9)openPage('library');else practice(g.index+1)}
 if(key==='opening'&&g.phase==='start'&&g.begin())g.fire(797,417);
 if(key==='motion'||key==='mute')adjust(key,0);
 if(key.startsWith('set:'))adjust(key.split(':')[1],Number(key.split(':')[2]));
 if(key.startsWith('chapter:'))requestChapter(+key.split(':')[1]);
 if(key.startsWith('puzzle:'))practice(+key.split(':')[1]);
 if(key.startsWith('pick:')){
  let skill=key.slice(5);if(page==='startBuild')startFromTrial(skill);else g.choose(skill);
  mouse.active=false;stepIn=.35;Snd.play('switch')
 }
}

function finalShot(){
 closePages();
 game=new LanternRun(9);game.sun=true;game.ch=4;
 game.spec={p:{x:296,y:505},angle:Math.atan2(-383,502),lamps:[{x:547,y:313.5},{x:798,y:122},{x:1049,y:313.5,gold:true},{x:1205,y:432.5,gold:true}]};
 game.fresh();game.tip=false;Snd.scene(6)
}

let deck=[];
function rushRound(ch){
 const last=game;closePages();game=new Battle(event,ch);
 game.night=true;game.en=[];game.skills=[...deck];game.buff=deck[0];game.p.x=720;game.p.y=620;
 if(ch){
   for(let k of ['score','banks','best','kills','shots','leaks','charge'])game[k]=last[k];
   game.hp=Math.min(5,last.hp+1)
 }
 game.startWave(4);game.update(.01)
}
