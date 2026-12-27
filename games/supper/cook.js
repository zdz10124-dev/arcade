'use strict';
const ingredients=['鸡蛋','青葱','香菇','鲜虾'],costs=[2,2,4,5],keys=['A','S','D','F'];
const X=794,Y=607;
function food(id,x,y,s=1,a=0){
 layer(x,y,a,s);
 if(id===0){
  bez([-31,-24,-23,-44,14,-47,25,-31,31,-21,49,-17,44,0,46,16,34,23,27,26,19,44,-17,40,-30,30,-53,18,-47,-16,-31,-24],'#fff8db',choco,4);
  stroke([-32,18,-14,41,26,32,34,9],'#f6c481',4);
  dot(-2,-3,22,grad(-21,18,'#ffcf41','#ff8a15'),'#d66d28',3);oval(-9,-12,9,5,'#fff5ae',null,0,-.42)
 }else if(id===1){
  layer(0,0,.44);
  for(let i of [-1,0,1]){
   layer(i*12,0,i*.21);
   box(-9,-44-5*i,19,83+5*i,6,grad(-48,32,'#1a8254','#72c854','#ffffc8'),ink,4);
   oval(0,-43-i*5,8,5,'#13644d','#97df74',3);line([-3,-31,-3,7],'#a7ed84',3);end()
  }
  line([-18,16,15,16],choco,11);line([-18,15,15,15],scarlet,5);
  end();
  for(let [u,v] of [[25,38],[39,22],[-29,-16]]){
   oval(u,v,10,8,'#abef67',ink,3,.42);oval(u,v,5,4,'#407d3e')
  }
 }else if(id===2){
  layer(-3,1,-.31);box(-14,-11,28,50,11,'#ffe2a6',choco,4);
  oval(0,11,43,16,'#fec180',choco,4);
  bez([-44,8,-44,-53,43,-53,44,8,35,20,-37,20,-44,8],grad(-33,16,'#dc8551','#8d4333'),ink,4);
  stroke([-31,-13,-28,-19,-23,-23,-13,-24],'#fbba73',5);
  sparkle(3,-7,23,'#ffd99b',-.81);sparkle(4,-8,21,'#ffd99b',.62);end()
 }else{
  layer(0,0,-.35);poly([10,16,28,4,43,8,33,19,48,27,35,36,10,28],'#ee633f',ink,4);
  bez([14,30,-25,48,-58,18,-39,-14,-28,-48,14,-51,32,-27,54,5,22,14,10,1,-11,-23,-33,29,14,17,22,21,22,24,14,30],grad(-36,40,'#ff9457','#ff705d','#ffbf8c'),choco,4);
  for(let [u,v,r] of [[8,-20,-.34],[-19,-17,.62],[-30,1,1.44],[-20,23,2.36]])oval(u,v,5,14,'#ffe6c2',null,0,r);
  dot(25,-14,4,ink);stroke([-19,-27,-11,-32,-6,-34,1,-33],'#fff2c1',4);end()
 }
 end()
}
function table(){
 rect(0,407,W,H-407,grad(408,890,'#bd633e','#d7894e','#8a3d32'));
 for(let n=0;n<6;n++){
 let y=398+84*n;
 box(-15,y,1630,84,6,grad(y,y+83,'#f8ad61','#d37847','#a34b35'),ink,5);
 for(let j=0;j<110;j++){
  let x=nz(443*j+n)*W,b=y+6+nz(j*4.9+n*13)*71;
  stroke([x,b,x+67,b-3,x+51,b+4,x+130*nz(j+4),b],j%3?'#81283f3a':'#ffdc8977',1+nz(x)*3)
 }
 for(let i=0;i<5;i++){
  let xx=nz(81.17*i+n)*W;
  oval(xx,y+33,32,7,null,'#87402d66',3);oval(xx-6,y+33,18,3,'#8d422959')
 }
 }
 rect(0,402,W,30,grad(400,434,'#522035b0','#50203300'));
 box(-6,389,1612,24,6,grad(389,412,'#ffcb7d','#a84f3e'),ink,5);
 for(let i=0;i<11;i++)dot(i*149+43,402,5,'#ffc278',choco,3);
}
let timber=bake(W,900,table);
const binCache=new Map();
function provisions(){
 for(let k=0;k<4;k++){
  let x=142+(k%2)*236,y=551+floor(k/2)*204;
  hit("i"+k,x-109,y-97,218,197);
  let off=g.stock[k]<=0,over=hover('i'+k),used=g.pan.includes(k),wanted=guests().some(r=>r.order.includes(k)&&g.pan.every(v=>r.order.includes(v)));
  layer(x,y+(over||hand.drag===k?-5:0),0,over?1.035:1);
  let cacheID=[k,g.stock[k],used,over||wanted&&g.day===0].join('.');
  if(!binCache.has(cacheID)){
  let art=bake(234,218,()=>{
  layer(117,104);box(-111,-92,224,201,26,'#59273199');
  box(-109,-97,218,197,22,horiz(-105,105,'#88412f','#ec8b48','#a85030'),ink,6);
  box(-110,-97,220,171,22,grad(-94,75,'#ffd07a','#e08444'),ink,5);
  box(-99,-86,198,145,16,grad(-82,60,'#773331','#aa5836'),choco,4);
  if(used||over||wanted&&g.day===0)box(-110,-97,220,171,22,null,used?mint:lemon,6);
  if(off)opacity(.37);
  for(let i=0;i<7;i++){
   let f=k*10+i+42,u=(i%3-1)*58+nz(f)*9,v=-52+floor(i/3)*48;
   if(i===6){u=5;v=9}
   oval(u,v+11,34,22,'#52223158');food(k,u,v,i===6?1:.8,nz(f+31)*1.7-.9)
  }
  if(off)ctx.globalAlpha=1;
  if(used)check(78,-68,24);
  else{
   box(38,-88,61,43,13,off?scarlet:ink,ink,3);
   txt('×'+g.stock[k],68,-69,23,off?'#fff5cc':ivory)
  }
  box(-74,40,148,52,10,used?'#1e6555':ink,choco,4);
  txt(keys[k],-46,65,22,used?mint:gold,sans);
  txt(ingredients[k],13,65,27,ivory);
  if(off){
   box(-88,-33,176,46,11,ink,brown);
   txt('临补 ¥'+(costs[k]+4),0,-11,23,'#ffce78')
  }
  end()
  });
  binCache.set(cacheID,art)
  }
  ctx.drawImage(binCache.get(cacheID),-117,-104);end()
 }
}
function check(x,y,r){dot(x,y,r,'#278565',ink,4);line([x-r*.48,y,x-r*.11,y+r*.34,x+r*.52,y-r*.39],white,r*.24)}
function hearth(v){
 let n=t*.082;
 layer(X,623);
 oval(10,150,303,94,'#552336aa');
 box(-226,-15,452,213,78,horiz(-221,221,'#421f35','#994038','#d4613f','#743135','#502039'),ink,7);
 oval(0,106,231,90,grad(56,180,'#452236','#c56447'),ink,6);
 arc(0,106,224,80,.1,pi-.1,'#f8a656',8);
 oval(0,91,219,81,'#241c2e',ink,7);
 if(v>0){
 halo(0,112,301,'#ff6222a0');
 for(let i=0;i<28;i++){
  let h=(38+(14+100*v)*(.58+.45*sin(n*1.7+31*i))),x=(i-13.5)*17,y=144-abs(x)*.31;
  let k=sin(n+i)*h*.38+(x*.15);
  layer(x,y);
  bez([-27,0,-42,-22,k,-.46*h,k,-h,k+33,-.59*h,36,9,14,8,1,13,-20,14,-27,0],grad(-h,10,'#fd462699','#ff7422','#ffc033'));
  bez([-13,0,-17,-11,k/3,-h*.37,k/2,-h*.63,k/2+11,-h*.28,18,-4,9,7,5,10,-12,8,-13,0],grad(-h*.53,9,'#ffa318','#fff496'));
  end()
 }
 for(let i=0;i<32;i++){
  let q=(nz(i)+t/55)%1,a=i%2?1:-1;
  dot(a*(209+nz(i+8)*64+sin(q*6+i)*15),73-q*(98+v*120),nz(i+5)*(6-q*4),i%2?'#ff9e3a':'#ffe991')
 }
 }
 end()
}
const riceCache=new Map();
function rice(x,y,s,items,fry=0,seed=0){
 let key=[...items,fry,seed].join('-');
 if(!riceCache.has(key)){
  if(riceCache.size>96)riceCache.clear();
  let art=bake(432,198,()=>{layer(216,99,0,1.2);grainRice(items,fry,seed);end()});
  riceCache.set(key,art)
 }
 layer(x,y,0,s/1.2);
 ctx.drawImage(riceCache.get(key),-216,-99);
 end()
}
function grainRice(items,fry,seed){let x=0,y=0,s=1;
 layer(x,y,0,s);
 oval(0,12,162,62,'#5e2824aa');
 oval(0,0,162,62,grad(-56,55,'#ffebac','#e99843'),choco,4);
 for(let i=0;i<85;i++){
  let a=2.4*i+seed,r=sqrt(i/85);
  oval(cos(a)*142*r,sin(a)*52*r-3,11+nz(i)*15,12+nz(i*3)*5,i%3?fry>1?'#ffbb59':'#ffd779':'#ffe99c',null,0,nz(i)*2-1)
 }
 for(let i=0;i<167;i++){
  let a=2.4*i,r=sqrt(nz(i+seed)),u=cos(a)*150*r,v=sin(a)*51*r;
  oval(u,v,4+nz(i)*6,3,i%3?i%2?'#fff6bd':'#eba044':'#fff8de',null,0,nz(i)*pi)
 }
 for(let [idx,k] of items.entries()){
  for(let i=0;i<(k===1?22:k===0?10:5);i++){
   let a=i*2.384+k*1.51+seed,r=sqrt(.17+nz(i+k*23)*.77),u=cos(a)*138*r,v=sin(a)*43*r-5;
   if(k===1){oval(u,v,11,7,'#aadd4a','#2d8643',3,a);oval(u,v,6,3,'#4f9a43',null,0,a)}
   else if(k===0){layer(u,v,a);box(-13,-9,26,18,6,'#ffbf1a','#bf6921',2);line([-8,-4,5,-4],'#ffea69',4);end()}
   else food(k,u,v,.47,a)
  }
 }
 end()
}
function steam(x,y,s,c='#fff4d280'){
 layer(x,y,0,s);
 for(let i=0;i<4;i++){
  let v=(t/110+i*.31)%1,w=nz(i+37)*93-49+sin(v*8+i)*14;
  layer(w,5-v*101);
  opacity(sin(v*pi));stroke([-2,-7,-17,-19,19,-30,-4,-45],c,7-v*4);end()
 }
 end()
}
function bowl(x,y,s,items,filled=true,fry=0){
 layer(x,y,0,s);
 oval(0,66,129,24,'#411d2cb8');
 box(-55,42,110,35,11,ivory,ink,5);
 bez([-129,-16,-119,98,119,98,129,-16,70,-21,-70,-21,-129,-16],horiz(-129,129,'#d48254','#fff2b8','#fff6d4','#ebac74'),ink,6);
 arc(0,-17,127,45,0,pi,'#186078',15);
 for(let i=-2;i<=2;i++)bloom(i*36,48-5*i*i,9,'#31728b',ivory);
 oval(0,-17,130,45,ivory,ink,6);
 oval(0,-17,117,34,grad(-49,15,'#a65b4d','#ffe49b'),'#1b617c',4);
 if(filled){rice(0,-33,.74,items,fry);steam(12,-52,1)}
 else paw(0,-15,22,'#f6d9ac80');
 end()
}
function tea(x,y,s){
 let ready=g.tea<=0;
 layer(x,y,ready&&hover('tea')?-.08:0,s);
 oval(0,47,112,17,'#42203990');
 arc(-10,-10,64,74,pi,tau,ink,19);arc(-10,-10,64,74,pi,tau,'#c27836',9);
 for(let k=0;k<9;k++)arc(-10,-10,64,74,pi+.42+k*.23,pi+.48+k*.23,gold,10);
 bez([-55,-12,-95,-4,-90,-42,-124,-40,-117,-21,-107,27,-50,27],ready?'#6dad9a':'#616877',ink,6);
 oval(-116,-41,14,6,'#305654',ink,4);
 oval(-9,4,79,55,ready?grad(-44,53,'#8edabb','#397c79','#1b4957'):'#525669',ink,6);
 oval(-11,-39,54,16,ready?'#65b39d':'#797c85',ink,5);
 dot(-11,-56,13,gold,ink,5);bloom(-10,6,24,ivory,'#e7643b');bloom(-45,9,11,'#ffb46d');bloom(23,-4,10,'#ffb46d');
 if(ready)steam(-111,-39,.56);
 end()
}
function meter(){
 let l=zone(),a=q=>pi*(.92-.84*q);
 arc(0,9,269,174,a(1),a(0),ink,37);arc(0,9,269,174,a(1),a(0),'#793234',23);
 arc(0,9,269,174,a(.99),a(.88),'#f56536',21);
 for(let i=1;i<20;i++)dot(269*cos(a(i/20)),9+174*sin(a(i/20)),3,'#ffbc62');
 if(g.heat>0)arc(0,9,269,174,a(g.heat),a(0),'#ffad35',19);
 arc(0,9,269,174,a(l.b),a(l.a),ink,32);
 arc(0,9,269,174,a(l.b),a(l.a),mint,23);
 let m=(l.a+l.b)*.5;
 arc(0,9,269,174,a(m+.044),a(m-.044),ivory,23);
 let p=a(g.heat),u=269*cos(p),v=9+174*sin(p);
 dot(u,v,19,g.heat>=l.a&&g.heat<=l.b?lemon:white,ink,5);
 dot(u,v,9,'#fa632c');
}
function pan(menu=false){
 let active=menu||g.pan.length>0,up=menu?(t%191<38?sin(pi*(t%191)/38):0):g.flip>0?sin(pi*g.flip/38):0;
 let v=menu?.9:!active?.04:g.ready?0:g.heating?.5+g.heat*.76:up*.91+.27;
 hearth(v);
 let off=up*50;
 layer(X+up*24,Y-off,up*.16);
 let steel=horiz(-260,260,'#32223a','#564253','#8b6565','#2e263e','#453348','#22192f');
 bez([-275,-10,-256,194,237,215,275,-10,200,-80,-178,-120,-275,-10],steel,ink,8);
 arc(0,-10,261,156,.19,pi-.19,'#e98552',6);arc(0,-10,257,148,.48,pi-.58,'#ae563f',4);
 arc(-267,-24,38,29,pi*.34,pi*1.76,ink,22);arc(-267,-24,38,29,pi*.34,pi*1.76,'#897078',11);
 layer(232,34,.68);
 box(0,-18,117,36,7,steel,ink,6);box(70,-32,198,64,31,grad(-29,26,'#ab613a','#82372e','#50303c'),ink,6);
 box(64,-31,36,62,6,grad(-30,29,'#f9af56','#da7739','#f3b35c'),ink,5);line([110,-19,218,-19],'#e48a4b',5);
 dot(238,0,14,choco,ink,4);dot(238,0,8,'#bf5842');
 end();
 oval(0,-15,282,134,grad(-149,120,'#cea595','#72535b','#fdc47d'),ink,8);
 oval(0,-15,270,121,grad(-135,107,'#171932','#352437','#775044','#3f2c3d'),ink,5);
 for(let i=0;i<3;i++)arc(0,-15,245-i*15,108-i*11,.5+i*.61,2.61+i*.07,'#d9915e55',4);
 for(let i=0;i<34;i++)oval(nz(i+18)*371-195,nz(i+61)*113-72,2+nz(5*i)*5,2+nz(i)*3,'#ef9c4577');
 arc(-6,-14,265,116,pi*1.17,1.71*pi,'#d688506b',4);
 let items=menu?[0,1,2,3]:g.pan,fry=menu?2:g.flips;
 if(active&&!g.ready){
 if(up<.12)rice(0,-1,1.14,items,fry,fry*1.3);
 else{
  layer(0,0);opacity(1-up);
  rice(0,0,1.11-up*.42,items,fry);end();
  for(let i=0;i<118;i++){
   let a=nz(i+4)*tau,r=nz(i+8),x=cos(a)*r*(173+up*76)-up*57,y=sin(a)*48*r-up*(92+nz(i+13)*174);
   if(i%5===0){
    let k=items[(i/5)%items.length];
    if(k===0){
     layer(x,y,a+up*4);box(-14,-10,28,20,7,'#ffbf2b','#b45b23',2);line([-8,-4,7,-4],'#ffeb87',5);end()
    }else if(k===1){oval(x,y,12,9,'#a5db47','#357a3e',3,a);oval(x,y,7,4,'#377938',null,0,a)}
    else food(k,x,y,.39+nz(i)*.19,a+up*4)
   }
   else oval(x,y,4+nz(i)*8,4,i%3?'#fff2af':'#ffb83b',null,0,a+up*3)
  }
  for(let k=0;k<5;k++)sparkle(-150+82*k,up*(-135-nz(k)*85)+sin(k)*63,up*18,'#fff9ca',nZrot(k))
 }
 if(up===0)steam(0,-44,1.4);
 if(!menu&&up<.1){
 let w=items.length*60;
 box(-w/2-12,-103,w+24,62,27,'#281829dd');
 items.forEach((k,i)=>food(k,-w/2+30+i*60,-73,.61));
 if(g.flips===0&&!g.heating)txt('↶',w/2+38,-76,44,ivory,sans,'center',ink,4)
 }
 }else if(!menu&&!g.ready){
  paw(0,-30,49,'#f4ac6377');
  txt('白米饭已备好',0,47,26,'#efd3a2',song,'center',ink,5)
 }
 if(!menu&&active&&!g.ready&&!g.flip)meter();
 end()
}
function nZrot(k){return t*.05+k}

