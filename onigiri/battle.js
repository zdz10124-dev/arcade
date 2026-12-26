'use strict';
const W=1440,H=810, L=119,R=W-L,T=122,B=701,LINE=706,TAU=Math.PI*2;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rand=(a,b)=>a+Math.random()*(b-a);
const len=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function plan(x,y,tx,ty,reach=1310,items=[],wind=false){
 const d=Math.hypot(tx-x,ty-y),broken=new Set();
 let vx=d>3?(tx-x)/d:0,vy=d>3?(ty-y)/d:-1,out=[],dist=0;
 for(let i=0;i<13&&reach>.01;i++){
  let ax=vx>1e-7?(R-x)/vx:vx< -1e-7?(L-x)/vx:Infinity;
  let ay=vy>1e-7?(B-y)/vy:vy< -1e-7?(T-y)/vy:Infinity;
  let l=Math.max(0,Math.min(reach,ax,ay)),obj=null;
  for(const v of items){
    if(v.broken||broken.has(v)||!'DRP'.includes(v.kind))continue;
    const rx=v.x-x,ry=v.y-y,h=vx*rx+vy*ry,rad=v.r+(v.kind==='P'?1:19);
    if(h<.001)continue;
    const root=rad*rad-(vx*ry-vy*rx)**2;
    if(root<.0001)continue;
    const f=h-Math.sqrt(root);
    if(f<.05||f>=l)continue;
    l=f;obj=v
  }
  let ex=clamp(x+vx*l,L,R),ey=clamp(y+vy*l,T,B);
  let segment={x,y,vx,vy,l,ex,ey,dist,i,obj};out.push(segment);
  x=ex;y=ey;reach-=l;dist+=l;
  if(reach<=.01)break;
  if(obj){
    if(obj.kind==='P'){
      const other=items.find(v=>v.kind==='P'&&v!==obj);
      if(other){x=other.x;y=other.y;segment.exit=other}
    }else{
      let nx=x-obj.x,ny=y-obj.y,push=2*(nx*vx+ny*vy)/(nx*nx+ny*ny);
      vx-=push*nx;vy-=push*ny;
      if(obj.kind==='R')broken.add(obj)
    }
  }else{
    if(ax<=ay+.001)vx=-vx;
    if(ay<=ax+.001)vy=-vy
  }
  if(wind&&i<3)reach+=132;
 }
 return out
}
const aimHit=(s,e,r)=>{let v=clamp((e.x-s.x)*s.vx+(e.y-s.y)*s.vy,0,s.l);return Math.hypot(s.x+v*s.vx-e.x,s.y+v*s.vy-e.y)<r};
const waves=[
 [[0,'rrr',.5,47],[2.8,'rrrr',.24,54],[5.6,'rrrr',.76,58],[8.7,'rrrrrrr',.5,65],[11,'rrrr',.25,72],[11,'rrrr',.75,72]],
 [[0,'b',.55,39],[3,'rbr',.23,45],[6,'brr',.79,53],[8.7,'rbrbr',.5,52],[12,'br',.18,61],[12,'rb',.82,61],[15,'brrbrrb',.5,63],[18,'rbr',.2,71],[18,'rbr',.8,71]],
 [[0,'rrxrr',.5,54],[2.8,'bxxb',.24,56],[5.3,'rrxrr',.8,81],[7.5,'rxr',.27,68],[8.6,'bb',.83,53],[11.4,'rrxbrxr',.5,71],[14,'bxb',.33,62],[16.5,'brxrb',.75,74],[19,'brrxrrb',.47,80],[22,'rbr',.65,76]],
 [[0,'brbrb',.53,52],[2.2,'rrx',.16,82],[3.4,'xrr',.85,84],[5.7,'rrbxbr',.5,58],[8.6,'bb',.17,69],[9.4,'brb',.74,65],[11,'rxrrrxr',.5,75],[13.9,'bxb',.58,78],[16.4,'brrxbrrb',.5,62],[19,'brrb',.21,80],[19,'brrb',.79,80],[22,'rxbrbrbxr',.5,81],[25,'brbrbrb',.5,83]],
 [[0,'k',.5,0]]
];
const waveTitle=['百鬼夜市','铁甲来袭','引火烧身','百鬼奔袭','雷鼓大王'];
class Battle{
 constructor(send,ch=0){this.ch=ch;this.skills=[];this.leaks=0;this.tries=0;this.clean=0;this.night=false;this.props=[];this.echo=null;this.pausedTime=0;
  this.send=send;this.hp=5;this.maxhp=5;this.score=0;this.combo=0;this.best=0;this.chain=0;this.kills=0;this.shots=0;this.banks=0;
  this.p={x:310,y:600,vx:0,vy:0};this.en=[];this.trail=[];this.path=[];this.left=0;
  this.phase='start';this.wave=-1;this.time=0;this.timer=0;this.hold=false;this.flame=0;this.power=false;this.buff='';this.charge=0;
  this.seq=0;this.cut=0;this.lock=0;this.confetti=0;this.boss=null;this.nextBoss=0;this.bossPhase=0;this.total=0;this.since=0;
  for(let i=0;i<5;i++)this.spawn(i===2?'x':'r',523+i*137,520-i*51.45,0,1);
 }
 get live(){return this.phase==='start'||this.phase==='fight'}
 get canAim(){return this.live&&(this.en.length>0||this.needsLamp)&&this.lock<=0}
 get reach(){return this.charge>=this.cap?1780:1310}
 get radius(){return this.charge>=this.cap?58:24}
 get moving(){return this.path.length>0}
 spawn(type,x,y,speed,age=0){
  let r={r:36,x:38,b:42,k:96,g:33,s:46,i:36,m:23}[type],hp=type==='k'?this.zone.hp+(this.night?18:0):type==='b'?3:1;
  let e={id:this.seq++,type,x,y,r,hp,health:hp,age,ice:0,v:speed*(this.night?1.36:1.13),flash:0,dy:0,alpha:rand(0,TAU),last:-1,touch:0,side:0};
  this.en.push(e);if(type==='k'){this.boss=e;this.sealBoss()}return e
 }
 group([_,str,pos,v]){
  const s=str.length, gap=114,cx=clamp(pos*(R-L)+L,L+gap*(s-1)/2,R-gap*(s-1)/2);
  for(let i=0;i<s;i++){
   const x=cx+(i-(s-1)/2)*gap;
   this.spawn(str[i],x,str[i]==='k'?226:148+(i%2)*39,v);
  }
  this.send('spawn',{x:cx,y:138})
 }
 begin(){
  if(!this.canAim)return false;
  this.hold=true;this.send('aim',this.p);return true
 }
 fire(tx,ty){
  if(!this.hold||!this.live)return false;
  this.hold=false;
  if(!this.en.length&&!this.needsLamp)return false;
  this.interrupted=this.moving&&this.path[0].i===0?(this.interrupted||0)+1:0;
  this.path=this.route(tx,ty);this.cascade=false;this.mainTargets=new Set();
  if(this.forecast)this.echo={x:this.p.x,y:this.p.y,path:plan(this.p.x,this.p.y,this.p.x*2-tx,ty,1220),u:0,done:new Set()};
  if(this.moving)this.trail.push({x:this.p.x,y:this.p.y,t:0,skip:true});
  this.power=this.charge>=this.cap;
  if(this.power)this.charge=0;
  this.left=0;this.shots++;this.actions=(this.actions||0)+1;this.hitN=0;this.since=0;
  this.send('fire',{...this.p,dir:Math.atan2(ty-this.p.y,tx-this.p.x),power:this.power});
  this.trail.push({x:this.p.x,y:this.p.y,t:0,power:this.power,bank:0});
  return true
 }
 get cap(){return this.skills.includes('sun')?6:9}
 get zone(){return realms[this.ch]}
 get level(){return stages[this.ch]?.[this.wave]}
 get needsLamp(){return this.props.some(v=>'LG'.includes(v.kind)&&!v.lit)}
 get forecast(){return this.has('mirror')&&this.shots%3===2}
 has(k){return this.skills.includes(k)}
 route(tx,ty){return plan(this.p.x,this.p.y,tx,ty,this.reach,this.props,this.has('wind'))}
 snapshot(){return {ch:this.ch,wave:this.wave,score:this.score,kills:this.kills,banks:this.banks,best:this.best,buff:this.buff,charge:this.charge,skills:[...this.skills],shots:this.shots,leaks:this.leaks,tries:this.tries,hp:this.hp,clean:this.clean,night:this.night}}
 startWave(w){
  this.wave=w;this.phase='fight';this.timer=0;this.next=0;this.nextBoss=3.6;this.bossPhase=0;this.since=0;this.props=props(this.level?.[2]);
  this.path=[];this.en=[];this.boss=null;this.power=false;this.hold=false;this.echo=null;this.guard=this.has('dawn');this.seal=false;this.pausedTime=0;this.cue=0;this.interrupted=0;this.actions=0;
  this.checkpoint=this.snapshot();
  this.send(w===4?'boss':'wave',{w});
 }
 choose(buff){
  if(this.phase!=='choice'||!moves[this.ch].some(v=>v[0]===buff))return;
  if(!this.ch)this.buff=buff;
  this.skills[this.ch]=buff;this.hp=Math.min(this.maxhp,this.hp+1);
  this.charge=Math.min(this.charge,this.cap);this.startWave(2)
 }
 hurt(e){
  e.dead=true;
  if(this.guard){
   this.guard=false;this.send('ward',e);
   for(let a of this.en)if(a.type!=='k'){a.dead=true;this.send('poof',a)}
   return
  }
  this.hp=Math.max(0,this.hp-1);this.leaks++;this.combo=0;this.chain=0;
  this.send('hurt',e);if(!this.hp)this.finish(false)
 }
 sealBoss(){
  let v=this.boss;if(!v||v.dead||!this.ch)return;
  this.seal=true;
  let key=this.ch===2?'L304,310 L1136,310 L720,560':this.ch===3?'R414,440 R1026,440':this.ch===4?'L346,390 G1094,390':'';
  this.props=this.props.filter(x=>'PD'.includes(x.kind));
  if(key)for(let part of key.split(' ')){
   let [x,y]=part.slice(1).split(',').map(Number),kind=part[0];
   this.props.push({kind,x,y,r:kind==='R'?48:28,lit:false,flash:0})
  }
  this.send('seal',v)
 }
 unseal(){
  if(!this.seal||this.boss?.dead)return;
  this.seal=false;this.boss.ice=2.6;this.send('break',this.boss);
  this.nextBoss=Math.max(this.nextBoss,this.timer+2.7)
 }
 lightLamp(v){
   v.lit=true;v.flash=.3;this.score+=350;this.send('lamp',v);this.pausedTime=.9;
   if(!this.needsLamp){
     this.unseal();
     this.send('lights',v);
     for(let a of [...this.en])if(!a.dead&&a.type!=='k')this.damage(a,5,true,true)
   }
 }
 bounce(s){
  const v=s.obj;
  if(!v){this.send('wall',{x:s.ex,y:s.ey,n:s.i+1});return}
  v.flash=.28;
  if(v.kind==='P'){
   this.send('gate',v);this.send('gate',s.exit);
   this.p.x=s.exit.x;this.p.y=s.exit.y;this.trail.push({x:this.p.x,y:this.p.y,t:0,skip:true})
  }else if(v.kind==='R'){
   if(v.broken){this.send('wall',{x:s.ex,y:s.ey,n:s.i+1});return}
   v.broken=true;this.send('crack',v);
   if(this.ch===3&&this.seal&&!this.props.some(t=>t.kind==='R'&&!t.broken))this.unseal();
   for(let a of [...this.en])if(!a.dead&&len(v,a)<174+a.r)this.damage(a,3,true,true)
  }else{
   if(this.ch===1&&this.seal){this.unseal();for(const a of [...this.en])if(a.type!=='k'&&!a.dead)this.damage(a,3,true,true)}
   this.send('drum',v)
  }
 }
 frost(e,r,life){
  for(let v of this.en)if(v.type!=='k'&&!v.dead&&len(v,e)<r)v.ice=life;
  this.send('ice',{...e,r})
 }
 echoStep(dt){
   if(!this.echo||!this.live)return;
   const a=this.echo;
   for(let step=0;step<dt*1570;step+=10){
    let s=a.path[0];if(!s){this.echo=null;break}
    a.u=Math.min(s.l,a.u+Math.min(10,dt*1570-step));
    a.x=s.x+s.vx*a.u;a.y=s.y+s.vy*a.u;
    for(let v of this.en)if(!v.dead&&!a.done.has(v)&&len(v,a)<v.r+25){
      a.done.add(v);this.damage(v,s.i?3:1,!!s.i,false,true)
    }
    if(a.u>=s.l){a.path.shift();a.u=0}
   }
 }
 bossStep(){
  const hot=this.bossPhase,x=this.boss.x<720?.8:.2;
  const attack=[hot?'rbr':(this.nextBoss<6?'rr':'rxr'),hot?'ggbg':'grg',hot?'bgib':'irb',hot?'sgxs':'srb',hot?'gbsg':'bgr'][this.ch];
  this.group([0,attack,x,hot?86:71]);
  if(hot)this.spawn(this.ch===4?'i':'x',clamp(this.boss.x,185,1255),361,90);
  this.nextBoss=this.timer+(hot?3.75:4.65)
 }
 finish(win){
  if(!this.live)return;
  this.phase=win?'win':'lost';this.hold=false;this.path=[];this.timer=0;
  this.send(this.phase,this.p)
 }
 damage(e,amount,bank,explosion=false,chain=false){
  if(e.dead)return;
  const armored=e.type==='b',king=e.type==='k';
  if(king&&this.seal){if(e.flash<=0)this.send('blocked',e);e.flash=.14;return}
  if(armored&&amount===1&&!bank){this.send('shield',e);return}
  if(king&&amount===1&&!bank)amount=.5;
  let n=Math.min(amount,e.hp);e.hp-=n;
  e.touch=.16;e.flash=.12;
  this.hitN++;this.combo++;this.best=Math.max(this.combo,this.best);this.chain=2.65;
  if(bank)this.banks++;
  const pts=(50+Math.min(15,this.combo)*10)*n*(bank?2:1);
  this.score+=pts;
  if(!king)e.dy=bank?-240:-130;
  if(e.hp<=0){
    e.dead=true;this.kills++;
    if(this.has('pool')&&this.kills%18===0&&this.hp<5){this.hp++;this.send('heal',this.p)}
  }
  this.send('hit',{...e,n,bank,explosion,chain,pts,combo:this.combo,kill:e.dead});
  if(!explosion&&!chain&&!this.power&&amount>=1){
   let prev=this.charge;this.charge=Math.min(this.cap,this.charge+1);
   if(prev<this.cap&&this.charge>=this.cap)this.send('ready',this.p)
  }
  if(!this.live)return;
  if(!king&&!explosion&&!chain&&bank&&this.has('ice'))this.frost(e,260,2.2);
  if(!explosion&&!chain&&bank)this.mainTargets?.add(e);
  if(this.mainTargets?.size>=3&&!this.cascade&&this.has('thunder')){
   this.cascade=true;
   for(const v of [...this.en])if(!v.dead&&v!==e){this.send('bolt',{a:e,b:v});this.damage(v,3,true,false,true)}
  }
  if(!this.live)return;
  if(king){
    if(e.dead){
     for(const v of this.en)if(!v.dead){v.dead=true;this.send('poof',v)}
     this.finish(true)
    }else if(e.hp<=e.health/2&&!this.bossPhase){this.bossPhase=1;this.sealBoss();this.send('anger',e);this.nextBoss=this.timer+.75}
  }else if(e.dead&&e.type==='s'){
    for(let n of [-1,1]){
     const u=this.spawn('m',clamp(e.x+n*51,L+6,R-6),Math.min(548,e.y-5),e.v*.95/(this.night?1.36:1.13), .23);
     u.alpha=n;u.touch=.06
    }
    this.send('split',e)
  }else if(e.dead&&e.type==='i'){this.frost(e,403,3.1)
  }else if(e.dead&&(e.type==='x'||(this.has('ember')&&bank&&!chain&&!explosion&&Math.random()<.42))){
    for(let v of this.props)if(v.kind==='R'&&!v.broken&&len(e,v)<225)this.bounce({obj:v});
    this.send('boom',e);
    for(const other of this.en)if(!other.dead&&len(other,e)<211+other.r)this.damage(other,3,bank,true)
  }else if(!chain&&!explosion&&bank&&this.buff==='spark'){
    let target=this.en.filter(v=>!v.dead&&v!==e&&len(v,e)<335).sort((a,b)=>len(a,e)-len(b,e))[0];
    if(target){this.send('bolt',{a:e,b:target});this.damage(target,2,true,false,true)}
  }
 }
 flight(dt){
  let d=dt*(this.power?2130:1830),p=this.p;
  while(d>.00001&&this.path.length&&this.live){
   const s=this.path[0],f=Math.min(s.l-this.left,d,9);
   this.left+=f;d-=f;
   p.x=s.x+s.vx*this.left;p.y=s.y+s.vy*this.left;p.vx=s.vx;p.vy=s.vy;
   this.trail.push({x:p.x,y:p.y,t:0,power:this.power,bank:s.i});
   for(let v of this.props){
    if(!v.lit&&'LG'.includes(v.kind)&&len(p,v)<v.r+(this.puzzle?24:29)&&(v.kind==='L'||s.i))this.lightLamp(v)
   }
   for(let e of this.en){
    if(!this.live)break;
    if(e.dead||e.age<.08||e.last===this.shots*20+s.i||e.touch>0)continue;
    if(len(p,e)>e.r+(this.power?58:24))continue;
    e.last=this.shots*20+s.i;
    let dmg=this.power?5:s.i>0?3:1;
    if(s.i>0&&this.buff==='blade')dmg+=2;
    this.damage(e,dmg,s.i>0)
   }
   if(this.left>=s.l-.01&&this.path.length){
    this.path.shift();this.left=0;
    if(this.path.length)this.bounce(s);
    else {this.send('rest',p);this.power=false;if(!this.hitN){this.combo=0;this.chain=0}}
   }
  }
 }
 update(dt){
  for(let t of this.trail)t.t+=dt;
  this.trail=this.trail.filter(t=>t.t<.18);
  this.lock=Math.max(0,this.lock-dt);
  if(!this.live){
   this.timer+=dt;
   if(this.phase==='gap'&&this.timer>1.13){
    if(this.wave===1){this.phase='choice';this.timer=0;this.send('choice',{})}
    else this.startWave(this.wave+1)
   }
   return
  }
  for(let v of this.props)v.flash=Math.max(0,v.flash-dt);let delta=dt*(this.hold?.105:1);this.pausedTime=Math.max(0,this.pausedTime-delta);
  this.time+=delta;this.timer+=delta;this.total+=this.phase==='start'?0:dt;
  this.chain=Math.max(0,this.chain-delta);
  if(!this.chain)this.combo=0;
  if(this.phase==='fight'){
   const script=this.level?.[3]||waves[this.wave];
   if(!this.en.length&&!this.moving&&this.next<script.length)this.timer=Math.max(this.timer,script[this.next][0]-.25);
   while(this.next<script.length&&this.timer>=script[this.next][0])this.group(script[this.next++]);
   if(this.boss&&!this.boss.dead&&this.timer>=this.nextBoss)this.bossStep()
  }
  this.since+=delta;
  for(const e of this.en){
   e.age+=delta;e.flash=Math.max(0,e.flash-dt);e.touch=Math.max(0,e.touch-delta);e.ice=Math.max(0,e.ice-delta);if(e.ice>0||this.pausedTime>0)continue;
   if(e.type==='k'){
    e.side+=delta*(this.bossPhase?1.46:1.05)*(this.ch===1?1.1:this.ch===4?.92:1);
    e.x=720+(this.ch===1?295:365)*Math.sin(e.side);
    e.y=(this.ch===1?218:238)+(this.ch===1?15:32)*Math.sin(e.side*1.9)
   }else if(e.age>.26&&e.v){
    e.y=Math.max(T+17,e.y+(e.v+e.dy)*delta);e.dy*=Math.exp(-delta*5);
    e.x=clamp(e.x+Math.sin(e.age*2+e.alpha)*delta*(e.type==='g'?223:e.type==='m'?78:26),L+4,R-4)
   }
  }
  if(!this.hold&&this.moving)this.flight(delta);if(!this.hold)this.echoStep(delta);
  if(!this.live)return;
  for(const e of this.en)if(!e.dead&&e.y+e.r*.65>=LINE&&this.live)this.hurt(e);
  this.en=this.en.filter(e=>!e.dead);
  if(!this.live)return;
  if(this.phase==='start'&&!this.en.length&&!this.moving){
    this.startWave(0)
  }else if(this.phase==='fight'&&this.next===(this.level?.[3]||waves[this.wave]).length&&!this.en.length&&!this.moving&&!this.needsLamp){
    this.phase='gap';this.timer=0;this.hold=false;this.echo=null;this.send('clear',{})
  }
 }
}

