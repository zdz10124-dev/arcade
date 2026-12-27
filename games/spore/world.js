'use strict';
const W=1600,H=900, G=390, sin=Math.sin,cos=Math.cos, PI=Math.PI, TAU=PI*2, round=Math.round, abs=Math.abs, min=Math.min,max=Math.max,clip=(n,a=0,b=1)=>min(b,max(a,n)),sq=(x,y)=>x*x+y*y;
let S,seed,screenT=0,mode='menu',muted=false,fast=1,lastFight=0;
function rnd(){seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296}
function noise(n){let x=Math.imul((n|0)^234819201,0x27d4eb2d);x=Math.imul(x^(x>>>14),0x56878d43);return ((x^(x>>>16))>>>0)/4294967296}
const N=[[800,562],[800,G],[547,G],[1053,G],[246,G],[1354,G],[68,G],[1532,G],[456,538],[1144,538],[178,610],[1422,610],[546,716],[1054,716],[347,G],[1253,G]];
const soil=[[0,1,-10],[0,8,36],[0,9,-36],[8,10,24],[9,11,-24],[8,12,29],[9,13,-29],[10,14,-28],[11,15,28]]
const bank=[[6,4],[4,14],[14,2],[2,1],[1,3],[3,15],[15,5],[5,7]]
const vias={}, lens={}, K=101;
for(const [i,j,z=0] of [...soil,...bank]){
 let [a,b]=N[i],[x,y]=N[j],d=round(Math.hypot(a-x,b-y)),arc=[];
 for(let u=0;u<=d;u++){
  let f=u/d,h=z*(sin(PI*f)+.37*sin(f*TAU));
  arc.push([round(a+(x-a)*f-(y-b)/d*h),round(b+(y-b)*f+(x-a)/d*h)])
 }
 vias[i*K+j]=arc;vias[j*K+i]=[...arc].reverse();lens[i*K+j]=lens[j*K+i]=d
}
const homes=[['菌圃',5,'每四秒长出一份粮'],['育儿室',6,'蚁群上限增至 26'],['西井',5,'打通左侧运粮捷径'],['东井',5,'打通右侧运粮捷径'],['蜜窖',9,'每趟额外带回一份粮'],['甲房',10,'兵蚁每次少受 3 点伤害']]
const levels=[['丰收',12,'两秒结一份粮'],['疗养',16,'全军每秒回复 3 点体力'],['刺藤',15,'西井每秒刺伤附近甲虫'],['刺藤',15,'东井每秒刺伤附近甲虫'],['蜜露',20,'每 12 秒可用一次急行'],['利齿',24,'兵蚁攻击提升四成']]
function price(){return 5+max(0,S.army.length+S.egg.filter(b=>b.r).length-4)}
const stride=60, DAY=54*60, foes=[ // hp, damage, cooldown, speed in tenths, radius
 [26,5,50,14,22],[58,8,64,10,31],[23,5,36,23,19],[340,15,56,10,56],[82,7,52,14,33],[95,9,84,15,36]]
const waves=[[34,0,-1,2],[38,0,1,2],[43,1,-1,1],[46,0,-1,1],
 [79,5,1,1],[82,2,1,3],[85,1,1,3],[87,0,-1,5],[90,5,-1,1],[93,1,1,3],[96,2,-1,3],[97,0,1,4],
 [131,5,-1,1],[133,2,1,5],[136,1,-1,5],[137,5,1,2],[139,0,1,6],[141,3,1,1],[142,1,1,3],[145,2,-1,4],[145,5,-1,1],[148,1,-1,3],[149,2,1,2]]

function say(text,d=129){S.notice=text;S.till=S.t+d}
function fx(k,x,y,n=1,c='#ffc84d',s=''){
 let v=S.fx;
 for(let i=0;i<n;i++)v.push({k,x,y,c,s,u:noise(S.t*123+v.length+133),v:noise(S.t*31+v.length*87),t:S.t,d:k==='word'?63:k==='ring'?31:k==='resin'?39:21+i%17});
 if(v.length>200)v.splice(0,v.length-200)
}
function pop(x,y,s,c){fx('word',x,y,1,c||'#fff6a8',s)}
function nextNode(){
 let n=N.length,D=Array.from(N,(_,i)=>Array.from(N,(_,j)=>i===j?0:99999)),F=Array.from(N,()=>Array(n).fill(-1));
 for(let [a,b] of [...bank,...soil]){
  if(b>=8&&a!==4&&a!==3&&!S.built[b===14?10:b===15?11:b])continue;
  D[a][b]=D[b][a]=lens[a*K+b];F[a][b]=b;F[b][a]=a
 }
 for(let k=0;k<n;k++)for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(D[i][k]+D[k][j]<D[i][j]){
  D[i][j]=D[i][k]+D[k][j];F[i][j]=F[i][k]
 }
 S.paths=F
}
function unit(role=0,initial=false){
 let id=S.uid++,k=initial?round(rnd()*151):0;
 let a={id,role,n:0,to:k?1:-1,p:k*10,x:800,y:562,wait:round(24*rnd()),face:id%2?1:-1,load:0,goal:0,turn:0,walk:0,carried:0,cd:0,hp:42,hit:-100};
 if(k)[a.x,a.y]=vias[1][k];(role?S.army:S.work).push(a);return a
}
function reset(hard=0){
 seed=742+hard;S={t:0,time:0,phase:0,day:1,daily:0,hard,food:0,hp:125,uid:1,cap:14,army:[],work:[],egg:[],insects:[],fx:[],notice:'',till:0,
  focus:0,dig:0,progress:0,built:{0:1,1:1},fruit:{2:21,3:21,4:28,5:28},harvest:0,seeds:0,claimed:{},away:0,routeMark:800,post:false,captured:0,
  raid:0,kills:0,alert:0,attack:0,resin:0,boost:0,storm:0,strike:0,queenHit:-500,
  event:-1,blast:0,blx:0,bly:0,finished:false,drip:0,roads:{},sent:0,up:0,turrets:[0,0],escape:0,shots:[],spentToDate:0,clock:0,grown:0,shout:0,flash:0,spent:0,loss:0,hitCount:0,
  amb:[0,0,0,0,0,0,1,1],pulse:0,flared:false,boss:false};
 screenT=0;fast=1;lastFight=-40;mode='play';nextNode()
 for(let i=0;i<7;i++)unit(0,true)
 unit(1,true);unit(1,true)
}
function visible(i){return S.harvest>0 && (i<=9||S.built[i%2?9:8])}
function beginDig(i){
 let [x,y]=N[i],[name,cost,desc]=homes[i-8];
 if(S.built[i]){
  let [label,need,note]=levels[i-8]
  if(S.built[i]===2)return say(label+'  ·  '+note)
  if(S.food<need)return say(label+'需 '+need+' 粮，'+note+'。')
  S.food-=need;S.built[i]=2;S.up++;fx('spark',x,y,23);sound('done');say(label+'  ·  '+note+'！',147);return
 }
 if(S.dig)return say('正在挖'+homes[S.dig-8][0]+'，先让工蚁完工。')
 if(S.food<cost)return short(cost)
 S.food-=cost;S.dig=i;S.progress=0;say('分出三只工蚁挖'+name+'，'+desc+'。',190);sound('dig')
}
function short(cost){say('还差 '+(cost-S.food)+' 份粮，点一处果实。');sound('no')}
function hatch(role){
 const cost=role?price():3
 if(S.work.length+S.army.length+S.egg.length>=S.cap){say(S.cap===14?'巢里住满了，挖右边的育儿室。':'巢里已经住满了。');sound('no');return}
 if(S.food<cost)return short(cost)
 S.egg.push({r:role,d:S.time+126+S.egg.length*13});S.food-=cost;S.grown++;sound('egg');fx('ring',800,558,1,'#ffefa4')
}
function goFood(n){
 if(!S.fruit[n])return say('这儿吃空了，天亮后再来。')
 if(!S.phase)S.phase=1;
 S.focus=n;fx('ring',N[n][0],G-23,1,'#edff9d');sound('tap')
 if(S.harvest)say('工蚁转向'+(n<4?'野草莓':'甜梨')+'。',76)
}
function rally(pos,quiet=false){
 S.routeMark=clip(pos,49,1551);S.post=pos!==800;S.away=0;
 if(!quiet){sound('call');fx('ring',pos,G);say(S.post?'兵蚁在旗帜处迎敌。按 R 召回。':'兵蚁回巢迎敌。',105)}
}
function raid(n){
 if(S.claimed[n]||S.amb[n]===0){say('金种已经搬回巢了。');return}
 if(!S.army.length)return say('先孵一只兵蚁。')
 if(S.away===n&&S.insects.some(e=>e.home===n)){say('点守卫甲虫，投下松脂。');return}
 rally(N[n][0],true);S.away=n;S.sent=1;sound('call');fx('ring',N[n][0],G)
 if(S.amb[n]===1){
  S.amb[n]=2;spawn(4,n===6?-1:1,n,0)
  if(S.hard||S.seeds)spawn(1,n===6?-1:1,n,60)
 }
 say('兵蚁出征！点甲虫，投松脂帮忙。',184)
}
function rescue(){
 if(!S.seeds){say('从林地两端搬回金种，再点蚁后救援。');return}
 if(S.flared){say('蚁后已经救援过一次。',87);return}
 if(!S.insects.some(e=>!e.home&&e.x>0&&e.x<W)){say('等敌军逼近，点蚁后震住它们。',108);return}
 S.pulse=132;S.hp=min(125,S.hp+30);S.flared=true;S.strike=10
 for(let a of S.army)a.hp=42
 sound('rescue');say('金种苏醒！全军回血，敌军定身。',137)
}
function cast(){
 if(S.boost>0)return say('气味还没散，等 '+Math.ceil(S.built[12]===2?(S.boost>960?(S.boost-720)/60:S.boost/240):S.boost/60)+' 秒。',70)
 S.boost=1440;sound('call');fx('ring',800,G,1,'#7ffff2');say('八秒急行！采食、挖掘、进攻加快。',130)
}
function shoot(e){
 if(S.resin>0)return say('松脂还要 '+Math.ceil(S.resin/60)+' 秒。',61)
 S.resin=480;S.blast=24;S.blx=e.x;S.bly=e.y;S.hitCount++
 fx('resin',e.x,e.y);fx('spark',e.x,e.y-5,18);sound('hit')
 for(let a of S.insects)if(sq(a.x-e.x,a.y-e.y)<135**2){a.hp-=32;a.glue=188;a.hit=S.t}
}
function spawn(j,dir,home,offset){
 let [hp,dmg,cd,speed,r]=foes[j];hp+=S.hard?round(hp*.59):0
 let x=home?N[home][0]-dir*(57+offset):800+dir*(827+offset)
 let e={id:S.uid++,j,home,dir,x,y:G,origin:x,px:x*10,py:G*10,hp,full:hp,dmg:dmg+S.hard,cd:0,rate:cd,speed,r,glue:0,walk:0,hit:-90}
 S.insects.push(e);return e
}
function doWork(a,index,fast){
 if(a.wait){a.wait--;return}
 if(a.to>=0){
  let key=a.n*K+a.to,d=lens[key],arc=vias[key],oldx=a.x;
  let rate=(a.load?22:27)+(a.id*7)%6
  if(fast)rate=round(rate*1.65)
  if(a.load===2)rate-=9
  if(S.storm&&a.y<=G+10)rate=round(rate*.63);
  a.p+=rate;a.walk+=rate;
  [a.x,a.y]=arc[min(d,round(a.p/10))];
  if(oldx!==a.x)a.face=a.x>oldx?1:-1;
  if(a.load)S.roads[key]=S.t;
  if(a.p>=d*10){a.n=a.to;a.to=-1;a.p=0;}
  return
 }
 if(a.load&&a.n===0){
  if(a.load===2){S.seeds++;S.alert=200;S.amb[a.goal]=0;S.hp=min(125,S.hp+16);say(S.flared?'金种归巢！蚁后恢复了体力。':'金种归巢！危急时点蚁后救援，仅一次。',219);fx('spark',800,531,18);sound('win')}
  else{
   let n=(a.goal>=4?2:1)+(S.built[12]?1:0);
   S.food+=n;S.harvest+=n;
   if(S.harvest<=3||S.t-S.drip>10){pop(800+(a.id%7-3)*11,515,'+'+n);sound('grain');S.drip=S.t}
  }
  a.load=0;a.wait=10+a.id%12;return
 }
 if(!a.load){
  let gold=[6,7].find(n=>S.amb[n]===3&&!S.claimed[n])
  let dig=S.dig&&index>0&&index<4;
  if(gold&&index===0){
   a.goal=gold;
   if(a.n===gold){a.load=2;S.claimed[gold]=1;sound('egg');fx('spark',a.x,G-30,10);return}
  }else if(dig){
   let src=S.dig<=9?0:S.dig%2?9:8;
   if(a.n===src){
    let key=src*K+S.dig,d=lens[key],u=min(d,round(S.progress*d/540))
    ;[a.x,a.y]=vias[key][u];a.walk+=20;a.face=N[S.dig][0]>a.x?1:-1;
    if((S.t+a.id)%10===0)fx('dust',a.x+12*a.face,a.y,3,'#eead67')
    if((S.progress+=fast?2:1)>=540){
     let i=S.dig;S.built[i]=1;S.dig=0;S.progress=0
     if(i===9)S.cap=26;
     for(let j of [1,2,3])if(S.work[j].n===src&&S.work[j].to===-1){S.work[j].n=i;[S.work[j].x,S.work[j].y]=N[i]}
     nextNode();fx('spark',...N[i],21);sound('done');say(homes[i-8][0]+'竣工，'+homes[i-8][2]+'。',160)
    }
    return
   }
   a.goal=src;
  }else{
   let n=S.focus
   if(!S.fruit[n]){n=[2,3,4,5].find(i=>S.fruit[i]>0)||0;S.focus=n}
   a.goal=n;
   if(a.n===n&&n){
    a.load=1;a.wait=14+(a.id*13)%17;S.fruit[n]--;fx('spark',a.x,G-13,2,'#ffdc73');return
   }
  }
 }
 let dest=a.load?0:a.goal;
 if(a.n!==dest&&S.paths[a.n][dest]!==-1){a.to=S.paths[a.n][dest];a.p=0}
}
function moveFighter(a,x,y,v){
 if(a.px===undefined){a.px=a.x*10;a.py=a.y*10}
 if(a.y>G&&x!==800)y=G,x=800;
 if(a.x!==800&&y>G)x=800,y=G
 let dx=x*10-a.px,dy=y*10-a.py;
 let delta=clip(dx,-v,v)
 if(dx!==0){a.px+=delta;a.face=dx>0?1:-1}
 else if(dy!==0)a.py+=clip(dy,-v,v)
 if(dx||dy)a.walk+=v;
 a.x=round(a.px*.1);a.y=round(a.py*.1);
}
function close(a,pool,pred){
 let t=null,d=1e10
 for(let b of pool)if(b.hp>0&&(!pred||pred(b))){
  let r=sq(a.x-b.x,a.y-b.y)
  if(r<d)t=b,d=r
 }
 return [t,Math.sqrt(d)]
}
function hit(a,b,p){
 a.face=b.x>a.x?1:-1;b.hp-=p;b.hit=S.t
 fx('spark',b.x,b.y-19,3, b.j===undefined?'#fd7254':'#ffde81')
 if(S.t-lastFight>6){sound(b.j===undefined?'thud':'snap');lastFight=S.t}
}
function battle(fast){
 S.shots=S.shots.filter(s=>S.t-s.t<s.d)
 if(S.insects.some(e=>!e.home&&abs(e.x-800)<101)&&S.post&&!S.away){
  rally(800,true);say('巢口遇袭！兵蚁紧急回援。',105)
 }
 let reserved={},closest=S.insects.some(e=>e.y>G);
 for(let i=0;i<=1;i++)if(S.built[10+i]===2&&S.time%60===0){
  let x=N[i+14][0], [a,d]=close({x,y:G},S.insects)
  if(a&&d<345){S.shots.push({x,y:G-38,X:a.x,Y:a.y-16,t:S.t,d:15,k:1});a.hp-=23;a.hit=S.t;fx('spark',a.x,a.y,4,'#97f1ce')}
 }

 for(let a of S.army){
  if(a.cd)a.cd--;
  let [enemy,d]=[null,1e8],best=1e7;
  for(let e of S.insects){
   if(e.hp<=0||e.x<0||e.x>W||e.home&&S.away!==e.home)continue
   if(!S.post&&e.y===G&&abs(e.x-800)>590&&abs(e.x-a.x)>126)continue
   if(S.post&&abs(S.routeMark-e.x)>(S.away?235:300)&&!e.home)continue
   let v=Math.hypot(a.x-e.x,a.y-e.y),limit=e.j===3?6:3
   let cost=v+max(0,(reserved[e.id]||0)-1)*86-abs(e.y-G)*2
   if((reserved[e.id]||0)>=limit)continue
   if(cost<best){enemy=e;d=v;best=cost}
  }
  if(enemy)reserved[enemy.id]=(reserved[enemy.id]||0)+1
  if(enemy){
   let reach=enemy.r+27
   a.face=enemy.x>a.x?1:-1
   if(d<=reach){if(!a.cd){hit(a,enemy,S.built[13]===2?10:7);a.cd=fast?16:26}continue}
   let v=(a.id%5-2)*7;
   moveFighter(a,enemy.y===G?enemy.x-a.face*(enemy.r+7+v):enemy.x,enemy.y,fast?58:37)
  }else{
   let dest=clip(S.routeMark+((a.id*67)%261-130),45,1555)
   moveFighter(a,dest,G,fast?53:32)
   if(S.t%61===0&&!S.post)a.face=dest>800?1:-1;
   if(a.hp<42&&S.time%38===0&&abs(a.x-800)<148)a.hp++
  }
 }
 for(let e of S.insects){
  if(e.hp<=0)continue
  if(e.stun>0){e.stun--;continue}
  if(e.cd>0)e.cd--
  if(e.glue>0)e.glue--
  let [a,d]=close(e,S.army)
  if(a&&d<e.r+31){
   e.face=e.x>a.x?-1:1;
   if(!e.cd){
    let dmg=e.dmg-(S.built[13]?3:0)
    hit(e,a,dmg);e.cd=e.rate
    if(e.j===3){for(let other of S.army)if(other!==a&&sq(other.x-e.x,other.y-e.y)<135**2){other.hp-=round(dmg*.75);other.hit=S.t}
    fx('ring',e.x,G-10,1,'#ff622f');S.strike=16}
   }
   continue
  }
  if(e.home)continue
  if(e.j===5&&abs(e.x-800)<395&&abs(e.x-800)>170&&!e.glue){
   if(!e.cd){e.cd=e.rate;S.shots.push({x:e.x,y:e.y-38,X:800,Y:544,t:S.t,d:31,k:2});sound("thud")}
   continue
  }
  if(e.y>501){
   if(!e.cd){
    S.hp=max(0,S.hp-e.dmg);S.queenHit=S.t;S.strike=14;e.cd=e.rate;fx('spark',800,548,10,'#ff6d4c');sound('thud')
   }
   continue
  }
  moveFighter(e,800,511,e.glue?3:e.speed);
 }
 for(let s of S.shots)if(s.k===2&&S.t-s.t===s.d-1){
  S.hp=max(0,S.hp-(S.hard?13:8));S.queenHit=S.t;S.strike=9;fx('spark',800,541,13,'#d1ef47');sound('thud')
 }
 for(let e of S.insects)if(e.hp<=0){
  S.kills++;let q=e.j===3?9:e.j===1?2:1;S.food+=q
  pop(e.x,e.y-44,'+'+q);fx('dust',e.x,e.y,12,'#a3ad6a');sound('break')
  if(e.j===3)S.boss=true
  if(e.home&&!S.insects.some(b=>b.home===e.home&&b.hp>0)){
   S.amb[e.home]=3;
   if(S.away===e.home)rally(800,true);
   say('守卫已退。工蚁正在搬金种。',138)
  }
 }
 for(let a of S.army)if(a.hp<=0){S.loss++;fx('dust',a.x,a.y,8,'#bb683c')}
 S.army=S.army.filter(a=>a.hp>0);S.insects=S.insects.filter(e=>e.hp>0)
}
function schedule(){
 let t=S.time;S.day=1+Math.floor(t/DAY);S.daily=t%DAY;
 if(S.daily===0){
  for(let [k,n] of [[2,21],[3,21],[4,28],[5,28]])S.fruit[k]=n;
  S.hp=min(125,S.hp+13);
  if(!S.post)rally(800,true)
  sound('done');say('天亮了。果实熟了，蚁后恢复体力。',151)
 }
 if(S.day===1&&S.time===16*60)say('两端各有一颗金种。点金种，派兵夺回。',218)
 if(S.daily===60*27&&S.day<=3){sound('warn');say('天黑了。点「回防」守住巢口！',182)}
 if(S.daily===6*60&&S.day===2)say('点带 ↑ 的巢室，花粮升级。刺藤能守住侧翼。',208)
 if(S.daily===8*60&&S.day===3)say('最后一夜，多孵兵蚁，升级甲房备战！',231)
 if(S.time===60*66){sound('rain');say('暴雨淋湿了地面，点「急行」加速搬运。',180)}
 S.storm=t>=3960&&t<5160||t>=7980&&t<8780
 if(S.storm&&(t===3970||t===8040||t===4700)){S.flash=15;sound('rain')}
 if(S.daily===0&&S.day===4&&!S.seeds)say('守住了！还得去两端搬回金种。',265)
 if(S.day>3&&S.daily===38*60)for(let i=-1;i<=1;i+=2)spawn(1,i,0,0)
 if(t%60!==0)return
 for(let [s,type,dir,n] of waves)if(s===t/60){
  if(type===5&&s===79)say("喷酸虫会远攻蚁后。派兵上前或点它！",195)
  if(type===3){sound('roar');say('铁甲王来了！点它投松脂，开急行。',215)}
  for(let j=0;j<n+(S.hard&&n>1?1:0);j++)spawn(type,dir,0,76*j)
  if(!S.post)S.routeMark=800
 }
}
function sim(){
 if(mode!=='play')return;
 S.t++;S.fx=S.fx.filter(f=>S.t-f.t<f.d);
 if(!S.phase)return;
 S.time++;schedule();
 if(S.boost>0)S.boost-=S.built[12]===2&&S.boost<=960?min(S.boost,4):1;if(S.resin>0)S.resin--;if(S.strike)S.strike--;if(S.flash)S.flash--;
 if(S.blast>0)S.blast--
 if(S.pulse>0){
  S.pulse--;let extent=32*(132-S.pulse)
  for(let e of S.insects)if(!e.rootHit&&e.x>=0&&e.x<=W&&abs(e.x-800)<extent&&extent<856){
   e.stun=137;e.hp-=12;e.rootHit=true;e.hit=S.t;fx('spark',e.x,e.y-20,11,'#fddf62')
  }
 }
 if(S.built[9]===2&&S.time%60===0)for(let a of S.army)a.hp=min(42,a.hp+3)
 if(S.built[8]&&S.time%(S.built[8]===2?120:240)===0){S.food++;pop(456,521,'+1');sound('grain')}
 for(let b of S.egg)if(S.time>=b.d){unit(b.r);fx('spark',800,564,7);sound('born')}
 S.egg=S.egg.filter(b=>b.d>S.time);
 const fast=S.boost>960;
 S.work.forEach((a,i)=>doWork(a,i,fast));battle(fast);
 if(S.hp<=0||S.time>=DAY*3&&S.seeds===2&&S.boss&&!S.insects.length){
  mode=S.hp>0?'win':'lose';S.finished=true;screenT=0;sound(mode==='win'?'win':'roar')
 }
}
