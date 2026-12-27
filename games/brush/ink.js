const game=document.getElementById('game'),g=game.getContext('2d',{alpha:false}),art={}
const fill=(color,x=0,y=0,w=1600,h=900)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
function shape(c,...points){
 g.beginPath();g.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
 g.closePath();g.fillStyle=c;g.fill()
}
function line(c,w,...points){g.beginPath();g.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function dot(c,x,y,w,h=w,a=0){g.beginPath();g.ellipse(x,y,w,h,a,0,PI*2);g.fillStyle=c;g.fill()}
function put(x,y,r=0,w=1,h=w){g.save();g.translate(x,y);g.rotate(r);g.scale(w,h)}
const pop=()=>g.restore()
const fade=v=>g.globalAlpha*=cap(v)
function text(s,x,y,size,c=ink,font='STXingkai',align='center',bold=false){
 g.fillStyle=c;g.font=(bold?'bold ':'')+size+'px "'+font+'","KaiTi",serif';g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)
}
const label=(s,x,y,size,c=ink,align='center')=>text(s,x,y,size,c,'Microsoft Yahei',align,true)
function brush(c,x,y,w,h,a=0){
 put(x,y,a)
 shape(c,-w*.49,-h*.34,-w*.46,-h*.51,w*.47,-h*.51,w*.50,-h*.36,w*.476,h*.46,-w*.45,h*.5,-w*.5,h*.31)
 for(let i=0;i<24;i++){
  let u=sin(i*78)*w*.019,l=(i/24-.5)*h,r=cos(i*56)*w*.019
  line(c,1.8,-w*.49+u,l,-w*.425,l-.25);line(c,1.8,w*.423,l,w*.487+r,l+.6)
 }
 for(let i=0;i<8;i++)dot(c,sin(i*6)*w*.53,-h*.45+8*cos(i*9),1+i%3)
 pop()
}
const robes=[
 ['#141619','#292d2e','#4c5354','#d42a14','#fff2d0'],
 ['#112120','#1e4144','#42716b','#a08542','#f5edd8'],
 ['#211719','#522428','#853c33','#e7af5f','#ffeedc'],
 ['#232529','#d4cfbf','#f9f2df','#545366','#fff8ea']]
function leg(x,y,kx,ky,ax,ay,pal,back){
 let [dark,c,m]=pal
 if(back){m=c;c=dark}
 shape(dark,x-21,y-17,x+15,y-15,kx+24,ky-17,kx+20,ky+10,ax+10,ay,ax-14,ay,kx-22,ky+9)
 shape(c,x-19,y,x+13,y-3,kx+23,ky-13,kx+6,ky+16,kx-22,ky+6)
 shape(m,x-18,y-2,kx+20,ky-13,kx-3,ky-9,kx+9,ky-5,kx-11,ky-3)
 for(let i=0;i<3;i++){
  let r=.48+i*.13,x1=kx+(ax-kx)*r,y1=ky+(ay-ky)*r
  line('#b4a689',1.4,x1-10,y1-4,x1+9,y1+2)
 }
 shape('#121313',ax-13,ay-14,ax+10,ay-14,ax+19,ay-8,ax+30,ay-9,ax+33,ay-3,ax+28,ay,ax-14,ay)
 line('#8b806b',2,ax-13,ay-3,ax+27,ay-3,ax+31,ay-6)
}
function silk(x,y,len,h,col,phase,r=0){
 put(x,y,r)
 let top=[],low=[]
 for(let i=0;i<=16;i++){
  let u=i/16,a=-u*len,b=sin(u*8-phase)*h*(.15+u)-h*u*.3,v=h*(1-u*.9)*(.68+.36*cos(7*u+phase*.1))
  top.push(a,b-v);low.unshift(a,b+v)
 }
 shape(col,...top,...low);line(col,1,4,2,...top.map((a,i)=>i%2?a-5:a));pop()
}
function sleeve(sx,sy,ex,ey,wx,wy,pal,back){
 let [d,c,m,accent]=pal
 if(back){m=c;c=d}
 shape(d,sx-19,sy-8,sx+13,sy-17,ex+19,ey-19,wx+6,wy-11,wx+6,wy+10,ex+5,ey+26,ex-25,ey+25)
 shape(c,sx-18,sy+2,sx+10,sy-14,ex+15,ey-14,wx,wy-8,wx-3,wy+7,ex+8,ey+19,ex-23,ey+21)
 shape(m,sx-17,sy-4,sx+4,sy-12,ex+8,ey-8,sx+9,sy+2,ex-8,ey+9)
 shape(d,sx-21,sy-10,sx-11,sy+16,ex-28,ey+22,ex-25,ey-4)
 line(m,2,ex-22,ey+14,ex+1,ey+7,ex+15,ey-11)
 put(wx,wy,Math.atan2(wy-ey,wx-ex));fill(d,-33,-10,34,21);fill(accent,-31,-11,4,22)
 for(let i=0;i<3;i++)line('#ac997b',1,-26+i*7,-10,-19+i*7,11)
 dot('#131413',2,0,15,12);dot('#c9916a',4,-2,11,9);for(let i=-3;i<8;i+=4)line('#694435',1,i,-8,i+1,-1);line('#ad774a',2,-4,1,7,0);pop()
}
function face(k,x,y,angle,phase,pal){
 put(x,y,angle)
 let [d,c,m,accent]=pal
 const hair=k===3?'#c3bfae':'#111519'
 shape(d,-23,1,-25,-25,-12,-35,14,-32,23,-15,22,-7,29,3,23,4,19,18,12,22,-13,12,-23,25)
 shape('#d7a883',-13,-22,16,-22,20,-8,26,2,21,2,18,16,12,18,-8,9)
 shape('#855840',-17,-13,21,-10,20,-3,6,-5,10,9,-11,8)
 line('#201915',2,9,-7,20,-4);line('#361f18',1.4,15,8,22,7)
 dot('#110f0d',17,-2,1.6)
 for(let j=0;j<4;j++)silk(-20,-10,60+j*11,4+j*.55,hair,phase+j*.58,-.36+j*.085)
 dot(d,-9,-17,25,27);dot(hair,-8,-20,24,23)
 shape(hair,-21,-33,10,-38,24,-18,4,-22,-5,-9,-6,12,-14,23,-10,-1,-29,11)
 if(k===0){
  put(0,-31,.13)
  shape('#1a1712',-83,31,-42,9,-4,-18,13,-17,79,28,60,31,-55,34)
  shape('#6b5134',-72,27,0,-17,12,-16,70,25,8,22)
  shape('#a17c4b',-71,27,0,-15,8,-15,-16,16,21,21)
  for(let i=-11;i<=11;i++)line(i%2?'#372a219e':'#eacf9485',1.5,i*.46+6,-14,6*i,24)
  line('#c6a479',3,-77,29,13,23,72,27);line('#16120e',5,-9,-13,1,-19,13,-18,19,-13)
  pop()
 }else{
  dot(d,-12,-45,15,12);dot(hair,-11,-46,13,11);line(accent,5,-26,-37,3,-39)
  line('#e0b277',3,-36,-39,19,-51);dot(accent,-36,-39,4)
  if(k===1){
   shape(d,-27,28,-18,-1,23,4,21,20,1,31)
   line('#526662',2,-12,7,19,12)
  }
  if(k===2){
   line(accent,5,-27,-23,21,-17)
   for(let i=0;i<3;i++)silk(-25,-43,112,9,hair,phase+i*.33,-.71+i*.12)
  }
  if(k===3){
   shape(hair,-6,-7,4,6,22,15,11,45,16,32,4,61,-1,34,-8,45,-15,14)
   line('#f5eede',3,5,-11,27,-7);line('#f5eede',3,0,4,15,13,20,28)
  }
 }
 pop()
}
function blade(k,x,y,r,pal,hot,smear){
 put(x,y,r)
 let pole=k===2
 if(smear){
  const radius=pole?213:171
  for(let i=0;i<5;i++){
   let points=[]
   for(let j=0;j<=17;j++){
    let q=j/17,a=-q*smear*(1-i*.08),v=radius-i*7-14*q
    points.push(v*cos(a),v*sin(a))
   }
   for(let j=17;j>=0;j--){
    let q=j/17,a=-q*smear*(1-i*.08),v=radius-i*7-14*q-(1-q)*(i?4:41)
    points.push(v*cos(a),v*sin(a))
   }
   shape(i===0?'#fffdeacb':i===1?hot:ink,...points)
  }
 }
 if(pole){
  fill('#261b16',-179,-6,341,12);fill('#a36334',-179,-4,343,3);fill('#ad833a',-183,-7,19,14)
  shape('#100f10',142,0,167,-15,229,0,168,15);shape('#fff7ed',147,-1,168,-11,225,0)
  line('#b1ada9',3,167,8,217,1);fill('#ac8647',126,-7,24,14)
  silk(133,0,65,11,red,S.total*.145,-.38)
 }else{
  fill('#120f0c',-46,-6,73,12);fill('#a07c4d',-47,-7,8,14)
  for(let i=-4;i<=2;i++)line('#b49259',2,i*8,-6,i*8+6,6)
  dot('#100f0f',20,0,7,19);dot('#c49b5b',21,0,4,16)
  shape('#141312',22,-7,118,-9,183,-23,161,-4,114,4,23,7)
  shape('#63757b',25,-5,125,-8,174,-19,154,-6,24,5)
  shape('#fff9e4',22,0,143,-9,177,-20,159,-5,113,3,23,5)
 }
 if(hot){
  line(hot,5,40,0,pole?223:177,pole?0:-17);dot('#fffde4',pole?220:175,pole?0:-18,6)
 }
 pop()
}
function warrior(u,ghost=false){
 let k=u.kind,pal=robes[k],[d,c,m,accent,bone]=pal,t=S.total,phase=t*.12+k,feet=sin(u.walk),a=u.action,v=u.age
 let run=u.step,lean=6+3*sin(phase*.57)+run*19,drop=3*sin(phase*.46)+abs(run*feet)*8,r=-.51+.065*sin(phase*.49),reach=88,height=-154,wide=0,hot='',smear=0
 if(k===2)r=-.09
 if(k===1)r=-.91
 if(k===3)r=-1.02
 let side=1
 let leap=a==='leap'?sin(PI*v/u.dur):0
 if(a==='return'){
  lean=6+sin(phase*.56)*2;drop=3*sin(phase*.73)+6*abs(feet);wide=-32
  reach=-17+23*feet;height=-142+sin(phase)*5
 }else if(a==='leap'){
  lean=-21;drop=-15;reach=64;height=-187;wide=-12;r=k===2?-.08:-1.95;side=1.9
 }else if(a==='wind'){
  let z=cap(v/12),q=cap(1-(u.dur-v)/17)
  lean-=30*z;drop+=26*z;wide=23;reach-=z*(k===2?89:95);height-=(k===2?9:88)*z;r+=(k===2?0:-1.7)*z;hot=u.red?'#fb361c':'#fea421';side=1.2
 }else if(a==='swing'||a==='attack'){
  let q=cap(v/(k?8:11)),b=cap((v-(k?9:14))/(k?5:u.dur-14))
  let lift=(a==='attack'&&u.combo===2)||u.move==='second',thrust=u.move==='spear'
  let z=cap((q-.27)/.66),pulse=sin(z*PI)
  lean+=(-24+77*z)*(1-b);drop+=34*z*(1-b);wide=24
  reach=thrust?14+132*q:-10+z*113+pulse*67
  height=thrust?-163:lift?-95-108*z:-239+142*z
  height+=(-153-height)*b;reach+=(89-reach)*b
  r=thrust?-.06:(lift?1.94-3*z:-2.76+3.72*z)
  r+=(-.3-r)*b;smear=thrust?0:(lift?-2.38:2.45)*cap(z*1.4)*(1-b)
  hot=k?'#df4b25':u.boost?'#ffac40':'#fffbe0';side=1.4
 }else if(a==='dash'){
  lean=95;drop=55;r=2.98;reach=-31;height=-71;wide=30;side=1.7
 }else if(a==='guard'){
  r=-1.79;reach=115;height=-122;lean=0;wide=20;drop=19;hot=v<18?'#ffc338':''
 }else if(a==='hurt'||a==='stun'){
  lean=-32;drop=22;r=.41;reach=52;height=-126
 }else if(a==='ult'){
  let z=v>=17;lean=z?71:28;drop=48;wide=35;r=z?.03:2.95;reach=z?144:9;hot='#ffcc64';side=1.7;height=-131
 }else if(a==='down'){
  lean=45*cap(v/29);drop=86*cap(v/32);reach=132;height=-45;r=-1.33
 }
 if(u.glow){reach=97;r=-1.64;height=-116}
 let x=u.x,y=758-177*leap,scale=k===2?1.07:k===3?1.04:1
 put(x,y,0,u.d*scale,scale)
 if(!ghost){
  dot('#18110c3a',0,leap*166-1,142-72*leap,14);dot('#130e0945',0,leap*166-3,102-40*leap,7)
 }
 let l=a==='return'?55*feet:-65-wide+run*feet*52,rt=a==='return'?-55*feet:63+wide-run*feet*52
 let footL=run?-Math.max(cos(u.walk),0)*29:-72*leap,footR=run?-Math.max(-cos(u.walk),0)*29:-36*leap
 const hip=-132+drop*.74,neck=-228+drop+abs(lean)*.16,hx=lean,hy=neck-30
 leg(0,hip,l*.5+14,hip*.48-13,l,footL,pal,true)
 leg(2,hip,rt*.63+29,hip*.5-12,rt,footR,pal,false)
 if(k!==2)sleeve(lean,neck+18,lean-31,neck+63,lean-46-42*abs(run),neck+53,pal,true)
 // Sleeved coat. Several layers fan out from the belt on acceleration.
 let wind=48*side+14*sin(phase*.62)+26*abs(run)
 shape(d,-25,hip-23,15,hip-10,-3,hip+53,-72,hip+85,-50,hip+62,-114,hip+80,-92,hip+61,-90-wind,hip+56,-53-wind,hip+39)
 shape(c,-19,hip-26,16,hip+9,-51,hip+67,-31,hip+48,-109,hip+73,-65,hip+48,-78-wind,hip+52,-59-wind,hip+40)
 shape(m,-24,hip-11,-47,hip+33,-92-wind,hip+57,-81,hip+41)
 shape(d,-6,hip-15,32,hip-20,51,hip+24,35,hip+59,2,hip+81,-17,hip+52,-63,hip+89,-33,hip+41)
 shape(c,-8,hip-10,25,hip-16,44,hip+24,13,hip+70,8,hip+32,-44,hip+74)
 shape(m,9,hip-8,16,hip+20,-34,hip+63)
 for(let i=0;i<6;i++)line(i%2?d:m,i===0?2:.9,-19+i*7,hip-9,-44+i*14,hip+36,-81+i*22,hip+61+i%3*5)
 let sh=neck+18
 shape(d,-26,hip-3,lean-44,sh+5,lean-24,neck-6,lean+11,neck-13,lean+41,sh,30,hip+3)
 shape(c,-21,hip-6,lean-39,sh+6,lean-14,neck+2,lean+33,sh-7,21,hip-15)
 shape(m,lean-33,sh+4,lean+27,sh-3,-11,hip-19,lean-12,sh+21)
 shape(d,lean-5,neck-2,lean+39,sh+9,22,hip-32,3,hip,lean+15,sh+30)
 line(bone,4,lean+6,neck,lean+32,sh+10,14,hip-30)
 shape(d,-34,hip-27,31,hip-24,32,hip-6,-28,hip-3)
 line(accent,7,-33,hip-14,29,hip-18);fill('#ba9656',13,hip-23,12,11)
 silk(-24,hip-14,117*side,6,accent,phase+.4,-.32)
 if(!k){
  put(-26,hip-18,-.32);fill('#191517',-161,-8,179,16);line('#655848',2,-160,-6,11,-6);fill('#97744d',-163,-8,12,16);pop()
 }
 face(k,hx,hy,.06+lean*.0025,phase,pal)
 silk(lean-10,neck,154*side,10,accent,phase,.04)
 silk(lean-11,neck+7,113*side,8,accent,phase+1.3,-.23)
 shape(accent,lean-33,neck-10,lean+12,neck-15,lean+24,neck,lean-16,neck+16,lean-28,neck+12)
 shape('#11100e77',lean-24,neck+4,lean+18,neck-3,lean-17,neck+11)
 let ex=(lean+reach)*.5-14,ey=(height+sh)*.5+36
 if(k===2&&a!=='down')sleeve(lean+18,sh,lean+58,sh+73,reach+95*cos(r),height+95*sin(r),pal,true)
 sleeve(lean-14,sh+4,ex,ey,reach,height,pal,false)
 if(a==='return'){put(-28,hip-18,-.32);fill('#171713',-3,-5,57,11);fill('#b49455',-1,-13,6,27);fill('#b49455',50,-6,7,13);pop()}else blade(k,reach,height,r,pal,hot,smear)
 if(u.hurt>5){
  for(let j=0;j<8;j++)line('#ffd87a',3,lean-5,sh+36,lean-5+103*cos(j*2.4),sh+36+101*sin(j*2.4))
 }
 pop()
}
let time=0
function button(k,title,x,y,w,h,c=ink,sz=32){
 buttons.push({k,x,y,w,h})
 let hot=abs(cursor[0]-x)<w/2&&abs(cursor[1]-y)<h/2||ctrl[k]
 put(x,y,0,hot?1.05:1)
 brush(hot?(c===red?'#d93518':red):c,0,0,w,h,-.016)
 text(title,0,0,sz,ivory,'KaiTi','center',true)
 pop()
}
function weather(which,t,front=false){
 put(0,0)
 for(let j=0;j<(front?13:which===2?144:54);j++){
  let a=(j*37.68+(front?19:0)),q=sin(a),x=((a*31+t*(which===2?1.9:3.2)*(q*.65+1.4))%1850)-160+65*cos(.025*t+j),y=((a*14+t*(which===2?2.68:1.74)*(1+q*.3))%1020)-80+24*sin(t*.043+j)
  let sz=front?1.6+q*.42:.78+q*.29
  put(x,y,t*.026+a,sz,sz)
  fade(front?.24:.37+q*.15)
  if(which===2){dot('#6b7c87',1,2,3);dot('#ffffff',0,0,4.5)}
  else if(which===0){
   shape('#263b2c',-16,0,0,-3,13,1,4,2,-3,4)
  }else if(which===1){
   shape(j%2?'#9e0e0a':'#cb4920',-11,4,-4,1,-10,-6,-3,-4,0,-15,3,-4,11,-7,6,2,11,4,2,6,-1,13,0,5)
  }else shape(red,-13,1,-1,-4,8,-4,14,-1,4,3,-6,3)
  pop()
 }
 pop()
}
function titleScreen(){
 let t=time,zoom=1.026+.018*sin(t*.014)
 put(1150,365,0,zoom);g.drawImage(art.title,-1150,-365,1600,900);pop()
 weather(3,t)
 put(358,315+5*sin(.034*t),-.094)
 text('一',-218,2,175);text('刀',-89,-10,170)
 text('归',69,6,158);text('山',211,8,163)
 brush(red,274,-75,42,68,-.015)
 text('问',274,-91,26,ivory,'KaiTi');text('剑',274,-60,26,ivory,'KaiTi')
 pop()
 label('竹 渡      ／      枫 桥      ／      雪 峰',359,450,24,'#62462c')
 button('ok','踏 上 归 途',356,590+3*sin(.055*t),343,83,red,42)
 button('two','高手试炼',265,692,166,57,ink,27)
 button('h','招式谱',452,692,159,57,ink,28)
 label('回车  开始',352,777,21)
 button('m',muted?'静音中 M':'声音 M',1470,65,165,55,ink,26)
}
function badge(s,x,y){
 put(x,y,-.084);g.strokeStyle=red;g.lineWidth=4;g.strokeRect(-38,-38,76,76)
 text(s,0,2,52,red,'KaiTi','center',true);pop()
}
function modal(){
 fill('#10110ecd')
 if(S.manual){
  brush('#f4ebd9',800,450,900,677,-.002)
  text('招 式 谱',800,201,65)
  let items=[
   ['A  D','左右移动，近身自动转向。'],
   ['J','按住连斩。第三刀后，留神反扑。'],
   ['K','按住挡刀。金圈收紧时按下，弹刀破势。'],
   ['空格','红招不可挡。收圈时闪过，再按 J 反击。'],
   ['L','刀气满时使出「断山」，隔空斩敌。']]
  for(let i=0;i<items.length;i++){
   let [key,v]=items[i],y=300+74*i
   brush(ink,508,y,111,48)
   label(key,508,y,24,ivory);label(v,596,y,24,ink,'left')
  }
  button('close','收 起',800,690,230,66,red)
 }else{
  text('暂  歇',800,245,94,ivory)
  button('esc','继 续',800,375,286,71,red,41)
  button('h','招式谱',800,474,269,67)
  button('r','重试本场   R',800,567,269,67)
  button('back','回到山门',800,660,269,67)
 }
}
function blood(u){
 let p=!u.kind,r=u.h/u.max,x=p?80:1520,y=96
 put(x,y,0,p?1:-1,1)
 brush('#221c17',284,0,580,29)
 if(u.prev>0)fill('#f7c18b',3,-8,550*u.prev/u.max,16)
 if(r>0){
  fill(p?'#b33220':S.phase?'#79204e':'#1b5956',3,-8,550*r,16)
  line('#eed899ac',2,5,-5,550*r,-5)
 }
 for(let i=1;i<=9;i++)fill('#fff4d378',55*i,-8,2,16)
 pop()
 text(p?'归 客':stages[S.loc][1],p?85:1510,50,44,ink,'KaiTi',p?'left':'right',true)
 label(u.h+' / '+u.max,p?625:976,59,21,ink,p?'right':'left')
}
function hud(){
 const p=S.hero,b=S.foe
 let gr=g.createLinearGradient(0,0,0,193)
 gr.addColorStop(0,'#faf4e7f7');gr.addColorStop(.53,'#faf4e7d7');gr.addColorStop(1,'#faf4e700');fill(gr,0,0,1600,193)
 blood(p);blood(b)
 text(stages[S.loc][0],800,76,69)
 label((S.hard?'试炼  ':'')+['壹','贰','叁'][S.loc]+'   /   叁',800,135,20,red)
 brush(ink,209,144,268,18);fill(S.qi===100?'#ffcb46':'#c39d54',83,139,2.48*S.qi,10)
 label(S.qi===100?'断山已成':'刀气',356,145,23,S.qi===100?red:ink,'left')
 button('m',muted?'静音 M':'声音 M',1312,155,128,43,ink,23)
 button('esc','暂停 P',1453,155,128,43,ink,23)
 if(S.mode==='fight'||S.mode==='open'){
  let gr=g.createLinearGradient(0,735,0,900);gr.addColorStop(0,'#100c0900');gr.addColorStop(.68,'#100c09d9');gr.addColorStop(1,'#100c09ea');fill(gr,0,735,1600,165)
  button('a','A   ←',136,838,153,66,ink,32);button('d','→   D',300,838,153,66,ink,32)
  button('j','连斩  J',750,838,196,67,S.critical?red:ink,31)
  button('k','格挡  K',960,838,196,67,S.lesson===1?red:ink,31)
  button('s','空格   闪',1190,838,224,67,S.lesson===2?red:ink,31)
  if(S.cd)fill('#d8b46b',1080,870,220*(1-S.cd/38),4)
  let ready=S.qi===100
  if(ready)brush('#ffcf62',1420,838,225,75)
  button('l','断山  L',1420,838,208,66,ready?red:'#423931',31)
  if(!ready)fill('#b68b4e',1320,870,200*S.qi/100,4)
  label('移动',439,838,24,ivory)
 }
 if(S.mode==='open'){
  put(800,330,0,.85+cap(S.age/25)*.15);fade((75-S.age)/12)
  text(stages[S.loc][0],0,-40,131)
  brush(ink,0,82,599,62,-.013)
  label(['击败青篁刀，过竹渡','红招穿云，闪身再斩','白发客善使追刀，留意第二招'][S.loc],0,82,30,ivory)
  pop()
 }
 if(S.mode!=='fight')return
 let hint='',v=ink
 if(p.action==='ult')return
 if(b.action==='wind'){
  const left=b.dur-b.age,close=left<=(S.hard?9:15),x=cap(b.x,235,1365),y=343,col=b.red?'#bb291e':'#925313'
  put(x,y)
  if(close)dot('#ffc33677',0,0,68+sin(time*.3)*8)
  dot(col,0,0,42)
  g.strokeStyle=close?red:col;g.lineWidth=close?7:4;g.beginPath();g.arc(0,0,47+cap((left-9)/50)*50,0,PI*2);g.stroke()
  text(b.red?'闪':'格',0,1,51,ivory,'KaiTi','center',true)
  pop()
  let key=b.red?'空 格':'K'
  brush(close?red:ink,x,251,148,45)
  label(key,x,251,26,ivory)
  if(S.lesson===1)hint='圈收紧时按 K 弹刀，再按 J 还击'
  else if(S.lesson===2)hint='红招不可挡！圈收紧时按空格穿过去'
  else if(b.move==='second')hint='追刀  ·  再格一次'
  else if(b.red)hint='红招  ·  空格闪身'
  else if(!S.save.parry)hint='按住 K 格挡，临刃一刻按下可弹刀'
 }else if(S.critical){hint='J   趁势反击';v=red}
 else if(S.total<S.blockTipUntil)hint='格挡仍会掉血，临刃弹刀可免伤'
 else if(S.qi>=100){hint='刀气已满    L   断山';v=red}
 else if(!S.loc&&!S.save.hits&&S.total<520)hint=gap()>276?'你戴斗笠。按 D 靠近，按住 J 出刀':'按住 J 连斩'
 else if(S.loc===1&&!S.known)hint='红招不可挡，用空格穿过枪尖'
 else if(S.loc===2&&S.age<100)hint='当心连斩，第二刀更快'
 if(hint){
  const w=hint.length*28+67
  brush(v,800,193,w,56)
  label(hint,800,193,26,ivory)
 }
}
function post(){
 let {hero:p,foe:b,save,mode:m,age:t}=S
 if(m==='win'){
  let phase=cap(t/142)
  put(1400,105,0,1.14-.14*phase);g.drawImage(art.snow,-1400,-105,1600,900);pop()
  let mist=g.createLinearGradient(80,120,750,235)
  mist.addColorStop(0,'#f9f1e3ea');mist.addColorStop(1,'#fff8e000')
  fill(mist)
  for(let i=0;i<13;i++){
   let x=1580-(t*1.89+i*58)%1600,y=160+54*sin(i*.48+t*.031)+i%3*41
   let fl=7*sin(i*7+t*.112)
   put(x,y,-.14,.6+.36*cos(i*21));shape(ink,-15,-fl,-6,0,0,-3,15,-fl-3,10,-fl+1,0,2,-7,2);pop()
  }
  let travel=Math.min(1,t/217),u=1-(1-travel)**1.43
  let old=S.total
  S.total=t
  put(0,764+17*(1-phase),0,.91)
  g.translate(0,-758)
  warrior({...p,x:600+u*704,step:t<217?1:0,walk:u*13*PI,d:1,action:'return'})
  pop()
  S.total=old
  weather(2,t);weather(2,t,true)
  put(0,-49*(1-phase));fade(t/51)
  text('刀 已 归 鞘',342,196,96)
  text('山路上，落雪无声。',347,305,37,ink,'KaiTi')
  if(t>62){put(620,282,-.19,1+.5*cap((88-t)/26));badge(S.hard?'绝':'胜',0,0);pop()}
  ;[['弹刀',save.parry],['穿影',save.dodge],['断山',save.special]].forEach(([k,n],i)=>{
   let x=166+179*i
   text(k,x,428,39);text(String(round(cap((t-25-i*13)/39)*n)),x,498,64,red)
  })
  if(t>50){
   button('ok','归  山',349,649,344,83,red,46)
   label('回车   回到山门',343,708,20)
  }
  pop()
  if(t<36)fill('rgba(250,245,220,'+(1-t/36)+')')
  return
 }
 let won=m==='end'
 fill('#100e0a44')
 put(800,327+33*(1-cap(t/29)),0);fade(t/24)
 brush('#faf1df',0,0,576,198,-.018)
 text(won?S.loc===2?'归 山':'胜':'惜  败',0,-23,93,won?red:ink)
 text(won?['下一场 · 枫桥','下一场 · 雪峰','白发客收剑作揖'][S.loc]:b.red?'红招将至，闪身穿过':'守住，再找破绽',0,59,32,ink,'KaiTi')
 pop()
 if(t>38&&!(won&&S.loc===2)){
  button('ok',won?'继续   ↵':'再战   ↵',800,517,292,80,red,37)
  button('back','回到山门',800,618,197,58,ink,27)
 }
}
function paint(){
 buttons=[]
 let {hero:p,foe:b,mode:m}=S
 if(!S.pause)time++
 if(m==='title')titleScreen()
 else if(m==='win')post()
 else{
  let z=p.action==='ult'?.055:.024*(1-cap((gap()-170)/620))
  let size=1+z+.004*abs(S.shake)
  put(800+S.shake*sin(time*11),540+S.shake*cos(time*4),0,size)
  g.translate(-800,-540)
  g.drawImage(art[stages[S.loc][2]],0,0,1600,900)
  weather(S.loc,time)
  if(S.phase)fill('#cb615322')
  if(p.action==='ult'){
   fill('#241819ae')
   for(let i=0;i<39;i++){
    let x=(p.age*100+i*312)%2330-490,y=(i*193)%870
    line('#faedbb8d',1+i%4,x,y,x+197+i*6,y-20)
   }
   if(p.age>=17){
    put(800,570,-.105*p.d);brush('#fff5bd',0,0,1954,62);brush(red,0,0,1954,21);pop()
   }
  }
  for(let o of S.trails){
   put(0,0);fade(.28*(1-o.t/14));warrior(o.u,true);pop()
  }
  warrior(b);warrior(p)
  weather(S.loc,time,true)
  for(let o of S.sparks){
   put(o.x,o.y);fade(1-o.t/o.life)
   if(o.streak)shape(o.c,-o.r,-o.r,0,o.r,o.vx*4,o.vy*4)
   else dot(o.c,0,0,o.r)
   pop()
  }
  if(S.light>.01)fill('rgba(255,249,218,'+S.light+')')
  pop()
  if(S.note&&p.action!=='ult'){
   let {x,y,word,col,t,life}=S.note
   put(x,y-1.3*t,-.08,1+cap((9-t)/9)*.38);fade((life-t)/12)
   brush('#fff8e0',0,0,word.length*52+54,78)
   text(word,0,0,54,col)
   pop()
  }
  hud()
  if(S.flash>0||p.action==='ult'){
   let h=p.action==='ult'?52:S.flash*2
   fill('#141313',0,0,1600,h);fill('#141313',0,900-h,1600,h)
  }
  if(p.action==='ult'&&m==='fight'){
   text('断   山',800,350,139,ivory)
   text('断   山',796,348,139,red)
  }
  if(m==='end'||m==='lose'){buttons=[];if(S.age>12)post()}
 }
 if(S.pause||S.manual){buttons=[];modal()}
 game.style.cursor=buttons.some(t=>abs(cursor[0]-t.x)<t.w/2&&abs(cursor[1]-t.y)<t.h/2)?'pointer':'default'
}
