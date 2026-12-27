'use strict'
const canvas=document.querySelector('#game'),main=canvas.getContext('2d',{alpha:false}),I={},ink='#112f2b',coal='#161619',gold='#ffda68',white='#fff3cf',blush='#f75635',mint='#97f1ce'
let c=main,px=-100,py=-100,buttons=[],onKey='',pressed='',replay=false;
const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
function el(x,y,w,h,f,b,l=1,a=0){c.beginPath();c.ellipse(x,y,abs(w),abs(h),a,0,TAU);fill(f,b,l)}
function fill(f,b,l=1){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}}
function path(arr,b,l,f){c.beginPath();c.moveTo(...arr[0]);for(let row of arr.slice(1))row.length===4?c.quadraticCurveTo(...row):row.length===6?c.bezierCurveTo(...row):c.lineTo(...row);if(f)c.closePath();fill(f,b,l)}
function line(x,y,u,v,b,l=2){path([[x,y],[u,v]],b,l)}
function push(x=0,y=0,a=0,s=1,sy=s){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||sy!==1)c.scale(s,sy)}
function pop(){c.restore()}
function pen(){c.lineJoin='round';c.lineCap='round';c.imageSmoothingQuality='high'}pen()
function grad(y,h,...fs){let g=c.createLinearGradient(0,y,0,h);fs.forEach((f,i)=>g.addColorStop(i/(fs.length-1),f));return g}
function glow(x,y,r,f){let g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g)}
function txt(t,x,y,size,color=white,font='Microsoft YaHei',align='center',outline=0,bold='bold'){
 c.font=bold+' '+size+'px "'+font+'","Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle'
 if(outline){c.lineWidth=outline;c.strokeStyle='#281718';c.strokeText(t,x,y)}
 c.fillStyle=color;c.fillText(t,x,y)
}
function loz(x,y,w,h,f,b,l=1,r=18){c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);fill(f,b,l)}
function bar(x,y,w,h,r,f=gold,back='#51272b'){loz(x,y,w,h,back);if(r>0)loz(x-w*(1-r)/2,y,w*r,h,f)}
function leaf(x,y,r,a,f='#84b856',b='#243324'){
 push(x,y,a,r);path([[0,0],[.12,-.29,.65,-.42,1,0],[.8,.04,.62,.47,0,0]],b,.045,f);line(0,0,.8,0,'#e4e888ac',.03)
 for(let j=1;j<5;j++)for(let d of [-1,1])line(.135*j,0,.135*j+.13,d*.12,'#273b213f',.025)
 pop()
}
function seedPod(x,y,r=1){
 push(x,y,.36,r);el(0,2,15,20,grad(-17,23,'#fff9b6','#ffb52e','#ad4013'),'#4e2a19',2)
 for(let j=-1;j<2;j++)path([[j*6,-10],[j*12,7,j*4,19]],'#9e5026',1.4)
 el(0,-11,18,8,'#ab5715','#401b12',2)
 for(let i=0;i<9;i++)el(-13+i*3,-13+(i%3)*2,2.1,1.8,'#e78b1d')
 path([[1,-18],[1,-28,8,-31]],'#6c3c21',4)
 leaf(2,-26,19,3.25);el(-9,3,2.5,6,white);pop()
}
function fruit(x,y,s=1,pear=false){
 push(x,y,-.19,s)
 if(pear){path([[-7,-25],[-16,-19,-8,-14,-21,1],[-43,43,38,43,22,1],[11,-10,19,-31,-7,-25]],ink,3,grad(-25,26,'#bed352','#ffdb4a','#ed7029'));el(-9,1,5,9,'#fff8c8');el(7,13,9,8,'#f07322')}
 else{
 path([[0,-19],[-23,-35,-39,-11,-21,10],[1,40,6,33,24,7],[39,-15,17,-31,0,-19]],'#591517',3,grad(-24,27,'#ff9060','#f44029','#aa1519'))
 for(let i=0;i<4;i++)for(let j=-2;j<=2;j++)if(abs(j)+i*.4<2.4)el(j*9+(i%2)*3,-10+9*i+sin(j)*2,1.9,3,'#ffe179','#842114',.6)
 }
 path([[0,-19],[-1,-33,10,-39]],'#444724',4)
 for(let a of [-2.95,-2,-.37])leaf(0,-20,27,a)
 pop()
}
function star(x,y,r,f=white){push(x,y,0,r);path([[0,-1],[.2,-.2],[.75,0],[.2,.17],[0,1],[-.2,.17],[-.75,0],[-.23,-.16]],null,0,f);pop()}
const sprites={}
function raster(name,w,h,draw){
 let origin=c,k=document.createElement('canvas');k.width=w;k.height=h;c=k.getContext('2d');pen();draw();c=origin;sprites[name]=k;return k
}
function antShape(kind,f){
 let queen=kind===2, guard=kind===1,bug=kind>=3,t=TAU*f/12,bob=2*cos(t*2)
 let edge=bug?'#131920':'#341519',body=bug?'#164635':'#7a2520'
 push(0,0)
 for(let k=-1;k<=1;k+=2)for(let j=-1;j<=1;j++){
  let p=t+(j+1)*PI+(k>0?PI:0),x=12*j,u=j*35+cos(p)*8+k*2;
  let pt=[[x,-20],[j*22+4*cos(p),-18-7*abs(j)-k*2],[u,-5-max(0,sin(p))*10],[u+(j>=0?6:-6),-4-max(0,sin(p))*10]]
  path(pt,edge,5);path(pt,bug?'#668578':guard?'#e15d32':'#bf5934',2.35)
 }
 push(0,-22+bob)
 if(bug){
  let strip=['#68bd8c','#8261ae','#f36f42','#f1472e','#4782a4','#afd418'][kind-3];
  el(-9,-9,34,22,grad(-30,12,strip,'#233943','#111922'),edge,3)
  for(let i=0;i<5;i++)path([[-35+i*10,-22-sin(i*.87)*6],[-36+i*10,-12,-29+i*10,-6]],strip,3)
  el(18,-6,18,18,strip,edge,3);el(31,-3,13,14,'#142837',edge,3)
  el(34,-6,4,4,'#ffaf36');el(35,-8,1.4,1.4,white)
  path([[39,0],[54,1,49,-12],[52,7,37,7]],edge,2,strip);
  if(kind===6||kind===7){
   path([[17,-13],[41,-25,48,-39,44,-47],[54,-41],[62,-51],[53,-21,29,-10]],edge,3,strip)
   path([[22,-17],[46,-29,47,-36]],gold,1.6)
  }
  path([[26,-14],[28,-25,49,-23+cos(t)*4]],edge,2)
 }else{
  let h=guard?21:16
  el(0,-1,21,9,grad(-14,12,'#ea6530','#962523','#45181b'),edge,2)
  el(-26,-5,queen?30:20,queen?18:14,grad(-19,7,'#ac5333','#601d1a','#2d161c'),edge,2.5,.17)
  el(-31,-15,7,2,'#ffc47b');for(let i=0;i<3;i++)path([[-34+i*8,-15],[-40+i*8,-4,-36+i*9,4]],queen?'#fbae3c':'#c45636',1.9)
  el(-2,-6,9,9,'#c43720',edge,1.8)
  for(let j=-1;j<=1;j+=2){
   let yp=-36+cos(t*.5+j)*4,xx=32+j*12
   path([[21,-13],[xx,yp],[xx+14,yp+sin(t+j)*5]],edge,2.6);el(xx+15,yp+sin(t+j)*5,2.5,2.5,'#d66530',edge,1)
   let u=20+h;path([[u-4,-3],[u+13,-1,u+12,7+j*4],[u+9,4,u-5,4]],edge,2,'#efa645')
  }
  el(21,-6,h,h*.9,grad(-22,8,'#ff9442',guard?'#f5411d':'#d43d1b','#7d1e17'),edge,2.8)
  if(guard){path([[3,-7],[0,-25,12,-34,26,-27],[39,-24,40,-15],[29,-18,4,-6]],edge,2,'#b52613');path([[4,-9],[19,-20,40,-15]],gold,3)}
  if(queen)for(let a of [-2.3,-1.6,-.86])leaf(18,-18,20,a,gold)
  el(25,-8,6,6,'#201822','#f3a158',.9);el(26,-10,2.4,2.4,white);el(16,-16,4,1.6,'#ffd8a4')
 }
 pop();pop()
}
function cacheAnts(){
 for(let k=0;k<9;k++)for(let f=0;f<12;f++)raster(k*12+f,256,158,()=>{push(116,143,0,2);antShape(k,f);pop()})
}
function creature(k,x,y,size,face=1,frame=0,angle=0){
 push(x,y,angle,size*face,size);c.drawImage(sprites[k*12+Math.floor(abs(frame)%12)],-58,-71.5,128,79);pop()
}
function earth(){
 raster('floor',1600,900,()=>{
 c.drawImage(I.grove,0,0,1600,900)
 rect(0,396,1600,504,grad(396,900,'#32122118','#2f101a63','#1f0d1dc7'))
 for(let j=0;j<3300;j++){
  let x=noise(j+756)*1650,y=396+noise(44+j)*470,r=1+noise(5999+j)**5*9
  el(x,y,r*1.3,r*.72,['#310f0f53','#d28b4f71','#2f111440','#d28b4f30'][j%4],null,0,noise(j)*6)
 }
 for(let i=0;i<125;i++){
  let x=noise(1777+i)*1600,y=394;
  for(let j=0;j<2+i%8;j++){
   let a=x+39*(noise(i*54+j)-.43),b=y+14+noise(i+j*39)*13
   path([[x,y],[a,y+7,a,b]],'#51311b50',3.1-j*.28);path([[x,y],[a,y+7,a,b]],'#f4a64359',2-j*.19)
   x=a;y=b;
  }
 }
 for(let i=0;i<290;i++){
  let x=noise(i)*1600;el(x,399+5*sin(i),13,5,'#90752f')
  leaf(x,397,12+noise(i+883)*17,-3+noise(i+7)*3,['#92a236','#627b27','#7d9e27','#506e1f'][i%4])
 }
 })
}
function nest(){
 const key=Object.keys(S.built).join()
 if(key===sprites.nkey)return
 sprites.nkey=key
 raster('nest',1600,900,()=>{
 for(let [a,b] of soil){
  if(!S.built[b===14?10:b===15?11:b])continue
  let arc=vias[a*K+b];
  for(let [color,w] of [['#ed9b47',64],['#58281e',60],['#301319',55],['#481e1c',40]])path(arc,color,w)
  for(let i=0;i<arc.length;i+=5){
   let [x,y]=arc[i],d=arc[min(i+1,arc.length-1)]
   el(x+(d[1]-y)*24*cos(i),y-(d[0]-x)*24*cos(i),2,2,'#a3552840')
  }
 }
 for(let index of [0,8,9,10,11,12,13]){
  if(!S.built[index])continue
  let [x,y]=N[index],w=index?108:165,h=index?57:91
  for(let [border,color] of [[8,'#5a241b'],[6,'#c97634'],[4,'#653422'],[2,'#f2a942'],[0,grad(y-h,y+h,'#2d161c','#592415','#a7521d')]]){
   let pts=[]
   for(let j=0;j<=90;j++){
    let k=j*TAU/90,d=sin(k*4)*3+sin(k*7)*2
    pts.push([x+cos(k)*(w+d+border),y+sin(k)*(h+d+border)])
   }
   path(pts,null,0,color)
  }
  for(let j=0;j<40;j++){
   let t=j*.41
   el(x+cos(t)*(w+7+sin(t*15)*4),y+sin(t)*(h+6),4,3,'#d98a4880')
  }
  glow(x,y+34,w,'#ff9e2a78')
  for(let i=-5;i<=5;i++){let xx=x+i*w*.124
   leaf(xx,y+h*.73,15+noise(i)*19,i*.15-1.35,'#a87826','#6f3417')
  }
  if(index===8)for(let j=-3;j<=3;j++){
   let xx=x+j*18,h=j%2===0?23:43
   path([[xx,y+27],[xx+6,y+20,xx,y+27-h]],'#f6dd86',6);el(xx,y+27-h,15,9,'#ffdf84','#c14d2a',2);el(xx,y+22-h,11,5,'#f6763c')
  }
  if(index===13)for(let j=-1;j<=1;j++)creature(1,x+j*41,y+18,.54,1,j+2)
  if(index===12)for(let j=-2;j<=2;j++)el(x+j*23,y+10-j%2*21,12,13,'#ed9532','#f6df71',4)
 }
 })
}
function environment(){
 let t=S.t,night=clip(min((S.daily-1460)/590,(3240-S.daily)/357)),storm=S.storm;
 c.drawImage(sprites.floor,0,0)
 if(S.daily>1250&&S.daily<1990)rect(0,0,W,404,'rgba(238,106,12,'+.4*sin(PI*(S.daily-1250)/740)+')')
 if(storm||night>0){
  c.globalAlpha=storm?max(.53,night):night;rect(0,0,W,407,grad(0,407,'#081134','#0f2c4bea','#0c312f9a'));c.globalAlpha=1;
  if(!storm){c.globalAlpha=night;glow(1033,205,130,'#fffbe59d');el(1033,205,49,49,'#fffce1')
   for(let i=0;i<95;i++)el(noise(i)*W,noise(i+17)*242,1.3,1.3,white)
   c.globalAlpha=1
  }
 }
 for(let j=0;j<50;j++){
  let x=(noise(289+j)*W+t*(.08+j%3*.27))%W,y=330-noise(j)*264+21*sin(t*.023+j*38)
  c.globalAlpha=.36+.27*sin(t*.061+j)
  el(x,y,j%4+1,j%4+1,night>.6?'#efff6a':'#ffffc4')
  if(night>.5)glow(x,y,15,'#edfc70b9')
 }
 c.globalAlpha=1
 if(storm){
  for(let j=0;j<130;j++){let x=(noise(j)*W+2020-t*4%1800)%1800,y=(noise(j*73)*440+t*13)%424
   line(x,y,x+7,y-22,'#cdedff9f',1.7)}
  if(S.flash)rect(0,0,W,410,'rgba(230,249,255,'+S.flash/24+')')
 }
 nest();c.drawImage(sprites.nest,0,0)
 for(let i of [1,14,15])if(i===1||S.built[i-4]){
  let x=N[i][0];el(x,407,58,18,'#6a381a');el(x,396,41,14,'#321a15','#f6ba60',5)
 }
 if(S.dig){
  let n=S.dig,a=n<10?0:n%2?9:8,r=S.progress/540,arc=vias[a*K+n],end=round(r*(arc.length-1)),part=arc.slice(0,end+1);
  if(end){path(part,'#feb35a',43);path(part,'#41201a',40)}
 }
 // Glowing scent on working passages.
 for(let k in S.roads){
  if(t-S.roads[k]>240)continue;let dir=vias[k]
  for(let j=t%29;j<dir.length;j+=29)el(...dir[j],2.1,2.1,'#adf7bace')
 }
 if(S.focus){
  let dir=N[S.focus][0],len=abs(800-dir)
  for(let j=(t*2)%20;j<len;j+=20){
   let x=800+Math.sign(dir-800)*j,y=389-15*sin(j*PI/len);
   el(x,y,3.1,3.1,mint,ink,1)
  }
 }
 for(let i of [2,3,4,5]){
  let x=N[i][0];if(!S.fruit[i])continue
  let q=S.focus===i,flag=!S.phase&&i===2;
  if(q||flag)glow(x,G-34,99,'#fff085dd')
  if(S.fruit[i]>10)fruit(x-32,363,.91,i>=4)
  fruit(x+6,349+sin(.065*t+i)*3,1.31,i>=4)
  if(S.fruit[i]>6)fruit(x+35,371,.71,i>=4)
  if(flag||q)el(x,353,62+4*sin(t*.1),54+3*sin(t*.1),null,white,4)
 }
 for(let n of [6,7]){
  if(!S.claimed[n]){
   let x=N[n][0];glow(x,353,99,'#ffe04aea');seedPod(x,350+4*cos(t*.052),1.67);star(x+22,326,6+sin(t*.086)*5)
  }
 }
 // Queen and brood.
 for(let i=0;i<min(21,S.food);i++){
  el(880+i%7*9-floor(i/7)*4,599-floor(i/7)*10,5,8,'#ffce60','#672618',1,sin(i))
 }
 for(let i=0;i<6+S.egg.length;i++)el(707+16*(i%3),589-floor(i/3)*17+sin(.07*t+i),9,12,i>5?gold:white,'#a16240',1,.45)
 for(let i=0;i<S.seeds;i++)seedPod(739+122*i,532,1.1)
 if(S.built[9])for(let i=0;i<12;i++)el(1092+20*(i%6),563-24*floor(i/6)+sin(t*.04+i),11,15,white,'#a35126',1,.2)
 creature(2,800,603+sin(t*.052)*3,1.46,1,t/14,.02*sin(t*.041))
 if(t-S.queenHit<10)el(800,559,141,79,'#ff46386b')
 bar(800,631,180,13,S.hp/125,S.hp>49?mint:blush)
 if(S.army.length&&S.post){
  let x=S.routeMark;line(x,389,x,319,ink,5);path([[x,314],[x+42,308+4*sin(t*.12)],[x+28,325],[x+46,337],[x,341]],white,2,blush)
 }
}
const floor=Math.floor;
function nursery(){
 for(let n of [8,9,12,13]){
  if(!S.built[n])continue
  let seq=n===8&&S.built[8]===2?120:240
  let route=vias[(n<10?0:n===12?8:9)*K+n]
  let p=(S.time+(n===8?0:n*71))%seq,j=round((1-abs(p*2/seq-1))*(route.length-1)),[x,y]=route[j],dir=(p<seq/2?1:-1)*(n%2?1:-1)
  push(x,y+6*(n%2?1:-1))
  if(p>seq/2){el(0,-18,10,7,n===9?white:gold,'#662219',2,.6)}
  creature(0,0,0,.39,dir,S.t/4,n>10?(n===12?-.73:.73):.1)
  pop()
 }
}
function drawIndividuals(){
 nursery()
 let t=S.t
 for(let a of S.work){
  let x=a.x+6*sin(a.id*7),y=a.y+6*cos(a.id*17)-2,rot=0
  if(a.to>=0){
   let arc=vias[a.n*K+a.to],u=min(arc.length-1,round(a.p/10)),v=arc[max(0,u-6)],w=arc[min(arc.length-1,u+6)]
   rot=Math.atan2(w[1]-v[1],abs(w[0]-v[0]))*a.face
  }
  el(x,y+3,16,4,'#34152263')
  if(a.load===1){push(x,y,rot);leaf(-6*a.face,-20,25,-1.22+sin(t*.15+a.id)*.19,'#c8ef64');el(6,-22,8,7,a.goal>=4?'#ffcf3c':'#ff4932','#743624',1.5);pop()}
  if(a.load===2){glow(x,y-25,67,'#ffcf3bb1');seedPod(x,y-42,1.29)}
  creature(0,x,y,.465,a.face,a.to===-1&&!S.dig?t/9:a.walk/42,rot)
 }
 for(let a of [...S.army,...S.insects].sort((a,b)=>(a.j===3)-(b.j===3))){
  let g=a.j===undefined,x=a.x,y=a.y+((a.id*3)%7-3)*(g?5.9:3),f=a.face||-a.dir,
  n=g?.67:a.r/40,dam=a.hp<(g?42:a.full),j=g?1:a.j+3;
  if(a.glue)el(x,y-6,n*52,13,'#ffbf278c','#ffa53f',3)
  if(g)x+=sin(3.91*a.id)*12;
  let anim=max(0,(a.cd-(g?18:a.rate-9))/9)
  el(x,y+1,38*n,8*n,'#280f16b4')
  if(t-a.hit<8)glow(x,y-26,50,'#ff5635d9')
  creature(j,x+14*f*anim,y,n,f,(a.walk/48+t/13),f*.16*anim)
  if(dam||!g)bar(x,y-72*n,55*n,7,a.hp/(g?42:a.full),g?mint:blush)
  if(!g&&a.stun>0){el(x,y-15,n*52,n*36,'#ffcc3554',gold,3);star(x,y-47,12)}
  if(!g&&a.j===5&&a.cd>45)txt('酸',x,y-93,22,mint,'Microsoft YaHei','center',4)
 }
}
function drawFx(){
 if(S.pulse){
  let f=132-S.pulse,r=min(950,32*f)
  c.globalAlpha=min(1,S.pulse/62)
  glow(800,560,260,'#ffcc55d9')
  for(let d of [-1,1]){
   path([[800,533],[800,390],[800+r*d,390]],'#ffdc766e',21)
   path([[800,533],[800,390],[800+r*d,390]],white,4)
   for(let i=0;i<22;i++){
    let x=800+d*i*37,y=396
    if(abs(x-800)>r)continue
    let u=clip((f-i)/17)
    leaf(x,y,43*u,-1.56+d*.84,gold)
    star(x,y-159*u*noise(349+i),3+5*abs(sin(f*.071+i*2)),white)
   }
  }
  c.globalAlpha=1
 }
 for(let s of S.shots){
  let u=(S.t-s.t)/s.d,x=s.x+(s.X-s.x)*u,y=s.y+(s.Y-s.y)*u-sin(PI*u)*143
  let k=s.k===1?'#90fdb1':'#daef50'
  glow(x,y,38,k+'aa');el(x,y,9,9,k,ink,2);el(x+2,y-4,3,2,white)
 }
 for(let j of [10,11])if(S.built[j]===2){
  let x=N[j+4][0];
  for(let i=-2;i<=2;i++)leaf(x,411,41,-1.56+i*.47,'#57ad58')
 }
 if(S.strike)rect(0,0,W,H,'rgba(255,74,12,'+S.strike*.007+')')
 for(let a of S.fx){
  let p=(S.t-a.t)/a.d,v=1-p,u=(a.u-.5)
  c.globalAlpha=min(1,v*3)
  if(a.k==='word')txt(a.s,a.x,a.y-p*44,27,a.c,'Microsoft YaHei','center',4)
  else if(a.k==='ring')el(a.x,a.y,14+85*p,12+68*p,null,a.c,6*v)
  else if(a.k==='resin'){el(a.x,a.y-16,137*p,77*p,'#ffcb3444',gold,3);star(a.x,a.y-27,55*v)}
  else if(a.k==='dust')el(a.x+u*133*p,a.y-63*a.v*p+67*p*p,7*v+1,5*v+1,a.c)
  else star(a.x+u*151*p,a.y-(46+a.v*87)*p+76*p*p,11*v,a.c)
 }
 c.globalAlpha=1
}
function reg(id,x,y,w,h){
 let over=abs(px-x)<w/2&&abs(py-y)<h/2
 buttons.push({id,x,y,w,h});return over
}
function hot(id){return onKey===id}
function btn(id,x,y,w,h,t,a=0,sz=24){
 let over=reg(id,x,y,w,h)
 push(x,y+(pressed===id?2:over?-4:0))
 loz(0,4,w,h,'#1a1213bd',null,1,12)
 loz(0,0,w,h,over?gold:a===1?blush:a===2?white:ink,over?white:a?gold:'#e8cd8a',2,12)
 txt(t,0,1,sz,over||a===2?ink:white);pop()
}
function tag(x,y,t,color=white,bg=ink,size=22,w=t.length*size+23){
 push(x,y);loz(0,1,w,37,bg,color,1.6,9);path([[-7,18],[0,25],[7,18]],color,1,bg)
 txt(t,0,2,size,color);pop()
}
function marker(x,y,t){
 let y1=y+6*cos(S.t*.103);
 tag(x,y1,t,ink,gold,24)
}
function ringPlant(i){
 let [x,y]=N[i], [name,cost]=homes[i-8],done=S.built[i],active=S.dig===i,hover=reg('b'+i,x,y,207,107)
 if(done){
  if(i===10||i===11)leaf(x-16,y+21,46,-.8)
  let [label,need]=levels[i-8];
  if(S.built[i]===2)tag(x,y-51,'✦ '+label,ink,gold,20)
  else if(S.day>=2||hover||S.grown>=4){
    tag(x,y-51,'↑ '+label+' '+need,S.food>=need?ink:white,S.food>=need?mint:ink,21,156);
    reg('b'+i,x,y-51,166,40)
  }else tag(x,y-51,name,gold,ink,20);
  return
 }
 if(!active){
  c.setLineDash([10,8]);el(x,y,106,49,hover?'#e69534a8':'#4d1d197c',hover?white:'#fabc6694',3);c.setLineDash([])
 }
 if(active){tag(x,y-26,'挖掘中',ink,gold);bar(x,y+15,154,13,S.progress/540);return}
 let ok=S.food>=cost&&!S.dig
 push(x,y);loz(0,0,184,44,hover?white:ok?'#342622ec':'#481c1cda',ok?gold:'#d99769',1.7,17)
 txt('+ '+name,-29,0,24,hover?ink:ok?white:'#e4ba94')
 el(39,-1,6,10,hover?blush:gold,null,0,.43)
 txt(cost,63,1,22,hover?ink:gold)
 pop()
}
function advice(){
 if(!S.phase)return '点野草莓，带工蚁去采粮。'
 if(S.t<S.till)return S.notice
 if(!S.harvest)return '跟着亮点，工蚁会把粮食搬回蚁后身边。'
 let b=onKey.slice(0,1)==='b'?homes[+onKey.slice(1)-8]:null
 if(b){
  let i=+onKey.slice(1),u=levels[i-8]
  if(S.built[i])return b[0]+'  ·  '+(S.built[i]===2?u[2]:'升为'+u[0]+'，'+u[2])+'。'
  return b[0]+'　'+b[2]+'。'
 }
 if(S.hp<99&&S.insects.length)return S.seeds&&!S.flared?'按 F 金种救援，震住敌军！':'蚁后受袭！按 R 回防，按 W 补兵。'
 if(S.insects.some(e=>e.j===5)&&!S.resin)return '点绿背喷酸虫！松脂能打断它的远攻。'
 let trouble=S.insects.find(e=>e.x>0&&e.x<W)
 if(trouble&&!S.resin)return '点甲虫投松脂，减速并杀伤一群敌人。'
 if(S.hp<100&&S.insects.length)return '蚁后受袭！回防，补兵。'
 if(S.insects.some(e=>!e.home))return S.post?'按 R 回防巢口，或把兵蚁派向来敌。':'兵蚁会自动迎敌。急行也能加快攻击。'
 if(!S.grown&&S.food>=5)return '点下方「兵蚁」花 5 份粮，添个守卫。'
 if(!S.grown)return '攒 5 份粮，准备孵兵蚁。'
 if(S.daily>1500&&S.day<=3)return S.post?'入夜前召回兵蚁。':'守住巢口，天亮会有新果实。'
 if(!S.built[8]&&!S.dig&&S.time<975)return '点左下方的菌圃开挖。它会自己长粮。'
 if(S.amb.includes(3))return '金种正在路上。急行能让搬运更快。'
 if(S.seeds<2)return S.army.length>=3?'点林地尽头的金种，派兵蚁出征。':'多孵些兵蚁，夺回林地两端的金种。'
 if(!S.built[9])return S.dig===9?'育儿室正在开挖，完工后能住下 26 只蚂蚁。':'挖育儿室，让蚁群住下更多成员。'
 if(!S.built[13])return S.dig===13?'甲房正在开挖，完工后兵蚁会披上护甲。':'挖甲房，给兵蚁添一层护甲。'
 if(S.up===0&&S.food>=15)return '点带 ↑ 的巢室，花粮升级。'
 return '点地面驻兵，或按 R 自动回防。'
}
function hud(){
 const {food,work,army,cap,egg,seeds,daily,day,time}=S,night=daily>=1890,burst=S.boost>960
 const count=work.length+army.length+egg.length
 rect(0,0,W,83,ink);rect(0,80,W,4,'#e7b75a')
 el(49,40,11,17,gold,'#d37721',2,.46);leaf(42,28,17,-2)
 txt('粮 '+food,74,42,27,gold,'Microsoft YaHei','left')
 txt('蚁群 '+count+'/'+cap,265,41,26)
 line(367,20,367,61,'#bda95e',2)
 seedPod(408,45,.83)
 txt('金种 '+seeds+'/2',512,41,27,gold)
 loz(622,41,70,40,S.hard?'#b7331c':mint,S.hard?'#ff9b79':ink,2,10)
 txt(S.hard?'险境':'普通',622,41,22,S.hard?white:ink)
 txt('守住三夜',729,41,26)
 txt(day>3?'天亮了':('第'+['','一','二','三'][day]+(night?'夜':'天')),877,41,28,night?mint:gold)
 bar(1033,42,202,11,daily/DAY,'#deb057','#476655')
 let sx=932+202*daily/DAY;el(sx,42,14,14,night?'#fff5c6':gold,ink,3)
 if(night)el(sx-4,37,10,10,ink)
 btn('speed',1208,40,86,51,fast+' 倍',fast>1?1:0,22)
 btn('help',1301,40,63,51,'？')
 btn('mute',1401,40,106,51,muted?'静音':'有声',0,22)
 btn('pause',1525,40,108,51,'暂停')
 let a=advice(),width=min(1050,54+27*a.length)
 loz(800,133,width,58,'#fff3cfef',ink,2.5,17);txt(a,800,134,26,ink)
 if(S.phase){
  let status=S.storm?'暴雨 · 地面减速':time>=DAY*3?'铁甲王已退':night?'距天亮 '+Math.ceil((DAY-daily)/60)+' 秒':'距入夜 '+Math.ceil((1890-daily)/60)+' 秒'
  if(S.insects.some(e=>!e.home))status='巢口告急'
  tag(119,130,status,white,status==='巢口告急'?blush:ink,20,202)
  tag(1473,129,S.resin?'松脂 '+Math.ceil(S.resin/60)+' 秒':'松脂就绪',gold,ink,21,184)
 }
 if(!S.phase){marker(547,243,'点这里采粮')}
 else for(let i=2;i<6;i++)if(S.fruit[i]){
  let q=S.focus===i;
  tag(N[i][0],275,(q?'采食中 ':'')+S.fruit[i],q?ink:white,q?mint:ink,21,q?122:67)
 }
 if(S.phase)for(let n of [6,7])if(!S.claimed[n]){
  let x=n===6?85:1515
  tag(x,255,S.amb[n]===2?'夺取中':S.amb[n]===3?'搬运中':'金种',ink,gold,22,122)
 }
 if(S.egg.length)tag(755,478,'孵化中 '+S.egg.length,ink,gold,21,146)
 else tag(800,480,'蚁后  '+S.hp,S.hp<60?white:gold,S.hp<60?blush:ink,22,149)
 for(let i=8;i<=13;i++)if(visible(i))ringPlant(i)
 if(!S.harvest)for(let i=0;i<2;i++){
  let x=i?1132:468
  el(x,555,107,54,'#52191877','#ac633e',2)
  txt(i?'育儿室':'菌圃',x,554,24,'#efc493')
 }
 if(S.phase&&S.daily>1610&&S.daily<2100&&S.day<=3||S.insects.some(e=>!e.home)){
  for(let i of [-1,1]){
   let warn=S.insects.some(e=>!e.home&&e.dir===i)
   if(!warn)continue
   tag(i===-1?103:1497,187,i===-1?'左侧来敌 →':'← 右侧来敌',white,'#b3301b',22,175)
  }
 }
 if(S.seeds&&S.flared)txt('已救援',800,685,22,gold,'Microsoft YaHei','center',4)
 if(S.seeds&&!S.flared){
  let boss=S.insects.find(e=>e.j===3)
  if(boss)glow(800,692,119,'#ffb32ee9')
  btn('rescue',800,688,190,55,'F  金种救援',boss?1:2,23)
 }
 let king=S.insects.find(e=>e.j===3)
 if(king){loz(800,197,433,44,ink,blush,2);txt('铁甲王',662,197,22,white);bar(847,197,272,14,clip(king.hp/king.full),blush)}
 rect(0,793,W,107,'#102c27');rect(0,790,W,4,'#e5b45e')
 function breed(id,x,title,n,cost,i,k){
  let h=reg(id,x,844,312,78),can=S.food>=cost&&count<cap;
  loz(x,h?840:845,307,78,h?'#4b6b40':can?'#264c36':'#19392e',h?white:can?gold:'#6b8563',2,13)
  creature(i,x-115,866,.59,1,S.t/8)
  txt(title+'  '+n,x-19,831,26,white)
  txt(k+'  孵化',x-18,863,20,mint)
  el(x+79,846,8,13,gold,null,0,.46)
  txt(cost,x+111,847,29,gold)
 }
 breed('worker',178,'工蚁',work.length,3,0,'Q')
 breed('guard',510,'兵蚁',army.length,price(),1,'W')
 btn('home',817,844,248,71,'R   回防',S.post?1:0,27)
 btn('boost',1093,844,262,71,burst?'急行中 '+Math.ceil((S.boost-960)/60)+' 秒':S.boost?'冷却 '+Math.ceil(S.boost/(S.built[12]===2?240:60))+' 秒':'E   急行',burst?1:S.boost?0:2,26)
 txt('点地面驻兵',1410,825,24);txt('点甲虫投松脂',1410,860,24,gold)
 if(!S.grown&&S.food>=5)marker(510,736,'孵兵蚁')
}
function menu(){
 let t=screenT; c.drawImage(I.march,0,0,W,H)
 let shade=c.createLinearGradient(0,0,885,0);shade.addColorStop(0,'#061d17b5');shade.addColorStop(.62,'#061d176b');shade.addColorStop(1,'#061d1700');rect(0,0,W,H,shade)
 for(let j=0;j<102;j++){
  let a=(j*138+t*(.24+j%5*.21))%1760,b=870-((j*133+t*(.24+j%4*.13))%902)
  c.globalAlpha=.46+.28*sin(.091*t+33*j)
  el(a+cos(j+.023*t)*16,b,1+j%4,1+j%4,'#ffe4a8')
 }
 c.globalAlpha=1
 for(let i=0;i<4;i++)star([1265,1160,1421,1012][i],[316,270,446,528][i],max(0,sin(t*.042+i*3.7))**9*18,white)
 txt('林  下  手  记     /     01',310,146,25,gold)
 line(78,146,151,146,gold,2);line(470,146,544,146,gold,2)
 push(326,280,-.054);txt('一寸王国',2,9,131,'#85331b','STXingkai');txt('一寸王国',0,0,131,white,'STXingkai');pop()
 txt('守住三夜，把两颗金种搬回家。',321,415,29,white)
 btn('play',316,534+sin(.04*t)*3,435,91,'带队入林   ›',1,37)
 btn('help',204,639,209,63,'玩法',0,25)
 btn('hard',432,639,209,63,'险境挑战',0,25)
 if(logged)btn('replay',316,726,433,62,'回看上一局   '+clockStr(logged.frames),0,25)
 btn('mute',1500,62,131,57,muted?'M  静音':'M  有声')
 txt('Enter  开始',311,816,21,'#dbcb9d')
}
function sheet(title,w,h){
 rect(0,0,W,H,'#06181590');loz(804,460,w,h,ink,gold,3,30);loz(800,445,w,h,white,'#cf9744',4,28)
 txt(title,800,519-h/2,48,ink,'KaiTi')
}
function overlay(){
 if(mode==='pause'){
  sheet('歇一歇',522,520)
  btn('back',800,355,377,69,'继续   P',1)
  btn('help',800,443,377,64,'玩法')
  btn('again',800,527,377,64,'本局重开')
  btn('menu',800,611,377,64,'回到林下')
 }else if(mode==='help'){
  sheet('林下手记',911,706)
  let notes=[['采 食','点草莓采粮。甜梨路远，每趟多一份粮。'],['筑 巢','点空房，三只工蚁开挖。再点房间升级。'],['繁 育','Q 添工蚁，W 添兵蚁。兵越多越贵。'],['远 征','点左右金种派兵。打赢后工蚁会搬回金种。'],['迎 敌','点地面驻兵。R 回防，兵蚁自动迎敌、养伤。'],['松 脂','点甲虫投松脂，减速并伤敌。八秒一次。'],['急 行','E 加快移动、挖掘和攻击。Tab 切换倍速。'],['救 援','有金种后，按 F 回血、定身。一局一次。']]
  notes.forEach(([k,v],i)=>{
   let y=242+i*56
   loz(486,y,122,42,ink);txt(k,486,y+1,23,white);txt(v,578,y,25,ink,'Microsoft YaHei','left')
  })
  btn('back',800,719,308,59,'知道了',1,26)
 }
}
function defeatTip(){
 // Only use facts still observable on the final tick, never mutate the replay.
 if(S.shots.some(s=>s.k===2&&S.t-s.t===s.d-1))return '喷酸虫能隔空伤到蚁后。点它投松脂，打断喷酸。'
 if(S.seeds&&!S.flared)return '金种还没用。敌军逼近时，点蚁后救援。'
 if(S.post&&S.army.length)return '兵蚁还在外面。天黑前按 R 召回守巢。'
 if(S.dig===9)return '育儿室还没挖完。趁白天开工，入夜前补兵。'
 if(!S.built[9]&&S.work.length+S.army.length+S.egg.length>=S.cap)return '巢里住满了。先挖育儿室，给兵蚁腾出地方。'
 if(!S.built[9])return '白天先凑齐四只兵蚁，再挖育儿室扩巢。'
 if(!S.built[13]&&S.dig!==13)return '在育儿室下方挖甲房，让兵蚁少受伤。'
 if(S.built[9]===1)return '把育儿室升级为疗养，兵蚁就能边打边回血。'
 if(S.insects.some(e=>e.j===3))return '铁甲王会扫伤一群兵蚁。投松脂，再开急行。'
 if(!S.army.length)return '兵蚁全倒下了。留些粮，交战时按 W 补兵。'
 return '把松脂留给扎堆的敌虫，再按 E 加快进攻。'
}
function ending(){
 let t=screenT,win=mode==='win'
 rect(0,0,W,H,'#0c191cd3')
 let r=min(1,t/22),x=800;
 push(x,430*(1-(1-r)**3))
 loz(0,0,825,547,white,gold,3,24)
 for(let i=0;i<8;i++){
  let a=(i*98+t*1.68)%740-370,y=-48+9*sin(a*.02);
  creature(i===1?2:0,a,y,i===1?1:.64,1,t/3)
  if(!(i%3))seedPod(a,y-62,.86)
 }
 txt(win?'金种归巢':'蚁后倒下了',0,-192,62,ink,'KaiTi')
 txt(win?'清晨，一寸土地上，冒出了两枚嫩芽。':defeatTip(),0,12,29,ink)
 txt('采回 '+S.harvest+' 份粮    ·    击退 '+S.kills+' 只    ·    金种 '+S.seeds+'/2',0,74,24,'#6f3d20')
 pop()
 if(r===1&&!replay){btn('again',590,581,258,66,'再来一局',1,25);btn('menu',905,581,262,66,'回到林下');btn('replay',800,653,244,45,'回看本局',0,21)}
 if(win)for(let d of [-1,1]){
  let p=clip((t-7)/48),x=800+d*540
  push(x,732,0,1,p+.001)
  glow(0,-133,177,'#eeee6885')
  path([[0,0],[d*51,-100,-27*d,-260]],'#98be54',10)
  for(let i=0;i<4;i++){
   let f=clip((t-28-5*i)/28),dir=(i%2===0?1:-1)*d
   if(f)leaf(10*d,-77-i*52,121*f,dir<0?3.62+sin(t*.05+i)*.1:-.49+cos(t*.04)*.17,i===3?'#f3ed75':'#9fdb49')
  }
  seedPod(0,0,2);pop()
 }
 if(win)for(let i=0;i<45;i++){
  let x=(i*85+sin(i+t*.04)*69+80)%W,y=(t*2.91+135*i)%H;
  if(x>375&&x<1225&&y>136&&y<718)continue
  leaf(x,y,15+i%16,t*.03+i,[gold,blush,mint][i%3])
 }
}
function draw(){
 buttons=[];
 if(mode==='menu'||mode==='help'&&previous==='menu')menu()
 else{
  push(S.strike*.3*sin(S.time*7),S.strike*.22*cos(S.time*5))
  environment();drawIndividuals();drawFx();pop();hud()
 }
 if(mode==='help'||mode==='pause'){buttons=[];overlay()}
 if(mode==='lose'||mode==='win'){buttons=[];ending()}
 if(replay){buttons=[];btn('leave',1394,197,322,57,replay.i>=logged.frames?'回放结束    ›    返回':'退出回放   '+clockStr(replay.i),1)}
 canvas.style.cursor=buttons.some(b=>abs(b.x-px)<b.w/2&&abs(b.y-py)<b.h/2)||mode==='play'?'pointer':'default'
}
