'use strict'
const cap=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)), {abs,sin,cos,floor,round,PI}=Math
const stages=[
 ['竹渡','青篁刀','mist',232,['cut','cut','double','cut']],
 ['枫桥','孤雁枪','maple',355,['spear','cut','spear','double','heavy']],
 ['雪峰','白发客','snow',515,['double','heavy','cut','spear']]
]
const moves={
 cut:[49,264,112,18,30,'横斩'],
 double:[41,252,110,15,18,'连斩'],
 second:[25,245,105,16,34,'追刀'],
 spear:[58,368,258,25,54,'穿云'],
 sky:[43,282,228,23,42,'踏雪'],
 heavy:[48,295,265,29,44,'破势']
}
const alias={ArrowLeft:'KeyA',ArrowRight:'KeyD',ShiftLeft:'Space',KeyI:'KeyK',KeyP:'Escape'}
const bind={KeyA:'a',KeyD:'d',KeyJ:'j',KeyK:'k',Space:'s',KeyL:'l',KeyM:'m',Enter:'ok',Escape:'esc',KeyR:'r',KeyH:'h',Digit1:'one',Digit2:'two'}
const ink='#181916',ivory='#fff5dc',red='#ae271e',rust='#953319',jade='#164f52'
const sceneKeys=['title','mist','maple','snow']
let seed=73,random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
let muted=false,frame=0,ctrl={},cursor=[-1,-1],touches={},buttons=[],S
let pendingPick=null
const postBattle=()=>['end','win','lose'].includes(S.mode)
let sfx=()=>{}
const unit=(kind,x,h)=>({kind,x,d:kind?-1:1,h,max:h,prev:h,v:0,walk:0,step:0,action:'idle',age:0,dur:0,cd:0,combo:0,glow:0,hurt:0,turn:0})
function init(){
 pendingPick=null;seed=73;S={mode:'title',loc:0,age:0,total:0,hold:0,sparks:[],trails:[],note:null,cd:0,qi:0,hero:unit(0,390,100),foe:unit(1,1210,190),hint:'',shake:0,light:0,flash:0,pause:false,manual:false,hard:false,save:{hits:0,parry:0,dodge:0,special:0,fail:0}}
 ctrl={};touches={}
}
init()
const stat=()=>({frame,scene:S.mode,age:S.age,paused:S.pause,manual:S.manual,area:S.loc,place:stages[S.loc][0],hard:S.hard,hero:{...S.hero},foe:{...S.foe},dash:S.cd,qi:S.qi,range:abs(S.hero.x-S.foe.x),attack:S.foe.move,hold:S.hold,tutorial:S.lesson,stats:{...S.save},muted})
const status=(mode)=>{pendingPick=null;S.mode=mode;S.age=0}
function begin(i=0,hard=false,repeat=false){
 if(!i&&!repeat)init()
 S.hard=hard;S.loc=i;S.hero=unit(0,379,100);S.foe=unit(i+1,1225,stages[i][3]+(hard?75:0));S.foe.cd=24
 Object.assign(S,{hold:0,shake:0,light:0,flash:0,lesson:0,known:hard,phase:0,queue:{},idx:0,note:null,cd:0,qi:0,guard:0,critical:0,hint:'',manual:false,pause:false,trails:[],sparks:[],lastHit:-80,lock:0})
 status('open');sfx('entry')
}
function fx(x,y,n=25,c=ink,power=1){
 for(let i=0;i<n;i++){
  let a=random()*6.28,v=(random()*20+1)*power
  S.sparks.push({x,y,vx:v*cos(a),vy:v*sin(a)*.75-3,c,r:1+random()*6,t:0,life:14+floor(random()*20),streak:i%3!==0})
 }
}
function msg(word,x,y,col=ink,life=44){S.note={word,x:cap(x,255,1345),y,col,life,t:0}}
function impact(x,y,v,col){
 fx(x,y,12+v,col);fx(x,y,8+v,ivory)
 S.shake=v;S.light=cap(v/45);S.hold=round(v*.62)
}
function pose(u,a,t=0){u.action=a;u.age=0;u.dur=t;u.step=0}
function hit(u,dmg,dir,stun,power){
 u.h=Math.max(0,u.h-dmg);u.hurt=12;u.v=dir*power
 if(stun>0)pose(u,'hurt',stun)
 impact(u.x-dir*20,574,power,ink);sfx('hit')
 if(!u.h){S.note=null;pose(u,'down',90);S.hold=16;S.shake=19;S.flash=12;status(u.kind?'end':'lose');sfx('fall')}
}
const gap=()=>abs(S.hero.x-S.foe.x)
function gain(q){let a=S.qi;S.qi=cap(a+q,0,100);if(a<100&&S.qi===100){sfx('full');S.flash=7}}
function strike(){
 let {hero:p,foe:b,critical}=S,c=p.combo,d=gap(),boost=p.boost
 sfx('slash',c)
 if(d>(boost?356:c===3?284:260)||p.d*(b.x-p.x)<0)return
 let wind=b.action==='wind'
 if(!boost&&(wind||b.action==='block')){
  poseBlock(b);impact(b.x-b.d*-77,580,6,'#e2a338')
  sfx('clang');gain(3);p.v=-p.d*6
  return
 }
 if(b.action==='leap'||!boost&&b.action==='swing')return
 let damage=boost?36:c===3?18:11
 S.save.hits++;gain(boost?14:9)
 hit(b,damage,p.d,boost?33:c===3?20:12,boost?21:c===3?14:7)
 if(boost)msg('回锋',b.x,363,red)
 S.lastHit=S.total
 b.cd=Math.max(0,b.cd-6)
 if(S.mode==='fight'&&b.cd<=0&&!boost&&b.action==='hurt'&&c===3){b.cd=0;b.hurry=true}
}
function poseBlock(b){b.glow=10}
function enemyAttack(b,move){
 b.move=move;b.red=['spear','heavy'].includes(move)
 let t=moves[move][0]-(S.hard?6:0)-(S.loc===2?4:0)
 if(!S.known&&((S.loc===0&&move==='cut')||(S.loc===1&&b.red))){
  S.lesson=S.loc===0?1:2;S.known=true;t+=35
 }
 b.d=Math.sign(S.hero.x-b.x)||1;pose(b,'wind',t)
 sfx(b.red?'danger':'warn')
}
function resolve(){
 let {hero:p,foe:b}=S
 let [t,r,l,damage,rest]=moves[b.move]
 let dmg=damage+(S.hard?5:0)
 sfx('whoosh')
 let safe=p.action==='dash'||p.action==='ult'||p.dodge>0
 if(safe||(p.x-b.x)*b.d<0||gap()>r){
  if(safe||(p.x-b.x)*b.d<0){
   S.save.dodge++;S.critical=46;gain(24);msg('穿影',p.x,375,jade);sfx('dodge')
  }
  return
 }
 if(!b.red&&p.action==='guard'){
  if(p.age<=(S.hard?14:21)){
   S.save.parry++;gain(38);S.critical=65;S.flash=9
   pose(b,'stun',67);b.v=-b.d*7;impact(p.x+p.d*110,572,16,'#e79928');sfx('parry');msg('弹刀',p.x,374,red);p.riposte=1
   b.cd=16
  }else{
   if(p.h>1&&!S.blockTipUntil)S.blockTipUntil=S.total+120
   p.v=-p.d*8;p.h=Math.max(1,p.h-5);gain(9)
   impact(p.x+p.d*104,554,6,'#eba733');sfx('clang');msg('守',p.x,370,ink,25)
  }
 }else{
  S.critical=0;hit(p,dmg,b.d,16,14)
  msg(b.red?'闪开！':'架住刀！',p.x,375,red)
 }
}
function tickActor(u){u.age++;u.step=0;u.x=cap(u.x+round(u.v),138,1462);u.v=Math.trunc(u.v*.83);if(u.glow)u.glow--}
function tickFoe(b,p){
 tickActor(b)
 if(b.action==='leap'){
  const k=b.age/b.dur
  b.x=round(b.takeoff+(b.landing-b.takeoff)*k)
  if(b.age%3===0)trail(b)
  if(b.age>=b.dur){
   fx(b.x,748,24,ink,.78)
   b.d=Math.sign(p.x-b.x)||b.d
   enemyAttack(b,b.move)
  }
 }else if(b.action==='wind'){
  let left=b.dur-b.age
  if(left===17)sfx('cue')
  if(left<=0){
   S.lesson=0;pose(b,'swing',13)
  }
 }else if(b.action==='swing'){
  if(b.age<=5)b.x=cap(b.x+b.d*Math.min(round(moves[b.move][2]/5),Math.max(0,b.d*(p.x-b.x)-127)),138,1462)
  if(b.age===5)resolve()
  if(b.action==='swing'&&b.age>=b.dur){
   if(b.move==='double')enemyAttack(b,'second')
   else {pose(b,'rest',moves[b.move][4]);b.cd=S.hard?6:16}
  }
 }else{
  b.d=Math.sign(p.x-b.x)||b.d
  if(b.action!=='idle'&&b.age>=b.dur)pose(b,'idle')
  if(b.action==='idle'){
   let moveset=S.phase?['heavy','second','double','spear','double']:stages[S.loc][4]
   let next=moveset[S.idx%moveset.length],d=gap(),range=moves[next][1]+moves[next][2]-63
   if(b.cd>0)b.cd--
   if(!b.cd&&d<=range){
    if((S.loc===1&&S.idx>0&&next==='spear')||(S.loc===2&&(S.idx%3===2||S.phase&&S.idx%2===0))){
     b.takeoff=b.x
     let span=S.loc===1?475:302
     let desired=p.x+(S.loc===2?1:-1)*b.d*span
     if(desired<145||desired>1455)desired=p.x+(p.x<800?1:-1)*span
     b.landing=cap(desired,168,1432)
     if(abs(b.landing-b.x)<130)b.landing=cap(b.x+160*b.d,163,1437)
     pose(b,'leap',S.loc===1?26:32);b.move=S.loc===2&&!['spear','heavy'].includes(next)?'sky':next
     sfx('dash');fx(b.x,742,20,ink,.7)
    }else enemyAttack(b,next)
    S.idx++
   }else if(d>range-42){
    b.step=1;b.x+=b.d*(S.loc+5+(S.hard?2:0));b.walk+=.18
   }else if(d<196&&b.cd){
    b.step=-1;b.x-=b.d*4;b.walk-=.14
   }
  }
 }
}
function trail(p){S.trails.push({u:{...p},t:0})}
function tickHero(p,b){
 tickActor(p)
 if(p.dodge)p.dodge--
 if(S.cd)S.cd--
 if(S.critical)S.critical--
 let a=p.action,dir=(ctrl.d?1:0)-(ctrl.a?1:0),q=S.queue,face=Math.sign(b.x-p.x)||p.d
 if(a==='dash'){
  if(p.age<=17){if(p.age%3===1)trail(p);p.x=cap(p.x+p.d*(p.age<13?29:16),138,1462)}
  if(p.age>=19)pose(p,'idle')
 }else if(a==='ult'){
  if(p.age===17){
   S.flash=15;S.shake=24;S.hold=14;sfx('fall')
   fx(b.x,565,90,red,2);p.x=cap(b.x+p.d*245,150,1450);S.save.special++
   hit(b,78,p.d,51,23);b.cd=15
  }
  if(p.age>47)pose(p,'idle')
  return
 }else if(a==='attack'){
  if(p.age<8&&gap()>139)p.x+=p.d*(p.boost?25:12)
  if(p.age===8)strike()
  if(p.age>=p.dur)pose(p,'idle')
 }else if(a==='guard'){
  if(!ctrl.k&&p.age>5)pose(p,'idle')
 }else if(a==='hurt'&&p.age>=p.dur)pose(p,'idle')
 if(S.mode!=='fight')return
 a=p.action
 if(a==='dash'||a==='hurt')return
 if(a!=='attack')p.d=face
 if(q.l&&S.qi>=100&&b.action!=='leap'){
  pose(p,'ult',48);S.qi=0;q.l=0;p.d=face;S.critical=0;S.note=null;sfx('focus');return
 }
 if(q.s&&!S.cd){
  p.d=dir||face;S.cd=38;pose(p,'dash',19);p.dodge=22;q.s=0;sfx('dash');fx(p.x,746,15,ink,.6);return
 }
 if(ctrl.k||q.k){
  if(a!=='guard'){pose(p,'guard');p.d=face;p.riposte=0;sfx('guard')}
  q.k=0
  return
 }
 if((ctrl.j||q.j)&&(a==='idle'||a==='guard'&&S.critical)){
  p.boost=!!S.critical;S.critical=0
  p.combo=p.boost?3:p.combo%3+1
  pose(p,'attack',p.combo===3?32:21);q.j=0;p.d=face;p.riposte=0
  return
 }
 if(p.action==='idle'){
  if(p.age>25)p.combo=0
  if(dir){p.step=dir*p.d;p.walk+=p.step*.22;p.x+=dir*9}
 }
}
function simulate(){
 let {hero:p,foe:b}=S
 if(S.pause)return
 S.age++
 for(let u of [p,b]){
  if(u.hurt)u.hurt--
  if(u.prev>u.h&&u.hurt===0)u.prev=Math.max(u.h,u.prev-2)
 }
 if(S.hold){S.hold--;S.age--;return}
 S.shake*=.82;S.light*=.63;if(S.flash)S.flash--
 S.trails=S.trails.filter(o=>++o.t<14)
 S.sparks=S.sparks.filter(o=>{o.x+=o.vx;o.y+=o.vy;o.vy+=.43;o.vx*=.94;return ++o.t<o.life})
 if(S.note&&++S.note.t>S.note.life)S.note=null
 if(S.mode==='open'&&S.age>=75)status('fight')
 if(S.mode==='end'||S.mode==='lose'){
  let dead=S.mode==='end'?b:p
  tickActor(dead);if(S.age===11){let winner=dead.kind?p:b;pose(winner,'idle');winner.d=Math.sign(dead.x-winner.x)||winner.d;winner.v=0}if(S.age===45)sfx('entry')
  if(S.mode==='end'&&S.loc===2&&S.age>=97){status('win');pose(p,'idle');sfx('full')}
  return
 }
 if(S.mode!=='fight')return
 S.total++
 if(S.loc===2&&!S.phase&&b.h<=b.max*.5&&!['swing','wind','stun','leap'].includes(b.action)&&p.action!=='ult'){
  S.phase=1;S.idx=0;S.flash=12;S.hold=15;S.shake=9
  pose(b,'idle');b.cd=36;msg('雪中刀',800,315,red,57);sfx('danger');gain(15)
 }
 tickHero(p,b)
 if(S.mode==='fight'&&p.action!=='ult')tickFoe(b,p)
 if(b.action!=='leap'&&p.action!=='dash'&&p.action!=='ult'&&gap()<125){
  let dir=Math.sign(b.x-p.x)||p.d,mid=cap((p.x+b.x)/2,202,1398)
  p.x=round(mid-63*dir);b.x=round(mid+63*dir)
 }
 for(let u of [p,b])u.x=cap(u.x,138,1462)
 for(let k of Object.keys(S.queue))if(S.queue[k])S.queue[k]--
}
function press(k,legacy=false){
 if(!k)return
 if(k==='m'){muted=!muted;sfx('guard');return}
 if(k==='back'){init();return}
 if(k==='h'){if(!legacy&&postBattle())return;S.manual=!S.manual;S.pause=S.manual||S.mode!=='title';return}
 if(S.manual){if(k==='esc'||k==='ok'||k==='close'){S.manual=false;if(S.mode==='title')S.pause=false}return}
 if(S.mode==='title'){
  if(['j','s','ok','one'].includes(k))begin()
  if(k==='two')begin(0,true)
  return
 }
 if(k==='r'&&S.mode!=='win'&&(legacy||!postBattle())){S.save.fail++;begin(S.loc,S.hard,true);return}
 if((S.mode==='end'||S.mode==='win'||S.mode==='lose')&&S.age>=38){
  if(k==='esc'){init();return}
  if(S.mode==='end'&&S.loc===2)return
  if(k==='ok'||legacy&&(k==='j'||k==='s')){
   if(S.mode==='win')init()
   else if(S.mode==='lose'){S.save.fail++;begin(S.loc,S.hard,true)}
   else begin(S.loc+1,S.hard)
  }
  return
 }
 if(k==='esc'&&['open','fight'].includes(S.mode)){S.pause=!S.pause;ctrl={};touches={};return}
 if(S.pause){if(k==='ok')S.pause=false;return}
 if(S.mode==='open'&&S.age>10){status('fight');if(k==='ok')return}
 if(S.mode==='fight')S.queue[k]=10
}
function controls(rows,legacy=false){
 const target=(a,b)=>buttons.find(t=>abs(t.x-a)<=t.w/2&&abs(t.y-b)<=t.h/2)?.k
 for(let [type,a,b,id=0] of rows){
  if(type==='down'||type==='up'){
   let k=bind[alias[a]||a]
   if(!k)continue
   if(type==='down'){if(!ctrl[k]){press(k,legacy);ctrl[k]=true}}
   else delete ctrl[k]
  }else{
   cursor=[a,b]
   if(type==='press'){
    const k=target(a,b)
    if(pendingPick?.id===id)pendingPick=null
    if(!legacy&&postBattle()&&(k==='ok'||k==='back')){
     if(S.age>=38)pendingPick={id,k,mode:S.mode}
    }else if(k){press(k,legacy);ctrl[k]=true;touches[id]=k}
   }else if(type==='release'){
    delete ctrl[touches[id]];delete touches[id]
    if(pendingPick?.id===id){
     const pick=pendingPick;pendingPick=null
     if(pick.mode===S.mode&&target(a,b)===pick.k)press(pick.k)
    }
   }
  }
 }
}
function update(rows,legacy=false){frame++;controls(rows,legacy);simulate()}
