'use strict';
const canvas=document.getElementById('game'), W=1600,H=900,pi=Math.PI,tau=pi*2,{sin,cos,abs,min,max,round,floor,pow,sqrt}=Math;
let ctx=canvas.getContext('2d',{alpha:false});
const film=new URLSearchParams(location.search).has('film');
const ink='#301c30',black='#221c32',choco='#51262e',custard='#ffedb6',ivory='#fff2c7',scarlet='#db4540',mint='#7ae9be',sky='#5de3eb',gold='#ffba43',lemon='#ffde71',brown='#8f493a',teal='#184251',slate='#1c2b46',white='#fff9e6';
const song='"Source Han Serif SC Heavy","Noto Serif SC","STZhongsong","SimSun",serif',sans='"Microsoft YaHei","Noto Sans SC",sans-serif',kai='"STXingkai","KaiTi",serif',numb='Georgia,serif';
let t=0;
function clamp(x,a=0,b=1){return max(a,min(b,x))}
function nz(x){let q=sin(x*13.51+375)*15845.519;return q-floor(q)}
function ease(x){return 1-(1-clamp(x))**3}
function pop(x){let a=clamp(x)-1;return 1+2.70158*a**3+1.70158*a*a}
function layer(x,y,rot=0,s=1,sy=s){ctx.save();ctx.translate(x,y);if(rot)ctx.rotate(rot);if(s!=1||sy!=1)ctx.scale(s,sy)}
function end(){ctx.restore()}
function opacity(a){ctx.globalAlpha*=clamp(a)}
function mixgrad(g,colors){colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
function grad(y1,y2,...c){return mixgrad(ctx.createLinearGradient(0,y1,0,y2),c)}
function horiz(x1,x2,...c){return mixgrad(ctx.createLinearGradient(x1,0,x2,0),c)}
function path(f=null,b=null,w=3){if(f){ctx.fillStyle=f;ctx.fill()}if(b&&w>0){ctx.strokeStyle=b;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}}
function oval(x,y,rx,ry,f,b=null,w=3,r=0,a=0,e=tau){if(rx<=0||ry<=0)return;ctx.beginPath();ctx.ellipse(x,y,rx,ry,r,a,e);path(f,b,w)}
function arc(x,y,rx,ry,a,e,b,w=3){oval(x,y,rx,ry,null,b,w,0,a,e)}
function dot(x,y,r,f,b=null,w=3){oval(x,y,r,r,f,b,w)}
function box(x,y,w,h,r,f,b=null,d=3){ctx.beginPath();ctx.roundRect(x,y,w,h,r);path(f,b,d)}
function rect(x,y,w,h,f){ctx.fillStyle=f;ctx.fillRect(x,y,w,h)}
function line(p,b,w=3){poly(p,null,b,w,false)}
function poly(p,f,b=null,w=3,closed=true){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);if(closed)ctx.closePath();path(f,b,w)}
function bez(p,f,b=null,w=3,closed=true){ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=6)ctx.bezierCurveTo(...p.slice(i,i+6));if(closed)ctx.closePath();path(f,b,w)}
function stroke(p,b,w=3){bez(p,null,b,w,false)}
function txt(msg,x,y,size,c=ivory,font=sans,align='center',border=null,d=6,maxw=999,bold=800){
 ctx.font=bold+' '+size+'px '+font;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';
 if(border){ctx.strokeStyle=border;ctx.lineWidth=d;ctx.strokeText(msg,x,y,maxw)}
 ctx.fillStyle=c;ctx.fillText(msg,x,y,maxw)
}
function halo(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');dot(x,y,r,g)}
function sparkle(x,y,r,c=white,rot=0){layer(x,y,rot,r);bez([0,-1,.1,-.19,.25,-.1,.75,0,.28,.12,.1,.29,0,1,-.09,.23,-.24,.12,-.75,0,-.28,-.13,-.1,-.3,0,-1],c);end()}
function heart(x,y,r,f,b){layer(x,y,0,r);bez([0,.95,-2.3,-.42,-.55,-1.55,0,-.72,.55,-1.55,2.3,-.42,0,.95],f,b,.09);end()}
function bloom(x,y,r,f,b=gold){for(let a=0;a<tau-.01;a+=tau/5)oval(x+cos(a)*.62*r,y+sin(a)*.62*r,.55*r,.45*r,f,null,0,a);dot(x,y,r*.35,b)}
function paw(x,y,r,c){layer(x,y,0,r);oval(0,.31,.64,.49,c);for(let a of [-1.18,-.38,.38,1.18])oval(sin(a)*.83,-cos(a)*.8,.21,.3,c,null,0,a*.65);end()}
function bake(w,h,fn){let a=new OffscreenCanvas(w,h),prev=ctx;ctx=a.getContext('2d');fn();ctx=prev;return a}
function drawCity(){
 rect(0,0,W,500,grad(0,460,'#1d2049','#496299','#f39791','#4f5275'));
 for(let i=0;i<120;i++)dot(nz(i)*1600,nz(i+120)*300,1+nz(i+240)*1.8,'#ffdbbbaa');
 halo(822,138,178,'#ffffd687');dot(822,138,49,'#ffeab8');dot(804,122,46,'#595e92');
 for(let i=0;i<34;i++){
  let x=i*52,y=125+nz(i+182)*130;
  rect(x,y,62,280,i%2?'#4b4b76':'#434b77');rect(x+7,y-9,21,12,'#454971');
  if(i%3===0)line([x+16,y,x+16,y-36],'#383757',2);
  for(let k=0;k<20;k++)rect(x+(k%4)*14+5,y+9+floor(k/4)*17,7,10,nz(920+i*60+k)<.4?'#ffd99195':'#62cfe255');
 }
 for(const side of [1,-1]){
 layer(side===1?0:1600,0,0,side,1);
 for(let j=0;j<6;j++){
 let x=660-j*133,y=170-j*35,s=.56+j*.2;
 layer(x,y,0,s);
 let f=j%2?'#253350':'#32365c',trim=j%2?'#152747':'#2f2949';
 rect(-185,0,200,520,f);rect(5,0,21,520,trim);
 for(let k=0;k<4;k++){
 let b=18+k*81;
 rect(-159,b,150,61,trim);
 for(let i=0;i<5;i++){
  let xx=-153+i*29;
  rect(xx,b+4,24,46,nz(84+k+i+j*11+side)>.42?grad(b,b+45,'#fda576','#ffdf8d'):'#435276');
  rect(xx,b+19,24,4,f);
  if(i%2)rect(xx+5,b+39,15,11,f)
 }
 rect(-179,b+58,189,12,'#202241');
 if((k+j)%2)for(let i=0;i<10;i++)rect(-160+17*i,b+37,4,21,'#242345')
 }
 rect(-184,-9,223,14,trim);rect(-163,-14,194,6,'#4a6587');
 rect(11,0,4,450,'#737098');
 if(j%2===1){rect(-6,-21,6,26,trim);rect(0,-25,70,5,trim)}
 end()
 }
 end()
 }
 for(let i=0;i<4;i++)stroke([-50,20+i*22,645,123+i*27,1050,139+i*25,1620,8+i*20],'#262038',3);
 rect(0,340,1600,320,grad(340,611,'#252238','#455274','#26293f'));
 for(let i=0;i<32;i++){
  let xx=30+51*i;
  if(i%3)rect(xx,382,29+nz(i)*17,231,grad(382,613,'#ffbc7766','#ff8e6431','#ffb06000'));
  else rect(xx,367,61,231,grad(367,605,'#34d4d899','#66e3f123','#5decf800'))
 }
 for(let i=0;i<286;i++){
 let x=nz(i*4.7)*1600,y=345+nz(i+1)*255;
 box(x,y,nz(i+17)*54,2+nz(i)*5,2,i%4===0?'#ffa96c88':'#86caf348')
 }
 for(let [x,y,w,h,col,label] of [[185,149,158,48,'#ff7074','水  果  铺'],[495,153,54,171,'#72eee6','洗衣店'],[1139,135,47,158,'#fd7e90','書店'],[1369,188,193,56,'#65dbde','手打鱼丸'],[654,209,32,99,'#ffbd65','小酒馆'],[970,199,36,106,'#ffb34c','咖啡']]){
  box(x-w/2-6,y-7,w+12,h+14,8,'#312039');
  halo(x,y+h/2,1.15*h+30,col+'66');
  box(x-w/2,y,w,h,4,'#25233c',col,4);
  if(w<h) Array.from(label).forEach((c,i)=>txt(c,x,y+(i+.53)*h/3,w*.71,col,song));
  else txt(label,x,y+h/2,h*.56,col,song);
 }
 for(let side of [1,-1]){
 layer(side===1?0:1600,0,0,side,1);
 for(let i=0;i<5;i++){
  layer(i*133,269+i%3*20,0,.95-i*.07);
  box(-73,0,143,119,4,'#4b2a45','#241e3b',5);rect(-56,14,110,66,grad(14,83,'#ffe18f','#ee7f58'));rect(-47,21,37,48,'#b45456');rect(12,10,7,76,'#653049');
  for(let j=0;j<7;j++)box(-70+20*j,62-nz(i*8+j)*11,14,26,2,i%2?'#753442':'#44375c');
  rect(-75,76,149,10,'#241e3c');
  poly([-60,-15,60,-15,82,18,-82,18],i%2?'#933247':'#287083',black);
  for(let k=0;k<4;k++)box(-80+k*40,10,38,24,6,i%2?'#c4444c':'#42758b',black,2);
  end()
 }
 end()
 }
 for(let x of [427,1195]){
 line([x,411,x,90],black,12);line([x-37,106,x+37,106],black,6);rect(x-32,100,6,-14,ink);rect(x+32,100,6,-14,ink)
 }
 rect(0,0,W,440,'#31194430');
}
function lantern(x,y,s,r,word){
 layer(x,y,r,s);
 line([0,-200,0,-81],ink,7);line([0,61,0,117],ink,6);
 halo(0,0,195,'#ff732e97');halo(0,0,130,'#ffa2318a');
 box(-36,-88,72,20,5,choco,ink,5);
 box(-34,69,68,21,6,choco,ink,5);
 box(-61,-75,122,150,51,horiz(-59,59,'#b72b37','#ff6736','#ffc354','#ff853a','#d83738'),ink,6);
 layer(0,0);ctx.clip();
 for(let n=-4;n<=4;n++)arc(0,n*17-9,69,12,0,pi,'#a42d3177',2);
 for(let a of [24,46])oval(0,0,a,108,null,'#ffcb6138',3);
 end();
 stroke([-37,-51,-46,-37,-46,-30,-48,-18],'#fff0b6ab',6);
 txt(word,0,2,79,'#7b2430',kai,'center','#ffbb51',3);
 dot(0,102,10,gold,ink,3);poly([0,104,-14,144,14,144],scarlet,ink,3);line([0,114,2,137],'#ffa442',4);
 end()
}
function drawRoof(){
 for(let x of [10,1555]){
 rect(x,0,38,460,horiz(x,x+38,ink,'#9c4942','#692e32',ink));
 for(let y of [122,133,345,361])box(x-3,y,44,11,3,brown,ink);
 }
 rect(0,0,W,63,'#361f36');rect(0,0,W,52,grad(0,52,'#922a3a','#5a242c'));
 for(let i=-1;i<14;i++){
  let x=i*133+1;
  let y=62+7*sin(i*.8);
  bez([x,-10,x+6,y+52,x-10,y+54,x+67,y+53,x+139,y+57,x+130,y+43,x+133,-10],grad(0,112,'#1a283e','#274563','#287080'),ink,5);
  stroke([x+9,y+27,x+30,y+44,x+106,y+44,x+123,y+28],'#cf8455',5);
  for(let j=0;j<3;j++)arc(x+32+j*33,y+31,15,10,pi,tau,'#edb973',3);
  line([x+12,-8,x+15,y+9],'#75808d4a',6);
 }
 for(let x=33;x<1600;x+=134){
 line([x,97,x,113],ink,4);dot(x,117,9,'#ffb257',ink,2);dot(x-2,115,6,'#fff5bf');halo(x,116,45,'#ffc757a1')
 }
}
let background=bake(W,645,drawCity),roof=bake(W,460,drawRoof);
function street(){
 ctx.drawImage(background,0,0);
 let n=t*.028;
 for(let i=0;i<160;i++){
 let x=(nz(i)*1690+W-t*1.15)%1690;if(x<0)x+=1690;
 let y=(nz(i+176)*500+t*(5+nz(i+54)*5))%480;
 line([x,y,x-2,y+13],'#acdaff48',1.7)
 }
 for(let i=0;i<4;i++){
  let x=(t*(i%2?1.6:1.2)+521*i)%1980-190;if(i%2)x=W-x;
  let y=309+sin(n*5+i)*3;
  layer(x,y,0,.74+(i%2)*.16);
  oval(0,61,48,8,'#141f30aa');stroke([0,-46,-6,50,26,-8,18,10],ink,4);
  oval(0,19,26,33,slate,ink);
  for(let s of [-1,1])line([s*9,34,s*8+12*sin(n*6)*s,54],ink,11);
  dot(0,-6,28,'#2c2945',ink);
  bez([-76,-15,-64,-81,64,-81,75,-15,47,-24,37,-10,22,-11,-10,-22,-20,-10,-33,-10,-49,-19,-58,-13,-76,-15],['#db4b55','#218897','#e7a244','#7567af'][i],ink,4);
  stroke([-47,-37,-33,-54,-17,-54,-3,-56],'#fcf0cf94',3);
  end()
 }
 ctx.drawImage(roof,0,0);
 lantern(111,198,.88,sin(n)*.06,'翻');lantern(1490,201,.9,sin(n+1)*.052,'锅')
}

// Character design uses separate poses and face marks for six returning neighbors.
const neighbors=[
 ['阿橘','末班车司机','#ffad54','#fce4af','#23657d','#c4592c'],
 ['团子','夜读生','#fff1d8','#fff5de','#b04c4d','#373047'],
 ['小雪','夜班护士','#ffead5','#fff8dd','#cc515f','#e3b2a6'],
 ['栗子','巡街员','#b48058','#fdd8a0','#3e736e','#58384a'],
 ['豆沙','插画师','#c95839','#ffe3bc','#686cab','#793044'],
 ['墨墨','唱片店主','#77708d','#fce0be','#ac6b42','#3d3453']
];
function friend(id,x,y,s,mood='ok',shift=0,chef=false){
 let [name,job,fur,muzzle,coat,mark]=neighbors[id];
 let n=t*.038+id*1.4,g=sin(n),happy=mood==='happy',blink=(t+id*101+41)%213<8,sad=mood==='wait',sleep=mood==='sleep';
 layer(x,y+g*2+shift,0,s);
 if(id===0||id===4||id===5){
  layer(109,122,-.32+.1*g);
  stroke([0,20,62,38,92,-46,48,-85],ink,47);
  stroke([0,20,62,38,92,-46,48,-85],fur,36);
  line([54,-78,48,-85],muzzle,36);line([70,-43,70,-39],mark,36);
  end()
 }
 oval(0,122,106,87,chef?'#fff3d4':coat,ink,7);
 oval(0,86,59,41,mark,ink,6);oval(0,86,41,32,muzzle);
 line([-51,84,0,138,55,85],ink,19);line([-51,84,0,138,55,85],chef?scarlet:'#ffd382',10);
 if(chef){line([0,125,-20,162],scarlet,17);line([0,123,22,155],scarlet,17)}
 else {dot(0,135,14,'#ffcf54',ink,4);line([-7,135,7,135],brown,4)}
 if(id===1||id===4){line([-90,82,-80,156],ink,24);line([-90,82,-80,156],brown,15)}
 layer(0,happy?-6+g*5:0,g*(sleep?.08:.025)+(sad?-.09:0)+(happy?.065:0));
 for(let d of [1,-1]){
 layer(0,0,0,d,1);
 if(id===0||id===5){
  bez([43,-61,55,-84,91,-122,104,-109,117,-87,111,-38,100,-18,99,-11,89,-20,43,-61],fur,ink,7);
  poly([65,-65,97,-94,99,-43],'#e68274',mark,3)
 }else if(id===2){
  oval(58,-89,31,65,fur,ink,7,.28+g*.035);oval(60,-95,15,47,'#fb9c98',null,0,.28)
 }else{
  dot(85,-58,39,id===1?mark:fur,ink,7);dot(85,-58,22,id===1?ink:'#e98b74',ink,3)
 }
 end()
 }
 bez([-117,-11,-112,-115,111,-115,118,-10,119,16,138,34,106,61,59,102,-66,104,-109,61,-139,36,-116,14,-117,-11],fur,ink,7);
 layer(0,0);ctx.clip();
 oval(0,84,139,48,muzzle);
 if(id===0){
  for(let j=-1;j<2;j++)oval(j*27,-71,9,36-abs(j)*11,mark,null,0,j*.21);
  for(let d of [-1,1])for(let j=0;j<2;j++)oval(d*117,8+20*j,23,6,mark,null,0,d*(.32-.28*j))
 }
 if(id===5)oval(-57,-47,79,61,mark);
 if(id===3||id===4){
  for(let d of [-1,1]){
  oval(56*d,17,52,39,mark,null,0,d*.41);
  if(id===4){oval(67*d,-28,45,12,muzzle,null,0,-d*.18);oval(81*d,50,34,12,muzzle,null,0,-d*.7)}
  }
 }
 if(id===1)for(let d of [-1,1])oval(d*53,11,35,41,mark,null,0,-.42*d);
 if(id===2)oval(0,45,79,35,'#ffefd4');
 if(id===3)oval(0,-63,18,54,mark);
 oval(0,40,48,34,muzzle);
 arc(3,-15,119,103,.14,pi-.12,'#a3454130',16);
 end();
 stroke([-81,-53,-62,-71,-39,-69,-31,-73],'#fff2c876',7);
 for(let d of [-1,1]){
 layer(0,0,0,d,1);
 if(id===0||id===5)for(let i=0;i<2;i++)line([94,25+i*17,139,17+i*36],ink,4);
 oval(81,34,21,11,'#ff8173a8');
 for(let i=0;i<3;i++)line([72+i*8,35,75+i*8,31],'#f96a58',2);
 if(id===1){dot(54,12,39,'#8fdce81c',ink,5);arc(54,12,39,39,pi*1.05,pi*1.54,'#ffd895',4);line([90,5,111,1],ink,4)}
 if(sad)line([44,-14,64,-25],ink,5);
 else if([0,3,5].includes(id))oval(53,-18,11,5,id===0?mark:muzzle,null,0,g*.13-.12);
 if(happy)arc(52,18,15,15,pi+.17,tau-.17,ink,7);
 else if(blink||sleep||sad)arc(52,6,13,6,.12,pi-.12,ink,6);
 else{
  oval(52,11,12,17,ink);dot(49,4,4.7,white);dot(56,18,2.4,'#c48974')
 }
 end()
 }
 if(id===1)arc(0,12,15,7,pi,tau,ink,5);
 if(happy){
  bez([-17,32,-13,58,12,58,17,32,1,35,0,35,-17,32],ink,ink,5);
  oval(0,45,10,5,'#ff8373')
 } else if(sad)arc(0,46,16,7,pi,tau,ink,5);
 else if(sleep)oval(0,41,9,8,choco);
 else{
  for(let d of [-1,1])arc(d*9,29,10,10,.24,pi-.24,ink,4.5)
 }
 bez([-10,20,-8,15,8,15,10,20,10,27,0,30,0,30,0,30,-10,27,-10,20],id===2?'#d87775':ink,ink,2);
 if(id===0||id===3){
  if(chef){
  layer(0,-51,-.04);
  box(-91,-24,180,39,15,'#fdf1d9',ink,5);
  for(let i=-3;i<=3;i++)arc(i*24,-8,10,9,pi,tau,'#337b90',3);
  poly([76,-14,108,-61,123,-43,91,-5,134,7,112,26],ivory,ink,6);dot(84,-6,15,ivory,ink,4);end()
  }else{
  layer(-12,-67,-.085);
  bez([-82,6,-104,-73,95,-57,81,11,29,24,-36,26,-82,6],coat,ink,6);
  oval(0,11,79,16,slate,ink,5);arc(0,-5,79,9,0,pi,gold,5);
  dot(0,-12,17,gold,ink,4);paw(0,-12,11,choco);end()
  }
 }
 if(id===1){layer(72,-45,.17);poly([-4,0,-21,-58,12,-48,37,-62,33,-2],scarlet,ink,5);bloom(6,-13,15,lemon);end()}
 if(id===2){layer(0,-71,.05);poly([-38,13,-46,-23,43,-23,36,13],white,ink,6);box(-5,-18,10,27,1,scarlet);box(-14,-10,28,10,1,scarlet);end();bloom(-85,-47,19,'#f16b74')}
 if(id===4){layer(0,-79,.073);line([-6,-18,-2,-35],ink,10);oval(0,0,85,34,'#5a4976',ink,6);oval(0,16,73,12,'#392e53',ink);bloom(65,3,16,lemon);end()}
 if(id===5){for(let d of [-1,1])oval(d*116,-8,20,40,slate,ink,6);layer(0,-63,-.13);box(-66,-48,140,62,31,'#e98e46',ink,5);box(-79,-16,160,34,11,'#f8ae57',ink,5);for(let i=-5;i<=5;i++)line([14*i,-9,14*i,11],'#cb642e');end()}
 if(sad){bez([98,-71,94,-56,74,-35,100,-32,121,-33,105,-60,98,-71],sky,ink,3)}
 if(happy){heart(121,-64+sin(n)*11,22,'#ff6064',ink);sparkle(-134,-39,24,lemon)}
 end();
 for(let d of [-1,1]){
 let px=d*84,py=118-2*g-shift+(happy?sin(n*3+d)*6:0);
 oval(px,py,31,23,fur,ink,6);
 for(let i of [-6,6])line([px+i,py+18,px+i,py+10],mark,3)
 }
 end()
}
let grain=bake(450,300,()=>{
 let d=ctx.createImageData(450,300);
 for(let i=0;i<d.data.length;i+=4){
 let a=nz(i*.314)*2-1;
 d.data[i]=d.data[i+1]=d.data[i+2]=a>0?255:0;d.data[i+3]=abs(a)*18
 }
 ctx.putImageData(d,0,0)
});
const grainPattern=ctx.createPattern(grain,'repeat');
function finish(){rect(0,0,W,H,grainPattern)}

