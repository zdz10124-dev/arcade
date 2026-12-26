'use strict';
const W=1440,H=810,SURF=180,DEEP=710,TAU=Math.PI*2,
 clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rand=(a,b)=>a+Math.random()*(b-a),
 pick=a=>a[Math.floor(Math.random()*a.length)],sqr=x=>x*x;
const goalName=(g,z)=>({mail:'捞信瓶',fish:'拍照片',kinds:'拍不同生物',score:'得分',link:'一钩拍照',chest:'找宝箱',star:'拾金星',rare:'拍传说',special:z===1?'拍守灯人':'拍海龟或飞毯',both:'信瓶与照片'})[g[0]];
function goalValue(g,r){
 return g[0]==='both'?Math.min(r.mail/g[1],r.fish/g[2]):r[g[0]]/g[1];
}
function goalLine(g,z,r=null){
 const [k,v,b]=g;
 const part=(l,n)=>r?Math.min(r[l],n)+' / '+n:n;
 if(k==='both'&&r)return '信瓶 '+part('mail',v)+'　照片 '+part('fish',b);
 if(r)return goalName(g,z)+' '+part(k,v);
 if(k==='both')return '捞到 '+v+' 只信瓶，拍下 '+b+' 张照片';
 return {fish:'拍下 '+v+' 张照片',mail:'捞到 '+v+' 只信瓶',kinds:'拍到 '+v+' 种生物',chest:'捞到 '+v+' 个宝箱',link:'一钩拍 '+v+' 张',star:'拾取 '+v+' 颗金星',score:'得到 '+v+' 分',rare:'拍到 '+v+' 张传说照片',special:(z===1?'给守灯人拍 ':'给海龟或飞毯拍 ')+v+' 张'}[k];
}
class Voyage {
 constructor(level,gear,perk,assist,emit,arcade=false){
  this.n=level;this.zone=Math.floor(level/4);this.job=jobs[level];
  this.gear=[...gear];this.perk=perk;this.emit=emit;this.arcade=arcade;
  this.assist=assist;this.animals=[];this.clock=0;this.life=0;this.phase='ready';
  this.x=this.tx=720;this.vx=0;this.y=SURF+29;this.boat=660;this.dir=0;this.bubble=0;
  this.stats={score:0,fish:0,kinds:0,link:0,rare:0,mail:0,chest:0,star:0,special:0};
  this.photos=Array(24).fill(0);this.hits=0;this.cast=0;this.spare=gear[3];
  this.max=arcade?8:this.job[0]+gear[4]+(assist?2:0);
  this.sang=false;this.echo=0;this.echoTime=0;this.tut=!arcade&&level===0;
  this.closest=null;this.won=false;this.flashtime=0;this.shake=0;this.burst=0;
  this.restock();
 }
 get resonance(){return this.n>=4&&!this.sang&&this.stats.fish>=8}
 sing(){
  if(!this.resonance||!this.live||this.struck)return false;
  this.sang=true;this.echoTime=.95;this.echoX=this.x;this.echoY=this.y;
  this.power=Math.max(this.power,.9);this.emit('song',this.x,this.y);
  for(const a of this.animals){
   if(!a.dead&&Math.hypot(a.x-this.x,a.y-this.y)<=225)this.hit(a)
  }
  return true
 }
 get progress(){return this.job.slice(1,4).map(g=>goalValue(g,this.stats)>=1)}
 get ready(){return this.phase==='ready'}
 get live(){return this.phase==='down'||this.phase==='up'}
 get reach(){return 35+this.gear[0]*4+(this.assist?10:0)}
 get shield(){return this.bubble+this.spare}
 get current(){return this.n<4&&!this.arcade?0:(this.n>=12||this.arcade?Math.cos(this.clock*1.11)*190:((this.n+this.cast+(this.ready?1:0))%2?1:-1)*140)}
 get band(){return 407+Math.sin(this.clock*.65)*25}
 restock(){
  this.phase='ready';this.wait=0;this.power=0;this.combo=0;this.pics=0;this.mailThis=0;this.struck=false;this.bubble=+(this.perk===3);
  this.focusMax=(1.6+.7*this.gear[2])*(this.perk===5?2:1);
  this.focus=this.focusMax;this.slow=false;this.animals=[];this.y=SURF+29;this.spawn();
 }
 spawn(){
  const n=this.n,z=this.zone,group=this.animals,early=this.tut&&this.cast===0;
  function add(key,y,x=null,speed=0,id=-1,rx=0){
   let xx=x,tries=0;
   if(xx===null)do{
    xx=rand(92,1348);
   }while(tries++<80&&group.some(a=>sqr((a.x-xx)/141)+sqr((a.y-y)/82)<1));
   const dir=Math.random()>.5?-1:1;
   group.push({key,x:xx,y,home:y,x0:xx,speed,id,phase:rand(0,TAU),dir,flip:dir,rx,dead:false,offset:0,lift:0});
  }
  if(early)add('bottle',438,720);
  else{
   const left=rand(175,500),right=rand(930,1260);
   add('bottle',rand(342,417),this.cast%2?right:left,0,-1,z*10);
   add('bottle',rand(575,664),this.cast%2?left:right,0,-1,z*16);
   if(this.arcade)add('bottle',490,720,0,-1,140);
  }
  if(!early){
   add('chest',685);
   if(n===5)add('chest',570);
   if(n>=2||this.arcade)add('star',rand(292,390));
   if(this.perk===1||n>=8||this.arcade)add('star',rand(485,590));
  }
  let hazard=this.tut?0:this.arcade?4+Math.floor(this.cast/2):Math.min(6,1+Math.floor(n*.36));
  if(this.assist)hazard=Math.ceil(hazard*.65);
  for(let k=0;k<hazard;k++)add('jelly',335+305*((k+.35)/hazard),null,0,-1,n===1?45:80+z*35);
  const layers=early?[[0,1,0],[2,0],[2,3,1],[1,3,4],[4,2]]:[[0,1,0,1],[1,0,2,0],[2,3,3],[4,3,4],[5,4,2]];
  if(early)add('f0',291,680,22,0);
  for(const [row,items] of layers.entries()){
   for(const i of items){
    let id=z*6+i;
    if(this.arcade)id=i+Math.floor(rand(0,4))*6;
    add('f'+id,265+row*99+rand(-21,21),null,(i===5?129:rand(38,87))*(1+z*.19),id);
   }
  }
 }
 target(a){
  if(this.arcade)return a.key==='bottle';
  const g=this.job[1][0],i=a.id%6;
  if(this.won)return false;
  if(g==='mail'||g==='both')return a.key==='bottle'&&this.stats.mail<this.job[1][1];
  return g==='kinds'?a.id>=0&&!this.photos[a.id]:g==='special'?this.special(a):g==='rare'?i===5:a.key===g;
 }
 special(a){return this.zone===1?a.id===9:(a.id===13||a.id===16)}
 action(){
  if(this.ready){
   this.cast++;this.phase='down';this.wait=0;this.lastscore=this.stats.score;
   this.emit('cast',this.x,this.y);
  }else if(this.phase==='down'&&this.y>273){
   this.phase='up';this.emit('reel',this.x,this.y);
  }
 }
 hit(a){
  const s=this.stats,i=a.id,x=a.x,y=a.y;let value=0;
  a.dead=true;
  if(a.key==='jelly'){
   if(this.power>0||this.shield){
    if(this.power<=0){if(this.bubble)this.bubble--;else this.spare--}
    this.emit('shield',x,y);return
   }
   this.hits++;this.shake=.32;this.struck=true;this.phase='up';this.emit('hurt',x,y);return;
  }
  if(i>=0){
   const mult=this.perk===4&&this.pics===0?2:1;
   this.pics++;this.combo+=mult;
   if(!this.photos[i])s.kinds++;
   this.photos[i]+=mult;s.link=Math.max(s.link,this.combo);s.fish+=mult;
   if(i%6===5)s.rare+=mult;
   if(this.special(a))s.special+=mult;
   value=Math.round(val[i%6]*(this.perk===2?1.3:1)*(1+Math.min(10,this.combo-1)*.12)*mult);
  }else if(a.key==='star'){s.star++;this.power=1.45+(this.perk===1?1:0);value=15}
  else if(a.key==='bottle'){s.mail++;this.mailThis++;value=45}
  else if(a.key==='chest'){s.chest++;value=85}
  s.score+=value;
  this.emit(a.key,x,y,value,i,this.combo);
  if(!this.arcade&&!this.won&&this.progress[0]){this.won=true;this.emit('win',this.x,this.y)}
 }
 step(dt,input){
  this.life+=dt;this.wait+=dt;this.echoTime=Math.max(0,this.echoTime-dt);this.shake=Math.max(0,this.shake-dt);
  if(this.phase==='done')return;
  const active=this.live&&!this.struck;
  this.slow=!!(input.focus&&active&&this.focus>0);
  if(this.slow)this.focus=Math.max(0,this.focus-dt);
  const time=dt*(this.slow?.28:this.assist?.8:1)*(this.echoTime>.62?.22:1);
  this.clock+=time;
  this.power=Math.max(0,this.power-time);
  for(const a of this.animals){
   if(a.dead)continue;
   const t=this.clock+a.phase;
   if(a.id>=0){
    a.x+=time*a.speed*a.dir*(1+Math.sin(t*2)*.18);
    if(a.x>1375||a.x<65){a.dir=a.x<65?1:-1;a.x=clamp(a.x,65,1375)}
    a.flip+=(a.dir-a.flip)*Math.min(1,dt*14);
    a.y=a.home+Math.sin(t*1.85)*(a.id%6===5?19:11)+a.offset;
   }else{
    a.x=a.x0+Math.sin(t*.83)*a.rx;a.y=a.home+Math.sin(t*1.74)*(a.key==='jelly'?22:6);
   }
  }
  // Each animal anticipates the path of its neighbours before passing them.
  for(const a of this.animals){
   if(a.dead)continue;
   if(a.key==='jelly'){
    for(const b of this.animals){
     if(b.id>=0||b.key==='jelly'||b.dead) continue;
     const dx=a.x-b.x,dy=a.y-b.y,dist=Math.hypot(dx,dy);
     if(dist<86){
      let sign=Math.sign(a.x0-b.x0)||1;
      a.x=b.x+sign*Math.sqrt(Math.max(0,7396-dy*dy));
     }
    }
    a.x=clamp(a.x,40,W-40);continue
   }
   if(a.id<0)continue;
   let wish=0;
   for(const b of this.animals){
    if(a===b||b.dead)continue;
    const dx=b.x-a.x,dd=dx+((b.dir*b.speed||0)-a.dir*a.speed)*.31;
    if(Math.min(Math.abs(dx),Math.abs(dd))>140)continue;
    const distance=Math.abs(a.home-b.home),relation=b.id<0?1:.55;
    const span=b.id<0?85:79;
    if(distance>span)continue;
    let sign=Math.sign(a.home-b.home)||1;
    if(a.home<275&&sign<0&&b.id<0)sign=1;
    if(a.home>641&&sign>0&&b.id<0)sign=-1;
    const space=(span-distance)*clamp((140-Math.min(Math.abs(dx),Math.abs(dd)))/78,0,1);
    const demand=sign*space*relation;
    if(Math.abs(demand)>Math.abs(wish))wish=demand
   }
   a.lift+=(clamp(wish,-69,69)-a.offset)*time*59-a.lift*time*13;
   a.offset=clamp(a.offset+a.lift*time,224-a.home,691-a.home)
  }
  if(this.phase==='surface'){
   if(this.wait>.92){
    if(this.cast>=this.max||(!this.arcade&&this.progress.every(Boolean))){this.phase='done';this.emit('done')}
    else this.restock()
   }return;
  }
  const speed=495*(1+.15*this.gear[1]);
  let desired=input.axis*speed;
  if(!input.axis&&input.pointer!==null)desired=clamp((input.pointer-this.x)*12,-speed,speed);
  if(this.struck)desired=0;
  this.vx+=(desired-this.vx)*Math.min(1,dt*18);
  const flow=Math.abs(this.y-this.band)<55?this.current*(this.perk===5?.5:1):0;
  this.x=clamp(this.x+this.vx*dt+flow*time,44,1396);
  this.boat+=(clamp(this.x-72,388,1230)-this.boat)*(1-Math.exp(-dt*(this.ready?4:1.28)));
  if(!this.live)return;
  const base=(this.tut?103:105+this.zone*4);
  this.y+=time*(this.phase==='down'?base:this.struck?-495:-base*1.32);
  if(this.y>=DEEP){this.y=DEEP;this.phase='up';this.emit('reel',this.x,this.y)}
  if(this.y<=SURF+29){
   this.y=SURF+29;this.phase='surface';this.wait=0;this.slow=false;
   this.emit('return',this.x,this.y,this.stats.score-this.lastscore);return;
  }
  if(this.struck)return;
  for(const a of this.animals){
   if(a.dead)continue;
   const danger=a.key==='jelly',wide=a.id>=0?16:5;
   let radius=danger?35:this.reach+(this.power>0?66:0);
   if(a.key==='bottle'&&this.perk===0&&!this.mailThis)radius*=3;
   if(sqr((a.x-this.x)/(radius+wide))+sqr((a.y-this.y)/radius)<1){
    this.hit(a);if(this.struck)break;
   }
  }
 }
}