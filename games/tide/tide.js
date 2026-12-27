'use strict'
const film=new URLSearchParams(location.search).has("film")
const game=document.querySelector('#game'),g=game.getContext("2d",{alpha:false}),W=1600,H=900
const {sin,cos,PI,hypot,min,max,floor,round,abs,atan2}=Math,TAU=2*PI,cl=(v,a=0,b=1)=>min(b,max(a,v)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
const roll=n=>{n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296}
const WIDTH=7020,HEIGHT=5410,R=41
// Ruins descend on a switchback route. Hand-built cavities down the sides reward detours.
const rocks=[
 [-300,-300,7600,408],[-300,0,340,5600],[-300,5300,7600,250],[6990,0,340,5600],
 [0,1460,1220,610],[1190,1300,820,770],[1940,1610,1660,460],[3500,1410,685,660],
 [500,115,1320,146],[1380,60,510,485],[2360,1070,450,625],[2970,50,425,635],[4030,100,990,260],
 [5270,0,275,4280],[5180,1340,242,870],[4490,2070,920,330],
 [0,2010,380,370],[1510,2000,335,730],[3170,2010,905,435],[3520,3100,430,850],
 [2570,2560,300,780],[1950,3210,430,530],[3810,3650,1580,280],[1070,3460,2750,430],
 [0,2980,320,1040],[0,4310,1010,300],[1120,4810,380,590],[1660,3850,370,740],[2390,4940,620,480],[3070,3870,340,520],[3950,4680,260,810],[5180,4850,590,640],
 [5480,3780,520,510],[6530,4020,550,380],[6110,2940,990,320],[5460,2080,832,320],[6350,1140,730,320],[5490,300,520,195]]
const gates=[[4185,1650,995,86],[320,3630,750,86],[5270,4280,99,570]]
const glass=[[3970,2445,88,655],[1340,3890,85,920],[5545,3310,565,88],[6289,1700,701,93]]
const checkpoints=[[670,665],[4630,935],[712,2780],[4660,4520]]
const routes=[
 [[670,665],[1440,817],[2130,823],[2830,773],[3290,982],[3850,863],[4630,935]],
 [[4630,935],[4620,1670],[4380,1860],[4320,2590],[4070,2790],[3110,2760],[3030,2280],[2190,2230],[2040,3000],[1230,3090],[712,2780]],
 [[712,2780],[695,3350],[712,4070],[1190,4130],[1240,4690],[2200,4720],[2440,4330],[2840,4240],[2920,4650],[3710,4620],[3810,4220],[4530,4210],[4660,4520]],
 [[4660,4520],[5680,4550],[6230,4530],[6210,3630],[5810,3530],[5840,2710],[6520,2650],[6620,1930],[6610,1590],[5930,1570],[5930,815],[6340,700],[6370,210]]
]
const pearls=[[990,670],[1800,1040],[3020,1360],[3710,560],[5030,1050],[4170,2120],[4750,2980],[3710,2690],[2210,2510],[1280,2250],[545,3270],[440,4185],[1610,5000],[2160,4160],[2690,4520],[3740,4960],[4830,4900],[6690,4580],[5750,2500],[6760,715]]
const jelly=[[1670,744,162],[2760,697,260],[3580,1190,180],[4430,1960,155],[4250,2910,210],[3080,2870,246],[2230,2830,280],[1240,2810,160],[630,3150,240],[1065,4320,236],[2290,4720,230],[3610,4620,220],[4860,4250,216],[6270,3940,278],[5880,2780,260],[6470,2460,174],[5780,1030,230]]
const hunters=[[1900,4825],[2790,4550],[3920,4280],[6080,4370],[6440,2030]]
const vents=[[2530,3460,-1,890],[2770,4940,-1,1030],[3570,3890,1,1120],[6110,4210,0,750],[5650,1910,0,980]]
const treasures={4:'琥珀螺',9:'潮汐轮',16:'月光贝'}
function jet(v,i){let t=(s.t+91*i)%230
 let [x,y,d,l]=v
 return {x,y,d,l,warning:t>=87&&t<153,live:t>=153&&t<221,p:t}
}
const jobs=["循着鲸歌，找到第一座灯塔","唤醒沉城灯塔","解开困住幼鲸的声锁","带幼鲸游到海面"]
const S=()=>({x:670,y:665,vx:0,vy:0,face:1,ax:1,ay:0,stage:0,air:4800,hp:4,grab:0,bag:0,dash:0,cool:0,ping:0,lastPing:-200,shield:0,breaks:0,flash:0,freeze:0,hit:0,miss:0,frames:0,t:0,msg:'',ttl:0,path:0,route:[],fx:[],jells:jelly.map(()=>0),fangs:hunters.map(([x,y])=>({x,y,vx:0,vy:0,cool:0,stun:0})),whalex:4670,whaley:4540,tail:[],wake:0,assist:false,moved:false,sonar:false,help:0,seen:0,chain:0,combo:0,flare:0})
let s=S(),mode='menu',clock=0,elapsed=0,scene=0,cameraX=0,cameraY=0,cx=800,cy=450,seed=0,keys={},tap={},pointer=null,hover=[0,0],sound=true,ac,master,audioNoise
function startAudio(){
 if(!ac&&window.AudioContext){ac=new AudioContext();master=ac.createGain();master.gain.value=.83;master.connect(ac.destination)
 audioNoise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=audioNoise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=roll(171213+i)*2-1}
 if(ac?.state==='suspended')ac.resume()
}
function soundFX(type){
 if(!sound||!ac)return
 function voice(f,e,v,d,wait=0,b='sine',atk=.01){
  let t=ac.currentTime+wait,x=ac.createGain(),n=b==='noise'?ac.createBufferSource():ac.createOscillator(),y
  if(b==='noise'){n.buffer=audioNoise;n.loop=true;y=ac.createBiquadFilter();y.type='lowpass';n.connect(y);y.connect(x)}
  else{n.type=b;y=n;n.connect(x)}
  y.frequency.setValueAtTime(f,t);y.frequency.exponentialRampToValueAtTime(e,t+d)
  x.gain.setValueAtTime(.0001,t);x.gain.exponentialRampToValueAtTime(v,t+atk);x.gain.exponentialRampToValueAtTime(.0001,t+d)
  x.connect(master);n.start(t);n.stop(t+d+.02)
 }
 if(type==='start'||type==='whale'){
  for(let i=0;i<3;i++){voice(134+i*2,263+i*2,.12,2.1,i*.024,'sine',.58);voice(256+i*2,129+i*2,.075,2.45,.86+i*.024,'sine',.47)}
  voice(330,610,.16,1.7,0,'noise',.41)
 }else if(type==='sonar'){
  for(let i=0;i<4;i++)voice(952,854,.16/(1+i),1.12,.19*i)
  voice(115,38,.26,1.18);voice(3300,461,.11,.465,0,'noise')
 }else if(type==='crack'||type==='damage'){
  voice(138,39,.43,1.03);voice(1463,65,.87,.79,0,'noise');voice(82,38,.106,.54,.04,'triangle')
  if(type==='crack')for(let i=0;i<8;i++)voice(1000+roll(i)*980,452,.055,.34,.032*i)
 }else if(type==='dash'){voice(380,1896,.51,.425,0,'noise',.098);voice(155,48,.23,.56)}
 else if(type==='loot'){voice(477,951,.138,.22);voice(800,1340,.1,.37,.053);voice(1800,669,.07,.225,0,'noise')}
 else if(type==='lamp'){voice(615,80,.71,2.4,0,'noise');voice(87,53,.52,2.8,0,'sine',.3);for(let i=0;i<3;i++)voice(1270,931,.084,1,.145*i)}
 else if(type==='steam'){voice(975,3700,.26,.76,0,'noise',.19);voice(183,56,.13,.85);voice(700,160,.4,1.16,0,'noise',.22)}
 else if(type==='beep')voice(310,235,.17,.265)
 else {voice(95,61,.15,.25);voice(2510,310,.14,.14,0,'noise')}
}
function hint(str,n=168){s.ttl=n;s.msg=str}
function burst(x,y,c,n=15,v=6){
 for(let i=0;i<n;i++){
  let a=roll(seed++)*TAU,k=v*(.28+roll(seed++)*.91)
  s.fx.push({x,y,c,vx:k*cos(a),vy:k*sin(a),life:30+floor(31*roll(seed++)),r:2+roll(seed++)*5})
 }
}
function here(x,y,r){return hypot(s.x-x,s.y-y)<r}
function nearRect(x,y,b){return hypot(x-cl(x,b[0],b[0]+b[2]),y-cl(y,b[1],b[1]+b[3]))}
function hitbox(b,l){
 let [x,y,w,h]=b,dx=s.x-cl(s.x,x,x+w),dy=s.y-cl(s.y,y,y+h),d=hypot(dx,dy)
 if(d>=R||!d)return
 if(l!=null&&s.dash>0){s.breaks|=1<<l;for(let j=0;j<7;j++)burst(x+w*roll(j+6),y+h*roll(j+15),'#ffb480',16,11);s.flash=18;s.hit=5;s.cool=26;s.air=min(4800,s.air+460);soundFX('crack');return}
 let k=R/d-1;s.x+=dx*k;s.y+=dy*k
 if(dx*s.vx<0)s.vx=0;if(dy*s.vy<0)s.vy=0
}
function hurt(x,y){
 if(s.shield||s.dash)return
 s.hp--;s.shield=s.bag&65536?164:101;s.hit=18;s.vx=cl((s.x-x)*.085,-6,6);s.vy=cl((s.y-y)*.085,-6,6);burst(s.x,s.y,'#ff7448',29);soundFX('damage')
}
function restore(){
 let [x,y]=checkpoints[s.stage];s.x=x;s.y=y;s.air=4800;s.hp=4;s.shield=96;s.vx=s.vy=s.dash=s.cool=s.ping=0;s.fx=[];s.tail=[];s.whalex=x;s.whaley=y+95;s.flash=28;s.miss++
 cameraX=x;cameraY=y;hint('救援舱已接回你，继续出发。');mode='play'
}
function getJ(i){
 const [x,y,r]=jelly[i],t=s.t+i*83
 return {x:x+76*sin(t*.021),y:y+r*sin(t*.016)}
}
function ping(){
 s.ping=s.stage>=2?116:136;s.lastPing=s.t;s.sonar=true
 for(let i=0;i<jelly.length;i++)if(dist(s,getJ(i))<(s.stage===0?489:401))s.jells[i]=143
 if(s.stage>=2)for(let f of s.fangs)if(dist(s,f)<465){f.stun=131;f.vx=f.vy=0}
 soundFX('sonar')
}
function damageCheck(){
 for(let i=0;i<vents.length;i++){
  let {x,y,d,l,live,p}=jet(vents[i],i),h=d?(s.y-y)*d:s.x-x,w=d?s.x-x:s.y-y
  if(abs(w)<760&&p===153&&h>=-280&&h<l+280)soundFX('steam')
  if(live&&abs(w)<51&&h>=0&&h<=l)hurt(x,y)
 }
 for(let i=0;i<jelly.length;i++){
  let p=getJ(i);if(s.jells[i])s.jells[i]--;else if(dist(s,p)<93)hurt(p.x,p.y)
 }
 for(let [i,f] of s.fangs.entries()){
  if(f.stun){f.stun--;continue}
  let d=max(1,dist(f,s)),[x,y]=hunters[i]
  if(f.cool)f.cool--
  if(!f.cool&&d<450&&s.stage>=2){f.cool=139;f.vx=(s.x-f.x)*8.6/d;f.vy=(s.y-f.y)*8.6/d;soundFX('beep')}
  if(f.cool>109)continue
  if(f.cool>73){f.x+=f.vx;f.y+=f.vy}
  else{f.x+=(x+80*sin(s.t*.016)-f.x)*.019;f.y+=(y+51*sin(s.t*.014)-f.y)*.024}
  if(d<90)hurt(f.x,f.y)
 }
}
function tick(){
 const m=s.stage
 s.frames++
 if(s.freeze){s.freeze--;if(s.freeze===1)soundFX('whale');return}
 if(s.hit>13){s.hit--;return}
 s.t++
 if(s.ttl)s.ttl--
 for(let k of ['ping','shield','cool','hit','flash','chain','flare'])if(s[k])s[k]--
 let dx=Number(keys.KeyD||keys.ArrowRight||0)-Number(keys.KeyA||keys.ArrowLeft||0)
 let dy=Number(keys.KeyS||keys.ArrowDown||0)-Number(keys.KeyW||keys.ArrowUp||0)
 if(pointer&&!dx&&!dy){dx=pointer[0]-s.x+round(cl(cameraX-800,-30,5450));dy=pointer[1]-s.y+round(cl(cameraY-450,0,4520));if(hypot(dx,dy)<25)dx=dy=0}
 let len=hypot(dx,dy)
 if(len>0){dx/=len;dy/=len;s.moved=true;s.ax=dx;s.ay=dy;if(abs(dx)>.1)s.face=dx>0?1:-1}
 if(!s.ping&&(keys.Space||tap.Space))ping()
 if(m&&!(s.dash||s.cool)&&(keys.ShiftLeft||keys.ShiftRight||keys.KeyX||tap.ShiftLeft||tap.KeyX)){
  s.dash=21;s.cool=(s.bag&512)?62:84;s.vx=s.ax*14;s.vy=s.ay*14;burst(s.x,s.y,'#68effa',27,7);soundFX('dash')
 }
 if(!s.dash){
  let p=m===3?5.15:3.95
  s.vx+=(dx*p-s.vx)*(dx?.135:.18);s.vy+=(dy*p-s.vy)*(dy?.135:.18)
  if(m===3&&s.x>5550&&s.y>300){s.vy+=.21;s.vx+=.125*sin(s.t*.029)}
 }
 s.x+=s.vx;s.y+=s.vy
 for(let b of rocks)hitbox(b)
 for(let i=m;i<3;i++)hitbox(gates[i])
 for(let i=0;i<4;i++)if(!(s.breaks&(1<<i)))hitbox(glass[i],i)
 if(s.dash){if(!--s.dash){s.vx*=.31;s.vy*=.31}}
 if(s.moved||s.sonar)s.air-=(m===3?1.56:1)*((s.bag&16)?.73:1)
 if(s.air<900&&s.t%72===0)soundFX('beep')
 damageCheck()
 for(let [i,[x,y]] of pearls.entries())if(!(s.bag&(1<<i))&&here(x,y,99)){
   s.bag|=1<<i;s.grab++;s.hp=min(4,s.hp+1);s.air=min(4800,s.air+780);s.flare=45
   burst(x,y,'#ffdf87',41);soundFX('loot')
   if(treasures[i])hint('秘藏 · '+treasures[i]+'    '+({4:'氧气消耗降低',9:'冲刺充能加快',16:'船体受损后的保护更久'})[i],207)
   else if(s.grab===1)hint('海珠能修复船体，补充 13 秒氧气。',142)
 }
 if(!s.hp||s.air<=0){mode='lost';scene=0;soundFX('damage');return}
 const [xx,yy]=routes[m].at(-1)
 if(m===3){
  s.tail.push([s.x,s.y]);if(s.tail.length>51)s.tail.shift()
  let [x,y]=s.tail[0];s.whalex+=.072*(x-s.whalex);s.whaley+=.072*(y-s.whaley)
  if(s.x>6000&&s.y<339){mode='end';scene=0;soundFX('whale');saveTape();return}
 }else if(here(xx,yy,206)&&s.t-s.lastPing<=42){
  s.stage++;s.air=4800;s.hp=4;s.flash=24;s.shield=135;s.freeze=59;s.vx=s.vy=0;s.cool=s.dash=0;soundFX('lamp');burst(xx,yy,'#fff9cc',71,10)
  hint(['推进器接通   ·   移动时按 Shift 冲刺','强声呐接通   ·   空格震晕猎手','幼鲸跟上了！逆流冲向海面。'][m],225)
 }
 if(s.x>1240&&!(s.seen&1)&&m===0){s.seen|=1;hint('按空格让水母休眠，靠近时再穿过。',211)}
 if(m===1&&s.y>1940&&!(s.seen&2)){s.seen|=2;hint('橙色晶壁挡路？按住方向和 Shift 撞碎它。',226)}
 if(m===2&&s.y>3630&&!(s.seen&4)){s.seen|=4;hint('猎手发红时会扑过来，按空格震晕它。',236)}
 s.fx=s.fx.filter(a=>{a.vx*=.95;a.vy=a.vy*.95-.059;a.x+=a.vx;a.y+=a.vy;return --a.life>0})
 cameraX+=(s.x+105*s.ax-cameraX)*.065;cameraY+=(s.y+80*s.ay-cameraY)*.075
}

const aqua='#85fff3',milk='#fff8d8',gold='#ffdb75',navy='#06172a',scarlet='#ff775e'
let G=g
const start=(x=0,y=0,a=0,k=1,l=k)=>{G.save();G.translate(x,y);G.rotate(a);G.scale(k,l)},fin=()=>G.restore()
const rect=(x,y,w,h,c,r=0)=>{G.fillStyle=c;if(r){G.beginPath();G.roundRect(x,y,w,h,r);G.fill()}else G.fillRect(x,y,w,h)}
function oval(x,y,w,h,c,b,r=1,a=0){
 G.beginPath();G.ellipse(x,y,max(.01,w),max(.01,h),a,0,TAU)
 if(c){G.fillStyle=c;G.fill()}if(b){G.strokeStyle=b;G.lineWidth=r;G.stroke()}
}
const orb=(x,y,w,c,b,r=1)=>oval(x,y,w,w,c,b,r)
function path(arr,c,b,r=1){
 G.beginPath();G.moveTo(arr[0],arr[1]);for(let i=2;i<arr.length;){if(Array.isArray(arr[i])){let p=arr[i++];if(p.length===6)G.bezierCurveTo(...p);else G.quadraticCurveTo(...p)}
 else{G.lineTo(arr[i++],arr[i++])}}
 if(c){G.fillStyle=c;G.fill()}if(b){G.lineCap='round';G.lineJoin='round';G.strokeStyle=b;G.lineWidth=r;G.stroke()}
}
function gradient(x,y,l,h,...c){let f=G.createLinearGradient(x,y,l,h);c.forEach((q,i)=>f.addColorStop(i/(c.length-1),q));return f}
function glow(x,y,r,c,p=1){
 let f=G.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');G.save();G.globalAlpha*=p;G.globalCompositeOperation='lighter';rect(x-r,y-r,2*r,2*r,f);G.restore()
}
function text(str,x,y,size=24,c=milk,align='center',family='Microsoft YaHei',weight=700){
 G.font=weight+' '+size+'px "'+family+'","Microsoft YaHei",sans-serif';G.textAlign=align;G.textBaseline='middle';G.fillStyle=c;G.fillText(str,x,y)
}
function light(x,y,k=1,c=milk,a=0){start(x,y,a,k);path([0,-18,3,-3,13,0,3,3,0,18,-3,3,-13,0,-3,-3],c);fin()}
function sub(x,y,dir,tilt,k,t,ray){
 start(x,y,tilt*dir,dir*k,k)
 if(ray){
  start(49,7,0.06);path([0,-3,480,-102,480,99,0,4],gradient(0,0,477,0,'#ffffac8f','#fff79c24','#ffdd7600'))
  glow(24,0,89,'#ffeb87',.27);fin()
 }
 // Folded brass skids, copper shell, bell glass and inspection lamp
 path([-28,19,-29,33,25,33,33,29],null,navy,6);path([15,23,16,31],null,navy,5)
 path([-47,2,-59,-25,-43,-23,-25,-10,-27,14,-55,22],scarlet,navy,4)
 rect(-60,-5,21,12,navy,3)
 const spin=cos(t*.39)
 for(let i of [-1,1])oval(-63,i*9*spin,3,3+10*abs(spin),'#f9b652',navy,1,i*.23)
 rect(-31,-29,34,18,navy,4);rect(-28,-27,26,12,'#fc7237',2)
 path([-16,-28,-16,-41,-5,-41],null,navy,7);rect(-6,-46,6,10,'#ffc745',2)
 orb(-27,-33,4,'#f95535',navy,1.5);glow(-27,-33,17,'#ff5123',.58+.32*sin(t*.117))
 oval(-3,1,51,29,gradient(0,-28,0,32,'#fff2a3','#ffb727','#e84b19','#8e3021'),navy,4)
 path([-49,7,[-30,35,25,36,41,13],[8,22,-32,18,-49,7]],'#f3d191')
 path([-47,-9,[-36,-22,-10,-23]],null,'#fff1b2',3)
 for(let j=-1;j<2;j++)rect(-31+j*7,-5,4,14,'#72321e',2)
 orb(17,-3,24,navy);orb(17,-3,21,'#fff39b')
 orb(17,-3,17.7,gradient(8,-20,26,12,'#74fff1','#16789a','#00264e'),navy,3)
 oval(12,-11,8,3.5,'#bcffff',null,1,-.5);orb(24,4,2,aqua)
 rect(42,2,13,14,navy,3);rect(50,4,5,10,'#ffef91',2);glow(53,9,18,'#ffff7d',.44)
 for(let j=0;j<8;j++)orb(17+20*cos(j*.785),-3+20*sin(j*.785),1.53,'#be7113')
 fin()
}
function whale(x,y,d,k,t,a=0){
 start(x,y,a,k*d,k)
 let z=13*sin(t*.04)
 path([-107,-9,[-160,-21,-180,z,-220,z-28],[-222,z-17,-216,z-5,-201,z+1],[-217,z+6,-222,z+18,-232,z+21],[-204,z+31,-188,z+3,-151,z+6],-70,17],gradient(0,-19,0,20,'#53a9cb','#215589','#8effed'))
 path([-116,-16,[-95,-41,-108,-57,-68,-31],[-33,-51,83,-69,117,-24],[139,-5,105,40,58,44],[-6,51,-70,23,-152,0]],gradient(0,-55,9,48,'#c9faff','#4394bf','#266894','#91ded7'))
 path([120,-4,[74,9,3,35,-109,9],[-43,34,67,66,100,26],[112,16,118,5,120,-4]],'#dbffeb')
 for(let i=0;i<6;i++)path([-60+i*14,20,[44+i*2,48-i*4,95+i*3,21-i*4]],null,'#7fc9c6',1.6)
 start(10,12,-.18*sin(t*.042));path([9,1,[-12,39,-66,65,-91,56],[-65,46,-54,8,-37,-6]],gradient(-30,2,-28,54,'#2d729d','#7ff9ed'));fin()
 for(let i=0;i<38;i++){let u=roll(i+84);orb(-101+183*u,-14-12*sin(u*PI)+18*roll(i+123),.9+roll(i+839)*2.8,'#adffed')}
 orb(71,-8,8,'#061b37','#9afef0',2);orb(73,-11,2.6,milk);glow(69,-12,33,aqua,.25)
 fin()
}
function medusa(x,y,k,t,asleep=false){
 let swell=sin(t*.081),pink=asleep?aqua:'#ff7bba',pale=asleep?'#caffef':'#ffd5e4'
 start(x,y,0,k*(1+.081*swell),k*(1-.071*swell));glow(0,-17,126,pink,.38)
 for(let i=-4;i<=4;i++){
  let ox=i*10,l=59+33*cos(i*3.24),wx=17*sin(t*.055+i),tint=i%2?pink:pale
  path([ox,3,[ox-18,18,ox+23,31,ox+wx,l*.61],[ox+wx*2,l*.84,ox-wx,l,ox+13,l+12]],null,tint,i%2?1.5:3)
  orb(ox+13,l+12,i%2?2.1:3.5,pale)
 }
 oval(0,6,60,18,pink+'aa',pale,2)
 path([-60,6,[-55,-77,51,-81,60,6],[35,19,-32,25,-60,6]],gradient(0,-58,0,9,pale,pink+'cb',pink+'44'),pale,2)
 for(let i=-2;i<=2;i++)path([0,-54,[i*24,-34,i*20,-15,i*17,11]],null,pale+'aa',1.7)
 for(let i=0;i<12;i++)orb(55*cos(i*PI/11),5+10*sin(i*PI/11),3.6,pale)
 glow(0,-3,46,pale,.83)
 if(asleep){orb(0,-9,24,'#062343c9');text('眠',0,-9,23,aqua)}
 fin()
}
function fish(x,y,k,t,c){
 start(x,y,.09*sin(t*.07),k,k)
 let s=2*sin(t*.17)
 path([-11,0,-22,-6+s,-21,7+s],c);path([-11,0,[1,-11,13,0],[3,9,-11,0]],c);fin()
}
function predator(f,t){
 const stunned=f.stun>0,l=stunned?aqua:scarlet,warn=f.cool>109
 if(!stunned&&warn)path([f.x,f.y,f.x+f.vx*37,f.y+f.vy*37],null,'#ff795982',11)
 start(f.x,f.y,.08*sin(t*.04),(f.cool>73?f.vx:s.x-f.x)>0?1:-1,1)
 glow(16,3,170,l,warn?.73:.19)
 path([-45,-6,-114,-34,-104,0,-107,28,-46,6],navy,l,1.7)
 path([-76,0,[-63,-45,-8,-55,22,-39],60,-46,39,-24,24,-7,-11,0,58,13,[42,68,-44,36,-76,0]],gradient(0,-46,0,36,'#993660','#080f25','#5c183f'),l,3)
 for(let j=0;j<7;j++){let u=5+j*7;path([u,-5-j*2,u+5,-7-j*2,u-2,4-j*1.2],milk);path([u,6+j*1.25,u+6,7+j*1.25,u,1+j*.93],milk)}
 path([-26,-37,[-12,-111,65,-87,76,-39]],null,l,3)
 orb(76,-39,10,l);glow(76,-39,46,l,.81);orb(-10,-20,12,navy,l,2);orb(-7,-19,5,l);if(stunned)text("眠",7,-74,22,aqua)
 fin()
}
const visible=(x,y,m=160)=>x+m>cx&&x-m<cx+1600&&y+m>cy&&y-m<cy+900
let tiles=new Map()
function cliff(b,n){
 let [x,y,w,h]=b
 if(x+w<cx-130||x>cx+1730||y+h<cy-150||y>cy+1050)return
 if(!tiles.has(n)){
 let v=document.createElement("canvas");v.width=w+60;v.height=h+180;G=v.getContext('2d');G.translate(30,144)
 let ink='#051526',c=['#18656b','#204479','#542e62'][y<1600?0:y<3550?1:2],i=n*22312
 let rand=()=>roll(++i)
 let p=[0,36,25,8]
 for(let j=45;j<w-30;j+=64)p.push(j,rand()*30-13)
 p.push(w-18,11,w+5,38)
 for(let j=65;j<h-46;j+=56)p.push(w+rand()*28-16,j)
 p.push(w,h-28,w-25,h+3)
 for(let j=w-41;j>24;j-=85)p.push(j,h+rand()*31-19)
 p.push(22,h-1,0,h-36)
 for(let j=h-53;j>40;j-=56)p.push(rand()*22-10,j)
 p.push(p[0],p[1])
 path(p,gradient(0,0,0,min(h,250),c,ink,'#030d1c'),c,5)
 G.save();G.clip()
 for(let j=0;j<w;j+=21+rand()*40){
  let r=rand()*96
  path([j,0,j+68,0,j+54,r+31,j+8,r],rand()>.54?'#14345145':'#00002133')
  if(j%3>1)path([j,h,j+28,h,j+24,h-44,j+11,h-75],'#4777b522')
 }
 for(let j=0;j<w;j+=76){
  let a=j+43*rand(),v=h-rand()*69
  path([j,h,j+73,h,a+6,v-43,a-8,v],c+'77')
  path([j,h,j+28,h,a+12,v],c+'44')
 }
 for(let j=0;j<h;j+=82){
  for(let dir of [1,-1]){
   let xx=dir===1?0:w
   path([xx,j,xx+dir*63,j+42,xx+dir*27,j+94,xx,j+154],c+'40')
   path([xx,j,xx+dir*21,j+12,xx,j+62],c+'69')
  }
 }
 for(let j=0;j<w*h/460;j++)orb(rand()*w,rand()*h,rand()*3,'#adddff13')
 G.restore()
 for(let j=12;j<w-14;j+=rand()*84+22){
  let color=rand()<.2?(y>3400?'#f68383':'#ffc877'):c
  for(let k=0;k<5;k++){
   let e=rand()*64+(y<1600?36:9),a=j+rand()*40-22
   path([j,7,[a-20,-e*.76,a,-e],[a+8,-e*.6,j+8,5]],color)
   if(rand()>.71)orb(a,-e,rand()*4+2,'#a3f8dc')
  }
 }
 if(h<3000){
 for(let j=24;j<w-36;j+=rand()*135+85){
  let sz=.42+rand()*.83
  start(j,h-4,0,sz,sz)
  let e=27+rand()*28
  path([-33,-16,-17,21,-9,e,7,14,23,-4,36,-26],ink)
  path([-10,1,-9,e,7,14],c+'75')
  if(rand()<.54){
   let c0=y<2400?'#64e6e7':'#ff82ba'
   for(let z=0;z<4;z++){
    let j=-14+z*6,k=rand()*43+33
    path([j,-6,[j-3,k*.51,j,-7+k]],null,c,2)
    orb(j,k-7,3,c0);glow(j,k-7,14,c0,.43)
   }
  }
  fin()
 }
}
 G=g;tiles.set(n,v)
 }
 G.drawImage(tiles.get(n),x-30,y-144)
}
function barrier(b,type){
 let [x,y,w,h]=b
 if(x+w<cx-50||x>cx+1650||y+h<cy-50||y>cy+950)return
 let tall=w<h,L=max(w,h),B=min(w,h)
 start(x+tall*w,y,tall?PI/2:0)
 if(type){
  rect(0,0,L,B,'#d654387e')
  for(let j=0;j<L;j+=52){let p=roll(j*19+73)*29
   path([j,0,j+32,-8,j+55,16,j+43,B,j+9,B+2,j-6,53],gradient(0,0,0,B,'#ffddb2','#fe814b','#8f372e'),'#fec686',2)
   path([j+32,-6,j+12,24+p,j+29,38+p,j+9,B],null,milk,2)
  }
 }else{
  rect(0,0,L,B,'#05132c')
  for(let j=0;j<L;j+=58){
   rect(j+3,3,51,B-8,'#17516d',7)
   path([j+11,B/2,j+28,17,j+45,B/2,j+28,B-17,j+11,B/2],navy,gold,2)
  }
 }
 fin()
}
const laps=['浅海','沉城','黑渊','回流井']
let art={}
function bg(t,f,par=0,py=0){
 let u=cl((f-1530)/775),v=cl((f-3360)/825)
 const layer=(im,z)=>{if(z>.001){G.globalAlpha=z;G.drawImage(art[im],-80-par,-53-py,1760,1006);G.globalAlpha=1}}
 if(f===-1)layer("dawn",1)
 else{if(u<1)layer("lagoon",1);if(v<1)layer("temple",u);layer("trench",v)}
 rect(0,0,W,H,'#06162d24')
 for(let i=0;i<9;i++){
  let x=168*i+83*cos(.003*t+i*16)-par
  path([x+85,0,x+134+42*cos(i),0,x-244,860,x-388,860],gradient(x,0,x-350,810,'#b6fff71a','#92fdff00'))
 }
 for(let j=0;j<4;j++)for(let i=0;i<12;i++){
  let n=j*12+i,x=((t*.76+2100+roll(93*n)*215+j*617-par*3)%2100)-140
  fish(x,160+179*j+roll(n+11)*108+23*sin(t*.023+n)-py*1.3,1+roll(n+74)*.91,t+i,'#02193647')
 }
 for(let i=1;i<178;i++){
 let z=roll(i+245),x=(roll(i)*1800+3185+14*cos(.012*t+i)-par*(1+z*9))%1800-80,y=(((roll(i+351)*960-t*(.21+z*.56)-py*(2+z*7))%960)+960)%960-20
 orb(x,y,z*2.89,z>.79?'#edffffaa':'#ccfff869')
 }
}

const fields=[]
function bearing(){
 let n=s.stage,[x,y]=routes[n].at(-1)
 let grid=60,w=118,h=91,U=w*h,index=(x,y)=>cl(round(x/grid),0,w-1)+cl(round(y/grid),0,h-1)*w
 if(!fields[n]){
  let cost=new Int32Array(U).fill(1e5),next=new Int32Array(U).fill(-1)
  let walls=[...rocks,...gates.slice(n)]
  let q=[index(x,y)];cost[q[0]]=0
  for(let i=0;i<U;i++){
   if(walls.some(b=>nearRect(i%w*grid,floor(i/w)*grid,b)<86))cost[i]=-1
  }
  for(let i=0;i<q.length;i++){
   let k=q[i]
   for(let j of [1,-1,w,-w,w+1,w-1,-w-1,1-w]){
    let p=k+j,v=cost[k]+(abs(j)==1||abs(j)==w?10:14)
    if(cost[p]>v){cost[p]=v;next[p]=k;q.push(p)}
   }
  }
  fields[n]={cost,next}
 }
 let {cost,next}=fields[n],m=index(s.x,s.y)
 if(next[m]<0){
  let minD=Infinity
  for(let j=-3;j<=3;j++)for(let u=-3;u<=3;u++){
   let p=index(s.x+j*grid,s.y+u*grid),d=(u*u+j*j)+cost[p]*.029
   if(next[p]>=0&&d<minD){minD=d;m=p}
  }
 }
 let a=[]
 while(m>=0&&a.length<40){a.push([m%w*grid,floor(m/w)*grid]);m=next[m]}
 if(a.length<40)a.push([x,y])
 return a
}
function tower(x,y,status,id){
 let t=s.t,a=t*.024,c=status?aqua:gold
 if(id===2&&!status)whale(x,y+18*sin(a),-1,.91,t)
 if(id!==2){
  start(x,y)
  path([-48,97,-19,52,19,52,48,97,68,260,0,331,-68,260],gradient(-50,0,50,0,'#162644','#4f6981','#172640'))
  for(let j=0;j<5;j++){
   rect(-42-j*4,104+36*j,84+8*j,10,'#081a35')
   orb(0,121+36*j,4,c)
  }
  path([-42,42,[-109,-20,-64,-74,-32,-102],[-61,-48,-45,-8,-42,42]],'#2a4765',c,3)
  path([42,42,[109,-20,64,-74,32,-102],[61,-48,45,-8,42,42]],'#2a4765',c,3)
  path([-61,261,0,308,61,261,0,341],navy,c,3);orb(0,333,7,c)
  for(let i=0;i<5;i++)orb(6*sin(t*.036+3*i),353+i*21,3,c)
  rect(-54,59,108,14,navy);rect(-43,67,86,4,c)
  path([-47,31,-28,43,27,43,48,31,27,59,-27,59],navy,c,3)
  orb(0,0,28,milk);fin()
 }
 if(status&&id===2)return
 start(x,y)
 let r=id===2?171:87
 glow(0,0,r+93,c,.5)
 orb(0,0,r+5*sin(a),null,c,2)
 orb(0,0,r+26,null,c+'88',1)
 for(let i=0;i<8;i++){let angle=i*PI/4+a*.3;light((r+26)*cos(angle),(r+26)*sin(angle),.76,c,angle)}
 if(id!==2){light(0,-3,3.2,milk,a*.4);glow(0,0,90,c,.9)}
 fin()
}
function label(x,y,str,c=milk,size=22){
 let w=str.length*size+28
 start(x,y);rect(-w/2,-size*.88,w,size*1.76,'#061329e5',22);text(str,0,1,size,c);fin()
}
function steam(v,i){
 const {x,y,p,d,l,live,warning}=jet(v,i)
 if(abs(x-cx-800)>2010||abs(y-cy-450)>1610)return
 start(x,y,d*PI/2)
 const c=live?scarlet:warning?gold:'#6a94be'
 rect(-34,-61,59,122,navy,18)
 for(let j=0;j<3;j++)rect(26+j*7,-45+j*3,6,90-6*j,c,2)
 if(warning||live){
  G.globalAlpha=live?.4:.1+.12*sin(s.t*.34)
  rect(36,-46,l-36,92,gradient(0,-45,0,45,c+'00',c,c+'00'))
  G.globalAlpha=1
  for(let j of [-1,1]){
   G.setLineDash(warning?[22,14]:[]);G.lineDashOffset=-s.t*1.4
   path([32,45*j,l,45*j],null,c,2.2)
   G.setLineDash([])
  }
 }
 let e=live?1:warning?.4:.16
 for(let j=0;j<(live?78:18);j++){
  let a=(roll(j+9)+s.t*.017)%1,x=52+l*a*e,y=26*sin(j*8+s.t*.064)
  G.globalAlpha=1-a
  if(live)oval(x,y,21+17*a,7+a*9,j%3?'#ff835c':'#ffeed7')
  else orb(x,y,2+a*9,null,c,2)
 }
 G.globalAlpha=1;glow(53,0,118,c,.72);fin()
}
function drawWorld(){
 let X=cl(cameraX-800,-30,5450),Y=cl(cameraY-450,0,4520),u=s.t,t=s.t+60-s.freeze
 cx=round(X+s.hit*sin(clock*2.5)*.6);cy=round(Y+s.hit*cos(clock*1.6)*.44)
 bg(t,s.y,(X-2500)*.026,(Y-2300)*.019)
 if(s.stage===3&&s.y<1440){G.globalAlpha=cl(1-s.y/1440);G.drawImage(art.dawn,0,0,W,H);G.globalAlpha=1}
 start(-cx,-cy)
 if(s.x>5050){
  for(let i=0;i<98;i++){
   let x=5520+roll(i+22)*1440,y=cy-104+(roll(i+17)*1100+u*(3+roll(i+250)*3))%1100
   path([x,y,x+2,y+32+55*roll(i+569)],null,'#a9e2ff44',1.56)
  }
 }
 for(let i=1;i<=3;i++)if(visible(...checkpoints[i],400))tower(...checkpoints[i],i<=s.stage,i-1)
 if(s.stage===3&&s.y<1000){glow(6380,230,580,milk,.75);label(6370,224,'海 面',gold,28)}
 rocks.forEach(cliff);vents.forEach(steam)
 for(let i=s.stage;i<3;i++)barrier(gates[i],false)
 for(let i=0;i<glass.length;i++)if(!(s.breaks&(1<<i)))barrier(glass[i],true)
 for(let i=0;i<jelly.length;i++){let {x,y}=getJ(i);if(visible(x,y))medusa(x,y,.89+.13*sin(i),s.jells[i]?41:t+i*32,!!s.jells[i])}
 for(let f of s.fangs)if(visible(f.x,f.y))predator(f,t)
 for(let [i,[x,y]] of pearls.entries())if(!(s.bag&(1<<i))&&visible(x,y)){
  let a=.033*t+i
  y+=6*sin(a)
  if(treasures[i]){label(x,y-64,treasures[i],gold,21);orb(x,y,35,null,gold,2);for(let j=0;j<3;j++)light(x+35*cos(a+TAU*j/3),y+35*sin(a+TAU*j/3),.48,gold)}
  glow(x,y,77,'#ffaf23',.51);orb(x,y,17,gold,'#f8f9ce',3)
  orb(x-5,y-5,7,milk);orb(x,y,24+2*sin(a),null,gold,1.7);light(x+13,y-12,.65+.35*cos(a*2))
 }
 if(s.stage===3){
  let dx=s.whalex-s.x,dy=s.whaley-s.y
  whale(s.whalex+38,s.whaley+44+7*sin(u*.047),dx>0?-1:1,.61,t,cl(-dy/201,-.67,.67)*(dx>0?-1:1))
 }
 fin()
 let px=s.x-cx,py=s.y-cy
 let d=cl((s.y-3210)/740)
 const glowRange=s.t-s.lastPing>80?0:(80-(s.t-s.lastPing))*3
 let haze=G.createRadialGradient(px,py,101,px,py,770+glowRange-d*135)
 haze.addColorStop(0,'#01091800');haze.addColorStop(.56,'rgba(0,9,31,'+(.035+.21*d)+')');haze.addColorStop(1,'rgba(0,3,22,'+(.45+.27*d)+')')
 rect(0,0,W,H,haze)
 start(-cx,-cy)
 let a=bearing(),[gx,gy]=routes[s.stage].at(-1),gap=hypot(gx-s.x,gy-s.y)
 if(s.sonar&&gap>192){
  let k=cl(1-(s.t-s.lastPing)/174,.19,.96)
  G.globalAlpha=k
  for(let j=1;j<a.length;j++){
   let [x,y]=a[j],r=5+2*sin(.095*u-j*.61)
   if(!visible(x,y,50)||here(x,y,112))continue
   orb(x,y,r,aqua);orb(x,y,r+1,null,'#0a5b73',1)
  }
  G.globalAlpha=1
 }
 if(s.t-s.lastPing<=75){
  let r=(s.t-s.lastPing+1)*13.5
  G.globalAlpha=cl(1-r/1030);orb(s.x,s.y,r,null,aqua,4);orb(s.x,s.y,r*.84,null,'#91ffeead',2)
  let wash=G.createRadialGradient(s.x,s.y,r*.5,s.x,s.y,r);wash.addColorStop(0,"#41fdfd00");wash.addColorStop(1,"#80ffe92b");orb(s.x,s.y,r,wash)
  G.globalAlpha=1
 }
 for(let i=0;i<18;i++){
  let b=((i*31+t*1.56)%88)/88
  orb(s.x-(64+87*b)*s.face-s.vx*b*9,s.y+5-60*b*b+28*roll(i)-14-s.vy*b*9,1+roll(i+10)*6*(1-b),null,'#c5fff898',1.2)
 }
 if(s.dash){
  for(let j=1;j<9;j++)orb(s.x-j*s.vx,s.y-j*s.vy,31-j*3,'#aaffff49')
  glow(s.x,s.y,160,aqua,.48)
 }
 if(s.shield)orb(s.x,s.y,76+5*cos(t*.11),'#ffffff0a',s.shield>42?aqua:milk,2)
 sub(s.x,s.y+3*sin(.06*t),s.face,cl(s.vy*.083,-.68,.68),1.06,t,true)
 for(let a of s.fx){G.globalAlpha=cl(a.life/22);orb(a.x,a.y,a.r,a.c)}G.globalAlpha=1
 fin()
 if(s.hit>0)rect(0,0,W,H,'rgba(237,73,61,'+(s.hit/60)+')')
 if(s.flash||s.freeze)rect(0,0,W,H,'rgba(215,255,255,'+(s.flash/110+s.freeze/328)+')')
 if(s.air<900){const v=G.createRadialGradient(800,450,100,800,450,910);v.addColorStop(0,'#c8232e00');v.addColorStop(1,'rgba(240,46,54,'+(.3+.17*sin(clock*.091))+')');rect(0,0,1600,900,v)}
 if(s.freeze){
  let p=sin(PI*s.freeze/60)
  rect(0,0,W,86*p,navy);rect(0,H-86*p,W,86*p,navy)
  orb(px,py,22*(60-s.freeze),null,gold,3)
  G.globalAlpha=p;text(['','推  进  器  ·  已  接  通','强  声  呐  ·  已  接  通','声  锁  ·  解  除'][s.stage],800,847,33,milk);G.globalAlpha=1
  return
 }
 if(s.sonar&&gap>225){
  let j=min(6,a.length-1),dx=a[j][0]-s.x,dy=a[j][1]-s.y,l=max(1,hypot(dx,dy)),r=146+8*sin(t*.08)
  start(px+dx/l*r,py+dy/l*r,atan2(dy,dx))
  path([21,0,-11,-15,-4,0,-11,15,21,0],gold,navy,3);fin()
 }
 let [target,tip]=['','']
 if(gap<232&&s.stage!==3)tip='靠近中心，按空格唤醒'+(s.stage===2?'幼鲸':'灯塔')
 else if(!s.sonar)tip='收到幼鲸的求救信号。按空格发出声呐。'
 else if(!s.moved)tip='按 WASD 或方向键，跟着金箭头游。'
 else if(glass.some((b,i)=>!(s.breaks&(1<<i))&&nearRect(s.x,s.y,b)<244)&&s.stage)tip='朝晶壁按住 Shift 冲刺，撞碎它。'
 else if(vents.some((v,i)=>{let {x,y,d,l}=jet(v,i),u=d?d*(s.y-y):s.x-x;return u>0&&u<l&&abs(d?s.x-x:s.y-y)<349}))tip='热泉变黄即将喷发，等它熄灭或按 Shift 冲过。'
 else if(s.air<900)tip='氧气告急！吃海珠能补氧，点亮灯塔能补满。'
 else if(s.ttl>0)tip=s.msg
 else if(s.stage>=2&&s.fangs.some(f=>dist(f,s)<429&&!f.stun))tip='红线会锁定你，按空格震晕猎手！'
 else if(jelly.some((_,i)=>dist(getJ(i),s)<314&&!s.jells[i]))tip='按空格让水母休眠。'
 else if(s.stage===3&&s.x>5750)tip='逆流会把你推回去，按住 Shift 连续冲刺。'
 else if(s.t-s.lastPing>284)tip='按住空格可连续发声，照亮路线。'
 if(gap>349&&gx-cx>100&&gx-cx<1500&&gy-cy>226&&gy-cy<820&&s.stage<3&&gap<970)label(gx-cx,cl(gy-cy-(s.stage===2?206:132),140,716),s.stage===2?'受困的幼鲸':'回声灯塔',gold)
 if(tip)label(800,126,tip,milk,25)
 hud()
}
function capsule(x,y,w,h){rect(x,y,w,h,'#031327d9',h/2)}
function statusLine(){
 let [x,y]=routes[s.stage].at(-1)
 let m=s.stage===3?'返航':laps[s.stage]
 capsule(29,23,413,66)
 text(m,67,56,25,aqua,'left')
 text(jobs[s.stage],156,56,24,milk,'left')
 capsule(1002,23,394,66)
 for(let j=0;j<4;j++){
  let v=j<s.hp?scarlet:'#41616f'
  let x=1034+j*27
  path([x-8,47,x+8,47,x+8,65,x,70,x-8,65],v)
 }
 text("氧",1167,57,22,aqua);rect(1193,50,125,12,'#20425b',7)
 if(s.air>0)rect(1193,50,125*s.air/4800,12,s.air>900?aqua:scarlet,7)
 text(Math.ceil(max(0,s.air)/60)+'s',1355,56,21,milk)
}
function skill(x,y,k,key,str,c){
 start(x,y)
 capsule(-117,-34,234,68)
 rect(-106,-23,76,46,c,22);text(key,-68,1,22,navy)
 text(str,38,-4,22,milk)
 rect(-13,15,105,4,'#25475d',2);if(k>0)rect(-13,15,105*k,4,c,2)
 fin()
}
function hud(){
 statusLine()
 capsule(32,804,319,65)
 text(String(round(s.y/7)).padStart(3,'0')+' m',60,838,26,'#e6ffff','left','Consolas')
 orb(212,836,11,gold,milk,2);text(s.grab+' / '+pearls.length,241,837,23,s.flare?gold:milk,'left')
 if(s.flare)text('+13s',208,789-25*(1-s.flare/45),23,gold)
 if(s.grab>0){
 let ct=0
 for(let id in treasures)if(s.bag&(1<<id)){label(110+ct*149,742,treasures[id],gold,21);ct++}
 }
 if(!s.stage&&s.t<430)label(800,841,'WASD / 方向键 移动',milk,22)
 skill(1449,837,1-s.ping/(s.stage>=2?116:136),'空格',s.stage>=2?'强声呐':'声呐',aqua)
 if(s.stage)skill(1194,837,1-s.cool/((s.bag&512)?62:84),'Shift','冲刺',gold)
}
function pad(x,y,w,str,primary=false,h=69){
 let hot=abs(hover[0]-x)<=w/2&&abs(hover[1]-y)<=h/2
 let col=hot?'#ffffff':gold
 if(primary||hot){rect(x-w/2,y-h/2+5,w,h,'#915633',h/2);rect(x-w/2,y-h/2,w,h,col,h/2)}
 else capsule(x-w/2,y-h/2,w,h)
 text(str,x,y+2,primary?30:24,primary||hot?navy:milk)
}
function title(){
 let t=clock
 bg(t,2210,20*sin(t*.004),12*cos(t*.006))
 whale(1100,344+16*sin(t*.026),-1,2.4,t,-.092)
 for(let j=0;j<44;j++)fish(1340-j*4+88*sin(.013*t+j*.7),670+42*cos(j)+38*sin(j*7+t*.031),1.4+roll(j)*.9,t,'#152945ae')
 medusa(1504,694+18*sin(.022*t),1.16,t+113)
 medusa(808+16*sin(.032*t),294+18*sin(.029*t),.69,t+93)
 medusa(693+18*cos(.031*t),754+19*sin(.031*t),.82,t+130)
 for(let j=0;j<36;j++){
  let k=(t+j*53)%149
  orb(703+roll(j+243)*81+22*sin(t*.061+j),651-k*1.49,1+roll(j)*8,null,'#d4ffff7d',2)
 }
 sub(929+21*sin(.016*t),610+24*sin(.027*t),1,-.12+.05*cos(t*.015),2.31,t,true)
 rect(0,0,1600,900,gradient(0,0,1100,0,'#031329ed','#05152a9c','#0a153400'))
 for(let i=0;i<3;i++){let a=((t+i*75)%225)/225;G.globalAlpha=sin(PI*a)*.27;orb(998,478,460*a,null,aqua,2)}
 G.globalAlpha=1
 text('E C H O E S    B E L O W',113,185,26,aqua,'left','Georgia')
 path([116,222,558,222],null,'#c6fff5b0',2);light(584,222,.68,gold)
 for(let [j,q] of [...'潮下回声'].entries()){
  let y=326+8*sin(t*.025+j)
  text(q,172+j*135,y+5,128,'#01233c','center','STKaiti',900)
  text(q,172+j*135,y,128,milk,'center','STKaiti',900)
 }
 text('海底有一头幼鲸在呼救。',116,477,32,milk,'left','KaiTi')
 text('跟着回声下潜，带它回到海面。',116,529,30,milk,'left','KaiTi')
 pad(276,656,330,'下 潜    ↵',true,81)
 pad(193,765,167,'潜航手册')
 if(saved)pad(392,765,179,'上次航迹')
}
function page(){
 let t=clock
 if(mode==='menu')title()
 else if(mode==='end'){
  bg(t,-1)
  let a=cl(scene/190)
  whale(1820-732*(1-(1-a)**3),377+48*sin(t*.011),-1,3.44,t,.07)
  whale(693-310*(1-a)**2,546+21*sin(t*.023),1,1.46,t,.034)
  sub(1213-410*(1-a),708+13*sin(t*.021),-1,.12,1.29,t,true)
  rect(0,0,W,H,gradient(0,0,720,0,'#032346bf','#0724423f','#02224100'))
  if(scene>55){
   G.globalAlpha=cl((scene-55)/90)
   text('母鲸的回音',97,214,81,milk,'left','KaiTi')
   text('潜航 '+floor(s.frames/3600)+' 分 '+floor(s.frames/60)%60+' 秒    遇险获救 '+s.miss+' 次',108,315,28,milk,'left')
   text('海珠  '+s.grab+' / '+pearls.length+'     秘藏  '+Object.keys(treasures).filter(i=>s.bag&(1<<i)).length+' / 3',108,374,26,gold,'left')
   if(s.grab===pearls.length)text('全海域寻宝完成',108,430,26,milk,'left')
   pad(205,746,218,'再潜一次',true);pad(443,746,192,'回港')
   G.globalAlpha=1
  }
 }else{
  if(mode==='guide'){title();rect(307,87,980,743,'#021329de',42)}else drawWorld()
  if(mode!=='play'){
   rect(0,0,W,H,'#021329bc')
   if(mode==='guide'){
    capsule(413,127,775,76);text('潜 航 手 册',800,165,43,gold,'center','KaiTi')
    for(let [j,[a,b]] of [
     ['移动','WASD / 方向键，或按住画面驶向鼠标'],
     ['声呐','按住空格连续定位，靠近灯塔和幼鲸时再发声'],
     ['水母','粉色会蜇伤你，声呐能让它短暂休眠'],
     ['氧气','收集海珠修复船体并补氧，灯塔补满氧气'],
     ['冲刺','点亮第一座灯塔后，按住 Shift 撞碎橙色晶壁'],
     ['秘藏','三颗有名字的海珠能永久强化本次航行']
    ].entries()){text(a,429,273+j*69,28,aqua);text(b,526,273+j*69,25,milk,'left')}
    pad(800,757,235,'返回',true)
   }else{
    text(mode==='lost'?(s.hp?'氧气耗尽':'船体破裂'):'暂停潜航',800,283,78,milk,'center','KaiTi')
    text(mode==='lost'?'已保留海珠与设备':'Esc 暂停 / 继续     M 静音     F 全屏',800,382,26,aqua)
    pad(800,480,348,mode==='lost'?'从存档点出发':'继续下潜',true)
    pad(800,577,348,'重新开始')
    pad(800,674,348,'回到主菜单')
   }
  }
 }
 if(!playingTape){
  pad(1468,55,102,sound?'有声':'静音',false,58)
  if(mode==='play'){capsule(1531,26,58,58);for(let i=0;i<2;i++)rect(1550+14*i,43,6,24,milk,2)}
  else{capsule(1531,26,58,58);text('⛶',1560,55,29,milk)}
 }else label(800,50,'航迹回放  ·  Esc 返回',aqua)
}

const saveKey='tide.v1'
let record=null,saved=null,playingTape=null,replayIndex=0,frame=0,mouseId=null,held={}
try{if(!film){let d=JSON.parse(localStorage.getItem(saveKey));if(d&&Array.isArray(d.events)&&d.frames>2)saved=d}}catch{}
function saveTape(){
 if(film||playingTape||!record||record.frames<60)return
 try{localStorage.setItem(saveKey,JSON.stringify(record));saved=JSON.parse(JSON.stringify(record))}catch{}
}
function resetKeys(){keys={};tap={};pointer=null;held={}}
function begin(){
 resetKeys();s=S();scene=0;seed=0;cameraX=920;cameraY=590;cx=120;cy=140
 mode='play';soundFX('start');if(!playingTape&&!film)record={events:[],frames:0,v:1}
}
function exit(){
 saveTape();playingTape=null;record=null;resetKeys();mode='menu';scene=0
}
function startTape(){
 playingTape=saved;replayIndex=0;frame=0;begin()
}
function toggle(){
 sound=!sound;if(master)master.gain.value=sound?.83:0
 window.FestivalMusic?.setMuted(!sound)
}
function full(){
 if(film||playingTape)return
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else document.documentElement.requestFullscreen?.().catch(()=>{})
}
function act(a){
 let [kind,v,y,id=0]=a
 if(kind==='move'){hover=[v,y];if(pointer&&mouseId===id)pointer=hover;return}
 if(kind==='release'){if(mouseId===id)pointer=null;if(held[id]){keys[held[id]]=false;delete held[id]}return}
 if(kind==='up'){keys[v]=false;return}
 let press=kind==='press',x=press?v:-100
 function inside(u,q,w=348,h=76){return press&&abs(x-u)<w/2&&abs(y-q)<h/2}
 if(press)hover=[x,y]
 if(v==='KeyM'||inside(1468,55,102,58)){toggle();return}
 if(v==='KeyF'||mode!=='play'&&inside(1560,55,60,60)){full();return}
 let go=v==='Enter',esc=v==='Escape'
 if(mode==='menu'){
  if(inside(276,656,330,81)||go||v==='Space')begin()
  else if(inside(193,765,167)||v==='KeyH')mode='guide'
  else if(saved&&inside(392,765,179))startTape()
 }else if(mode==='guide'){if(go||esc||press)mode='menu'}
 else if(mode==='end'){if(esc||scene>103&&inside(443,746,192))exit();else if(scene>103&&(go||inside(205,746,218)))begin()}
 else if(mode==='pause'||mode==='lost'){
  if(inside(800,480)||go||esc){if(mode==='lost')restore();else mode='play'}
  else if(inside(800,577)||v==='KeyR')begin()
  else if(inside(800,674))exit()
 }else if(mode==='play'){
  if(esc||v==='KeyP'||inside(1560,55,60,60)){mode='pause';resetKeys();saveTape();return}
  if(press){
   if(inside(1449,837,234,68))v='Space'
   else if(s.stage&&inside(1194,837,234,68))v='ShiftLeft'
   else{pointer=[x,y];mouseId=id;return}
   held[id]=v
  }
  keys[v]=true;tap[v]=true
 }
}
function step(actions=[],draw=true){
 clock++;scene++
 if(playingTape){
  if(actions.some(e=>e[0]==='press'||e[1]==='Escape')){exit();if(draw)page();return}
  actions=[]
  if(frame>=playingTape.frames){
   if(mode==='end'&&scene<250||mode!=='end'&&frame<playingTape.frames+41){frame++;if(draw)page();return}
   exit();if(draw)page();return
  }
  let r=playingTape.events
  while(replayIndex<r.length&&r[replayIndex][0]===frame)actions.push(r[replayIndex++].slice(1))
  frame++
 }
 let hadTape=!!playingTape
 for(let a of actions){
  const leaving=(mode==='pause'||mode==='lost')&&a[0]==='press'&&abs(a[1]-800)<=174&&abs(a[2]-674)<38
  if(record&&!leaving&&mode!=='end'&&!(a[0]==='move'&&!pointer)&&a[1]!=='KeyM'&&a[1]!=='KeyF')record.events.push([record.frames,...a])
  act(a)
 }
 if(playingTape&&!hadTape){tap={};if(draw)page();return}
 if(record&&mode!=='end')record.frames++
 if(mode==='play'){
  cx=round(cl(cameraX-800,-30,5450)+s.hit*sin((clock-1)*2.5)*.6);cy=round(cl(cameraY-450,0,4520)+s.hit*cos((clock-1)*1.6)*.44)
  tick()
 }
 if(record&&record.frames%240===0)saveTape()
 tap={}
 if(draw)page()
}
function state(){
 let [x,y]=routes[s.stage].at(-1)
 return {mode,stage:s.stage,area:laps[s.stage],x:round(s.x),y:round(s.y),vx:s.vx,vy:s.vy,hp:s.hp,oxygen:Math.ceil(s.air/60),pearls:s.grab,bag:s.bag,frame:s.frames,tick:s.t,dash:s.dash,dashCD:s.cool,sonarCD:s.ping,hit:s.hit,miss:s.miss,unlocked:s.breaks,freeze:s.freeze,target:[x,y],waypoints:bearing().filter((_,i)=>i%3===0).slice(1,7),goal:jobs[s.stage],jelly:s.jells.map((q,i)=>({...getJ(i),stun:q})).filter(q=>dist(q,s)<700),hunters:s.fangs.filter(q=>dist(q,s)<700),sound,playingTape:!!playingTape}
}
function ready(){
 window.FestivalMusic?.bindMuted(()=>!sound)
 page()
 if(film){window.showcase={state,step:a=>step(a,true),demo:window.tideDemo};return}
 let queue=[],prev=0,lag=0
 const push=a=>queue.push(a)
 window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return
  if(/^Arrow|Space|Shift/.test(e.code))e.preventDefault()
  if(e.repeat)return
  startAudio();push(['down',e.code])
 })
 window.addEventListener('keyup',e=>push(['up',e.code]))
 function ptr(e,k){
  let b=game.getBoundingClientRect()
  push([k,round((e.clientX-b.x)*W/b.width),round((e.clientY-b.y)*H/b.height),e.pointerId])
 }
 game.onpointerdown=e=>{startAudio();game.setPointerCapture(e.pointerId);ptr(e,'press')}
 game.onpointermove=e=>ptr(e,'move')
 game.onpointerup=game.onpointercancel=e=>ptr(e,'release')
 game.oncontextmenu=e=>e.preventDefault()
 addEventListener('blur',()=>{if(mode==='play'&&!playingTape)push(['down','Escape']);saveTape()})
 addEventListener('pagehide',saveTape)
 function run(n){
  lag+=cl(n-prev,0,120)*60;prev=n
  while(lag>=1000){lag-=1000;step(queue,false);queue=[]}
  page();requestAnimationFrame(run)
 }
 requestAnimationFrame(run)
}
if(typeof window!=='undefined'){
 rect(0,0,1600,900,navy);text('正在调试声呐…',800,450,30,aqua)
 if(film)startAudio()
 Promise.all(['lagoon','temple','trench','dawn'].map(k=>{let im=art[k]=new Image();im.src=k+'.webp';return im.decode()})).then(ready).catch(err=>{console.error(err);text('海图加载失败，请完整解压游戏。',800,530,28,gold)})
}