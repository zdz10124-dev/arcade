"use strict";
const BUILD="sundown-03.2", FPS=60, W=1600,H=900,clip=(x,a,b)=>Math.max(a,Math.min(b,x)), div=(x,d)=>Math.trunc(x/d);
const faces=['fox','coon','rhino','barrel','boss','fuse','coin'];
const hands=[
 [['银蛇','划过铁甲，一次锁两枪','double'],['响尾','连倒三人，下一枪爆裂','blast']],
 [['满天星','仙人球的飞刺范围翻倍','powder'],['快枪套','开火和收枪快一倍','speed']]
];
const routes=[
 ["678","13","529","17 39","c3c5c7 024","1c8 049","0c394 167","c2c7 0389","10367 24589"],
 ["r2","r1 39","6r8 13","0t12 79","51r3t8 249","r2r4 56789","019r8 t2r4","68r7 1r34t5","c0r5t79 r4138","r1r2r3 5t6789"],
 ["0t12r4 68","12r3 c9r65","5r2t74 09r1","r0c7r4 1t389","c0r2c4 5t7r89","r0r12r3r4 567t89"]
];

// Campaign. Everything affecting play advances in integer ticks, including the
// train, the card fan, the draw duel and the position of the flying coin.
const titles=['落日镇','断桥峡','红沙谷','黑角','银灯矿井','红心号','日蚀镇','白头鹰'];
const scenes=[1,2,2,3,6,7,8,8];
const drafts=[0,1,3,4,5];
hands[3]=[['回马枪','最后一枪多打一次','echo'],['续命酒','连倒四人，回一颗星','heal']];
hands[4]=[['袖里枪','一次能锁八枪','eight'],['冷面','瞄准时，时间停住','still']];
hands[5]=[['金手指','每轮首发多打一次','twin'],['替身','挡住每场前两次伤害','spare']];
const gear=['rhino','star','plant','watch','','','hat','star','fox1','watch','rider','star'];
routes.push([],
 ['l1m3','m6l2m8','l0m2m4 c68','1l3m5m7 9','r0m1t2m4 l73','m0l6m3r4 1c9','l7r0m1m4 5m3c9','m5m7m9 l01c2r4','r0m2l4 c5m6t7m8c9','m1l2m3r4m6m8 0c5t79'],
 ['a1b2d3 m59','a5b2d9 r0c4','a9b1d7 r235','r0a3d5b8 17r4','a2b9d0 r156c8','b2d6a8 c1r34m7','a4m2d8 b5r1c09','r2d4c5b6a0 m7r89','d0b4a7 r1r2c3m56m9'],
 ['l5m2r3m8 1c7c9','a0d5b9 r2m4c67','m1l2t3m4r8 c0569','l0m8a9b4d6 1m3c57','l1r2m3t6r9 0c4m58','l4a1b7d3m0r8 5c69','l7m1c4a0b5d9 r2r3m68']
);
function bullets(s){return s.perks.includes('eight')?8:6}
function setupLater(s,chapter,bits){
 if(s.started||chapter<1||chapter>7)return;
 s.started=1;s.origin=chapter;s.stage=chapter;
 s.perks=drafts.filter(v=>v<chapter).map((v,i)=>hands[v][bits>>i&1][2]);
 resetStage(s)
}
function cardName(e){return ['A','2','3'][e.type-9]}
function sealed(s,e){
 return (e.type===7||e.type===4&&s.stage===7)&&s.foes.some(x=>x.type===8&&!x.dead)
}
function sweep(s){
 cue(s,'perfect');s.money+=600;fx(s,'flush',800,161,0,56);
 for(let e of s.foes){
  if(e.dead||e.type===8||e.type>=9||e.type===6||sealed(s,e))continue;
  if(e.wait){e.wait=0;e.life=16}
  fx(s,'metal',e.x,e.y,0,17);
  crash(s,e,e.type===4?8:3)
 }
}
function trick(s,e){
 if(sealed(s,e)){
  fx(s,'guard',e.x,e.y,0,31);cue(s,'shield');s.blocked=135;return true
 }
 if(e.type===8){
  e.dead=s.t;s.blocked=0;s.money+=150;fx(s,'open',e.x,e.y,0,26);cue(s,'perfect');
  return true
 }
 if(e.type>=9){
  if(e.type===9+s.card){
   e.dead=s.t;s.money+=100;cue(s,'card',s.card);fx(s,'take',e.x,e.y,s.card,22);s.card++;
   if(s.card===3)sweep(s)
  }else{cue(s,'shield');fx(s,'order',e.x,e.y,s.card,38)}
  return true
 }
 return false
}
function finalRound(s){
 const p=s.phase++%4;
 const level=s.bossHP<=16?2:s.bossHP<=32?1:0;
 const x=[800,490,1110,800][p];
 s.segment=level;
 enemy(s,4,x,327,2,[154,128,108][level]);
 const patterns=[
  ['l5m0c9','l9m4r6','l1c0m8','l4m9c5'],
  ['a0b7d4 r5c9','a9b4d6 m0c8','a8b0d5 c1m4','a1b9d0 r4c5'],
  ['l7a0b4d5 m1c9','l0d5b8a4 m9c3','l9a1d4b6 m0c8','l1a9b5d3 c0r4']
 ];
 group(s,patterns[level][p],0);
}
function loseHeart(s,e){
 if(s.tip)return;
 s.tip=42;s.streak=0;
 if(s.guard){s.guard--;cue(s,'shield');fx(s,'guard',177,150,1,28);return}
 s.life--;cue(s,'ouch');fx(s,'ouch',e.x,e.y,0,32)
}
function lastDraw(s){
 s.mode='draw';s.choiceAt=s.t;s.drag=0;s.fire=0;s.q=[];s.foes=[];s.delay=0;
 s.toss=null;s.pull=-1;s.duelTry=0;s.call=-1;s.drawTime=0;s.buffer=0;
 cue(s,'scene',8)
}
function duelInput(s,k,x,y){
 s.x=x;s.y=y;
 if(s.drawTime>0)return;
 if(k===1&&s.pull===-1){
  s.pull=s.t;s.call=s.t+57+[20,43,4,30][s.duelTry%4];cue(s,'focus')
 }
 if(k===4){s.pull=-1;s.call=-1;return}
 if(k===2&&s.pull>0){
  if(s.t<s.call){s.duelTry++;s.pull=-2;s.call=s.t+32;cue(s,'empty');return}
  s.drawTime=s.t;s.reaction=s.t-s.call;s.shots++;s.count++;
  s.money+=Math.max(500,2500-s.reaction*35);cue(s,'shot');cue(s,'perfect');
  fx(s,'shot',1198,435,0,16)
 }
}
function drawTick(s){
 if(s.drawTime){if(s.t-s.drawTime>54)finish(s,'won');return}
 if(s.pull>0&&s.t===s.call)cue(s,'coin');
 if(s.pull===-2&&s.t>=s.call)s.pull=-1
}

const spot=i=>[i%5*306+188,i<5?324:584];
function init(){
 return {t:0,mode:'play',stage:0,wave:0,phase:0,age:0,delay:0,foes:[],q:[],drag:0,charge:0,fire:0,mag:0,
   life:5,money:0,best:0,count:0,shots:0,streak:0,serial:0,chain:0,perks:[],primed:0,bonus:0,fx:[],seed:826599,
   x:800,y:750,ready:0,slow:0,locks:[],tip:0,duel:0,bossHP:28,checkpoint:null,roll:0,edge:0,travel:0,coast:0,buffer:0,started:0,choiceAt:0,flash:0,
   sfx:[],markTick:0,miss:0,retries:0}
}
function rnd(s,n){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed%n}
function fx(s,k,x,y,v=0,span=30){s.fx.push([s.t,k,x,y,v,span,rnd(s,65536)])}
function cue(s,k,i=0){s.sfx.push([s.t,k,i])}
function enemy(s,type,x,y,i,ttl,wait=0){
 const r=[86,79,92,73,119,68,72,89,71,66,66,66][type];
 s.foes.push({id:++s.serial,type,x,y:!ongoing(s)?y-28:y+(s.stage>=1&&s.stage<=3&&i>=5?43:s.stage===4&&i<5?83:s.stage===5&&i<5?30:s.stage===6&&i<5?73:s.stage>=4&&i>=5?43:0),i,r,hp:type===2?2:1,ttl,max:ttl,wait,life:0,dead:0,was:0})
}
function spawn(s){
 s.card=0;s.blocked=0;
 if(s.stage===7){finalRound(s);return}
 if(s.duel){
  const i=s.phase%3;
  const x=[800,500,1110][i];
  enemy(s,4,x,320,2,Math.max(115,154-s.phase*4));
  const lines=['05 49','r38 94','1r0 65','56 14','4r9 06','0r1 58'];
  group(s,lines[s.phase%6],26);
  if(s.phase>0)enemy(s,5,[1088,808,804][i],562,7,119,47);
  s.phase++;return
 }
 const a=routes[s.stage][s.wave];
 group(s,a,0);
 if(s.stage===2){let i=[3,4,3,2,1,2][s.wave];if(s.wave===5)s.foes=s.foes.filter(e=>e.i!==2);let [x,y]=spot(i);enemy(s,6,x,y,i,120)}
}
function group(s,a,wait){
 let type=0,n=0;
 for(let k of a){
  if(k===' '){wait+=51;n=0;continue}
  if('mlabd'.includes(k)){type=7+'mlabd'.indexOf(k);continue}
  if(k==='c'){type=1;continue}
  if(k==='r'){type=2;continue}
  if(k==='t'){type=3;continue}
  const i=+k,[x,y]=spot(i);
  let ttl=(type===1?111:type===2?190:165)-s.stage*12+Math.max(0,6-s.wave)*6+(n%4)*16;
  if(type===3)ttl=9999;
  enemy(s,type,x,y,i,ttl+(type===7?32:0),type>=8?0:wait+n*7);n++;type=0
 }
}
function resetStage(s){
 s.checkpoint=[s.money,s.count,s.shots,s.best];s.age=0;s.freeze=0;s.wave=0;s.phase=0;s.delay=0;s.travel=0;s.coast=0;s.buffer=0;
 s.mode='play';s.foes=[];s.fx=[];s.life=5;s.edge=0;s.guard=s.perks.includes('spare')?2:0;s.bossHP=s.stage===7?48:28;s.duel=s.stage===3||s.stage===7?1:0;s.streak=s.primed=s.bonus=s.chain=s.mag=s.fire=s.drag=s.slow=0;
 s.q=[];s.locks=[];s.ready=0;s.tip=0;s.miss=0;spawn(s);cue(s,'scene',s.stage?scenes[s.stage]:0)
}
function pointOn(ax,ay,bx,by,x,y,r){
 const dx=bx-ax,dy=by-ay,a=x-ax,b=y-ay,L=dx*dx+dy*dy,dot=a*dx+b*dy;
 if(dot<=0)return a*a+b*b<=r*r?0:-1;
 if(dot>=L)return (x-bx)**2+(y-by)**2<=r*r?L:-1;
 return (a*dy-b*dx)**2<=r*r*L?dot:-1
}
const ongoing=s=>s.stage>0||s.wave>0;
function select(s,ax,ay,x,y){
 let targets=[];
 for(let e of s.foes){
  if(e.dead||e.wait||e.life<1)continue;
  let d=pointOn(ax,ay,x,y,e.x,e.y,e.r+9);
  if(!e.was&&d>=0)targets.push([d,e]);
  e.was=+( (e.was||d>=0)&&(x-e.x)**2+(y-e.y)**2 < (e.r+23)**2 )
 }
 targets.sort((a,b)=>a[0]-b[0]||a[1].id-b[1].id);
 for(let [,e] of targets){
  const existing=s.q.filter(k=>k===e.id).length;
  let need=e.type===4?bullets(s):e.hp;
  if(existing>=need)continue;
  let n=e.type===2&&s.perks.includes('double')?2:1;
  while(n--&&s.q.length<bullets(s)){
   s.q.push(e.id);s.markTick=s.t;cue(s,'mark',s.q.length-1);fx(s,'mark',e.x,e.y,0,13)
  }
 }
}
function release(s){
 if(!s.drag)return;s.drag=0;
 if(!s.q.length){s.miss=76;cue(s,'empty');return}
 s.chain=0;s.mag=s.q.length;s.fire=1;s.miss=0;
 s.bonus=s.primed;s.primed=0;s.locks=[];
}
function input(s,[k,x,y]){
 if(k===0&&s.mode==='draft'){s.x=x;s.y=y;return}
 if(k===7){setupLater(s,x,y);return}
 if(s.mode==='draw'){duelInput(s,k,x,y);return}
 if(k===5){if(s.mode==='draft'&&s.t-s.choiceAt>(s.stage===3?68:15)&&(x===0||x===1)){
   let from=s.stage;s.perks.push(hands[s.stage][x][2]);s.stage++;resetStage(s);fx(s,'pick',1475,148,from*2+x,105);cue(s,'upgrade');if(s.stage===1)cue(s,'train')
 }return}
 if(k===6){if(s.mode==='lost'&&s.t-s.choiceAt>18){[s.money,s.count,s.shots,s.best]=s.checkpoint;s.retries++;resetStage(s);if(!s.stage){s.foes.forEach((e,i)=>{e.life=80;e.wait=0;if(i===1)e.type=1});cue(s,'scene',1)}}return}
 if(s.mode==='won'&&k===1){
   s.x=x;s.y=y;let d=s.t-s.choiceAt;
   if(d>67&&d<95) return;
   if(d>=95){fx(s,'shot',x,y,1,12);cue(s,'shot',1);s.toss=[x,y,s.t];}
 }
 if(s.mode!=='play')return;
 let ax=s.x,ay=s.y;s.x=x;s.y=y;
 if(k===4){s.buffer=0;s.drag=0;if(!s.fire)s.q=[];return}
 if(k===2)s.buffer=0;
 if(k===1&&(s.fire||s.delay)){s.buffer=1;return}
 if(k===1&&!s.fire&&!s.delay&&!(s.duel&&s.age<88)){
  if(!s.started){s.started=1;cue(s,'scene',1)}
  s.buffer=0;s.drag=1;s.charge=0;s.q=[];s.locks=[];s.miss=0;for(let e of s.foes)e.was=0;cue(s,'focus');ax=x;ay=y
 }
 if(s.drag){select(s,ax,ay,x,y);if(k===2)release(s)}
}
function finish(s,kind){
 s.mode=kind;s.choiceAt=s.t;s.buffer=0;s.drag=s.fire=0;s.q=[];s.locks=[];
 cue(s,'scene',kind==='lost'?5:kind==='won'?4:0);
 if(kind!=='lost')cue(s,'win')
}
function crash(s,e,power=1){
 if(e.dead||trick(s,e))return;
 e.hp-=power;
 if(e.type===6){
    e.dead=s.t;s.money+=250;
    if(s.mag-s.q.length===1){s.freeze=76;cue(s,'upgrade');fx(s,'freeze',800,152,1,56)}
    else fx(s,'pop',e.x,e.y,250,35);
    return
 }
 if(e.type<3&&e.ttl<=48&&e.hp<=0){s.money+=200;fx(s,'counter',e.x,e.y,0,47);cue(s,'crit',2)}
 if(e.type===4){
  s.bossHP=Math.max(s.stage===7?32-s.segment*16:0,s.bossHP-power);e.hp=s.bossHP;
  s.money+=100*power;
  fx(s,'metal',e.x+42-rnd(s,85),e.y+42-rnd(s,85),1,12);
  if(e.hp){s.edge=s.t;return}
 }
 if(e.hp>0){fx(s,'metal',e.x,e.y,0,24);e.life=35;cue(s,'armor');return}
 e.dead=s.t||1;
 if(e.type!==3){s.chain++;s.count++}
 const v=e.type===4?2500:e.type===3?25:(e.type===2?180:100)+50*(s.chain-1);
 s.money+=v;s.best=Math.max(s.best,s.chain);
 fx(s,'pop',e.x,e.y,v,39);
 if(e.type===3||e.type===5)explode(s,e);
}
function explode(s,e){
 const range=s.perks.includes('powder')?816:415;
 fx(s,'blast',e.x,e.y,range,28);cue(s,'boom');
 for(let o of s.foes){
  if(o.type!==6&&o.type<8&&o!==e&&!o.wait&&!o.dead&&(o.x-e.x)**2+(o.y-e.y)**2<=range**2)crash(s,o,o.type===4?5:2)
 }
}
function shoot(s){
 const i=s.mag-s.q.length,id=s.q.shift(),e=s.foes.find(e=>e.id===id);
 s.shots++;
 if(!e)return;
 s.locks.push([s.t,e.x,e.y]);
 cue(s,s.bonus&&i===0?'crit':'shot',i);
 fx(s,'shot',e.x+rnd(s,35)-17,e.y+rnd(s,35)-17,i,14);
 if(!e.dead){
  let extra=+(s.perks.includes('twin')&&i===0)+ +(s.perks.includes('echo')&&s.q.length===0);
  let shield=sealed(s,e);crash(s,e,1+extra);
  if(!shield&&s.bonus&&!i&&e.type!==3&&e.type!==5&&e.type<8)explode(s,e)
 }
 if(!s.q.length){
  if(s.chain>=3){
   if(s.perks.includes('blast'))s.primed=1;
   if(s.perks.includes('heal')&&s.chain>=4&&s.life<5){s.life++;fx(s,'heal',197,131,0,46);cue(s,'coin')}
   fx(s,'chain',800,151,s.chain,50);cue(s,'crit',s.chain)
  }
  s.ready=s.t+10; s.streak+=s.chain;
  if(s.stage===7&&s.bossHP>0&&s.bossHP===32-s.segment*16){s.delay=16;fx(s,'phase',800,164,s.segment+2,57);cue(s,'perfect')}
  if(s.bossHP===0){if(s.stage===3)finish(s,'draft');else lastDraw(s);return}
 }
 if(s.fire===0&&s.mode!=='play')return;
 s.fire=s.q.length?(s.perks.includes('speed')?3:6):s.perks.includes('speed')?6:12
}
function nextWave(s){
 s.foes=[];s.delay=0;
 if(!s.duel&&++s.wave>=routes[s.stage].length){
   if(drafts.includes(s.stage)){finish(s,'draft');return}
   s.stage++;resetStage(s);cue(s,'warn');return
 }
 spawn(s)
}
function tick(s,events=[]){
 s.sfx=[];s.t++;
 s.roll=Math.imul(s.roll^s.t,16777619)>>>0;
 for(let [k,x,y] of events)s.roll=Math.imul(s.roll^(k*2097152+x*1024+y),16777619)>>>0;
 if(s.mode==='play'&&s.buffer&&!s.delay&&!s.fire)input(s,[1,s.x,s.y]);s.fx=s.fx.filter(a=>s.t-a[0]<a[5]);
 for(const e of events)input(s,e);
 if(s.mode==='draw'){drawTick(s);return}
 if(s.mode!=='play')return;
 if(!s.started)return;
 s.age++;if(s.blocked)s.blocked--;if(s.miss)s.miss--;
 if(s.drag){
  if(ongoing(s)&&++s.charge>=156)release(s);
  if(s.drag){s.locks.push([s.t,s.x,s.y]);if(s.locks.length>14)s.locks.shift();select(s,s.x,s.y,s.x,s.y)}
 }
 if(s.fire>0){
  if(!--s.fire){
   if(s.q.length)shoot(s);
   else {s.locks=[];cue(s,'reload');s.mag=0}
  }return
 }
 if(s.delay){if(!--s.delay)nextWave(s);return}
 if(s.foes.every(e=>e.wait||e.dead||e.type===3||e.type===6||e.type>=8)&&!s.foes.some(e=>e.wait)){
  if(!s.drag)s.delay=20;return
 }
 
 if(s.drag&&ongoing(s)&&s.charge%4!==0)return;
 const stop=s.freeze>0||s.drag&&s.perks.includes('still');if(s.freeze>0)--s.freeze;
 if(s.duel&&s.age<88||s.stage===1&&s.age<73)return;
 if(s.stage>0&&s.stage<4&&!stop){
  let track=s.travel%240;
  s.coast=div(((track<120?track:240-track)-60)*(s.stage===1?69:97),60);
  for(let e of s.foes)if(!e.dead&&e.i<5&&e.type!==4)e.x=spot(e.i)[0]+s.coast;
  s.travel++;
 }
 if(s.stage>=4&&!stop){s.travel++;let u=s.travel%180;for(let e of s.foes)if(!e.dead&&e.type!==4&&e.type!==8&&s.stage>=5)e.x=spot(e.i)[0]+div((u<90?u-45:135-u)*(e.i<5?1:-1)*5,4)}
 if(s.tip>0)s.tip--;
 for(let e of s.foes){
  if(e.dead)continue;
  if(e.wait){--e.wait;continue}
  e.life++;
  if(!ongoing(s)||stop||e.type>=8||e.type===3||e.life<15)continue;
  if(--e.ttl===48)cue(s,'warn');
  if(e.ttl<=0){
   if(e.type===6){e.dead=s.t;continue}
   loseHeart(s,e);
   e.ttl=e.max;
   if(e.type===5)e.dead=s.t;
   if(!s.life){finish(s,'lost');return}
  }
 }
 if(s.duel&&s.foes[0].life>(s.stage===7?240:171)&&!s.drag){s.delay=12;return}
}
function begin(){
 const s=init();resetStage(s);s.foes.forEach((e,i)=>{e.life=80;e.wait=0;if(i===1)e.type=1});return s
}