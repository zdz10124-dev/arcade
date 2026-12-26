"use strict";
const ink='#221526',milk='#fff3cb',gold='#ffcd50',red='#f44227',aqua='#6af2cc',PI=Math.PI, TAU=PI*2;
const art={},sin=Math.sin,cos=Math.cos;
let buttons=[],mouseX=-1,mouseY=-1,cycle=0,hover='',pinned='',film=false,tm=0;
function path(points,color,w=0){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function circle(x,y,r,col,w=0,f=1,start=-PI/2){
 c.beginPath();c.arc(x,y,r,start,start+TAU*clip(f,0,1));
 if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function words(t,x,y,n=28,color=milk,edge=0,align='center',style=''){
 c.font=style+' 900 '+n+'px "Microsoft YaHei","PingFang SC",sans-serif';c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 if(edge){c.strokeStyle=ink;c.lineWidth=edge;c.strokeText(t,x,y)}c.fillStyle=color;c.fillText(t,x,y)
}
function img(id,x,y,w,r=0,h=0){
 const im=art[id];h=h||w*im.height/im.width;
 c.save();c.translate(x,y);c.rotate(r);c.drawImage(im,-w/2,-h/2,w,h);c.restore()
}
function push(x,y,r=0,z=1){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z)}
function strip(x,y,w,h,col){
 let l=x-w/2,b=y+h/2,t=y-h/2,r=x+w/2;
 path([[l-11,b-3],[l+6,b-10],[l,b-11],[l+12,t+7],[l,t+4],[l+40,t],[r-10,t+1],[r,t-2],[r-7,t+10],[r+8,t+8],[r-9,b-9],[r-1,b-8],[r-14,b],[l+60,b-2]],col)
}
function spark(x,y,r,col,k=0){
 push(x,y,k);path([[0,-r],[r*.15,-r*.16],[r*.82,0],[r*.13,r*.16],[0,r],[-r*.13,r*.16],[-r*.82,0],[-r*.15,-r*.16]],col);c.restore()
}
function hit(id,x,y,w,h){
 if(film)return false;
 buttons.push({id,x,y,w,h});
 return Math.abs(mouseX-x)<w/2&&Math.abs(mouseY-y)<h/2
}
function btn(id,text,x,y,w,primary=false,n=25,h=60){
 const hot=hit(id,x,y,w,h);let active=primary!==hot;
 push(x,y-(hot?5:0),hot?-.028:.007,hot?1.045:1);
 strip(3,6,w,h,ink);strip(0,0,w,h,active?gold:milk);
 words(text,0,0,n,ink);if(hot)spark(w*.43,-h*.39,14+4*sin(cycle*.13),milk);
 c.restore()
}
function fade(y,h,c0,c1){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c0);g.addColorStop(1,c1);rect(0,y,W,h,g)}
function dust(t,fg=false){
 c.save();
 for(let i=0;i<(fg?27:65);i++){
  const k=fg?5:1,x=(i*967+t*(i%4+2)*k*.31)%1850-95,y=(i*557%880)+26*sin(t*.016+i);
  c.globalAlpha=(.5+.45*cos(i+t*.029))*(fg?.59:.48);
  if(i%4===0)spark(x,y,k+4,milk,t*.01+i);
  else path([[x,y],[x+k*2,y-1],[x+k*2.4,y+2],[x,y+3]],i%3?milk:'#ba3e1c');
 }
 c.restore()
}
function stage(s,t){
 const a=s.t-s.choiceAt,win=s.mode==='won';
 const punch=s.fx.reduce((acc,[t0,k])=>Math.max(acc,Math.max(0,1-(s.t-t0)/10)*(k==='blast'?20:k==='shot'?8:k==='ouch'?13:0)),0);
 const intro=!ongoing(s),z=1.04+.012*sin(t*.018)+(s.drag?.026:0)+punch*.001+(win?.12*clip(a/80,0,1):0);
 push(800+sin(t*.011)*13+punch*sin(t*29),450+cos(t*.015)*7+punch*sin(t*53),0,z);
 img(!s.stage?intro?'street':'saloon':s.stage<=3?'rail':s.stage===4?'mine':s.stage===5?'boat':'dawn',0,0,1600,0,900);c.restore();
 if(s.stage===2)rect(0,0,W,H,s.freeze?'#00567299':'#82253544');
 if(s.duel)rect(0,0,W,H,'#340f3355');
 fade(0,188,'#130c20af','#210d1800');
 fade(610,290,'#25101a00','#160e20de');
 if(s.drag){rect(0,0,W,H,'#33132d52');fade(0,330,'#190c29a8','#16092000')}
 dust(t);
 if(!intro&&s.stage>0&&s.stage<=3)train(s,t);
 if(!intro&&!s.stage){
   for(let i=0;i<2;i++){
    let g=c.createRadialGradient(i?1473:127,209,5,i?1473:127,209,190);
    g.addColorStop(0,'rgba(255,187,58,'+(.22+.06*sin(t*.24+i))+')');g.addColorStop(1,'#ff800000');rect(i?1230:0,0,370,410,g)
   }
 }
 if(intro){
  img('wood',37,691,274,-.08);
  img('box',1561,694,285,.045);
  img('wood',1435,728,211,.04)
 }
}
function drawEnemy(s,e,t){
 if(e.wait)return;
 if(e.type>=8){token(s,e,t);return}
 const dead=e.dead?s.t-e.dead:-1,dy=dead<0?0:dead;
 if(dy>28)return;
 const watch=e.type===6,plant=e.type===3||e.type===5,boss=e.type===4,first=!ongoing(s),mark=s.q.filter(i=>i===e.id).length,
   warning=e.ttl<=60,placed=first?1:clip(e.life/12,0,1),
   size=boss?342:watch?132:plant?145:first?264:e.i<5?198:225;
 let x=e.x,y=e.y;
 if(!placed)return;
 let bob=sin(t*.071+e.id*2),d=dy/28,jump=-355*d*(1-d)+d*d*177;
 if(dead<0){
  push(x,y+size*.42,0,placed);c.scale(1,.17);circle(0,0,size*.54,'#210e2397');c.restore()
 }
 const side=e.id%2?1:-1;
 push(x+side*dy*4,y+jump+(1-placed)*75+bob*4,side*(.023*bob+(1-placed)*.19+d*1.3),Math.max(.01,placed*(1+.12*sin(PI*placed))*(1-d*.42)));
 c.globalAlpha=clip(1.8-2*d,0,1);
 if(dead<0&&mark){
  circle(0,0,e.r+17,'#ffcc4033');circle(0,0,e.r+23+sin(t*.22)*3,'#ffeaa8',5)
 }
 let id=watch?'watch':plant?'plant':(e.type===7?'miner':boss&&s.stage===7?'eagle':faces[e.type])+(dead>=0?'2':warning||first&&((Math.floor(t/63)%6)===e.i-6)?'1':'');
 if(plant||watch){
  for(let j=0;j<10;j++){push(0,0,j*TAU/10+t*.016);path([[0,-105-7*bob],[-6,-72],[6,-72]],watch?aqua:gold);c.restore()}
 }
 if(!watch&&!plant&&dead<0&&!first){
   c.save();c.translate(4,4);c.globalAlpha=.25;circle(0,0,e.r,ink);c.restore()
 }
 if(first&&e.i===8)c.scale(-1,1);
 if(boss&&s.edge&&s.t-s.edge<7)c.rotate(.04*sin(2*(s.t-s.edge)));
 img(id,0,0,size);
 if(dead<0&&!plant&&!watch){
  strip(0,size*.425,size*.83,12,ink);
  if(first)strip(0,size*.444,size*.52,5,'#aa4623');
 }
 c.restore();
 if(dead>=0)return;
 if(sealed(s,e)&&placed>.62){lockShape(x,y+size*.29,.44)}
 if(e.type===2&&e.hp===2&&placed>.68){
  strip(x,y+78,97,32,ink);words('× 2',x,y+78,24,aqua)
 }
 if(ongoing(s)&&!plant&&placed>.7){
  const w=e.r*1.4,f=e.ttl/e.max;
  let y0=boss?y-140:y+size*.45+9;
  rect(x-w/2-4,y0-4,w+8,16,ink);rect(x-w/2,y0,w*(1-f),8,warning?red:gold)
 }
 if(!watch&&(warning||e.type===5)&&placed>.7&&!mark){
  const y0=y-e.r-(boss?40:15)+sin(t*.22)*5;
  circle(x,y0,24,ink);circle(x,y0,20,red);words('!',x,y0,33,milk)
 }
}
function cross(x,y,r,col,number=''){
 for(let i=0;i<2;i++){
  const a=i?col:ink;
  circle(x,y,r,a,i?4:9);
  for(let j=0;j<4;j++){push(x,y,j*PI/2);rect(i?-2:-4,r*.66,i?4:8,r*.71,a);c.restore()}
 }
 if(number!==''){circle(x,y,19,ink);words(number,x,y,23,col)}
 else {circle(x,y,6,ink);circle(x,y,3,col)}
}
function targets(s,t){
 const marks=s.q.map(id=>s.foes.find(e=>e.id===id)).filter(Boolean);
 if(s.drag){
   const points=marks.map(e=>[e.x,e.y]);points.push([s.x,s.y]);
   path(points,'#2f1027',9);path(points,gold,4);
   for(let i=1;i<s.locks.length;i++)path([s.locks[i-1].slice(1),s.locks[i].slice(1)],'#fffbc6a9',i*.68)
 }
 for(let e of new Set(marks)){
  let j=marks.indexOf(e),n=marks.filter(v=>v===e).length;
  cross(e.x,e.y,48+sin(t*.19+e.id)*3,gold,n>1?'×'+n:j+1)
 }
 if(!ongoing(s)&&!s.fire&&!s.drag&&!s.delay){
  const a=s.foes.filter(e=>!e.dead);
  if(!a.length)return;
  const x=a[0].x-(a.length>1?70:0),x1=a.at(-1).x+(a.length>1?70:0);
  const f=clip((t%172-20)/103,0,1),j=x+(x1-x)*f;
  c.save();c.setLineDash([11,11]);c.lineDashOffset=-t*.7;
  path([[x,573],[x1,573]],ink,7);path([[x,573],[x1,573]],milk,4);c.restore();
  cross(j,573,32+5*sin(t*.12),gold)
 }
}
function effects(s,t){
 for(let [start,k,x,y,v,l,seed] of s.fx){
  const age=s.t-start,f=age/l,q=1-f,q2=q*q;
  c.save();c.globalAlpha=clip(q*2.8,0,1);
  newFx(s,k,x,y,v,f,q);
  if(k==='phase'){strip(x,y,272,57,red);words('第 '+v+' 回合',x,y,37,milk,5)}
  if(k==='freeze'){
    strip(x,y,233,57,ink);words('时间静止',x,y,32,aqua,0,'center','italic')
  }
  if(k==='counter'){
   push(x,y-125-50*f,-.1,1+.18*q**6);strip(0,0,205,49,red);words('反击 +200',0,0,29,milk,4,'center','italic');c.restore()
  }
  if(k==='mark')circle(x,y,25+76*f,milk,9*q);
  if(k==='shot'){
   path([[865+v*13,930],[904+v*13,930],[x,y]],'#ff7521');
   path([[880+v*13,930],[898+v*13,930],[x,y]],milk);
   if(age<=3)rect(0,0,1600,900,'#ffd88015')
  }
  if(k==='shot'||k==='metal'||k==='blast'||k==='ouch'){
   let big=k==='blast',color=big?aqua:k==='ouch'?red:gold;
   if(k==='ouch'){fade(0,220,'#ff321aec','#aa100000');fade(550,350,'#aa100000','#ff321afa')}
   if(big){circle(x,y,v*(1-q2),'#a2ff652f');circle(x,y,v*(1-q2),aqua,12*q)}
   for(let i=0;i<(big?30:14);i++){
    let a=(i*37+seed)*.61,j=sin(i*5+seed)*.27+.65,
     r=(big?v*1.4:230)*j*(1-q2),w=big?12:6;
    push(x,y,a);path([[-w*q,r*.61],[0,r+32],[w*q,r*.62],[0,r*.53]],i%3?color:milk);c.restore()
   }
   spark(x,y,(big?280:127)*q,color,.31+seed);spark(x,y,80*q,milk,.63+seed)
  }else if(k==='pop'){
   for(let i=0;i<12;i++){
    let a=(i*53+seed)*.213,d=(82+i*9)*(1-q2);
    push(x+cos(a)*d,y+sin(a)*d+f*f*140,5*f+a);rect(-4,-10,8*q,20*q,i%3?gold:ink);c.restore()
   }
   words('+$'+v,x,y-89-f*80,31+10*q,gold,7,'center','italic')
  }else if(k==='chain'){
   push(x,y-20*f,-.074,1+.28*q**10);
   strip(0,0,243,58,red);words(v+' 连倒',0,-4,45,milk,8,'center','italic');c.restore()
  }
  c.restore()
 }
}
function help(s){
 if(s.miss)return '让准星划过他们，再松手';
 if(!ongoing(s))return s.fire?'连 发':s.drag?s.q.length===s.foes.filter(e=>!e.dead).length?'松手，开火！':'再划过剩下的枪手':s.started?'按住划过枪手，松手开火':'按住划过三个枪手，松手开火';
 if(s.fire)return s.q.length?'连 发':'换 弹';
 if(s.drag&&s.q.length===bullets(s))return '满膛了，松手！';
 if(s.stage>=4)return fullHint(s);
 if(s.duel)return s.phase>1&&s.foes.some(e=>e.type===5&&!e.dead)?'打爆仙人球，飞刺能伤牛王':'来回划过牛王，最多连开六枪';
 if(s.stage===2&&s.foes.some(e=>e.type===6&&!e.dead))return '第一枪打怀表，时间暂停';
 if(s.primed)return '爆裂弹上膛';
 if(s.stage===0){
  if(s.wave===1)return '按住，时间就会变慢';
  if(s.wave<4)return '抢在红条蓄满前开枪';
  if(s.wave<6)return '紫帽子拔枪更快';
  if(s.wave===6)return '红条快满时反击，多拿 $200';
  return s.drag?'松手开火':'一轮连倒越多，赏金越高'
 }
 if(s.foes.some(e=>e.type===3&&!e.dead))return '打爆仙人球，飞刺扫倒周围的枪手';
 if(s.stage===1&&s.wave<4)return s.perks[0]==='double'?'银蛇生效，划一次破两层甲':'铁甲要两枪，试试划过去再划回来';
 return s.drag?'松手开火':'一轮六发'
}
function bars(s,t){
 if(!ongoing(s)){
  const f=clip((s.fire||s.delay?(s.delay?20-s.delay:s.mag-s.q.length):0)/20,0,1);
  img('logo',800,209+7*sin(t*.042)-f*130,789+9*sin(t*.038),-.042);
  spark(514,157,15+9*cos(t*.073),milk,.13);spark(1102,237,17+11*cos(t*.084),milk,-.13)
 }else{
  strip(155,58,304,72,ink);
  for(let i=0;i<5;i++){c.save();c.globalAlpha=i<s.life?1:.2;img('star',48+i*54,55,48,sin(t*.05+i)*.08);c.restore()}
  strip(1165,57,238,68,ink);
  words('$ '+s.money,1165,56,34,gold,0,'center','italic');
  if(s.guard){strip(166,122,196,43,ink);words('替身  × '+s.guard,166,121,22,aqua)}
  if(s.duel){
   strip(770,59,470,78,ink);
   words(titles[s.stage],609,57,27,gold);
   rect(670,47,290,21,'#772428');rect(670,47,290*s.bossHP/(s.stage===7?48:28),21,red);rect(670,47,290*s.bossHP/(s.stage===7?48:28),5,gold)
  }else{
   let n=routes[s.stage].length;
   strip(724,56,349,75,ink);words(titles[s.stage],724,42,24,milk);
   for(let i=0;i<n;i++){rect(724+(i-n/2)*26,70,22,7,i<=s.wave?gold:'#754445')}
  }
 }
 let txt=help(s);
 if(!ongoing(s)){
  push(800,782,-.012);strip(0,4,657,89,ink);strip(0,-2,648,79,gold);words(txt,0,-4,36,ink);c.restore()
 }else{
  strip(800,826,709,93,ink);
  for(let i=0;i<bullets(s);i++){
   let a=s.fire?s.mag-s.q.length:0;
   const color=i<a?'#513745':i<s.q.length+a?red:s.primed?aqua:gold;
   push(800+(i-(bullets(s)-1)/2)*42,795,0,i===s.q.length-1&&s.drag?1.15:1);
   circle(0,0,19,ink);circle(0,0,14,color);circle(0,0,9,ink,2);circle(0,0,5,milk);c.restore()
  }
  words(txt,800,842,27,milk);
  if(s.drag){rect(544,870,512,6,ink);rect(544,870,512*(1-s.charge/156),6,s.charge>=110?red:aqua)}
 }
 if(s.duel&&s.age<88){
  let f=clip((s.age-64)/24,0,1);
  push(800-1800*f**3,435,-.07);
  strip(0,0,1900,324,ink);
  img(s.stage===7?'eagle1':'boss1',-271,0,414,-.04);words(titles[s.stage],208,-38,93,gold,0,'center','italic');words(s.stage===7?'日蚀镇':'断桥峡',202,68,37);c.restore()
 }
}
function draft(s,t,age){
 if(s.stage===3&&age<68){
   const f=clip(age/14,0,1);
   push(800-1730*(1-f)**2,411,-.07);
   strip(0,0,1890,223,ink);img('boss2',-269+age*1.5,0,325,-age*.021);
   words('黑角落网',174,-24,67,gold);words('下一站   银灯矿井',174,57,31,milk);c.restore();return
 }
 if(s.stage===3)age-=68;
 rect(0,0,W,H,'#190f20ac');
 push(800,151,-.03,1+.16*Math.exp(-age*.12));strip(0,2,419,87,ink);words('挑一件上路',0,-2,52,gold,0,'center','italic');c.restore();
 for(let i=0;i<2;i++){
  let x=i?1059:541,y=456,f=clip((age-i*6)/24,0,1),a=hands[s.stage][i],hot=hit('pick'+i,x,y,432,438);
  if(film||replaying)hot=Math.abs(s.x-x)<216&&Math.abs(s.y-y)<219;
  let lift=hot?18:0,rot=(i?1:-1)*.044+sin(t*.04+i)*.012;
  push(x,y+sin(t*.058+i)*7-lift+800*(1-f)**3,rot,hot?1.04:1);
  rect(-212,-214,442,449,ink);rect(-220,-225,440,450,hot?gold:'#ffe7b3');
  c.strokeStyle='#612c2e';c.lineWidth=4;c.strokeRect(-207,-212,414,424);c.lineWidth=1;c.strokeRect(-201,-206,402,412);
  for(let j=0;j<4;j++)spark(j%2?184:-184,j<2?-188:188,12,ink);
  const id=gear[s.stage*2+i];
  circle(0,-73,109,ink);img(id,0,-77,191+9*sin(t*.084+i),.11*sin(t*.05+i));
  spark(74,-129,17+12*sin(t*.1+i),milk,.17);
  strip(0,89,222,61,'#992622');words(a[0],0,87,36,milk);words(a[1],0,159,24,ink);c.restore()
 }
 words('下一站  ·  '+titles[s.stage+1]+'      体力回满',800,783,28,milk,5)
}
function result(s,t,age){
 const won=s.mode==='won',f=clip(age/63,0,1);
 if(won){
   for(let j=0;j<16;j++){
    let a=j*2.4,r=90+(age*6+j*71)%895;img('star',800+cos(a)*r,367+sin(a)*r,17+10*(j%3),a+age*.05)
   }
   if(age<90)img('hat',800+age*6,370-16*age+.22*age**2,202+age*3,age*.12)
 }
 if(age<24)return;
 const slide=1-(1-clip((age-23)/44,0,1))**3;
 push(0,870-177*slide,-.05);
 rect(-10,0,1700,360,ink);rect(-10,0,1700,9,gold);c.restore();
 let y=694+650*(1-slide);
 img(won?'rider':'boss1',274,y-55+sin(t*.044)*6,won?745:580,won?.029*sin(t*.022):-.06);
 if(won){
   for(let k=0;k<6;k++){
    let j=(t+43*k)%186,px=(1760-j*11),py=168+34*k+28*sin(.046*t+k);
    push(px,py,.029*k);path([[0,0],[68,13],[64,45],[1,39]],'#dba965');rect(9,12,43,4,ink);rect(9,21,25,3,ink);c.restore()
   }
   spark(292,y+67,15+14*sin(t*.1),milk,.3)
  }
  push(1030+1120*(1-slide),404+7*sin(t*.03),-.045+.008*sin(t*.025));strip(0,-30,854,282,ink);
 words(won?'赏 金 到 手':'慢 了 一 枪',0,-101,67,milk,0,'center','italic');
 words('$ '+Math.floor(s.money*clip((age-42)/58,0,1)),0,0,81,gold,0,'center','italic');
 words('击倒  '+s.count+'      最多连倒  '+s.best+'      用弹  '+s.shots,0,75,25,milk);c.restore();
 if(won&&age>82){
   strip(1030,577,439,63,ink);words('拔枪用时   '+Math.round(s.reaction*1000/60)+' ms',1030,576,30,milk,0,'center','italic')
  }
  if(age>99&&won){
   const h=clip((age-99)/12,0,1);
   push(1317,242,.185,2.9-1.9*h);c.globalAlpha=h;
   circle(0,0,71,ink);circle(0,0,65,red,8);circle(0,0,55,red,2);words('结清',0,-2,39,gold);c.restore()
  }
  if(!won&&age>48&&s.duel){
  strip(1030,574,636,60,ink);words(s.stage===3?'划出牛角外，再划回来，一轮能打六枪':'先破金锁，再来回划过白头鹰',1030,572,27,gold)
 }
 if(age>64&&!film&&!replaying){
  btn(won?'new':'retry',won?'再来一局':'重试本段',804,720,227,true,28,68);
  btn('hall','回游戏厅',1065,720,212,false,28,68);
  btn('watch','看回放',1316,720,212,false,28,68);
  btn('save','保存轨迹',1198,823,216,false,23,50);
  btn('atlas','西部地图',925,823,216,false,23,50)
 }
}
const duration=frames=>String(div(frames,3600)).padStart(2,'0')+':'+String(div(frames,60)%60).padStart(2,'0');
function archive(){
 rect(0,0,W,H,'#1b0f21ed');
 words('回 放 架',800,90,52,gold);
 if(!saved.length)words('玩上一局，轨迹就会留在这里。',800,405,33);
 saved.forEach((a,i)=>{
  let x=800,y=194+83*i,r=new Date(a.id);
  let stamp=[r.getMonth()+1,r.getDate()].join('/')+'   '+String(r.getHours()).padStart(2,'0')+':'+String(r.getMinutes()).padStart(2,'0');
  const hot=hit('history'+i,x,y,885,67);
  strip(x+(hot?6:0),y,885,67,hot?gold:milk);
  words(stamp,514,y,24,ink);words(duration(a.steps),733,y,24,ink);
  words('$ '+a.score,930,y,27,ink);
  words(a.mode==='won'?'已通关  ▶':'播放  ▶',1123,y,24,ink)
 });
 words('本地保留最近六局。要留作视频，请保存轨迹文件。',800,683,22);
 btn('import','导入轨迹',666,775,223,true);btn('back','返回',934,775,223)
}
function controls(s){
 if(replaying){
  if(hud){
   rect(0,0,W,94,'#170e20ef');rect(0,90,1600,5,ink);rect(0,90,1600*s.t/replaying.steps,5,gold);
   words(duration(s.t)+' / '+duration(replaying.steps),179,46,23);
   btn('play',replayEnd?'重放':paused?'播放':'暂停',393,46,129,true,22,49);
   btn('rewind','−5 秒',549,46,125,false,21,49);btn('ff','+5 秒',701,46,125,false,21,49);
   btn('speed',rate+'×',853,46,112,false,22,49);
   btn('save','保存轨迹',1039,46,187,false,22,49);
   btn('hide','隐藏栏',1248,46,154,false,22,49);
   btn('quit','退出',1443,46,161,false,22,49)
  }
 }else if(menu==='atlas'||menu==='gear'){mapScreen()}
 else if(menu==='archive'){archive()}
 else if(paused){
  rect(0,0,W,H,'#1b0f21dd');img('star',800,131,121,sin(cycle*.034)*.15);
  words('歇 一 会 儿',800,213+sin(cycle*.058)*4,45,gold);
  btn('pause','继  续',800,371,400,true,31,72);
  btn('archive','历史回放',678,490,211);btn('hall','回游戏厅',922,490,211);
  btn('atlas','西部地图',800,284,264,false,21,49);
  if(s.started){btn('watch','看本局',678,588,211);btn('save','保存轨迹',922,588,211)}
  btn('mute',muted?'打开声音':'静音',678,686,211);btn('full','切换全屏',922,686,211);
  words('Esc 暂停      M 静音      F 全屏',800,798,22);
 }else if(s.mode==='play'||s.mode==='draft'||s.mode==='draw'){
  if(!s.started){
   btn('archive','回放',1250,57,123,false,23,53);
   btn('atlas','西部地图',166,60,225,false,24,57);
   const more=continuable();
   btn(more?'resume':'mine',more?'续战 · '+titles[more.stage]:'跳到后半程 · 矿井',1325,785,338,true,24,63)
  }
  btn('mute',muted?'开声音':'静音',1395,57,116,false,22,53);
  btn('pause','暂 停',1522,57,113,true,22,53)
 }
 if(!stored&&!replaying)words('无法自动保存，请手动导出',800,6+106,22,milk,5);
 if(until>performance.now()){strip(800,135,590,64,ink);words(toast,800,135,25,gold)}
}
function draw(s,clean=false){
 film=clean;buttons=[];
 const t=s.started?s.t:cycle,a=s.t-s.choiceAt;
 stage(s,t);
 const end=s.mode==='won'||s.mode==='lost';
 if(!end&&s.stage>=4)chain(s,t);
 if(s.mode==='draw')showdown(s,t);
 for(let e of s.foes)if(!end||a<54||e.dead)drawEnemy(s,e,t);
 if(end&&a<54){rect(0,0,W,H,'rgba(31,14,30,'+(a/54)+')')}
 if(s.mode==='play'){targets(s,t);bars(s,t)}
 effects(s,t);
 if(s.mode==='draft')draft(s,t,a);
 if(end){
   result(s,t,a);
   if(s.toss){
    let [tx,ty,time]=s.toss,j=s.t-time;
    if(j<77)img('hat',tx+(tx>800?-1:1)*j*5,ty-12*j+.32*j*j,139+1.7*j,.22*j)
   }
  }
 dust(t,true);
 if(s.started&&s.mode==='play'&&!s.fire&&!s.delay&&(!s.duel||s.age>=88))cross(s.x,s.y,s.drag?24:18,s.drag?gold:milk);
 if(s.stage===0&&s.wave===1&&s.age>=0&&s.mode==='play'){
  let f=clip(s.foes[0].life/17,0,1);
  if(f<1){rect(0,0,W,(1-f)**2*450,ink);rect(0,H-(1-f)**2*450,W,(1-f)**2*450,ink)}
 }
 if(!clean){if(replaying)buttons=[];controls(s)}
}