"use strict";
const {sin,cos,PI,abs,floor,round,sqrt,max,min,pow}=Math,TAU=PI*2,clamp=(v,a=0,b=1)=>min(b,max(a,v)),mix=(a,b,f)=>a+(b-a)*f;
const names=['星屑海湾','钟声巷','风雨桥','云上栈道','日出前一站'],bgKeys=['bay','bay','storm','dawn','dawn'];
const maps=[];
for(let n=0;n<5;n++){
 const platforms=[],bells=[],tix=[],cargo=[],springs=[],sparks=[];
 let end=0,last=null;
 function car(y,w,gap=0,kind='red',save=false){
  let x=end+gap;if(last&&gap>=96&&gap<=300)for(let p of [.18,.5,.82])sparks.push([x-gap+p*gap,round(mix(last.y,y,p)-60-114*sin(PI*p))])
  let o={x,y,w,e:x+w,kind,save:save||!platforms.length,i:platforms.length}
  platforms.push(o);end=o.e;last=o
 }
 const red=(y,w,g,save)=>car(y,w,g,'red',save),blue=(y,w,g,save)=>car(y,w,g,'blue',save),pad=(y,w,g)=>car(y,w,g,'pad'),ice=(y,w,g)=>car(y,w,g,'ice');
 function fork(x,y,w){platforms.push({x,y,w,e:x+w,kind:'wing',save:false,i:platforms.length})}
 const pack=x=>cargo.push([x,last.y])
 const bell=(x,y)=>{bells.push({x,y});for(let j=-1;j<=1;j++)sparks.push([x+j*100,y+50-j*42])}
 const spring=x=>{springs.push([x,last.y]);for(let j=1;j<4;j++)sparks.push([x+j*26,last.y-j*80])}
 const gold=(x,y)=>tix.push([x,y])
 if(n===0){
  red(647,875);red(647,548,157);blue(570,552,168);red(624,950,150,true)
  gold(1260,571);pack(2940)
  red(618,410,202);blue(530,355,187);red(645,585,201,true)
  gold(4080,453)
  fork(4620,480,322);fork(5042,382,342);gold(5160,299)
  red(675,435,159);blue(607,822,180)
 }
 if(n===1){
  blue(624,840);bell(1140,394);red(555,610,575,true);gold(1587,485)
  red(647,440,202);bell(2965,369);blue(576,620,632,true);pack(3577)
  fork(3884,436,225);gold(3997,359);red(679,461,207)
  bell(4920,386);bell(5360,290);red(596,590,1030,true);gold(5837,519)
  blue(504,825,203)
 }
 if(n===2){
  blue(623,721);spring(643)
  red(419,430,212);gold(1142,344);ice(529,372,211);ice(585,344,165)
  red(668,506,220,true);spring(end-82)
  pad(447,330,198);bell(end+299,258);red(559,845,598,true)
  gold(end-547,488);pack(end-310)
  ice(582,357,155);ice(512,360,175);blue(636,570,186,true)
  spring(end-95);fork(end+178,392,378);gold(end+372,320);red(675,301,219);red(587,860,166)
 }
 if(n===3){
  red(628,790);bell(1080,362);pad(492,343,545);spring(end-90)
  blue(345,315,219);gold(end-115,258)
  red(565,886,256,true);pack(end-370)
  ice(634,348,209);bell(end+320,407);ice(582,320,608)
  bell(end+309,311);red(561,619,617,true)
  gold(end-411,480);spring(end-105)
  fork(end+155,340,342);gold(end+274,257)
  pad(608,242,179);ice(672,424,180);blue(532,811,154)
 }
 if(n===4){
  red(653,840);pack(543);ice(560,328,180);red(628,410,216);bell(end+325,365)
  blue(478,824,601,true);gold(end-405,392);pack(end-342)
  ice(618,334,195);ice(539,365,234);red(681,528,189,true)
  spring(end-113);pad(466,320,202);gold(end-186,392)
  bell(end+308,258);bell(end+774,214);blue(486,590,1049,true)
  red(590,798,230);pack(end-334)
  red(664,511,219,true);spring(end-93);ice(456,235,195);bell(end+305,259)
  red(504,900,606);gold(end-520,417)
 }
 maps.push({n,platforms,bells,tix,cargo,springs,sparks,finish:end-276})
}
const keys={ArrowRight:1,KeyD:1,ArrowLeft:2,KeyA:2,Space:4,ArrowUp:4,KeyW:4,KeyZ:4,KeyX:8,ShiftLeft:8,ShiftRight:8,KeyJ:8}
function newRun(first=0,solo=false){
 return stage({first,solo,n:first,t:0,score:0,time:0,falls:0,cards:[0,0,0,0,0],awards:[]})
}
function stage(s){
 const y=maps[s.n].platforms[0].y;
 return Object.assign(s,{x:212,y,v:0,dy:0,mode:'go',ticks:0,age:0,ground:0,coy:7,buf:0,held:0,jump:false,dir:1,boost:0,spin:0,arc:0,hook:-1,used:-1,cd:0,stomp:0,save:0,saveT:-300,ice:{},train:-250,rush:false,stars:{},walk:0,items:[],sfx:[],lastGot:-100,sh:0,bad:'',stop:0,info:0,rescue:0,perfect:-100,chain:0})
}
function emit(s,k,x=s.x,y=s.y,n=0){s.sfx.push([k,n]);s.items.push([k,x,y,s.t,n])}
function launch(s,i){
 const a=maps[s.n].bells[i]
 s.used=s.hook=i;s.arc=20;s.ox=s.x;s.oy=s.y;s.ground=-1;s.coy=s.buf=s.spin=0;s.jump=false;s.dir=1
 emit(s,'bell',a.x,a.y)
}
function target(s){
 return maps[s.n].bells.findIndex((b,i)=>i!==s.used&&b.x>=s.x-24&&b.x-s.x<415&&abs(b.y-s.y+38)<445)
}
function fail(s,k){
 s.mode='miss';s.chain=0;s.age=0;s.falls++;s.bad=k;s.sh=9;emit(s,'ouch',s.x,clamp(s.y,200,788))
}
function physics(s,m){
 const L=maps[s.n];s.t++;s.age++;s.sfx=[];s.sh=max(0,s.sh-1);s.items=s.items.filter(o=>s.t-o[3]<52)
 const tap=m&~s.held;s.held=m
 if(s.mode==='end')return
 if(s.mode==='clear'){
  s.x+=min(105-s.age,9)*.28;s.walk+=.27
  if(s.age>=98){if(s.solo||s.n===4){s.mode='end';s.age=0;emit(s,'win')}else {s.n++;stage(s)}}
  return
 }
 if(s.mode==='miss'){
  if(s.age>=36){
   const p=L.platforms[s.save];Object.assign(s,{mode:'go',age:0,x:p.x+113,y:p.y,dy:0,v:0,ground:p.i,coy:7,buf:0,spin:0,cd:0,stomp:9,jump:false,dir:1,hook:-1,used:-1,boost:0,arc:0,ice:{},rescue:132,train:p.x-437,rush:false,items:[]})
   emit(s,'puff')
  }
  return
 }
 if(s.stop>0){s.stop--;return}
 s.time++;s.ticks++;s.cd--;s.rescue--;s.stomp--;s.spin--;s.boost--;
 if(m&3||s.x>245)s.rush=true
 if(s.rush&&s.n===4)s.train=max(s.train+3.48,s.x-1140)
 if(tap&4)s.buf=10;else s.buf--
 let h=target(s)
 if((m&8)&&h>=0&&s.arc===0&&s.cd<=0)launch(s,h)
 if(s.arc>0){
  let b=L.bells[s.hook],f=1-(--s.arc/20),q=f*f*(3-2*f)
  s.x=mix(s.ox,b.x+30,q);s.y=mix(s.oy,b.y+48,q)+sin(f*PI)*41;s.dy=-11;s.v=12
  if(!s.arc){s.boost=13;s.spin=23;s.cd=8;emit(s,'fling')}
 }else{
  const d=(m&1?1:0)-(m&2?1:0), on=s.ground>=0;
  if(d)s.dir=d
  if(s.buf>0&&s.coy>0){
   let edge=s.ground>=0?L.platforms[s.ground].e-s.x:150
   if(edge>=0&&edge<=60&&s.v>=8){
    s.perfect=s.t;s.chain++;s.top=max(s.top||0,s.chain);s.score+=25*min(5,s.chain);emit(s,'edge',s.x,s.y)
   }else s.chain=0
   s.dy=-17.65;s.buf=s.coy=s.stomp=0;s.ground=-1;s.jump=true;emit(s,'jump')
  }
  if(!(m&4)&&s.jump&&s.dy<-7.7){s.dy=-7.7;s.jump=false}
  let a=d?(on?1.66:1.09):(on?1.96:.54)
  if(s.boost>0&&d>=0)a=.135
  s.v+=clamp(d*8.4-s.v,-a,a)
  if(abs(s.v)<.001)s.v=0
  let py=s.y
  s.x=clamp(s.x+s.v,40,L.finish+10);s.dy=min(20,s.dy+.794);s.y+=s.dy
  s.ground=-1
  if(s.dy>=0){
   let top=900
   for(let p of L.platforms){
    if(s.x<p.x-18||s.x>p.e+18||p.y>top||py>p.y+.25||s.y<p.y||s.t-s.ice[p.i]>=52)continue
    s.ground=p.i;top=p.y
   }
   if(s.ground>=0){
    s.y=top;s.jump=false;s.coy=7;s.used=-1;s.boost=s.spin=0;
    if(s.dy>4){s.stomp=9;emit(s,'land');if(s.dy>15)s.sh=3}
    s.dy=0;s.walk+=abs(s.v)*.039
    let p=L.platforms[s.ground]
    if(p.kind==='ice'&&!s.ice[p.i]){s.ice[p.i]=s.t;emit(s,'crack')}
    if(p.save&&p.i>s.save&&s.x>p.x+31){s.save=p.i;s.saveT=s.t;emit(s,'save',p.x+90,p.y-105)}
    for(let [x,y] of L.springs)if(abs(x-s.x)<53&&s.y===y){
     s.dy=-23.7;s.v=max(s.v,7);s.ground=-1;s.buf=s.coy=0;s.jump=false;s.spin=27;s.dir=1;s.sh=3;emit(s,'bounce',x,y)
    }
    if(s.x>=L.finish){
     s.mode='clear';s.age=0;s.bad='';s.awards.push({n:s.n,t:s.ticks,mask:s.cards[s.n]});emit(s,'finish',L.finish,top-65);return
    }
   }
  }
  if(s.ground<0)s.coy--
  if(s.x<s.train&&s.n===4){fail(s,'风暴追上来了，往右跑！');return}
  for(let [x,y] of L.cargo)if(abs(x-s.x)<63&&s.y>y-76&&s.y<y+54){fail(s,'红色行李要跳过去。');return}
  if(s.y>925){fail(s,'跑到边沿再起跳，按久些。');return}
 }
 for(let [i,[x,y]] of L.tix.entries())if(!(s.cards[s.n]&(1<<i))&&abs(x-s.x)<62&&abs(y-s.y+51)<88){
  s.cards[s.n]|=1<<i;s.score+=100;s.lastGot=s.t;s.sh=2;emit(s,'gold',x,y,i)
 }
 for(let [i,[x,y]] of L.sparks.entries())if(!s.stars[i]&&abs(x-s.x)<54&&abs(y-s.y+46)<101){
  s.score+=5;s.stars[i]=1;emit(s,'spark',x,y,i%3)
 }
}
function count(m){return (m&1)+((m>>1)&1)+((m>>2)&1)}
function total(s){return s.cards.reduce((v,k)=>v+count(k),0)}
function clock(f){return String(floor(f/3600)).padStart(2,'0')+':'+String(floor(f/60)%60).padStart(2,'0')+'.'+floor((f%60)/6)}
