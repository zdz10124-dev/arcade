'use strict';
const cv=document.querySelector('canvas'),c=cv.getContext('2d',{alpha:false}),art={};
const INK='#100f20',GOLD='#ffcb42',CREAM='#fff3cd',RED='#ff4631',JADE='#69ffe8';
const brushFont='"STXingkai","华文行楷","KaiTi","STKaiti",serif',bodyFont='"Microsoft YaHei","PingFang SC",sans-serif';
let clock=0,frozen=0,shake=0,pulse=0,wound=0,flare=0,fx=[],buttons=[],shieldHint=0;
const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
function line(x,y,ex,ey,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function ring(x,y,r,w,col,start=0,end=TAU){c.beginPath();c.arc(x,y,Math.max(.1,r),start,end);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function oval(x,y,r,h,col,a=0){c.beginPath();c.ellipse(x,y,r,h,a,0,TAU);c.fillStyle=col;c.fill()}
function poly(ps,col){c.beginPath();c.moveTo(ps[0],ps[1]);for(let i=2;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);c.closePath();c.fillStyle=col;c.fill()}
function pic(name,x,y,w,h,angle=0,flip=1){
 let a=art[name];h=h||a.height*w/a.width;
 c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(flip,1);c.drawImage(a,-w/2,-h/2,w,h);c.restore()
}
function text(str,x,y,size,color=CREAM,weight=900,font=bodyFont,edge=0,align='center'){
 c.save();c.font=weight+' '+size+'px '+font;c.lineJoin='round';c.textAlign=align;c.textBaseline='middle';
 if(edge){c.strokeStyle=INK;c.lineWidth=edge;c.strokeText(str,x,y+1)}
 c.fillStyle=color;c.fillText(str,x,y);c.restore()
}
function title(str,x,y,size,color=CREAM,outline=7){text(str,x,y,size,color,700,brushFont,outline)}
function swash(x,y,w,h,col=INK,s=0){
 c.save();c.translate(x,y);c.rotate(s);
 let a=w/2,b=h/2;
 poly([-a-7,-b+6,-a*.75,-b+2,-a*.79,-b-1,.1*a,-b+2,a-3,-b,a-15,-b+6,a+4,-b+4,a-3,-b*.5,a+7,-b*.55,a-4,-b*.22,a+10,-b*.21,a-4,b*.3,a+1,b*.4,a-9,b*.6,a+5,b*.66,a-22,b,a*.1,b-1,-a,b+2,-a+11,b-4,-a-6,b-4,-a+5,b*.52,-a-8,b*.55,-a+2,-b*.04,-a-11,-b*.1,-a+9,-b*.8],col);
 line(-a-11,-b+2,0,-b-2,1.3,col);line(-a*.18,b+2,a+12,b-4,1.5,col);c.restore()
}
function light(x,y,r,col){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#00000000');
 c.save();c.globalCompositeOperation='lighter';box(x-r,y-r,2*r,2*r,g);c.restore()
}
function star(x,y,s,col,angle=0){
 c.save();c.translate(x,y);c.rotate(angle);poly([0,-s*1.3,s*.22,-s*.2,s,0,s*.22,s*.2,0,s*1.3,-s*.22,s*.2,-s,0,-s*.22,-s*.2],col);c.restore()
}
const flowers=Array.from({length:44},()=>[rand(0,1500),rand(0,910),rand(15,42),rand(3,9)]);
function petals(front){
 c.save();c.globalAlpha=front?.84:.52;
 for(let [i,j,v,r] of flowers){
  if((v>36)!==front)continue;
  let x=(i+clock*v*1.24+Math.cos(clock*.85+j)*30)%1530-44,y=(j+clock*v)%920-40;
  let a=clock*2+i,scale=.25+Math.abs(Math.sin(a*.5));
  oval(x,y,r*scale,r*.43,['#ffadb0','#63dd98','#ffa16b','#ff6b28','#ffcbfb'][game.ch],a);oval(x+1,y-r*.19,r*.79*scale,r*.22,'#ffe2c4',a)
 }
 c.restore()
}
function bg(){
 scenery();
 let v=c.createLinearGradient(0,62,0,728);v.addColorStop(0,'#00071e54');v.addColorStop(.4,'#09143004');v.addColorStop(1,'#00112770');box(0,0,W,H,v);
 if(game.ch===0)for(let x of [242,398,548,882,1040,1206]){
  for(let y of [53,754])light(x,y,78+Math.sin(clock*3+x)*12,'#ff6a184b')
 }
 if(game.ch===0)for(let y of [217,343,483,606])for(let x of [64,1374])light(x,y,94+Math.sin(clock*3+y)*12,'#ff691959');
 petals(false);
 if(!game.puzzle&&game.phase!=='start'){
  let grd=c.createLinearGradient(0,658,0,726);
  grd.addColorStop(0,'#d7191800');grd.addColorStop(1,wound>0?'#ff4222d0':'#ff48204a');box(85,658,1270,72,grd);
  line(87,LINE,1353,LINE,7,'#b7241c');line(87,LINE-2,1353,LINE-2,2.7,'#ff9976');
  for(let x=115;x<=1335;x+=48)poly([x-7,717,x,711,x+7,717],RED)
 }
}
function burst(x,y,col,amount=15,power=1){
 for(let i=0;i<amount;i++){
  let a=rand(-3.14,3.14),s=rand(110,620)*power;
  fx.push({k:'spark',x,y,vx:s*Math.cos(a),vy:s*Math.sin(a),a,col:i%4===0?CREAM:i%4===1?GOLD:col,t:0,l:rand(.16,.54),size:rand(2,7)*power})
 }
}
function effect(k,x,y,l,col=GOLD,r=100,o={}){fx.push({k,x,y,l,col,t:0,r,...o})}
function shout(str,x,y,color,size=34,life=.54){effect('label',clamp(x,174,1266),clamp(y,153,658),life,color,size,{str,rot:rand(-.18,.04)})}
function event(k,o){
 chapterEvent(k,o);
 let x=o.x,y=o.y;
 const snd=(name,n)=>Snd.play(name,n||0);
 switch(k){
 case 'aim':snd('aim');break;
 case 'fire':
   snd(o.power?'charge':'release');burst(x,y,o.power?RED:JADE,9);effect('shock',x,y,.25,o.power?GOLD:JADE,80);
   if(o.power){shake=6;flare=.26;shout('爆 炎',x,y-57,GOLD,51)}
   break;
 case 'wall':snd('wall',o.n);burst(x,y,JADE,12,.8);effect('cut',x,y,.23,GOLD,62);shake=Math.max(shake,2);break;
 case 'hit':{
   let col=o.bank?GOLD:o.type==='b'?JADE:RED;
   snd(o.kill?'kill':'hit',o.combo);burst(x,y,col,o.kill?19:10,o.bank?1.19:1);
   effect('cut',x,y,.21,CREAM,o.bank?100:76);effect('shock',x,y,.31,col,o.bank?92:67);
   if(!o.kill)shout(o.n>1?'重击 '+o.n:'−'+o.n,x+rand(-45,45),y-56,o.bank?GOLD:CREAM,o.n>1?36:26);
   else if(o.bank||o.combo>=3)shout('+'+o.pts,x,y-24,o.bank?GOLD:CREAM,31);
   shake=Math.max(shake,o.kill?6:3.5);pulse=.25;
   frozen=Math.max(frozen,o.kill?.044:.031);
   break;
 }
 case 'shield':shieldHint=2.7;snd('parry');burst(x,y,JADE,8,.7);effect('shock',x,y,.21,JADE,60);shout('弹墙破甲',x,y-50,JADE,28);break;
 case 'bolt':effect('bolt',0,0,.24,JADE,1,{a:o.a,b:o.b});break;
 case 'poof':burst(x,y,GOLD,20);break;
 case 'boom':snd('boom');shake=10;effect('boom',x,y,.44,'#ff7417',207);burst(x,y,RED,32,1.75);frozen=.066;break;
 case 'hurt':snd('hurt');wound=.5;shake=12;burst(x,701,RED,20);shout('−1',x,668,RED,52);break;
 case 'ready':snd('ready');effect('shock',x,y,.4,GOLD,120);break;
 case 'wave':shieldHint=0;snd('wave');break;
 case 'boss':snd('boss');shake=6;break;
 case 'anger':snd('boss');effect('boom',x,y,.5,RED,174);shout('暴 走',x,y+150,'#ff6f3a',50,.88);break;
 case 'clear':snd('heal');break;
 case 'choice':snd('ready');break;
 case 'win':frozen=.11;shake=14;flare=.48;burst(game.boss.x,game.boss.y,GOLD,95,2.4);snd('win');break;
 case 'lost':snd('fail');break
 }
}
function effects(){
 for(const e of fx){
   let f=e.t/e.l,inv=1-f,u=1-inv*inv,r=e.r,x=e.x,y=e.y;
   c.save();c.globalAlpha=clamp(inv*2.4,0,1);
   if(e.k==='spark'){
    let t=(1-Math.exp(-e.t*3))/3;
    c.translate(x+e.vx*t,y+e.vy*t+e.t*e.t*265);c.rotate(e.a+f*.7);
    poly([-e.size*4*inv,0,0,e.size*inv,e.size*1.3,0,0,-e.size*inv],e.col)
   }else if(e.k==='shock'){
    ring(x,y,u*r,inv*5,e.col,.36,5.6);ring(x,y,u*r+7,inv*2,CREAM,2,4.3)
   }else if(e.k==='cut'){
    c.translate(x,y);c.rotate(-.67+f*.42);
    for(let i=0;i<3;i++){c.rotate(i===0?0:1.2);let rr=r*(.4+u)*(i===0?1:.54);poly([-rr,0,-9,-11*inv,rr,0,8,10*inv],i===0?CREAM:GOLD)}
   }else if(e.k==='boom'){
    let rr=r*u;light(x,y,rr+12,'#fa5b1ce6');
    ring(x,y,rr,inv*21,e.col);ring(x,y,rr*.93,inv*8,CREAM);ring(x,y,rr*1.08,inv*3,GOLD);
    for(let i=0;i<17;i++){
     let a=i*TAU/17;star(x+Math.sin(a)*rr,y+Math.cos(a)*rr,inv*(17+12*Math.cos(5*a)),GOLD,-a)
    }
   }else if(e.k==='label'){
    c.translate(x,y-u*39);c.rotate(e.rot);let s=.95+.25*Math.sin(Math.min(1,f*3)*Math.PI);
    c.scale(s,s);text(e.str,0,0,e.r,e.col,900,bodyFont,7)
   }else if(e.k==='bolt'){
    for(let w of [11,4]){
     let a=e.a,b=e.b;c.strokeStyle=w>4?'#1bb2dc':CREAM;c.lineWidth=w;c.beginPath();c.moveTo(a.x,a.y);
     for(let j=1;j<=8;j++)c.lineTo(a.x+(b.x-a.x)*j/8+Math.sin(j*7+e.t*25)*13,a.y+(b.y-a.y)*j/8+Math.cos(j*4)*13);
     c.stroke()
    }
   }
   c.restore()
 }
}
function trail(){
 const tr=game.trail;if(tr.length<2)return;
 c.save();c.lineCap='round';c.lineJoin='round';
 for(let pass=0;pass<3;pass++){
  for(let i=1;i<tr.length;i++){
    if(tr[i].skip)continue;const a=tr[i-1],b=tr[i],u=clamp(1-b.t/.18,0,1);
    const col=b.power?['#ff3810','#ffaf18','#ffffcb']:b.bank?['#ff5613','#ffba38','#fffbd8']:['#168cae','#41ffdc','#f8fff0'];
    c.globalAlpha=[.31,.72,1][pass]*Math.pow(u,.6);
    line(a.x,a.y,b.x,b.y,[57,32,14][pass]*(b.power?1.8:1)*u+.4,col[pass])
  }
 }
 c.restore()
}
function reticle(x,y,r,col,active){
 c.save();c.translate(x,y);c.rotate(clock*(active?1.7:.5));
 for(let j=0;j<4;j++){
   c.rotate(Math.PI/2);ring(0,0,r,3,col,-.35,.35);
   poly([r-3,0,r+8,5,r+8,-5],col)
 }
 c.restore()
}
function enemy(e,target){
 let age=Math.min(1,e.age/.25),a=1+2.75*(age-1)**3+1.75*(age-1)**2;
 let k=e.type==='k',x=e.x,y=e.y,t=game.time*4.2+e.alpha,r=e.r;
 let hop=Math.abs(Math.sin(t))*(k?8:6);
 if(game.phase==='start')r*=1.29;
 c.save();c.translate(x,y);c.scale(Math.max(.01,a),Math.max(.01,a));
 if(e.y>540){light(0,6,r*2.2,'#ff1e1570');if(e.y>600)title('!',0,-r-25,34,RED,4)}
 if(target!==undefined&&(game.hold||game.shots>0)){
  const col=target||game.charge>=game.cap?GOLD:e.type==='b'?RED:JADE;
  light(0,0,r*2.35,target?'#ffae165a':'#19fac43d');reticle(0,0,r+9+Math.sin(clock*5)*2,col,true)
 }
 oval(0,r*.84,r*.91,r*.29,'#08091ea3');
 let h=r*2.12*(1+.042*Math.sin(t*2));if(e.flash>0)h*=1-.19*(e.flash/.12);
 let name={r:'red',x:'bomb',b:'blue',k:game.zone.face,g:'tengu',m:'mini',i:'frost',s:'slime'}[e.type];
 if(k)light(0,0,164,game.bossPhase?'#ff281e8d':'#a732dd85');
 if(e.type==='x'){star(1,-r+Math.cos(t*4)*4,13,GOLD,t);light(0,-r,48,'#ed6800a5')}
 pic(name,0,-hop,r*2.12,h,Math.sin(t)*(k?.055:.105));
 if(e.flash>.065){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.67;pic(name,0,-hop,r*2.12,h,Math.sin(t)*.1);c.restore()}
 if(!k&&(e.ice>0||game.pausedTime>0)){oval(0,0,r*1.07,r*1.07,'#73f9ff55');ring(0,0,r*1.09,3,JADE);star(r*.74,-r*.75,12,CREAM)}
 if(e.type==='b'&&e.hp<e.health){
  for(let j=0;j<e.health;j++){let xx=(j-(e.health-1)/2)*18;box(xx-8,r-2,16,10,INK);box(xx-6,r,12,6,e.hp>j?JADE:'#403951')}
 }
 c.restore()
}
function hero(){
 let p=game.p,x=p.x,y=p.y,h=game.hold,d=game.moving&&!h,idle=game.phase==='start'&&!game.shots,hot=game.charge>=game.cap||game.power;
 let r=idle?59:hot?58:38,dir=d?p.vx:mouse.x-x;
 let bob=Math.sin(clock*5),ang=d?Math.atan2(p.vy,Math.abs(p.vx))*.83*(dir<0?-1:1):bob*.06;
 oval(x,y+r*.74,r*.83,r*.23,'#060717b0');
 light(x,y,r*2.22,hot?'#ff831168':'#11ddb75a');
 if(d&&game.power){
  c.save();c.translate(x,y);c.rotate(Math.atan2(p.vy,p.vx));c.globalCompositeOperation='lighter';
  for(let i=-3;i<=3;i++){let f=i/3;let a=1+.14*Math.sin(clock*32+i);
   poly([-139*a*(1-.43*Math.abs(f)),r*f*1.24,-12,r*f-17,43,r*f*.8,-12,r*f+13],i%2?'#ff4809ca':'#ffab0cbe')
  }c.restore()
 }
 if(!d){
   let rr=r+8+bob*3;ring(x,y,rr,3.5,hot?GOLD:JADE,clock,clock+4.9);
   ring(x,y,rr+5,1.6,hot?GOLD:JADE,clock+4.9,clock+6.39)
 }
 if(hot){for(let i=0;i<10;i++){let a=clock*3+i*.628;star(x+Math.sin(a)*r,y+Math.cos(a)*r,6+(i%3)*3,GOLD,a)}}
 if(h){c.save();c.translate(x,y);c.rotate(Math.atan2(mouse.y-y,mouse.x-x));poly([r+29,0,r+11,-10,r+11,10],hot?GOLD:JADE);c.restore()}
 pic(d?'dash':'rice',x,y-5+bob*3,r*2*(h?1.14:1),r*2*(d?.92:h?.86:1+bob*.04),ang,dir<0?-1:1)
}
function route(){
 let target=new Map();
 const start=game.phase==='start',p=game.p;
 if(!game.live||!game.hold&&game.moving||paused||herald>0)return target;
 if(!game.hold&&mouse.inside&&((game.puzzle&&mouse.y<85)||mouse.y<88&&mouse.x>1180||game.phase==='start'&&mouse.y>705))return target;
 const demo=start&&game.shots===0&&!game.hold&&(!mouse.active||clock-mouse.at>2.8);
 let dest=demo?{x:1008,y:338}:mouse;
 if(!start&&!mouse.active&&!game.hold)return target;
 let path=game.route(dest.x,dest.y);
 c.save();
 for(const s of path){
  let color=s.i?GOLD:JADE;
  for(let v of game.props)if('LG'.includes(v.kind)&&!v.lit&&(v.kind==='L'||s.i)&&aimHit(s,v,v.r+(game.puzzle?24:29)))ring(v.x,v.y,v.r+8,4,CREAM);
  for(let e of game.en)if(aimHit(s,e,e.r+game.radius))target.set(e,!!s.i||!!target.get(e));
  c.globalAlpha=game.hold||demo?.93:.64;
  line(s.x,s.y,s.ex,s.ey,game.hold?4:2,color+'5c');
  let offset=clock*68%24;
  for(let t=offset;t<s.l;t+=24){
    let x=s.x+s.vx*t,y=s.y+s.vy*t;oval(x,y,3.8,3.8,color)
  }
  if(s!==path.at(-1)){
   star(s.ex,s.ey,17,color,.1);ring(s.ex,s.ey,15,2,color);
   if(game.hold&&s.i===0&&game.wave===4&&game.charge<game.cap&&!game.en.some(e=>Math.hypot(e.x-s.ex,e.y-s.ey)<e.r+92))text(game.buff==='blade'?'重击 5':'重击 3',clamp(s.ex,160,1280),s.ey<175?s.ey+31:s.ey-28,22,GOLD,900,bodyFont,5)
  }else ring(s.ex,s.ey,9,2,color)
 }
 c.restore();
 return target
}
function butt(id,x,y,w,h,label,fill=GOLD,col=INK,size=25){
 let active=mouse.inside&&Math.abs(mouse.x-x)<=w/2&&Math.abs(mouse.y-y)<=h/2;
 buttons.push({id,x,y,w,h});c.save();c.translate(x,y+(active?-3:0));
 swash(0,3,w+3,h+5,INK);swash(0,0,w,h,active?'#fff2c5':fill);
 if(typeof label==='function')label(active?INK:col);
 else text(label,0,0,size,active?INK:col);
 c.restore()
}
function ribbon(msg,y=759,color=CREAM,size=23){
 let w=msg.length*size+74;
 swash(720,y,w,53,'#0b101eee',-.006);
 text(msg,720,y,size,color,800,bodyFont,3)
}
function controls(){
 for(let [i,key] of ['sound','full','pause'].entries()){
  let x=1241+i*69,y=47;
  buttons.push({id:key,x,y,w:63,h:63});
  let sel=mouse.inside&&Math.hypot(mouse.x-x,mouse.y-y)<30;
  oval(x,y,26,26,INK);ring(x,y,25,2,sel?GOLD:'#ffde91');
  let col=sel?GOLD:CREAM;
  if(key==='pause'){
   box(x-8,y-9,5,18,col);box(x+3,y-9,5,18,col)
  }else if(key==='full'){
   for(let xx of [-1,1])for(let yy of [-1,1]){
    line(x+xx*10,y+yy*10,x+xx*10,y+yy*3,3,col);
    line(x+xx*11,y+yy*10,x+xx*3,y+yy*10,3,col)
   }
  }else{
   poly([x-12,y-4,x-7,y-4,x,y-10,x,y+10,x-7,y+4,x-12,y+4],col);
   if(Snd.enabled){ring(x-2,y,8,2.6,col,-.83,.83);ring(x-2,y,13,2.6,col,-.86,.86)}
   else {line(x+4,y-5,x+13,y+5,3,col);line(x+4,y+5,x+13,y-5,3,col)}
  }
 }
}
function opening(){
 let g=game;
 if(!g.shots||g.shots===1&&g.since<.18){
   c.save();if(g.shots){let q=clamp(g.since/.18,0,1);c.globalAlpha=1-q;c.translate(-65*q,0)}
   let y=207+Math.sin(clock*2.1)*4;
   light(512,204,294,'#ff65252a');
   pic('title',515,y,642,211,-.043);
   star(231,y-38,13,CREAM,.1);star(796,y-73,11,GOLD,.27);
   swash(484,332,226,36,'#ad2019',-.046);c.save();c.translate(484,332);c.rotate(-.046);text('五  境  绘  卷',0,0,20,CREAM);c.restore();
   title('你',305,495+4*Math.sin(clock*4),38,GOLD,6);
   poly([294,518,316,518,305,530],GOLD);c.restore()
 }
 let aim=g.hold, first=!g.shots;
 if(!first&&!g.moving){ribbon(aim?'松手，撞过去！':'瞄准剩下的小鬼，松开弹射');return}
 if(!g.moving||aim){
   let msg=aim?'松手，撞过去！':first?'按住瞄准，松开弹射':'瞄准剩下的小鬼，松开弹射';
   swash(836,632,462,77,INK,-.014);
   swash(832,629,445,68,'#ffcc48',-.018);
   text(msg,834,629,first||aim?31:26,INK);
   if(first&&!aim){
    let x=869,y=440+Math.sin(clock*3)*7;
    text('撞它！',x+25,y,25,CREAM,900,bodyFont,6);
    line(x-30,y-6,x-52,y-32,4,CREAM);poly([x-59,y-41,x-55,y-23,x-42,y-32],CREAM)
   }
 }
}
function hud(){
 const g=game,hot=g.charge>=g.cap;
 if(g.puzzle){puzzleHUD();return}
 if(g.phase==='start'){opening();controls();if(!g.shots)homeTools();return}
 swash(214,47,369,68,'#0d101ff7');
 pic('rice',73,44,66);
 for(let j=0;j<g.maxhp;j++){
   let x=128+34*j;
   poly([x-13,33,x-9,29,x-4,29,x,34,x+4,29,x+9,29,x+13,33,x+13,39,x,52,x-13,39],j<g.hp?'#ff4b35':'#494559');
   if(j<g.hp)line(x-10,36,x-7,33,3,'#ffcb9f')
 }
 for(let i=0;i<g.cap;i++){
  let span=189/g.cap,x=111+i*span;poly([x,68,x+4,56,x+span+1,56,x+span-3,68],i<g.charge?hot?GOLD:JADE:'#454255')
 }
 text(hot?'爆炎！':'气',339,56,hot?23:21,hot?GOLD:CREAM);
 swash(721,45,420,65,'#0c101ef5');
 if(g.boss){
  text((g.seal?'◆  ':'')+g.zone.boss,720,29,22,g.seal?JADE:CREAM);box(548,49,344,12,'#59333d');box(548,49,344*Math.max(0,g.boss.hp/g.boss.health),12,g.bossPhase?RED:GOLD);
  for(let i=1;i<10;i++)box(548+34.4*i,49,2,12,INK)
 }else{
  text('第 '+(g.wave+1)+' 波',585,46,23,GOLD);
  title(g.level?.[0]||waveTitle[g.wave],735,44,35,g.zone.theme,2);
  for(let i=0;i<5;i++)oval(841+i*13,46,4,4,i<=g.wave?GOLD:'#71645b')
 }
 swash(1081,46,193,55,'#0c101ef7');
 text(String(g.score).padStart(6,'0'),1080,46,32,CREAM,900,'Consolas, monospace');
 controls();
 if(g.phase==='fight'){
  let hint=['别让小鬼越过红线','蓝鬼有甲，先撞墙再撞它','引爆黑炸弹，炸飞周围的小鬼','飞行中按住，可以随时改向','弹墙重击鼓王，别漏掉小鬼'][g.wave];
  if(g.wave===0&&g.timer<5)hint='瞄准小鬼，别让它们冲过红线';
  else if(g.wave===0&&g.timer>7)hint='飞行中再按住，就能转向';
  if(g.wave===3&&g.timer<7)hint='先打靠近红线的，别让小鬼溜过去';
  if(shieldHint>0)hint='按住减速，先撞墙再用金线破甲';
  if(hot)hint='爆炎就绪！下一击变成巨型火球';
  ribbon(aimTip(g)||hint,760,hot||g.seal?GOLD:CREAM);
  if(!g.ch&&((g.wave===1&&g.timer<8)||shieldHint>0)&&g.en.length&&!hot&&!g.moving){
   const e=g.en.find(e=>e.type==='b'&&e.age>.22);
   if(e&&!(game.hold&&plan(g.p.x,g.p.y,mouse.x,mouse.y,g.reach).some(s=>s.i>0&&aimHit(s,e,e.r+g.radius))))bankHint(e)
  }
  if(g.combo>=2){
    const x=g.p.x<950?1198:229;
    let y=[585,410,289].find(z=>![...g.en,...g.props].some(v=>Math.abs(v.x-x)<148&&Math.abs(v.y-z)<110));if(!y)return;
    c.save();c.translate(x,y);c.rotate(-.105);let s=(1+pulse*.91)*(g.combo>=100?.86:1);c.scale(s,s);c.globalAlpha=clamp(g.chain*2,0,1)*.94;
    swash(0,8,142,50,'#c22516c9',-.04);
    text(g.combo, g.combo>=100?-38:-29,-6,g.combo>=100?56:65,GOLD,900,'Impact,Arial Black,sans-serif',8);title('连击',39,9,31,CREAM,4);c.restore()
  }
 }
 if(g.needsLamp&&!g.moving&&!g.puzzle&&(!g.en.length||g.interrupted>0||g.since>3)){
   let v=g.props.find(v=>v.kind==='G'&&!v.lit);
   if(v&&!(g.hold&&g.route(mouse.x,mouse.y).some(s=>s.i&&aimHit(s,v,v.r+22))))bankHint(v)
 }
 if(g.phase==='gap'){
  const u=clamp(g.timer*5,0,1);
  c.save();c.globalAlpha=Math.min(u,clamp((1.1-g.timer)*5,0,1));c.translate(720+(1-u)*170,385);c.rotate(-.07);
  swash(0,0,486,112,INK);swash(-8,2,452,92,'#bb2915');title('退 治 成 功',0,-2,64,CREAM,5);c.restore()
 }
}
function bankHint(e){
 let p=game.p;let plans=[];
 for(let [x,y] of [[e.x,2*T-e.y],[2*R-e.x,e.y],[2*L-e.x,e.y],[e.x,2*B-e.y]]){
   const path=game.route(x,y);
   if(path.length<2||!aimHit(path[1],e,e.r+12))continue;
   if(path[0].l<30)continue;
   plans.push(path[0])
 }
 if(!plans.length)return;
 let s=plans[0],x=s.ex,y=s.ey;
 ring(x,y,17+Math.sin(clock*5)*4,3,GOLD);
 star(x,y,11,GOLD,.15);
 {
   c.save();c.setLineDash([6,8]);line(x,y,e.x,e.y,2.5,GOLD+'c7');c.restore();
   text('瞄这里',clamp(x+(Math.abs(x-e.x)<120?(x<e.x?-66:66):0),171,1269),y<162?y+38:y-38,22,GOLD,900,bodyFont,5)
 }
}
function overlays(){
 if(paused){pauseScreen();return}
 if(game.phase==='choice')rollChoices();
 if(game.phase==='lost'||game.phase==='win')result()
}
function cursor(){
 const m=mouse;
 if(!m.inside||m.touch)return;
 let hit=findButton(m.x,m.y);
 if(hit||page||!game.live||paused){cv.style.cursor=hit?'pointer':'default';return}
 cv.style.cursor='none';
 let col=game.hold?GOLD:CREAM;
 ring(m.x,m.y,13,4,INK);ring(m.x,m.y,13,2,col);oval(m.x,m.y,3,3,col);
 for(let i=0;i<4;i++){
  const a=i*Math.PI*.5,dx=Math.cos(a),dy=Math.sin(a);
  line(m.x+dx*10,m.y+dy*10,m.x+dx*20,m.y+dy*20,3,col)
 }
}
function render(){
 if(page){hub();cursor();return}
 c.save();buttons=[];
 if(!book.calm&&shake>.1){c.translate(rand(-shake,shake),rand(-shake,shake));c.translate(720,405);c.scale(1.019,1.019);c.translate(-720,-405)}
 bg();
 if(game.hold)box(0,0,W,H,'#03102237');
 propsView();let targets=route();
 game.en.forEach(e=>!e.dead&&enemy(e,targets.get(e)));
 aboveBoss();trail();spirit();hero();effects();petals(true);
 c.restore();
 if(!book.calm&&flare>0)box(0,0,W,H,'rgba(255,216,111,'+flare+')');
 if(wound>0){let v=c.createRadialGradient(720,405,265,720,405,772);v.addColorStop(0,'#ff2f1f00');v.addColorStop(1,'rgba(255,38,0,'+wound+')');box(0,0,W,H,v)}
 hud();overlays();announce();if(stepIn>0&&!paused&&!book.calm){box(0,0,W,H,'rgba(5,8,16,'+Math.min(.85,stepIn*2)+')')}cursor()
}
