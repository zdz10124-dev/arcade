"use strict";
const ink='#241826',choc='#491d22',navy='#10203b',red='#fa4436',jam='#a52a2b',ivory='#fff1cd',cream='#fff7dd',gold='#ffcf54',ice='#6cf4de',rust='#ad4724'
const shift=(x,y,a=0,z=1,w=z)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(z,w)}
const pop=()=>c.restore()
function shape(f,b,t=3){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=t;c.stroke()}}
function box(x,y,w,h,f,b=null,t=2,r=0){if(!b&&!r){c.fillStyle=f;c.fillRect(x,y,w,h);return}c.beginPath();c.roundRect(x,y,w,h,r);shape(f,b,t)}
function path(q,f,b,t){c.beginPath();c.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)c.lineTo(q[i],q[i+1]);if(f)c.closePath();shape(f,b,t)}
const line=(q,b,t)=>path(q,null,b,t)
function bez(q,f,b,t){
 c.beginPath();c.moveTo(q[0],q[1])
 for(let i=2;i<q.length;i+=6)c.bezierCurveTo(...q.slice(i,i+6))
 if(f)c.closePath();shape(f,b,t)
}
function oval(x,y,w,h,f,b=null,t=2,a=0){
 c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);shape(f,b,t)
}
const dot=(x,y,r,col,b,t)=>oval(x,y,r,r,col,b,t)
function text(v,x,y,h,col=cream,align='center',font='Microsoft YaHei',wt=900,outline=0,oc=ink){
 c.font=wt+' '+h+'px "'+font+'","Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle'
 if(outline){c.strokeStyle=oc;c.lineWidth=outline;c.strokeText(v,x,y)}
 c.fillStyle=col;c.fillText(v,x,y)
}
function grad(y,h,...colors){
 let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g
}
const radCache={}
function glow(x,y,r,col='#ffc554'){
 let el=radCache[col]
 if(!el){
  el=document.createElement('canvas');el.width=el.height=160
  let p=el.getContext('2d'),f=p.createRadialGradient(80,80,0,80,80,80)
  for(let [k,i] of [[0,'a6'],[.24,'45'],[.65,'11'],[1,'00']])f.addColorStop(k,col+i)
  p.fillStyle=f;p.fillRect(0,0,160,160);radCache[col]=el
 }
 c.drawImage(el,x-r,y-r,2*r,2*r)
}
function star(x,y,r,f,b,t=2,a=0,n=5,z=.54){
 let pts=[]
 for(let i=0;i<2*n;i++){let p=i*PI/n+a,d=i%2?r*z:r;pts.push(x+d*sin(p),y-d*cos(p))}
 path(pts,f,b,t)
}
function shine(x,y,r,f=cream,a=0){star(x,y,r,f,null,0,a,4,.22)}
function ticket(x,y,z,t=0){
 shift(x,y,-.18+.137*sin(t*.09),z)
 glow(0,0,88)
 box(-36,-24,72,48,'#ffb538',choc,3,4);box(-31,-19,62,38,'#ffeb89','#b35632',1.8,1)
 for(let i=0;i<6;i++)for(let a of [-1,1])box(34*a-1,i*8-21,3,4,ink)
 star(0,0,17,gold,'#bf4924',2,-.1)
 shine(-26,-14,8+7*cos(t*.17));shine(37,14,7+6*cos(t*.128))
 pop()
}
// Bunny conductor articulated on a 100-unit rig. Moving helmet visor, cheeks, ears and scarf.
function rabbit(x,y,z,t,v,dy,phase,face,on,spin,grab,stomp,cheer=false){
 const sp=clamp(abs(v)/8),run=sp*on,step=sin(phase),lift=cos(phase),breathe=sin(t*.074)
 let squash=clamp(stomp/9),air=on?0:1
 shift(x,y,0,z*face,z)
 if(spin>0){c.translate(0,-58);c.rotate((1-clamp(spin/23))*TAU);c.translate(0,58)}
 c.scale(1+.16*squash,1-.17*squash)
 c.translate(0,-abs(lift)*5*run-breathe*1.85*(1-sp)-air*2)
 c.lineWidth=2.5
 const shadow='#e8b499',bone='#ffefcf',fur='#fff6dc'
 function paw(px,py,stride,back,feet=false){
  shift(px,py,stride)
  oval(0,0,feet?11:9.3,feet?17:15,back?shadow:bone,choc,2.5)
  if(!back){
   oval(-1,-3,feet?9:7,feet?13:10,fur)
   if(feet&&air){oval(0,3,6,8,'#fa987d');for(let i=-1;i<=1;i++)dot(5*i,-8+abs(i),2,'#fa987d')}
  }
  pop()
 }
 paw(16+9*step*run+air*8,-47-lift*7*run-10*air,1.5-step*.89*run-air*.88,true)
 for(let i of [-1,1]){
  const q=i*step*run, front=i===1
  paw(i*9+q*23+air*i*19,-10-abs(q)*10-max(0,lift*i)*12*run-air*(10+i*3),1.37+q*.87-air*i*1.05,!front,true)
 }
 dot(-24,-30,11,bone,choc,2.7)
 oval(0,-36,23,27,shadow,choc,3,-.28)
 oval(3,-34,21,23,fur)
 for(let side of [-1,1]){
  shift(-9,-61,side*.125+.07*air)
  let body=39+sp*46,sy=sin(t*.179+side)*11+min(0,-dy)*.7
  const yy=(side===1?-2:11)+sy
  bez([2,-3,-28,-1,-body*.72,yy-23,-body,yy+side*4,-body+14,yy+7,-body+6,yy+13,-body+3,yy+18,-body*.69,yy-4,-28,22,1,11],side<0?jam:'#fa3929',choc,2.5)
  bez([-9,1,-31,1,-body*.75,yy-18,-body+3,yy+3],null,side<0?'#e2563f':'#ff9265',2.4);pop()
 }
 shift(4+sp*4,-82,run*.12+sin(phase*2)*run*.043+clamp(dy*.008,-.11,.11))
 for(let i of [-1,1]){
  shift(-16+i*8,-15,-.42-.9*sp+i*.23+.16*sin(t*.153+1.1*i)+clamp(dy*.009,-.18,.18))
  oval(0,-20,10.5,30,bone,choc,2.6);oval(-.6,-22,5.8,20,'#ffaf9b')
  pop()
 }
 oval(0,26,25,9,jam,choc,3)
 bez([-26,16,-8,30,13,26,25,15,27,28,17,30,5,34,-10,37,-24,28,-26,16],red,choc,2.5)
 bez([-22,21,-9,33,10,30,22,21],null,'#ff9761',2.7)
 oval(0,0,34,26,shadow,choc,3.2)
 oval(0,-2,33,24,fur)
 for(let i of [-1,1]){
  let xp=9+15*i
  oval(xp-1,10,6,3.3,'#ff977e')
  if(cheer||t%188>179||stomp>7)bez([xp-4,3,xp-3,-3,xp+3,-3,xp+4,3],null,ink,3.2)
  else{oval(xp,1,3.1,5.3,ink);dot(xp+1,-1,1.12,cream)}
  if(sp>.1&&!cheer)line([xp-i*5,-7,xp+i*2,-10],ink,2)
 }
 if(cheer||grab)oval(11,11,5,6,jam,choc,1.9)
 else bez([7,7,8,9,10,9,11,7,13,9,15,9,16,7],null,choc,1.7)
 oval(11,5,2.85,1.9,choc)
 shift(-1,-19,-.11+.083*step*run)
 bez([-28,4,-36,-14,-24,-24,-7,-24,10,-27,29,-17,29,0,14,-3,-20,3,-28,4],navy,ink,2.8)
 bez([-27,-9,-18,-29,18,-24,24,-10,-4,-17,-17,-9,-27,-9],'#283f66')
 bez([-30,0,-18,-8,12,-13,28,-5,30,0,29,0,30,3,8,-5,-18,4,-28,9],navy,ink,2)
 bez([-28,4,-17,-3,16,-8,28,-2],null,gold,2.8)
 bez([-4,0,7,-1,31,-5,39,3,37,9,15,5,3,5],navy,ink,2)
 star(7,-13,9,gold,choc,1.5,.04);dot(-24,4,3,gold,choc,1.6)
 pop();pop()
 paw(-14-step*12*run+air*9+(grab||cheer?33:0),-39+lift*7*run-air*3-(grab||cheer?25:0),1.3+step*.71*run+(grab||cheer?1.07:0),false)
 pop()
}
function sky(){
 let t=s.t,n=s.n,im=pics[bgKeys[n]],offset=cam*.043
 function art(pic,a=1){
  c.globalAlpha=a
  let h=1030,w=pic.width*h/pic.height,x=clamp(181+offset,0,w-W)
  c.drawImage(pic,-x,-68-cy*.18,w,h);c.globalAlpha=1
 }
 art(im)
 if(n===1)art(pics.storm,clamp(.13+s.x/15500))
 if(n===4)box(0,0,W,H,grad(0,H,'#ff652b1e','#ff98491d','#171d4a51'))
 if(n<2){
  let x=1230-offset,y=215-cy*.12
  glow(x,y,306);dot(x,y,99,'#ffe7a1')
  for(let i=1;i<151;i++){
   let k=sin(324*i)*89,r=i%9+1
   dot(x+cos(i)*k,y+sin(i)*k,r,'#e59e4b2d')
  }
  for(let i=1;i<=46;i++){
   let k=(i*617.13+1680-offset*.33)%1630,y=40+(i*131.91)%358
   shine(k,y,2.1+sin(i*.89+t*.055)*1.88)
  }
 }
 if(n>=3){
  let x=1370-cam*.045,y=n===4?392-s.x*.016:420
  glow(x,y,272);dot(x,y,n===4?86:66,'#fff4b1')
 }
 if(n===2&&t%327<10)box(0,0,W,H,'#c5faff1b')
 // multiscale cutout silhouettes between picture plane and train
 for(let j=0;j<2;j++){
  let p=cam*(.18+j*.18)+t*(.61+j*.52),color=j?'#0e2038':'#1e3850'
  for(let k=floor(p/98);k<floor(p/98)+19;k++){
   let x=k*98-p,y=715+j*97+sin(k*.47)*35+sin(k*.97)*23-cy*.39
   if(n>=3){
    let lit=j?'#91536a':'#f49586',shade=j?'#403762':'#694774'
    let h=sin(k*194.13)*40
    oval(x,y+73+h,144,96,grad(y-23+h,103,lit,shade))
    oval(x+52,y+71+h,87,108,grad(y-37+h,84,lit,shade))
    box(x-51,y+108+h,140,160,shade)
   }else if(n===2||k%8===4){
    let h=round(100+68*sin(k*31))
    for(let i=0;i<6;i++){
     let w=20+i*12,v=y-h+i*32
     path([x,v,x-w*.78,v+45,x-w*.43,v+44,x-w,v+61,x-w*.87,v+56,x-w*.91,v+70,x,v+61,x+w,v+71,x+w*.63,v+49,x+w*.85,v+54],color)
    }
    box(x-53,y,108,340,color)
   }else{
    box(x,y,104,290,color)
    path([x-10,y+7,x+60,y-49,x+111,y+7],color)
    for(let i=0;i<7;i++)if((i+k)%4!==0)box(x+12+i%3*24,y+22+floor(i/3)*29,13,17,i%2?'#d37c45':'#fed778')
   }
  }
 }
 if(n===2)for(let i=0;i<92;i++){
  let x=(1600+(i*907-t*11)%1600)%1600,y=(i*139+t*23)%920;line([x,y,x-16,y+34],'#caf0ff4a',2)
 }
}
function carBody(p,t){
 const {x,y,w,kind:k}=p
 const a=k==='red'||k==='blue',b=k==='blue',fall=t-s.ice[p.i]
 if(fall>=72)return
 let unstable=fall>=0,j=unstable?4*sin(t*1.65):0
 shift(x,y+j+pow(max(0,fall-51)||0,2)*.88)
 if(!a){
  let bright=k==='ice'?'#ffc494':ice,dark=k==='ice'?'#983d2d':'#185063'
  for(let l of [34,w-34]){
   oval(l,36,26,42,navy,ink,4);dot(l,43,18,dark,bright,6)
   for(let i=-1;i<2;i++)line([l+10*i,62,l+10*i,82+8*cos(t*.13+i)],'#ffc86f7a',4)
  }
  box(3,11,w-6,41,dark,ink,4,8);box(0,0,w,15,bright,ink,3,5)
  for(let i=18;i<w-3;i+=22)line([i,18,i-11,43],k==='ice'?gold:'#3c8692',9)
  line([5,0,w-5,0],cream,4)
  if(unstable)box(0,1,w*clamp(1-fall/52),12,red)
  if(k==='ice')for(let i=1;i<5;i++){let x=i*w/5;line([x,0,x+10,14,x,25,x+9,44],choc,3)}
  pop();return
 }
 let u=b?'#0b374e':'#7e2930',light=b?'#0c8590':'#d03928',dark=b?'#08263a':'#471e2d'
 // behind roof, chimney vents, perspective metal seams
 box(15,36,w-30,331,grad(30,350,light,u,dark),ink,6,23)
 box(0,0,w,78,grad(0,78,'#9091a1','#3b465d','#202638'),ink,4,19)
 for(let z=36;z<w-28;z+=71){
  line([z+8,4,z,21,z-9,69],'#283046',3);line([z+12,4,z+4,21,z-5,67],'#c5d7e043',3)
 }
 box(1,0,w-2,13,'#feb24c',ink,3,8);line([8,-1,w-8,-1],'#fff2ac',4.7)
 box(4,72,w-8,11,gold,ink,2,4);box(15,96,w-30,4,'#fbab62')
 box(16,244,w-32,28,ivory);box(16,282,w-32,4,gold)
 let m=floor((w-90)/135),dw=(w-80)/m
 for(let i=0;i<m;i++){
  let l=40+dw*i,d=dw-20
  box(l-6,111,d+12,121,dark,ink,3,15)
  box(l,118,d,108,'#fff6be',gold,3,11)
  box(l,120,d,58,grad(119,60,'#e58244','#ffbe65','#fff3ad'),null,0,8)
  box(l,191,d,35,grad(190,35,'#ffc26e','#e78754'),null,0,6)
  if((i+p.i)%4!==0){
   let cx=l+d*.53,cy=186+sin(i+t*.039)*3
   oval(cx,217,27,9,'#bc7049')
   oval(cx,cy,25,17,'#bc7049');for(let h of [-1,1])oval(cx+h*14,cy-15,6,(i%2?6:14),'#bc7049')
   dot(cx+8,cy,2.5,choc);dot(cx-8,cy,2.5,choc)
   oval(cx+26,cy+12,6,10,'#bc7049',null,0,sin(t*.13)*.84)
  }
  if((p.i+i)%3===0){
   for(let k of [l,l+d-19]){
    let z=k===l?1:-1
    shift(k===l?k:k+19,120,0,z,1)
    bez([0,0,44,0,18,47,5,65,16,82,15,97,16,104,9,106,6,106,0,106],b?'#438784':'#c25039')
    line([0,62,8,63],gold,3)
    pop()
   }
  }else if((p.i+i)%4===2){
   box(l,118,d,52,'#f6bd68')
   for(let y=120;y<173;y+=10)line([l,y,l+d,y],'#b37148',1)
  }
  box(l,138,d,6,u);box(l+9,122,5,99,'#fff4b96e')
  glow(l+d*.5,175,d*.76)
 }
 let doors=p.i%3===1||w>635
 if(doors){
  let l=39+dw*(w>740?floor(m*.62):0),d=dw-16
  box(l-7,101,d+14,221,dark,ink,4,13)
  box(l,107,d,214,grad(100,232,light,u),null,0,9)
  for(let side of [0,1]){
   let x=l+8+(d/2)*side
   box(x,119,d/2-16,98,grad(118,98,'#ee9445',ivory),'#532b21',3,12)
   box(x,132,5,66,'#fff8d681');box(x,249,d/2-17,4,gold)
  }
  line([l+d/2,108,l+d/2,321],ink,4);box(l+6,233,d-12,10,cream)
  box(l+d*.18,266,d*.64,36,dark,gold,2,8)
  text('★ '+fmt(p.i+1),l+d/2,286,19,gold)
  for(let q of [l-20,l+d+20]){
   line([q,218,q,298],ink,6);line([q,218,q,298],gold,2.5)
  }
  for(let j=0;j<3;j++)box(l-11+j*4,320+j*8,d+23-8*j,7,navy,'#ae8348',1)
 }
 for(let q of [21,w-21]){
  line([q,92,q,306],dark,4);for(let j=0;j<7;j++)dot(q,101+j*32,3,gold,choc,1)
 }
 box(12,315,w-24,27,navy,ink,4,7)
 for(let l of [77,w-77]){
  dot(l,368,50,ink,navy,5);dot(l,368,35,navy,'#627081',6)
  for(let i=0;i<5;i++)line([l,368,l+31*sin(t*.18+i*TAU/5),368+31*cos(t*.18+i*TAU/5)],'#656477',7)
  dot(l,368,10,'#ae6c39',ink)
 }
 pop()
}
function mast(x,y,ok,big=false){
 shift(x,y)
 box(-8,-196,16,196,navy,ink,4,5)
 for(let j=0;j<5;j++)line([-4,-116+j*22,5,-105+j*22],gold,5)
 box(-27,-190,54,83,navy,ink,4,26);dot(0,-162,17,ok?'#4aecd1':'#ea4c29',ink,4)
 dot(0,-127,10,'#46212d',ink,3)
 glow(0,-161,59,ok?'#3affd6':'#ff5134')
 if(big){
  let wave=8*sin(s.t*.12)
  path([-10,-193,-175,-197+wave,-147,-164+wave,-185,-131+wave,-10,-130],jam,ink,3)
  text('到  站',-80,-159,27,cream);dot(0,-205,13,gold,ink,3)
 }
 pop()
}
function label(x,y,word,fg=cream,bg=navy,r=24){
 c.font='900 '+r+'px "Microsoft YaHei"';let w=c.measureText(word).width+38
 box(x-w/2,y-r*.95,w,r*1.9,bg,ink,3,r*.49);text(word,x,y+1,r,fg)
}
function bell(x,y,t,near,hot){
 shift(x,y,(.08+(hot?.31:0))*sin(t*.122))
 const f=near?ice:gold;glow(0,0,near?115:72,near?'#42ffdd':'#ffce47')
 if(near){
  for(let j=0;j<3;j++){
   c.beginPath();let a=t*.032+j*TAU/3;c.arc(0,0,60+3*sin(t*.155),a,a+1.6);shape(null,f,5)
  }
 }
 dot(0,-35,12,navy,f,6)
 dot(0,24,13,'#ffd343',ink,3)
 bez([-33,15,-15,-3,-32,-30,0,-31,32,-30,15,-3,33,15],'#ed9c28',ink,3)
 oval(-9,-9,9,14,'#fff9b6')
 box(-37,11,74,13,gold,choc,3,6)
 shine(19,-16,10+4*sin(t*.097))
 pop()
}
function plume(x,y,t){
 for(let j=0;j<22;j++){
  let f=((t+17*j)%61)/61,r=(35+f*116)*(1+sin(j)*.16)
  let u=x-112+f*102+sin(j*2)*48,v=y-303*f
  oval(u,v,r,r*.9,j%2?'#4c4158':'#282842')
  oval(u+7,v-13,r*.88,r*.66,j%2?'#60506a':'#41374d')
 }
}
function engine(x,y,t){
  shift(x,y)
  box(-300,264,965,54,navy,ink,7,8)
  box(-186,285,813,7,gold)
  for(let j=0;j<4;j++){
   let l=-89+j*186
   dot(l,325,88,'#321d2a',ink,7);dot(l,325,71,navy,'#9a5742',6)
   for(let i=0;i<9;i++)line([l,325,l+65*cos(t*.28+i*TAU/9),325+65*sin(t*.28+i*TAU/9)],'#bb4330',12)
   dot(l,325,28,'#a54732',gold,5)
  }
  for(let j=0;j<2;j++){
   let u=32*cos(t*.28+PI*j),v=32*sin(t*.28+PI*j)
   box(-111+u,315+v,593,20,j?'#a47d59':'#d7c399',ink,3,7)
   for(let h=0;h<4;h++)dot(-89+h*186+u,325+v,8,navy,gold)
  }
  box(260,-6,380,264,grad(0,260,'#a53b2c','#541e25'),ink,5,18)
  box(401,-158,89,186,grad(-150,194,'#b43b2a','#341d2b'),ink,6,13)
  box(381,-157,128,63,navy,ink,5,9);box(381,-120,128,12,gold)
  box(-60,-5,648,258,grad(0,258,'#544859','#243452','#171d2c','#0d1022'),ink,5,35)
  for(let a of [21,190,359,528]){box(a,1,18,249,'#806052',ink,3,6);box(a+4,9,5,185,'#ed9d4f')}
  for(let i=0;i<14;i++){
   let y=(t*.67+17*i)%186,a=1-y/186
   c.globalAlpha=a*.57
   oval(444-y*1.1+16*sin(i),-169-y,19+y*.226,11+y*.18,ivory)
  }
  popAlpha()
  box(-280,-1,453,257,grad(0,231,'#cb4627','#7e2930'),ink,5,10)
  for(let i=0;i<3;i++){
   let a=-251+i*142
   box(a,55,113,124,grad(55,124,'#ff9735','#ffe284','#fff7cd'),ink,7,13)
   box(a+9,76,94,7,rust)
   glow(a+55,139,70)
  }
  line([-275,198,171,198],cream,12)
  box(-298,-2,493,38,navy,ink,5,9);line([-281,0,181,0],gold,6)
  box(-117,211,133,39,navy,gold,3,12);text('E X   0 1',-51,231,23,gold)
  pop()
}
function world(){
 let t=s.t,L=maps[s.n],px=s.x,py=s.y;
 sky()
 shift(-round(cam)+sin(t*2)*s.sh,-round(cy)+cos(t*3)*s.sh)
 const seen=(x,w=0)=>x+w>cam-160&&x<cam+1800
 // telegraph line and lit lamps are set behind the playing surface
 let z=cam*.24-t*2
 for(let i=floor((cam-z)/1340);i<=floor((cam-z)/1340)+2;i++){
  let x=1340*i+z
  if(s.n===3||s.n===4)break
  box(x,322,15,710,'#262337ad')
  line([x-52,352,x+56,352,x+7,407],'#37293d',8)
  for(let j=0;j<2;j++)bez([x+3,335+j*37,x+346,402+j*37,x+980,412+j*37,x+1343,335+j*37],null,'#2c2441a6',3)
  dot(x+7,321,9,'#ffac4e',ink,2);glow(x+7,321,61)
 }
 for(let p of L.platforms)if(seen(p.x,p.w)){
  if(p.save&&p.i>0)mast(p.x+90,p.y,p.i<=s.save)
  carBody(p,t)
 }
 for(let [x,y] of L.cargo)if(seen(x)){
  box(x-20,y-91,40,25,navy,ink,4,8)
  box(x-51,y-77,102,77,jam,ink,4,10);box(x-46,y-69,92,49,red,null,0,7)
  for(let l of [-34,34])box(x+l-6,y-76,12,74,'#643b2b',ink,2,3)
  line([x-15,y-39,x,y-55,x+15,y-39],cream,8)
  line([x-15,y-22,x,y-38,x+15,y-22],cream,8)
 }
 for(let [x,y] of L.springs)if(seen(x)){
  let bounce=clamp((s.t-(s.items.filter(o=>o[0]==='bounce'&&o[1]===x).at(-1)?.[3]??-300))/19),b=17+27*sin(bounce*PI)
  box(x-54,y-b,108,b,'#13796f',ink,3,6)
  box(x-56,y-b-8,112,12,ice,choc,3,6)
  for(let i=0;i<3;i++){
   let v=y-b-i*18-13-9*sin(t*.122)
   line([x-20,v,x,v-10,x+20,v],ink,11);line([x-20,v,x,v-10,x+20,v],ice,6)
  }
 }
 let h=target(s)
 for(let [i,{x,y}] of L.bells.entries())if(seen(x)){
  let grabbed=s.hook===i&&s.arc
  if(grabbed){
   let u=px-17,v=py-58,mid=(x+u)/2,mv=(y+v)/2+45*sin(s.arc*.11)
   for(let k of [0,1,2])bez([u,v,mid-16,mv,mid+16,mv,x,y+20],null,[ink,red,'#ff8e62'][k],[21,15,4][k])
  }
  bell(x,y,t,h===i&&!s.arc,grabbed)
  if(!s.arc&&h===i)label(x,y-97,touch?'按住牵引':'按住 X',navy,ice)
 }
 if(L.n===4){
  let a=max(s.train,min(s.x-180,cam-41+37*sin(t*.038)+20*sin(t*.021)))
  if(seen(a,120)){
   plume(a+75,847,t);plume(a+53,489,t+30);plume(a+55,208,t)
   box(a-640,-160,609,1300,'#403951')
   let flash=((t%92)<6)
   for(let i=0;i<7;i++){
    const v=i*158+64*sin(t*.051+i*3),u=a-11+26*sin(i*21+t*.056)
    oval(u,v,87,147,grad(v-147,214,flash?'#bf9dff':'#525377','#302641'))
   }
   for(let j=0;j<5;j++){
    let u=a+37+sin(t*.14+j)*18,y=j*201-t%21
    line([u,y,u+54,y+66,u+21,y+72,u+52,y+129,u-24,y+33],flash?'#fff6ad':'#ae9ef1',flash?6:2)
    glow(u+53,y+65,64,'#c29aff')
   }
   for(let j=0;j<18;j++)line([a+76*sin(j*13+t*.1),j*66,a+65+76*sin(j*13+t*.1),j*66-10],'#ddd4ff90',3)
  }
 }
 for(let [i,[x,y]] of L.sparks.entries())if(!s.stars[i]&&seen(x))shine(x,y+4*sin(t*.054+i),8+3*sin(t*.12+i),gold,.2)
 for(let [i,[x,y]] of L.tix.entries())if(!(s.cards[s.n]&(1<<i))&&seen(x))ticket(x,y+8*sin(t*.084+i),1,t+i*7)
 if(s.n===4&&seen(L.finish-170))engine(L.finish+276,L.platforms.at(-1).y,t)
 if(seen(L.finish-170)){
   mast(L.finish+108,L.platforms.at(-1).y-52,true,true)
   line([L.finish+108,L.platforms.at(-1).y-55,L.finish+108,L.platforms.at(-1).y],navy,15)
  }
 if(ghost&&ghost.g.n===s.n&&ghost.g.mode==='go'&&abs(ghost.g.x-px)>45&&seen(ghost.g.x)){
  const g=ghost.g
  c.globalAlpha=.42
  glow(g.x,g.y-76,94,'#57eade')
  rabbit(g.x,g.y,1.21,g.t,g.v,g.dy,g.walk,g.dir,g.ground>=0,g.spin,g.arc,g.stomp)
  popAlpha()
 }
 if(s.t-s.perfect<26){
  let a=1-(s.t-s.perfect)/26
  for(let i=0;i<12;i++){
   let u=px-34-10*i,v=py-71+sin(i*.67+t*.19)*25
   c.globalAlpha=a*(1-i/14)
   shine(u,v,7+4*sin(t*.18+i),i%2?cream:gold,t*.012)
  }
  popAlpha()
 }
 if(s.ground>=0)oval(px,py,45,8,'#2218268a')
 else for(let p of L.platforms)if(px>p.x&&px<p.e&&p.y>=py&&!(s.t-s.ice[p.i]>=52))oval(px,p.y,22,6,'#130b1c73')
 if(s.mode!=='miss'||s.age<7){
  let ang=s.mode==='miss'?.21*s.age:0
  shift(px,max(116,py),ang)
  rabbit(0,0,1.21,t,s.mode==='clear'?0:s.v,s.dy,s.walk,s.dir,s.ground>=0,s.spin,s.arc,s.stomp,s.mode==='clear')
  pop()
 }
 for(let [a,x,y,f] of s.items){
  let m=s.t-f,base=a==='gold'||a==='finish'||a==='save'||a==='win'||a==='bell',redA=a==='ouch',skyA=a==='bounce'||a==='fling'
  let life=base?41:skyA||redA?30:16
  if(m>=life)continue
  c.globalAlpha=clamp((life-m)/(life*.61))
  let num=base?20:redA||skyA?14:6
  for(let j=0;j<num;j++){
   let w=cos(j*561+f*1.1),u=x+sin(j*357+f*.72)*m*(base?6:4),v=y-(abs(w)*5+2)*m+m*m*.176
   if(base||skyA||redA)star(u,v,4+6*abs(w),j%3===1?cream:skyA?ice:redA?red:gold,null,0,j+m*.148)
   else oval(u,v,5+3*w,4,cream)
  }
  if(a==='save')label(x-101,y-117-m*1.8,'已存站',ink,ice,21)
  if(a==='gold')label(x-91,Math.max(cy+149,y-143-m*1.58),'星票 +1',navy,gold,23)
  popAlpha()
 }
 pop()
 if(s.n===4&&s.train>=s.x-586&&s.rush){
  let w=clamp(1-(s.x-s.train)/620)
  c.globalAlpha=w;box(0,0,W,H,'#d336212e');label(243,149,'快！风暴追上来了。',cream,jam,25);popAlpha()
 }
 if(s.arc||s.boost>0||s.spin>10)for(let i=0;i<25;i++){
  let x=1590-(i*769.13+t*57)%1780,y=62+(i*113.1)%781
  line([x,y,x+56+100*(i%3)*.73,y-s.dy*2],'#fff2d5a0',2+i%2)
 }
 if(s.mode==='miss'){
  let amt=sin(PI*s.age/36)
  box(0,0,W,H,'rgba(15,16,32,'+amt*.73+')')
  shift(800,430+60*(1-amt),0,.82+amt*.18);label(0,0,'掉队啦！',cream,jam,44);pop()
 }
}
function popAlpha(){c.globalAlpha=1}
function button(id,x,y,w,h,str,main=false,sz=29){
 let selected=atRect(x,y,w,h)&&!film&&cursor[0]>=0||options()[sel]===id
 buttons.push({id,x,y,w,h})
 let fill=main?gold:navy
 shift(x,y+(selected?-3:0),0,selected?1.024:1)
 box(-w/2,6-h/2,w,h,main?'#a74723':'#091630',ink,3,14)
 box(-w/2,-h/2,w,h,main?selected?'#ffe088':gold:selected?'#26466a':fill,main?'#ffeca3':ivory,2,14)
 if(selected)star(24-w/2,0,10,main?rust:gold,null,0,title*.025)
 text(str,0,1,sz,main?ink:cream);pop()
}
function atRect(x,y,w,h){return abs(x-cursor[0])<w/2&&abs(y-cursor[1])<h/2}
function tool(id,x,y){
 buttons.push({id,x,y,w:70,h:70})
 dot(x,y,31,atRect(x,y,68,68)&&!film?'#38708e':navy,cream,2)
 shift(x,y)
 if(id==='mute'){
  path([-17,-5,-11,-5,-2,-14,-2,14,-11,5,-17,5],ivory)
  if(muted){line([6,-6,17,6],red,4);line([6,6,17,-6],red,4)}
  else for(let r of [9,16]){
   c.beginPath();c.arc(-1,0,r,-.88,.88);shape(null,ivory,3)
  }
 }else if(id==='menu')line([10,-13,-7,0,10,13],cream,5)
 else for(let j of [-1,1])box(7*j-3,-13,6,26,cream)
 pop()
}
function fmt(v){return ('0'+v).slice(-2)}
function ticker(){
 let n=s.n,L=maps[n],t=s.t,tip='',x=s.x,head=''
 if(s.mode==='go'){
  if(s.rescue>0)tip=s.bad
  else if(x<570&&n===0)tip=touch?'按住右箭头起跑，点跳跃':'按住 D 或 → 起跑，空格跳'
  else if(x<1120&&n===0)tip=touch?'别松开方向，长按跳跃跳得更远':'保持向右，长按空格越过车厢'
  else if(x<2240&&n===0)tip='沿途有三张星票，试着收齐！'
  else if(x<1250&&n===1)tip=touch?'靠近金铃，按住牵引飞过去':'跑向金铃，按住 X 让围巾拉你过去'
  else if(n===2&&x<947)tip='踩上绿跳板，自动弹飞！'
  else if(n===4&&x<1240)tip='风暴来了！别停，冲向车头！'
  else if(n===3&&x<925)tip=touch?'牵引过桥，再踩跳板':'按住 X 过桥，再踩跳板'
  if(s.rescue<=0){
   let cargo=L.cargo.find(q=>q[0]>x&&q[0]-x<574)
   if(cargo)tip=touch?'跳过红行李':'空格跳过红行李'
   if(n===1&&x>3920&&x<5510)tip=touch?'按住牵引，两铃连飞':'一直按住 X，连续勾住两只铃'
   if(n===2&&x>1010&&x<2500)tip='橙色踏板会塌，落地接着跳！'
   if(n===0&&x>4150&&x<5240)tip='想拿星票？走上面那条路。'
  }
 }
 box(0,0,1600,132,grad(0,132,'#060f26ca','#06122b00'))
 box(37,32,278,68,navy,'#ffd78e',2,14)
 text(fmt(n+1),79,66,32,gold,'center','Arial')
 text(names[n],120,66,30,cream,'left')
 box(329,32,174,68,navy,'#ffd78e',2,14)
 for(let j=0;j<3;j++)if(s.cards[n]&(1<<j))ticket(366+j*51,66,.54,0)
 else {box(347+j*51,54,38,24,'#384860','#99acbf',2,3);star(366+j*51,66,10,'#9da6aa')}
 line([570,67,1000,67],ink,11)
 line([570,67,1000,67],'#698196',7)
 let u=570+430*clamp(x/L.finish)
 line([570,67,u,67],ice,7)
 for(let p of L.platforms)if(p.save)dot(570+p.x/L.finish*430,67,6,cream,navy,2)
 star(1000,67,14,gold,ink,2)
 dot(u,67,11,ice,navy,3)
 text(clock(s.time),1286,68,34,cream,'right','Consolas',800,6,navy)
 tool('mute',1441,64);tool('back',1533,64)
 if(s.t-s.perfect<41&&s.mode==='go'){
  c.globalAlpha=clamp((41-s.t+s.perfect)/12)
  label(1176,140,'踏准！  ×'+s.chain+'    +'+min(5,s.chain)*25,navy,gold,22)
  popAlpha()
 }
 if(tip){
  let y=touch?162:818
  label(800,y+3*sin(t*.084),tip,cream,navy,32)
 }
 if(movie)label(130,146,'回放中',navy,ice,24)
 else if(ghost){let g=ghost.g,dx=round((g.x-s.x)/10);label(156,147,g.n>s.n?'残影已过站':g.n<s.n?'领跑一站':abs(dx)<=4?'并驾齐驱':(dx>0?'落后 ':'领先 ')+abs(dx)+' m',navy,ice,23)}
 if((s.n===1&&s.x<1200||n===0&&x<1100||n===2&&x<1210)&&!touch&&!movie){
  let p=L.platforms[0],u=p.e-cam-80
  if(u>25&&u<1550){
   if(n===0&&x<784){label(u,p.y-cy-193,'在这起跳',navy,gold,24);star(u,p.y-cy-138+sin(t*.15)*6,21,gold,navy,3,PI,3,.52)}
  }
 }
 if(touch&&!movie){
  for(let [id,x,str,r] of [[2,129,'←',66],[1,304,'→',66],[8,1271,'牵引',67],[4,1466,'跳跃',80]]){
   buttons.push({id,x,y:763,w:r*2.25,h:r*2.35})
   let on=Object.values(pointer).includes(id)
   dot(x,763,r,on?gold:'#0a1c38ba',ivory,3)
   text(str,x,764,id<=2?54:33,on?ink:cream)
  }
 }
 if(s.mode==='clear'){
  let f=clamp(s.age/21),dt=pow(1-f,3)
  shift(800,330-400*dt,-.037)
  box(-312,-99,624,198,ivory,ink,5,26)
  text(names[n]+'   ·   到站',0,-39,44,navy)
  for(let j=0;j<3;j++){
   if(s.cards[n]&(1<<j))ticket((j-1)*110,36,1)
   else star((j-1)*110,36,21,'#bcafa2')
  }
  pop()
  if(s.age>74){c.globalAlpha=clamp((s.age-74)/23);box(0,0,W,H,navy);popAlpha()}
 }
 if(s.age<22&&s.mode==='go'&&!s.rescue){c.globalAlpha=1-s.age/22;box(0,0,W,H,navy);popAlpha()}
}

function menu(){
 const t=title
 c.drawImage(pics.poster,-8+4*sin(t*.014),-6+4*cos(t*.014),1616,912)
 for(let i=0;i<26;i++){
  let x=((i*163.9+1800-(t*.54)%1800)%1800),y=(t*.22+i*98.17)%938
  shine(x,y,2+abs(sin(t*.032+i))*4,gold,t*.017)
 }
 glow(719,134,78+19*sin(t*.056));shine(737,104,14+8*sin(t*.067),cream,t*.018)
 if(ui==='menu'){
  shift(379,315+5*sin(t*.043),-.095)
  line([-282,-120,-202,-120],gold,3);line([202,-120,282,-120],gold,3)
  text('S T A R B O U N D   E X P R E S S',0,-117,21,gold,'center','Arial')
  text('追星特快',0,9,152,jam,'center','FZShuTi',900,17,navy)
  text('追星特快',0,13,152,jam,'center','FZShuTi',900,5,jam)
  text('追星特快',0,2,152,grad(-60,145,cream,'#ffe8ab','#ffb53e'),'center','FZShuTi',900,3,ivory)
  pop()
  text('赶上车头，捎回沿途的星票。',361,466,30,cream,'center','Microsoft YaHei',800,5,navy)
  button('begin',349,586,438,87,'全线发车    ▶',true,37)
  button('choose',tape?229:349,694,tape?201:385,64,'选站练习',false,26)
  if(tape)button('repeat',466,694,201,64,'上局回放',false,26)
  if(best)button('race',349,783,438,62,'追赶残影    '+clock(save.best),false,24)
  else if(save.best)label(344,797,'最快 '+clock(save.best)+'     星票 '+save.tix+' / 15',gold,navy,23)
  else text('↑ ↓ 选择    /    确认 Enter',340,798,22,cream,'center','Microsoft YaHei',800,5,navy)
 }else{
  box(0,0,W,H,'#0209188a')
  shift(800,450)
  box(-606,-363,1212,726,navy,cream,3,22)
  text('选站练习',-509,-286,55,cream,'left','FZShuTi')
  text('单站挑战    /    每站有三张星票',526,-290,24,gold,'right')
  pop()
  for(let [i,name] of names.entries()){
   let y=273+i*87
   button('map'+i,485,y,400,69,fmt(i+1)+'     '+name,sel===i,28)
   text(['车顶跳跃','围巾牵引','弹跳板与落桥','空中连跳','风暴追逐'][i],750,y,24,cream,'left')
   text(save.times[i]?clock(save.times[i]):'—',1108,y,25,ice)
   for(let j=0;j<3;j++)star(1200+j*41,y,15,save.stars[i]&(1<<j)?gold:'#495569')
  }
  button('menu',800,729,229,59,'返回',false,25)
 }
 tool('mute',1532,64)
}
function finale(){
 let t=ui==='result'?title-born+106:s.age,slide=1-clamp((t-9)/78)
 c.drawImage(pics.dawn,-200-30*sin(t*.006),-85,2220,1035)
 let x=1150+sin(t*.058)*7
 glow(x,280,425);dot(x,280,153,'#fff7ba')
 shift(x+1004*slide**2,555+5*sin(t*.09),0,1.42)
 if(!s.solo||s.n===4)engine(0,0,t);else carBody({x:-329,w:883,y:0,kind:'red',i:77},t)
 for(let i=0;i<15;i++)if(s.cards[floor(i/3)]&(1<<(i%3))){
  let a=t*.005+i*TAU/15
  ticket(cos(a)*262,-149+122*sin(a),.87,t+i*45)
 }
 rabbit(0,1-abs(sin(t*.061))*30,2.03,t,0,0,0,-1,true,0,0,0,true)
 pop()
 for(let j=0;j<56;j++){
  let k=j*77.01+t*2.3
  shift((j*101+t*.57)%1600,k%960-24,k*.05)
  box(-7,-4,15,9,[ice,gold,red,cream][j%4]);pop()
 }
 shift(381-806*slide**3,430)
 box(-323,-317,646,650,navy,ivory,4,25)
 box(-309,-301,618,620,null,'#957451',2,13)
 text(s.solo?'单站到达':total(s)===15?'满载星光':'赶上日出啦！',0,-224,68,ivory,'center','FZShuTi')
 text(s.solo?names[s.n]:total(s)===15?'十五张星票，一张也没落下。':'终点站    /    晨光码头',0,-147,26,gold)
 line([-245,-99,245,-99],'#ffce7394',2)
 text('星票  '+total(s)+' / '+(s.solo?3:15)+'     掉队  '+s.falls+' 次',0,-51,33,cream)
 text('用时 '+clock(s.time)+'      '+s.score+' 分',0,2,27,ice)
 pop()
 if(ui!=='result'){
   let a=clamp((t-45)/27)
   shift(383,609,(-.17+.12*sin(t*.04)),1.3-.3*a)
   c.globalAlpha=a
   box(-216,-82,432,161,'#0f1c33','#ff6044',6,23)
   box(-205,-71,410,139,null,'#ff6044',2,18)
   text(s.solo?'单  站  到  达':'全  程  到  达',0,-23,40,'#ff8a61')
   text('★   STARBOUND   ★',0,33,26,'#ff8a61')
   pop()
  }
 if(ui==='result'){
  button('again',247,525,238,67,'再跑一次',true,27);button('choose',514,525,238,67,'选站练习',false,27)
  button('repeat',247,610,238,61,'回放',false,25);button('save',514,610,238,61,'保存轨迹',false,25)
  button('menu',381,696,355,62,'主菜单',false,25)
 }
 tool('mute',1531,62)
}
function pauseUI(){
 box(0,0,W,H,'#040916a0')
 box(402,85,796,730,navy,ivory,4,22)
 text('中途停靠',800,171,60,cream,'center','FZShuTi')
 text('A D / ← → 跑    ·    空格跳    ·    按住 X 勾铃',800,249,26,gold)
 text('踩边起跳有连击加分。星票漏了也能过关。',800,298,25,cream)
 for(let [i,v] of ['继续    Esc','返回信号灯    R','重新发车','保存轨迹','主菜单'].entries())button(options()[i],800,382+i*84,438,64,v,!i,27)
 tool('mute',1441,64)
}
let pat
function paint(){
 c.lineJoin=c.lineCap='round';buttons=[]
 if(ui==='menu'||ui==='choose')menu()
 else if(ui==='result'||s.mode==='end')finale()
 else{
  world();ticker()
  if(ui==='pause'){buttons=[];pauseUI()}
 }
 if(!pat){
  let q=document.createElement('canvas');q.width=243;q.height=211
  let p=q.getContext('2d'),a=p.createImageData(q.width,q.height),seed=72
  for(let i=0;i<a.data.length;i+=4){
   seed=Math.imul(seed,48271)+51|0
   a.data.set([seed&255,seed&255,seed&255,22],i)
  }
  p.putImageData(a,0,0);pat=c.createPattern(q,'repeat')
 }
 c.save();c.globalCompositeOperation='overlay';box(0,0,W,H,pat);c.restore()
}
