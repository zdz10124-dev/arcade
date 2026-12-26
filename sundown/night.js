'use strict';
function train(s,t){
 const enter=s.stage===1?clip((80-s.age)/80,0,1):0;
 const x=851+s.coast-1890*enter**2;
 const rail=736,body=rail-3+sin(s.travel*.17)*1.1;
 for(let j=-1;j<23;j++){
  let a=79*j-(s.travel*2)%79;
  path([[a,rail+3],[a+41,rail+3],[a+7,rail+37],[a-37,rail+37]],'#613339')
 }
 rect(0,rail-1,1600,14,ink);rect(0,rail,1600,3,'#ffd090');
 rect(0,rail+19,1600,8,ink);
 for(let i=0;i<3;i++){
  const left=x-i*697;
  img('cargo',left-345,body-165,696);
  for(let j of [81,178,523,618]){
    let a=left-693+j;
    push(a,body-40,(s.travel*2+s.coast)/37-enter*51);
    for(let k=0;k<3;k++){c.rotate(2.0944);circle(0,21,3,'#b26a41')}
    c.restore()
  }
 }
 const w=752,u=w/590,top=body-w/2;
 img('loco',x+w/2,body-w/4,w);
 let spin=(s.travel*2+s.coast)/81-enter*23;
 for(let p of [158,306]){
  const a=x+p*u,b=top+227*u;
  circle(a,b,79,'#301829');circle(a,b,70,'#b32a1c',9);
  for(let k=0;k<16;k++){
   push(a,b,spin+k*PI/8);rect(-3,12,6,55,'#d0471d');rect(-3,12,1,55,'#fe9e42');c.restore()
  }
  circle(a,b,22,ink);circle(a,b,13,'#dc6732');circle(a,b,9,ink)
 }
 const ax=x+158*u+25*cos(spin),ay=top+227*u+25*sin(spin);
 path([[ax,ay],[ax+148*u,ay],[x+420*u,top+224*u]],ink,19);
 path([[ax,ay],[ax+148*u,ay],[x+420*u,top+224*u]],'#df9049',11);
 for(let q of [ax,ax+148*u]){circle(q,ay,12,ink);circle(q,ay,9,gold);circle(q,ay,5,ink)}
 for(let j=0;j<13;j++){
  const f=((s.travel*2+s.age+j*14)%182)/182;
  const a=x+468*u-f*365+18*sin(f*14),b=top-11-f*256;
  c.save();c.globalAlpha=.62*(1-f);
  for(let k=0;k<3;k++)circle(a+sin(2*k)*22*f,b+cos(2*k)*22*f,13+44*f,k?'#3b2332':'#502636');
  c.restore()
 }
 const lamp=x+527*u;
 let g=c.createRadialGradient(lamp,top+106*u,10,lamp,top+106*u,64);
 g.addColorStop(0,'#ffffb9bc');g.addColorStop(1,'#ff8c3600');rect(lamp-65,top+106*u-65,130,130,g)
}
function lockShape(x,y,z,r=0){
 push(x,y,r,z);
 c.lineWidth=33;c.strokeStyle=ink;c.beginPath();c.arc(0,-14,31,PI,TAU);c.stroke();
 c.lineWidth=17;c.strokeStyle=milk;c.stroke();
 rect(-55,-20,110,82,ink);rect(-48,-15,96,66,gold);rect(-45,-11,90,7,milk);rect(-46,36,92,15,'#d36626');
 circle(0,10,12,ink);path([[-4,10],[-9,36],[9,36],[4,10]],ink);
 c.restore()
}
function chain(s,t){
 const l=s.foes.find(e=>e.type===8&&!e.dead);
 if(!l)return;
 for(let e of s.foes)if(!e.wait&&!e.dead&&sealed(s,e)){
   const k=Math.max(1,Math.floor(Math.hypot(e.x-l.x,e.y-l.y)/25));
   for(let j=0;j<k;j++){
    let f=j/k;
    push(l.x+(e.x-l.x)*f,l.y+(e.y-l.y)*f+37*sin(PI*f),Math.atan2(e.y-l.y,e.x-l.x));
    c.scale(1,j%2?.47:1);c.scale(1.83,1);circle(0,0,9,ink,9);circle(0,0,9,gold,3);c.restore()
   }
 }
}
function token(s,e,t){
 if(e.dead||e.wait||e.life<1)return;
 const x=e.x,y=e.y,n=s.q.filter(id=>id===e.id).length,lock=e.type===8;
 let next=9+s.card;
 for(const id of s.q)if(s.foes.find(o=>o.id===id)?.type===next)next++;
 const valid=lock||e.type===next;
 push(x,y+Math.sin(.07*t+e.id)*5,.08*sin(t*.063+e.i),clip(e.life/9,.12,1));
 if(lock){
  for(let i=0;i<10;i++){push(0,0,i*PI/5+t*.014);path([[-7,61],[0,91+sin(t*.1)*6],[7,61]],gold);c.restore()}
  circle(0,0,70,ink);circle(0,0,64,'#812a27');circle(0,0,64,n?aqua:gold,5);
  lockShape(0,-9,.89)
 }else{
  rect(-62,-85,130,180,ink);rect(-56,-81,114,164,valid?gold:milk);
  c.lineWidth=3;c.strokeStyle=ink;c.strokeRect(-49,-74,100,150);
  words(cardName(e),-32,-54,27,ink);words('♥',32,50,29,'#ac1720');
  words(cardName(e),0,0,67,'#a82520');
  if(valid&&!n){spark(46,-67,19+10*sin(t*.12),milk);words('▼',0,-108+sin(t*.12)*7,33,gold,6)}
 }
 c.restore()
}
function fullHint(s){
 let pad=s.foes.find(e=>e.type===8&&!e.dead);
 if(pad){
   if(s.q.includes(pad.id))return s.stage===7?'接着来回划过白头鹰':'别松手，接着划过锁链另一头';
   return s.stage===7?'先打金锁，再打白头鹰':'先划过金锁，再划被锁住的矿工'
 }
 if(s.stage===7)return s.card<3&&s.foes.some(e=>e.type>=9)?'按 A、2、3 的顺序打牌，重创白头鹰':'来回划过白头鹰，连开数枪';
 if(s.foes.some(e=>e.type>=9&&!e.dead))return '按 A、2、3 的顺序打牌，横扫全场';
 if(s.stage>=4&&s.foes.some(e=>e.type===3&&!e.dead))return '仙人球爆开，飞刺能扫倒一片';
 if(s.stage>=4)return s.primed?'爆裂弹上膛':s.drag?'松手开火':s.perks.includes('echo')?'最后一枪会多打一次':'连倒四人，回一颗星';
 return ''
}
function newFx(s,k,x,y,v,f,q){
 const t=s.t;
 if(k==='pick'){
   const [label]=hands[Math.floor(v/2)][v%2];
   push(x+204*Math.pow(q,11),y,-.04);strip(0,0,224,51,ink);img(gear[v],-72,-3,54,-.14);words(label,24,0,25,gold);c.restore()
 }
 if(k==='open'){
   for(let i=0;i<9;i++){push(x+sin(i*5)*f*262,y+cos(5*i)*f*211+f*f*128,i+f*4);c.scale(1.6,1);circle(0,0,12,ink,8);circle(0,0,12,gold,4);c.restore()}
 }
 if(k==='guard'||k==='heal'||k==='order'){
  const str=k==='heal'?'+ ★':k==='guard'?v?'挡住了':'先打金锁':'先打 '+['A','2','3'][v];
  strip(x,y-97-30*f,175,45,ink);words(str,x,y-98-30*f,26,gold)
 }
 if(k==='take'){
  push(x+80*sin(x)*f,y-120*f,5*f,q);rect(-58,-79,116,158,milk);words(['A','2','3'][v],0,0,71,red);c.restore()
 }
 if(k==='flush'){
  for(let j=0;j<24;j++){
   push(800+1030*sin(5*j)*(1-q*q),465+680*cos(5*j)*(1-q*q),f*7+j);rect(-22,-34,44,68,ink);rect(-19,-31,38,62,milk);words('♥',0,0,28,red);c.restore()
  }
  strip(x,y,346,72,red);words('顺子！  +600',x,y,42,milk,6,'center','italic')
 }
}
function showdown(s,t){
 const age=s.t-s.choiceAt,up=s.pull>0,now=up&&s.t>=s.call,dt=s.drawTime?t-s.drawTime:0;
 rect(0,0,W,H,'#28122357');const f=clip(age/31,0,1),tight=up?clip((t-s.pull)/92,0,1):0;
 const offset=(1-f)**3*830;
 const curtain=111+66*tight;rect(0,0,W,curtain,ink);rect(0,H-curtain,W,curtain,ink);
 img('rider',248-offset+tight*60,574+4*sin(t*.058),927+tight*130,-.02);
 img(dt>1?'eagle2':'face',1371+offset-tight*65+dt*7,533+sin(t*.065)*7+dt*dt*.28,840+tight*130,.018+dt*.029);
 rect(0,0,W,curtain,ink);rect(0,H-curtain,W,curtain,ink);
 if(dt>0){rect(0,0,W,H,'rgba(255,237,160,'+clip(1-dt/9,0,1)+')');return}
 const short=s.pull===-2;
 words('日 蚀 镇     ✦     最 后 一 枪',800,61,31,gold);
 if(up){
  let p=clip((t-s.pull)/(s.call-s.pull),0,1);
  push(800,now?387+4*sin(t*.075):620-355*sin(PI*p*.93)-200*p,.12);
  c.scale(now?1:.18+.82*Math.abs(cos(p*13)),1);
  circle(0,0,79,ink);circle(0,0,72,'#be591f');circle(0,0,65,gold);circle(0,0,56,'#c27023',4);
  img('star',0,0,106,t*.041);spark(45,-54,16,milk);c.restore()
 }
 if(now){
  strip(800,554,433,124,red);words('松  手 ！',815,550,70,milk,9,'center','italic')
 }else if(!up){
  strip(800,459,362,94,ink);words(short?'太早了':'按住不放',800,456,47,gold)
 }
 words(now?'开火！':up?'等硬币落下……':'按住屏幕，看到「松手」再放开',800,830,31,milk)
}