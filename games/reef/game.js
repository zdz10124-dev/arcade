'use strict';
const canvas=document.getElementById('game'),c=canvas.getContext('2d',{alpha:false}),film=new URLSearchParams(location.search).has('film'),qa=film||location.search.includes('qa')
const {sin,cos,PI,abs,min,max,round,floor,hypot,pow}=Math,T=PI*2,clamp=(n,x=0,y=1)=>max(x,min(y,n)),mix=(x,y,t)=>x+(y-x)*t,env=n=>sin(clamp(n)*PI),frac=x=>x-floor(x),rand=n=>frac(sin(n*2344.783)*4387.38)
const ink='#072f49',deep='#041f38',iv='#fff7d5',butter='#ffda78',red='#ff714b',aqua='#82ffe9'
const places=['早潮湾','落霞礁','望月洞']
const fishData=[
 ['杏子鲷',155,1.03,'#bb453c','#ff924d','#ffdf86','顺着日光来，爱尝第一口。'],
 ['薄荷鲭',194,.70,'#165982','#37ccc2','#cffddf','腹鳍是青的，像没熟的梅子。'],
 ['花卷鲀',134,1.42,'#a7692e','#edc441','#fff2c1','着急时，把自己吹成了球。'],
 ['枫叶蝶',177,1.38,'#553656','#fa4639','#ffcf57','枫叶落水，它会偷偷跟着游。'],
 ['箭旗鱼',232,.79,'#253574','#4386df','#c2ebff','退潮时，看它逆着浪花跑。'],
 ['绸带鲤',211,.85,'#ba2748','#ff8763','#fff2e3','每年这时，尾巴都要长一截。'],
 ['星屑鮟鱇',192,1.25,'#292554','#7560e2','#57ffef','打着一盏小灯，到处找朋友。'],
 ['玉兔鳐',235,1.26,'#294880','#6cd8db','#edfcfc','扇一扇翅膀，就飞到了海底。'],
 ['极光剑尾',252,.65,'#302ea2','#8882ff','#51fff2','鱼尾扫过，海里有了北极光。'],
 ['月鲸',428,1.00,'#253476','#428fb1','#fff6be','和旧照片一样，背上驮着月亮。']
]
const imgs=[],key='reef.fish.1',slot='reef.tape.1'
let muted=false,ac=null,noiseBuf,player=null,record=[],lastTape=null,lastStored=0,best={},audioEnabled=false
function sfx(k,p=1){
 if(muted||!audioEnabled)return
 try{
  if(!ac){ac=new AudioContext();noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let data=noiseBuf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=rand(i)*2-1}
  if(ac.state==='suspended')ac.resume()
  function part(h,e,d,v,type='sine',delay=0){
   let n=type==='n',t=ac.currentTime+delay,g=ac.createGain(),o=n?ac.createBufferSource():ac.createOscillator(),f=n?ac.createBiquadFilter():o
   if(n){o.buffer=noiseBuf;o.connect(f);f.type='bandpass';f.Q.value=1.3}else o.type=type
   f.frequency.setValueAtTime(h*p,t);f.frequency.exponentialRampToValueAtTime(e*p,t+d)
   g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+min(.009,d*.23));g.gain.exponentialRampToValueAtTime(.0001,t+d)
   f.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+.015)
  }
  if(k==='cast'){part(220,2300,.39,.26,'n');part(1200,400,.28,.17,'n',.08)}
  if(k==='pop'||k==='bite'){part(470,1170,.12,.14);part(110,64,.22,.24);if(k==='bite'){part(960,940,.58,.13);part(2150,2200,.27,.035)}}
  if(k==='splash'||k==='catch'||k==='dash'){part(580,113,.69,.7,'n');part(2900,900,.56,.3,'n');for(let i=0;i<9;i++)part(214+rand(i)*450,420+rand(i)*600,.116,.042,'sine',i*.033)}
  if(k==='tick'||k==='click'){part(2800,800,.035,.21,'n');part(618,185,.075,.052,'triangle')}
  if(k==='strain'){part(104,183,.24,.15,'triangle');part(680,800,.16,.29,'n')}
  if(k==='fail'){part(460,130,.24,.22,'triangle');part(1800,180,.25,.21,'n')}
  if(k==='catch'||k==='counter'||k==='turn'){part(1120,1040,.6,.089);part(3140,2900,.4,.037);part(109,64,.48,.22);part(1200,225,.55,.26,'n')}
  if(k==='surf'){part(342,607,.95,.08,'n')}
 }catch{}
}
function oval(x,y,w,h,col,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,T);c.fillStyle=col;c.fill()}
function box(x,y,w,h,col,r=0){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function path(str,col,line,w){let p=new Path2D(str);if(col){c.fillStyle=col;c.fill(p)}if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}}
function ln(x,y,u,v,col,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function txt(t,x,y,size,col=iv,align='center',f='Microsoft YaHei',ol=0){
 c.font='bold '+size+'px "'+f+'","Microsoft YaHei",sans-serif';c.textAlign=align;c.textBaseline='middle'
 if(ol){c.strokeStyle=ink;c.lineWidth=ol;c.strokeText(t,x,y)}
 c.fillStyle=col;c.fillText(t,x,y)
}
function save(x=0,y=0,r=0,z=1){c.save();c.translate(x,y);c.rotate(r);c.scale(z,z)}
function end(){c.restore()}
function glow(x,y,s,col){let g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');oval(x,y,s,s,g)}
function star(x,y,r,col=iv,rot=0){save(x,y,rot,r/12);path('M0 -17 Q2 -1 13 0 Q1 1 0 17 Q-1 1 -13 0 Q-1 -2 0 -17',col);end()}
function moon(x,y,r){save(x,y,-.16,r/20);path('M9 -18 A20 20 0 1 0 19 6 A16 16 0 0 1 9 -18',butter);end()}
function paper(x,y,w,h,col=iv){box(x-w/2,y-h/2+7,w,h,'#04244599',20);box(x-w/2,y-h/2,w,h,col,20)}

window.FestivalMusic?.bindMuted(()=>muted)

function fish(i,x,y,len,dir,t,r=0,sw=1){
 let [,l,h,d,b,a]=fishData[i],j=sin(t)*sw,k=cos(t),whale=i===9
 save(x,y,r,len/200);c.scale(dir,h*(i===2?1+.08*k:1))
 let tip=8*j
 if(i>5)glow(0,0,144,b+'6f')
 if(i===7){
  let f=17*k
  path('M-15 0 Q-101 -34 -167 '+f+' Q-93 -22 -30 9',a,d,2)
  path('M48 5 Q22 -41 -57 '+(-68+f)+' Q-44 -31 -52 1 Q-54 55 -83 '+(72-f)+' Q-4 39 48 5',b,d,3)
  path('M-40 22 Q-33 42 -63 '+(61-f)+' Q-24 44 14 27',a)
 }else{
  save(-50,0,j*.19)
  c.scale(.94-.11*abs(j),1)
  path(i===2?'M6 -5 Q-60 -55 -48 3 Q-54 46 7 5Z':i===5||i===8?
  'M6 -7 Q-40 -57 -123 '+(-35+tip)+' Q-85 -32 -56 -8 Q-30 17 -102 '+(31+tip)+' Q-49 62 4 7':'M5 -3 Q-40 -42 -57 -42 Q-56 -22 -45 0 Q-56 19 -62 41 Q-31 32 4 4Z',i===1||i===4?butter:b,d,2.5)
  for(let z of [-1,1]){
   path('M-8 0 Q-46 '+(z*16)+' -52 '+(z*35)+' L-29 '+(z*12),a)
   if(i===5||i===8)path('M-5 0 Q-48 '+(z*34)+' -119 '+(z*26+tip),'',iv,3)
  }
  end()
 }
 if(i===4)path('M-60 -10 L-45 -55 L-38 -50 L-23 -70 L-14 -63 L3 -81 L12 -66 L25 -87 L29 -28',d,b,3)
 else if(i!==7)path(whale?'M-39 -14 Q-50 -42 -18 -54 Q-25 -40 -6 -27':'M-42 -8 Q-32 -46 18 -43 L39 -21',d)
 if(whale)path('M22 -18 Q-11 -65 -89 -66 Q-53 -20 -20 -6',b,a,2)
 if(i===4||i===8)path('M61 1 L137 -11 L60 9',a,d,2)
 let grad=c.createLinearGradient(0,-40,0,38)
 grad.addColorStop(0,d);grad.addColorStop(.42,b);grad.addColorStop(1,a)
 let form=new Path2D(whale?'M-63 -8 Q-36 -15 4 -35 Q82 -55 91 -2 C94 41 28 47 -3 32 Q-33 16 -63 8Z':i===2||i===6?'M-58 -6 C-28 -50 54 -49 74 -7 C96 34 -18 66 -57 8 Z':i===7?'M-52 0 Q14 -45 55 -16 Q98 -3 60 17 Q20 50 -52 0':'M-59 -7 C-26 -9 14 -76 81 -2 Q87 14 55 24 Q12 51 -42 13 L-60 8 Z')
 c.fillStyle=grad;c.fill(form);c.strokeStyle=d;c.lineWidth=2.6;c.stroke(form)
 c.save();c.clip(form)
 if([0,3,5].includes(i))for(let q=-40;q<=20;q+=30){
  path('M'+q+' -39 q20 31 7 53 l9 6 q15 -32 3 -67',i===3?ink:i===0?'#ffdc94':iv)
 }
 if(i===1||i===4||i===8)for(let q=-30;q<40;q+=12)ln(q,-32,q-13,-3+6*sin(q),d,4)
 if(i===2||i>=6)for(let q=0;q<28;q++)oval(rand(q+33)*93-54,rand(q+2)*48-34,2+rand(q)*1.7,2,i===2?d:a)
 path('M-56 6 Q31 27 88 3 L90 45 L-60 46',iv)
 path('M-42 10 Q34 30 80 9 L56 56 L-38 46',i>5?'#ffe5ba':'#ffd99c')
 if(whale){for(let z=0;z<=7;z++)path('M'+(-28+z*13)+' 15 q5 10 24 27',null,'#c989688a',1.4)}
 path('M-31 -10 Q13 -37 43 -26',null,'#ffffff75',3)
 if(i!==7&&i!==9)path('M39 -16 Q26 0 43 19',null,d+'99',2)
 end()
 save(10,9,.16*k)
 path(whale?'M16 4 Q-14 66 -82 57 Q-22 23 -14 1':'M11 -4 Q-11 28 -40 20 Q-22 -4 -15 -5',b,d,2)
 path('M8 0 Q-7 18 -32 17',a)
 end()
 if(i===9){moon(7,-17,11);for(let q=0;q<4;q++)star(-12*q,-25+12*sin(q),3+2*k)}
 if(i===6){path('M36 -34 Q48 -75 81 -50',null,a,2);glow(82,-49,33,a);oval(82,-49,7,7,iv)}
 let ex=whale?62:i===7?41:54
 oval(ex,-6,8.8,9,iv);oval(ex+2,-5,6.7,7,deep);oval(ex+4,-8,2.4,2.4,'white')
 oval(ex-4,6,8,3,'#fc857bba')
 path('M'+(ex+11)+' 2 q4 5 10 0',null,deep,1.9)
 end()
}
function cat(t,hold){
 save(0,-70,hold?-.13:.018*sin(.042*t))
 path('M-20 -6 Q-121 -14 -104 '+(-50+14*sin(.063*t)),null,iv,18)
 oval(-5,11,43,52,'#e14f33')
 path('M-52 -51 L-51 -111 L-11 -87 Q1 -93 24 -87 L54 -110 L53 -52 Q76 1 0 4 Q-65 -1 -52 -51',iv,ink,4)
 path('M-47 -59 L-47 -101 L-19 -83 Q-38 -79 -47 -59 M29 -83 L50 -101 L49 -72','#ff9371')
 path('M-44 -62 Q-1 -86 52 -67 L54 -61 Q87 -64 80 -78 L42 -92 Q42 -132 -9 -124 Q-56 -119 -58 -80 L-84 -72 Q-86 -53 -44 -62','#efaf4c',ink,3)
 path('M-58 -79 Q-4 -102 47 -85 L42 -100 Q-10 -115 -55 -94','#b64827')
 ln(-59,-72,54,-82,'#ffd386',5)
 for(let s of [-1,1]){
  if(t%263<10||hold)ln(21*s+6,-41,21*s+17,-40,ink,4)
  else oval(21*s+11,-41,4.6,7,ink)
  oval(31*s+10,-30,9,4,'#ffad86')
  for(let i=0;i<3;i++)ln(43*s+5,-35+8*i,68*s,-39+12*i,ink,2)
 }
 path('M5 -32 Q12 -28 16 -34 Q19 -29 25 -32',null,ink,2.7)
 oval(16,-37,4,2,'#994037')
 path('M-36 -2 Q-6 11 38 -4 L41 5 Q8 17 -29 8Z M-27 4 Q-71 '+(25+6*sin(t*.125))+' -98 5 L-64 -8','#55c5c3',ink,2)
 oval(25,25,17,16,iv)
 end()
}
function boat(t,x,y,hold,bend){
 save(x,y,sin(.037*t)*.021,.75)
 oval(0,0,190,12,'#13526a9e')
 box(-125,-82,65,49,'#da8b4e',11);box(-128,-78,65,8,butter)
 cat(t,hold)
 path('M-170 -51 Q-64 -24 172 -61 L144 -5 Q58 12 -128 4Z','#be4f25',ink,5)
 path('M-145 -34 Q29 -16 162 -48 L157 -29 Q20 -9 -139 -23Z',butter)
 path('M-164 -50 Q-79 -26 167 -60',null,iv,6)
 for(let i=0;i<3;i++)oval(-99+i*24,-18,4,4,ink)
 oval(85,-28,24,24,iv);oval(85,-28,14,14,'#da6932')
 for(let i=0;i<4;i++){save(85,-28,PI/2*i);box(-5,13,10,12,red);end()}
 path('M-26 -45 Q40 -74 54 -61 L53 -41',iv,ink,3)
 end()
}

let S,tickNo=0,spots=[],buttons=[],down=false,downKey=false
let aimX=810,aimY=422,mx=0,my=0
const sy=300
function party(z){return Array.from({length:3},(_,q)=>({id:z*3+q,x:[691,1238,465][q],y:421+q*157,dir:q===1?-1:1,sp:1.25+q*.23+z*.31}))}
function init(log={}){
 S={t:0,phase:'menu',age:0,z:0,un:0,book:{...log},pool:party(0),fx:[],clock:0,focus:-1,hook:null,target:null,shots:0,broken:0,caught:0,freeze:false,overlay:'',note:'',noteEnd:0,shake:0,dir:1,finger:0,finger0:0,follow:0,flip:0,slack:0,flash:0,next:0,tension:0,streak:0}
 tickNo=0;down=downKey=false;aimX=810;aimY=422;mx=my=0
}
function go(m){S.phase=m;S.age=0;S.noteEnd=0}
function tip(a,d=105){S.note=a;S.noteEnd=S.t+d}
function areaCount(z=S.z){return [0,1,2].filter(i=>S.book[z*3+i]).length}
function giant(){return S.z===2&&areaCount()>=2&&!S.book[9]}
function travel(z){
 S.z=z;S.pool=party(z);S.focus=-1;S.hook=null;S.target=null;S.fx=[];S.tension=0;S.cluster=0;S.overlay='';aimX=810;aimY=422
 if(giant()||S.book[9]&&z===2)S.pool.push({id:9,x:925,y:630,dir:-1,sp:2.35})
 go('sail');sfx('turn')
}
function held(){return down||downKey}
function cast(x,y){
 let f=closest(x,y,55)
 S.target=f&&f.d<82?f.f.id:-1
 if(S.target>=0){x=f.f.x;y=f.f.y}
 S.shots++;S.dest={x:clamp(x,170,1450),y:clamp(y,375,771)}
 S.hook={x:525,y:128};S.focus=-1;S.tension=0;go('cast');sfx('cast')
}
function closest(x,y,margin){
 let f,d=1e4
 for(let a of S.pool){
  let dx=(x-a.x)/fishData[a.id][1]*185,dy=y-a.y
  let h=hypot(dx,dy)
  if(h<d&&h<55+margin){d=h;f=a}
 }
 return f?{f,d}:null
}
function burst(x,y,col=iv,n=23,type=0){
 for(let i=0;i<n;i++){
  let a=i*43+x+S.t+y
  S.fx.push({x,y,dx:(rand(a+1)-.5)*13,dy:-rand(a+2)*10-3,r:2+rand(a+3)*6,f:0,max:24+floor(rand(a+4)*18),col,type})
 }
}
function fail(msg){
 let f=S.pool[S.focus]
 if(f){f.dir=f.x<800?1:-1;burst(f.x,f.y,aqua)}
 S.focus=-1;S.hook=null;go('ready');S.shake=10;tip(msg,122);S.broken++;S.streak=0;sfx('fail')
}
function bite(){
 let f=S.pool[S.focus]
 S.startY=S.hook.y;S.startX=S.hook.x;S.dist=100;S.len=[115,132,157,160,184,193,194,210,244,384][f.id]*(.9+S.hook.y/4100);S.tension=6;S.bonus=0;S.slack=0
 S.cool=[66,46,77,54,37,43,47,49,33,53][f.id];S.charge=0;S.breached=false;S.swing=0;S.dashes=0;S.bonus=0;S.force=1;S.counter=0;S.flip=0;S.flash=7;S.dir=S.startX<800?1:-1;S.windup=false
 S.speedup=S.age<29?1:0
 go('fight')
 S.shake=5;burst(S.hook.x,S.hook.y);sfx('splash',1.35)
 if(S.speedup){S.dist=87;tip('漂亮！抢先收线',35)}
}
function parry(d){
 if(S.phase!=='fight'||S.charge<=0||S.cool>0||!S.z||S.flip>0||S.flicked)return
 S.flicked=true
 if(d===-S.dir){
  S.tension=max(0,S.tension-44);S.dist=max(.2,S.dist-(S.pool[S.focus].id===9?6:10));S.charge=0;S.cool=60;S.flip=27;S.counter++;S.bonus+=1
  S.dir*=-1;S.shake=4;S.flash=5;burst(S.hook.x,S.hook.y,butter,26,1);tip('挑竿！  鱼线松了',37);sfx('counter')
 }else tip('往箭头方向划',24)
}
function reel(f,h){
 let hard=f.id===9
 if(hard&&!S.breached&&S.dist<=50){
  S.breached=true;S.charge=0;S.cool=66;S.tension=0;S.swing=0;S.flash=9
  S.shake=16;burst(h.x,sy,aqua,79);S.bx=h.x;go('breach');sfx('splash',.56);return
 }
 if(S.cool>0){
  if(--S.cool===17){sfx('strain',hard?.72:1);S.windup=true}
  if(!S.cool){S.windup=false;S.dashes++;S.charge=dashLength(f.id);S.flicked=false;sfx('dash');S.finger0=mx;burst(f.x,f.y,aqua,12)}
 }else if(S.charge>0&&--S.charge===0){S.cool=hard?48:[75,50,55,57,40,52,50,43,38][f.id]+(S.dashes%2)*7;S.dir*=-1}
 if(S.flip>0)S.flip--
 let dash=S.charge>0,p=held(),d=S.dist
 if(p){
  if(S.t%8===0)sfx('tick',.92+S.tension*.004)
  S.tension+=dash?(2.36+.24*S.z+[0,0,.42,0,.65,0,.33,.12,.48,.16][f.id]):.62+.092*S.z
  S.dist-=100/S.len*(dash?.42:1.17)
  S.slack=0
 }else{
  S.tension=max(0,S.tension-1.56)
  if(dash)S.dist=min(100,S.dist+(hard?.082:.07))
  if(++S.slack>430){fail('鱼游远了。咬钩后别忘了收线。');return}
 }
 if(S.tension>=100){fail('线断啦！鱼冲刺时要松手。');return}
 let z=clamp(S.dist/100),e=dash?1:.4
 S.swing=mix(S.swing||0,dash?S.dir*160:S.windup?-S.dir*31:0,.10)
 h.x=clamp(mix(368,S.startX,z)+sin(.034*S.t)*62*z+S.swing*z,202,1440)
 h.y=mix(311,S.startY,Math.sqrt(z))+e*13*sin(.14*S.t)*z
 f.dir=h.x>360?-1:1;f.x=h.x-f.dir*fishData[f.id][1]*.34;f.y=h.y+14
 if(dash&&S.t%5===0)burst(f.x,f.y,'#c6ffff',3)
 if(S.tension>77&&S.t%19===0)sfx('strain',1.3)
 if(S.dist<=0){
  S.dist=0;S.fx=[];burst(h.x,sy,iv,39);S.shake=7;S.flash=7
  S.newFish=!S.book[f.id];S.caught++;S.streak++
  S.weight=round((S.bonus+S.speedup+fishData[f.id][1]*[.86,.76,.72][f.id%3]/4+rand(S.t)*15)*(hard?6:1)*10)/10
  S.record=!S.book[f.id]||S.book[f.id]<S.weight
  S.book[f.id]=max(S.weight,S.book[f.id]||0)
  S.un=max(S.un,min(2,S.z+(areaCount()>=2?1:0)))
  if(!qa&&!player){best={...S.book};try{localStorage.setItem(key,JSON.stringify(best))}catch{}}
  go('leap');sfx('catch',hard?.58:1)
 }
}
function swim(){
 let h=S.hook,focus=S.pool[S.focus]
 for(let q=0;q<S.pool.length;q++){
  let f=S.pool[q]
  if(f===focus)continue
  f.x+=f.dir*f.sp*(.88+.22*cos(S.clock*.042+q*10))
  let m=q===3?276:189
  if(f.x>1600-m||f.x<m)f.dir=f.x<800?1:-1
  f.y=(q===3?586:419+q*156)+(q===3?53:24)*sin(S.clock*.018+q*42)+9*cos(S.clock*.043+q)
 }
 if(S.phase==='cast'){
  let a=clamp(S.age/31)
  h.x=mix(487,S.dest.x,a);h.y=mix(103,sy,a)-103*env(a)
  if(a>=1){burst(h.x,sy);sfx('splash',1.3);go('sink')}
 }else if(S.phase==='sink'){
  h.y=min(S.dest.y,h.y+8)
  if(h.y>=S.dest.y)go('wait')
 }else if(S.phase==='wait'){
  h.y=S.dest.y+6*sin(S.t*.084)
  let d=999
  for(let [q,f] of S.pool.entries()){
   let dx=abs(f.x-h.x),dy=abs(f.y-h.y),n=hypot(dx,dy*1.55)
   if(f.id===S.target)n*=.35
   if(dy<93&&n<230&&n<d){S.focus=q;d=n}
  }
  if(d<999){S.huntDist=d;go('lure');sfx('pop',1.2)}
  else if(S.age>130){S.hook=null;go('ready');tip('鱼没发现。朝它前面一点抛。')}
 }else if(S.phase==='lure'){
  if(S.age===1)focus.dir=focus.x<h.x?1:-1
  let dx=h.x-focus.dir*fishData[focus.id][1]*.36-focus.x,dy=h.y-focus.y
  focus.x+=dx*.117;focus.y+=dy*.117
  if(S.age>29){
   if(S.age===31){sfx('pop',.63);burst(h.x,h.y,aqua,5)}
   if(S.age>43+focus.id%3*7){go('bite');S.limit=S.z===0?97:S.z===1?78:64;S.shake=3;burst(h.x,h.y,butter,11,1);sfx('bite')}
  }
 }else if(S.phase==='bite'){
  if(S.age>S.limit)fail('浮漂沉了就按住，别等它溜走。')
 }else if(S.phase==='fight')reel(focus,h)
 else if(S.phase==='leap'&&S.age>52){
  go('result');sfx('turn',1.22);burst(803,445,butter,39,1)
 }
}
function next(){
 let f=S.pool[S.focus]?.id
 if(f===9){S.focus=-1;S.hook=null;go('end');sfx('catch',.75);S.fx=[]}
 else if(areaCount()>=2&&S.z<2)travel(S.z+1)
 else if(giant()&&!S.pool.some(a=>a.id===9))travel(2)
 else more()
}
function more(){
 let f=S.pool[S.focus]
 if(f)S.pool[S.focus]={...f,x:1420,dir:-1}
 S.focus=-1;S.hook=null;S.tension=0;go('ready');sfx('click')
}
function update(){
 S.t++;S.age++;S.clock++;S.flash=max(0,S.flash-1);S.shake*=.83
 for(let f of S.fx){f.f++;f.x+=f.dx;f.y+=f.dy;f.dy+=.45}
 S.fx=S.fx.filter(f=>f.f<f.max)
 if(S.t%247===2&&S.phase!=='menu')sfx('surf',.9+rand(S.t)*.25)
 if(S.phase==='menu')return
 if(S.phase==='end'){if(S.age%37===0)burst(190+rand(S.age)*1220,450,butter,11,1);return}
 if(S.phase==='sail'&&S.age>110){go('ready')}
 if(S.phase==='breach'&&S.age>=97){S.shake=14;S.flash=6;S.dist=66;S.startX=1185;S.startY=745;S.dir=-1;go('fight');tip('再拉一程！',45);burst(945,sy,aqua,77);sfx('splash',.66)}
 swim()
}
function command(id){
 switch(id){
 case 'begin':S.un=areaCount(0)>=2?(areaCount(1)>=2?2:1):0;travel(S.un);break
 case 'go':next();break
 case 'more':more();break
 case 'pause':S.overlay=S.overlay?'':'pause';break
 case 'close':S.overlay='';break
 case 'book':S.overlay=S.overlay?'':'book';break
 case 'mute':muted=!muted;break
 case 'reset':S.shots=0;S.broken=0;S.caught=0;S.streak=0;travel(0);break
 case 'menu':reinit({...S.book});break
 case 'free':travel(0);break
 case 'atlas':S.overlay='book';break
 case 'playback':if(lastTape)startReplay();break
 default:if(id.startsWith('isle'))travel(+id.slice(-1))
 }
 sfx('click')
}
function trigger(x,y,k=false){
 let id=buttons.find(v=>abs(x-v.x)<=v.w/2&&abs(y-v.y)<=v.h/2)?.id
 if(!k&&id){down=false;command(id);return}
 if(S.overlay){if(k)S.overlay='';return}
 let m=S.phase
 if(m==='menu'){if(k)command('begin');return}
 if(m==='end'){if(k)command('free');return}
 if(m==='result'){if(k&&S.age>10)next();return}
 if(m==='sail'&&S.age>25){go('ready');return}
 if(m==='bite'){bite();return}
 if((m==='ready'||m==='wait')&&(k||y>sy)){
  if(k){x=aimX;y=aimY}
  cast(x,y)
 }
}
function input(actions){
 for(let [a,u,v] of actions){
  if(a==='move'||a==='press'||a==='release'){
   mx=u;my=v
   if(a==='press'){down=true;S.finger0=u;trigger(u,v)}
   if(a==='move'&&down&&abs(mx-S.finger0)>55){parry(mx>S.finger0?1:-1);S.finger0=mx}
   if(a==='release')down=false
   if(my>sy&&my<805&&!down){aimX=mx;aimY=my;S.follow=0}
  }
  if(a==='down'){
   if(u==='KeyM')command('mute')
   if(u==='KeyB'&&S.phase!=='menu')command('book')
   if(u==='Escape'||u==='KeyP'){if(S.overlay)S.overlay='';else if(S.phase!=='menu')command('pause')}
   if(u==='Space'||u==='Enter'){downKey=true;trigger(0,0,true)}
   if(u==='ArrowLeft'||u==='KeyA')parry(-1)
   if(u==='ArrowRight'||u==='KeyD')parry(1)
   if((S.phase==='ready'||S.phase==='wait')&&/^(Arrow|Key[WASD])/.test(u)){
    let d=/Right|Down|KeyD|KeyS/.test(u)?1:-1
    S.follow=1+((S.follow?S.follow-1+d:0)+S.pool.length)%S.pool.length
   }
  }
  if(a==='up'&&(u==='Space'||u==='Enter'))downKey=false
 }
 if(S.follow&&S.pool[S.follow-1]){aimX=S.pool[S.follow-1].x;aimY=S.pool[S.follow-1].y}
}

function dashLength(i){return [31,38,33,39,34,47,49,42,39,S.breached?60:50][i]}

function world(z,t){
 let im=imgs[z],h=[.328,.344,.333][z]*im.height
 c.drawImage(im,0,0,im.width,h,0,0,1600,sy)
 c.drawImage(im,0,h,im.width,im.height-h,0,sy,1600,900-sy)
 for(let j=0;j<18;j++){
  let x=-165+197*j-30*sin(.014*t+j)
  path('M'+x+' 301 l'+(26+j*4)+' 0 -235 550 -141 0',z===1?'#ffd3a30b':'#bafff90b')
 }
 if(z!==2)for(let j=0;j<4;j++){
  let x=1620-((t*.56+j*60+135) %1720),y=120+38*sin(.009*t+j)
  save(x,y,.14,.9-j*.12);let a=6*sin(t*.093+j)
  path('M-17 '+a+' Q-10 -6 0 3 Q9 -6 17 '+a+' Q10 -3 0 6 Q-10 -3 -17 '+a,ink);end()
 }
 for(let j=0;j<96;j++){
  let x=rand(51+j)*1610,y=sy-14+18*rand(j),q=sin(t*.044+j*19)
  ln(x+q*8,y,x+q*8+((q+1)*17),y,iv+'96',1+rand(j+2)*3)
  if(q>.91&&j%5===0)star(x,y,64*(q-.91),iv)
 }
 ln(0,sy,1600,sy,'#ffe7bcad',3)
 for(let j=1;j<116;j++){
  let x=rand(j-9)*1620+14*sin(t*.01+j),y=900-(rand(j+3)*620+t*(rand(j)/2+.19))%596,r=1+rand(j+17)*3
  c.globalAlpha=.35+.25*cos(t*.038+j*9)
  if(j%3===1){oval(x,y,r,r,'#dcffff4a');oval(x-r*.4,y-r*.4,r*.5,r*.5,iv)}
  else if(z===2&&j%5===0)star(x,y,1.35*r,butter,t*.03+j)
  else oval(x,y,r*.62,r*.62,iv)
 }
 c.globalAlpha=1
 for(let l=0;l<2;l++)for(let j=0;j<13;j++){
  let x=1740-(t*(.58+l*.2)+rand(j)*213+l*992+521)%1990,y=540+rand(j-4)*102+l*141+9*sin(j+t*.023)
  oval(x,y,15,4,'#03375655')
  path('M'+(x+8)+' '+y+' l15 -7 -2 14 Z','#03375655')
 }
}
function seagrass(z,t){
 let pal=['#095264','#183a55','#0d3162'][z]
 for(let side of [-1,1]){
  save(side===1?0:1600,913);c.scale(side,1)
  for(let j=0;j<19;j++){
   let x=rand(j+side*.13)*320-60,h=(310-x)*(.32+rand(j+side*.27)*.78),n=sin(.012*t+j)*26
   save(x,0);path('M0 0 Q-32 '+(-h*.5)+' '+(5+n)+' '+(-h)+' Q'+(6+n)+' '+(-h*.71)+' 20 0',pal+'c9');end()
  }
  end()
 }
}
function castLine(t){
 let h=S.hook, f=S.pool[S.focus],m=S.phase,flex=clamp(S.tension/95)
 let x=261,y=sy-8+3*sin(t*.037)
 if(m==='sail')x-=520*(1-clamp(S.age/89))**3
 if(m==='menu')x=675
 if(m==='end')x=440
 if(m==='leap'){
  let g=clamp(S.age/52)
  h={x:mix(360,747,g),y:320-184*env(g)+121*g}
  fish(f.id,h.x,h.y,fishData[f.id][1]*(1+g*.8),1,t*.17,g*T-1)
 }
 if(m==='result'||m==='breach'||S.overlay==='book')h=null
 let ang=m==='cast'?env(S.age/31)*-.25:0
 let u=x+244+53*flex,v=y-180+115*flex+9*sin(.037*t)
 if(ang){u+=sin(ang)*320;v+=ang*126}
 for(let j=0;j<9;j++){
 let xx=x+68*sin(j*67+t*.027),yy=sy+j*5
 ln(xx-32,yy,xx+41,yy,'#09436346',3.5)
 if(j%2)ln(xx-42,yy+3,xx+16,yy+3,'#fcba6d83',3)
}
boat(t,x,y,held()&&m==='fight')
for(let j=0;j<7;j++){
 let xx=x-120+44*j+10*cos(.05*t+j),yy=sy+1+3*sin(t*.08+j)
 ln(xx-18,yy,xx+19,yy,iv+'cf',2.5)
}
 save(x,y);let a=u-x,b=v-y
 let st='M11 -24 Q'+(a*.57)+' '+(-165+ang*133)+' '+a+' '+b
 path(st,null,deep,8);path(st,null,butter,3)
 oval(53,-62,12,12,deep);oval(53,-62,7,7,red)
 oval(31,-42,12,10,iv);end()
 if(m==='menu'||m==='end')h={x:u+20*sin(t*.026),y:395+7*sin(t*.036)}
 if(!h)return
 let strain=m==='fight'&&S.tension>72,li=strain?'#ff6451':iv
 let ax=h.x,ay=h.y
 if(m==='lure'&&S.age>30)ay+=8*sin(t*.5)
 if(m==='fight'||m==='leap')path('M'+u+' '+v+' Q'+((u+ax)/2)+' '+((v+ay)/2+(held()?0:50))+' '+ax+' '+ay,null,li,3)
 else if(m==='cast')ln(u,v,ax,ay,iv,3)
 else{
  path('M'+u+' '+v+' Q'+((u+ax)/2)+' '+((v+sy)/2+39)+' '+ax+' '+sy,null,deep+'b9',5)
  path('M'+u+' '+v+' Q'+((u+ax)/2)+' '+((v+sy)/2+39)+' '+ax+' '+sy,null,iv,2.6)
  ln(ax,sy,ax,ay,iv,2.4)
  save(ax,sy+3*sin(t*.157)+(m==='bite'?34:0),.07*cos(t*.16))
  for(let j=0;j<2;j++){
   c.beginPath();c.ellipse(0,0,24+j*20+8*sin(t*.07),5+j*5,0,0,T);c.strokeStyle=iv+'91';c.lineWidth=2;c.stroke()
  }
  ln(0,-6,0,-37,red,5);oval(0,0,10,21,red);oval(0,7,10,10,iv)
  end()
 }
 if(m!=='fight'&&m!=='leap'){
  save(ax,ay,sin(t*.1)*.28)
  glow(0,0,43,'#fff16c9f');path('M-4 0 L-5 11 C-1 25 14 18 9 5',null,iv,4)
  oval(0,0,9,11,'#fc622d');star(-4,-4,4);end()
 }
}
function ring(x,y,r,val,line,w=5){
 c.beginPath();c.arc(x,y,r,-PI/2,-PI/2+val*T);c.strokeStyle=line;c.lineWidth=w;c.stroke()
}
function bubbles(){
 for(let p of S.fx){
  c.globalAlpha=1-p.f/p.max
  if(p.type)star(p.x,p.y,p.r*2,p.col,p.f*.1)
  else oval(p.x,p.y,p.r,p.r*1.27,p.col)
 }
 c.globalAlpha=1
}
function button(id,label,x,y,w,h=65,style=0,font=26){
 buttons.push({id,x,y,w,h})
 let hover=abs(mx-x)<=w/2&&abs(my-y)<=h/2
 save(x,y+(hover?down?4:-3:0))
 box(-w/2,-h/2+4,w,h,'#06263cb8',h*.49)
 box(-w/2,-h/2,w,h,hover?'#fff3a1':style===1?butter:style===2?iv:ink,h*.49)
 txt(label,0,1,font,hover||style?deep:iv)
 end()
}
function caption(text,x=800,y=838,tone=iv){
 let w=text.length*29+72
 box(x-w/2,y-31,w,65,'#03223be8',33)
 txt(text,x,y,28,tone)
}
function badge(t){
 paper(197,75,330,100,ink)
 txt('0'+(1+S.z)+'     '+places[S.z],57,54,28,butter,'left')
 txt(areaCount()<2?'钓到两种鱼    '+areaCount()+' / 2':giant()?'找到背着月亮的鱼':S.z===2?'已找到月鲸':'可以启航了',57,96,24,iv,'left')
 if(areaCount()>=2&&S.z<2&&S.phase==='ready')button('isle'+(S.z+1),'去'+places[S.z+1]+'  ›',484,62,208,58,1,24)
 button('book','鱼册  '+Object.keys(S.book).length+'/10',1180,59,186,60,0,24)
 button('mute',muted?'静音':'声音',1358,59,116,60,0,24)
 button('pause','暂停',1501,59,114,60,0,24)
}
function mark(x,y,label,tone=iv){
 let w=label.length*22+37
 box(x-w/2,y-21,w,43,deep+'dd',22);txt(label,x,y,22,tone)
}
function hud(t){
 let m=S.phase,h=S.hook,f=S.pool[S.focus]
 badge(t)
 if(m==='ready'){
  let target=closest(aimX,aimY,36)?.f
  if(!target&&!S.shots)target=S.pool[0]
  if(!target&&giant())target=S.pool[3]
  if(target){
   let r=fishData[target.id][1]*.48+6+3*sin(.08*t)
   save(target.x,target.y,t*.012);c.setLineDash([24,16]);ring(0,0,r,1,butter,3);end()
   mark(clamp(target.x,132,1460),max(343,target.y-r-24),S.book[target.id]?fishData[target.id][0]+'  ✓':'抛竿',butter)
   if(S.follow)star(target.x,target.y,14)
  }
  let str=!S.shots?'点鱼抛竿   ·   或用方向键选鱼，空格抛竿':giant()?'快看，那条背上有月亮的巨鱼！':S.z===0&&areaCount()===1?'再钓一种不同的鱼，就能去落霞礁':S.z===1?'冲刺时松手，或按箭头挑竿':'挑个落点，朝鱼前面抛竿'
  if(t>=S.noteEnd)caption(str)
 }else if(m==='wait'||m==='sink'||m==='cast'||m==='lure'){
  if(f&&m==='lure'){mark(f.x,f.y-78,'…',iv)}
  caption(m==='wait'?'没动静？换个落点。':'先松手，等浮漂沉下去')
 }else if(m==='bite'){
  let y=clamp(h.y-91,385,720)
  ring(h.x,y,41,1,deep,12);ring(h.x,y,41,1-S.age/S.limit,butter,8);oval(h.x,y,35,35,red)
  txt('!',h.x,y,48)
  caption('按住鼠标或空格收线！',800,837,butter)
 }else if(m==='fight'){
  let warn=S.windup,dash=S.charge>0,bad=S.tension>=74,stress=bad||dash
  let col=bad?red:dash?butter:aqua
  let msg=bad?'松开！线要断了':dash?(S.z?'松开保线  ·  顺箭头划动或按键':'鱼在冲刺，快松手'):warn?'准备松手':held()?'收线中':'按住收线'
  paper(800,810,808,125,deep+'ed')
  txt(t<S.noteEnd?S.note:msg,800,790,31,col)
  txt('拉力',470,840,21,iv)
  box(518,831,521,16,'#285366',8);box(518,831,S.tension*5.21,16,col,8)
  ln(916,825,916,853,butter,3)
  txt(Math.ceil(S.dist*S.len/780)+' 米',1122,837,24,iv)
  if(warn){mark(clamp(h.x,180,1380),max(h.y-89,344),'要冲刺了！',butter)}
  if(dash&&S.z){
   let d=-S.dir,x=clamp(h.x+d*131,120,1475),y=h.y-80
   save(x+12*sin(t*.17)*d,y)
   oval(0,0,48,48,deep);ring(0,0,45,S.charge/dashLength(f.id),butter,6)
   c.scale(d,1);path('M-24 -6 L4 -6 L4 -19 L28 0 L4 19 L4 6 L-24 6Z',butter);end()
  }
  if(bad){let g=c.createLinearGradient(0,900,0,690);g.addColorStop(0,'#ff4f3f59');g.addColorStop(1,'#ff4f3f00');box(0,690,1600,210,g)}
 }
 if(t<S.noteEnd&&m!=='fight')caption(S.note,800,838,butter)
}

function menu(t){
 for(let n=0;n<3;n++)fish(n+1,1503-(t*(1.1+n*.23)+n*547)%1800,648+62*n+38*sin(t*.027+n),153,-1,t*.107+n,.03)
 save(800,486+6*sin(t*.033),-.038)
 txt('钓到月亮',4,13,149,deep,'center','FZShuTi',16)
 txt('钓到月亮',0,0,149,iv,'center','FZShuTi',16)
 moon(346,-61,42);star(361,-74,12,iv,t*.04);star(-321,15,15,butter);star(-341,-12,6)
 txt('一  艘  小  船       ·       十  种  鱼',0,110,25,iv,'center','Microsoft YaHei',7)
 end()
 button('begin',Object.keys(S.book).length?'继续出海   ›':'出海   ›',800,710,329,89,1,38)
 button('book','鱼册',701,813,169,59,0)
 button('mute',muted?'静音':'声音',896,813,170,59,0)
 if(lastTape)button('playback','上局回放',1475,56,178,58,0,22)
 if(Object.keys(S.book).length)button('reset','从头出海',1290,56,173,58,0,22)
}
function sail(t){
 let u=S.age/110,k=clamp((1-u)*6)
 c.globalAlpha=k
 let msg=giant()?'月亮，怎么游起来了？':['爷爷说，在这里能钓到月亮。','礁边的鱼脾气大，别硬拽。','沿着月光走，去找最大的鱼。'][S.z]
 save(800,528+(1-clamp(u*5))**3*117)
 txt('第 '+['一','二','三'][S.z]+' 站',0,-95,26,butter,'center','Microsoft YaHei',7)
 txt(giant()?'月下之约':places[S.z],0,-12,95,iv,'center','FZShuTi',13)
 txt(msg,0,90,31,iv,'center','Microsoft YaHei',8)
 end();c.globalAlpha=1
}
function result(t){
 let id=S.pool[S.focus].id
 box(-15,-15,1640,930,'#001f3ea8')
 save(800,445,-.024,1+.07*env(S.age/26))
 paper(0,0,779,678)
 txt(S.newFish&&Object.keys(S.book).length===10?'十 种 鱼   ·   满 册 了！':S.newFish?'鱼 册  ·  新 发 现':S.record?'最 大 纪 录':'今 日 渔 获',0,-275,27,'#b1442b')
 txt(fishData[id][0],0,-203,61,ink,'center','FZShuTi')
 for(let j=0;j<5;j++)ln(-327,-110+j*43,329,-110+j*43,'#b6cdbb8f',1.5)
 oval(0,69,196,17,'#dfbd842f')
 fish(id,0,-28,370,1,t*.066)
 if(S.bonus>0){save(270,-141,.11);ring(0,0,64,1,'#ba482f',4);ring(0,0,59,1,'#ba482f',1.6);txt('挑 竿',0,-17,22,'#b3422b');txt('× '+S.bonus,0,17,31,'#b3422b');end()}
 if(Object.keys(S.book).length===10){for(let n=0;n<10;n++)star(-224+50*n,-311,9+5*cos(n+t*.091),'#ecad2e')}
 txt(fishData[id][6],0,130,25,ink)
 txt(S.weight.toFixed(1)+' cm   ·   '+(id===9?'月下之约':places[S.z]+'  '+areaCount()+'/3'),0,188,26,'#a74926')
 end()
 if(S.age>10){
  if(id===9)button('go','放它回家   ›',800,717,310,70,1)
  else if(areaCount()>=2&&S.z<2){
   button('more','留下钓鱼',654,714,199,66)
   button('go','去'+places[S.z+1]+'   ›',922,710,284,70,1)
  }else button('go',giant()?'循着月光   ›':'再抛一竿   ›',800,712,285,71,1)
 }
}
function finish(t){
 let v=clamp(S.age/220)
 let y=477-260*env(v)
 let x=320+v*931
 if(S.age>220){x=800+453*cos((S.age-220)*.010);y=511+15*sin(t*.033)}
 let r=v<1?-.5*cos(v*PI):.015
  
 fish(9,x,y,555,v<1?1:(sin((S.age-220)*.01)>0?-1:1),t*.059,r)
 if(S.age<210){caption('月亮太大，带不走。',800,832,iv);return}
 txt('下次满月见',800,679,72,iv,'center','FZShuTi',12)
 txt('鱼册  '+Object.keys(S.book).length+' / 10    ·    上岸  '+S.caught+' 尾    ·    脱钩  '+S.broken+' 次',800,746,26,iv,'center','Microsoft YaHei',6)
 button('atlas','看鱼册',559,831,206,66);button('menu','回港',799,831,207,66);button('free','自由垂钓',1041,831,208,66,1)
}
function panel(t){
 buttons=[]
 box(0,0,1600,900,'#02192fd6')
 if(S.overlay==='book'){
  paper(800,442,1300,751)
  txt(Object.keys(S.book).length===10?'十 鱼 满 册   ✦':'岛  海  鱼  册',800,135,48,ink,'center','FZShuTi')
  button('close','合上',1321,138,151,57,0,23)
  for(let i=0;i<10;i++){
   let x=304+i%5*246,y=260+233*floor(i/5),known=S.book[i]
   if(i%5!==4)ln(x+124,y-76,x+124,y+128,'#d4cca3',2)
   if(!known)c.globalAlpha=.1
   fish(i,x,y,137,1,t*.041+i)
   c.globalAlpha=1
   txt(known?fishData[i][0]:'？',x,y+78,27,ink)
   txt(known?S.book[i].toFixed(1)+' cm':places[min(2,floor(i/3))],x,y+114,21,'#9d602c')
  }
  ln(216,419,1384,419,'#d4cca3',2)
  txt('抵达过的海湾可以随时返航',800,659,23,ink)
  for(let i=0;i<3;i++){
   let ok=!i||areaCount(i-1)>=2
   if(ok)button('isle'+i,places[i],500+300*i,742,266,67,i===S.z?1:0)
   else txt('前站钓两种鱼解锁',500+300*i,742,22,'#a86c44')
  }
 }else{
  paper(800,444,724,570)
  txt('歇一歇',800,244,61,ink,'center','FZShuTi')
  txt('点鱼抛竿，咬钩时按住收线',800,345,28,ink)
  txt('冲刺时松手，出现箭头可顺势滑动',800,392,27,ink)
  txt('键盘    方向键选鱼或挑竿    空格抛竿或收线',800,451,21,'#8b5328')
  button('close','继续钓鱼',800,546,306,72,1,32)
  button('menu','回港',633,651,251,62)
  button('reset','重新开始',957,651,251,62)
 }
}
function draw(){
 let {t,z,phase:m}=S;buttons=[]
 c.lineCap=c.lineJoin='round';save(S.shake*sin(t*6),S.shake*cos(t*4))
 world(z,t)
 if(m!=='menu'&&m!=='end')for(let [j,f] of S.pool.entries()){
  if(j===S.focus&&['result','leap','breach'].includes(m))continue
  let active=j===S.focus,r=sin(t*.046+j)*.06
  if(active&&m==='fight'){
   r=(.39+sin(.115*t)*.14)*-f.dir
   if(S.charge>0)for(let k=0;k<5;k++)ln(f.x+30,f.y-44+k*22,f.x-62*S.dir,f.y-32+k*22,'#b4f7ff75',2)
  }
  if(m==='sail')c.globalAlpha=.32
  if(S.focus!==-1&&!active)c.globalAlpha=.39
  fish(f.id,f.x,f.y,fishData[f.id][1],f.dir,t*(active&&m==='fight'?.235:.088)+j,r)
  c.globalAlpha=1
 }
 castLine(t)
 seagrass(z,t)
 if(m==='breach')breach(t)
 else if(m==='menu')menu(t)
 else if(m==='sail')sail(t)
 else if(m==='result')result(t)
 else if(m==='end')finish(t)
 else if(m!=='leap')hud(t)
 bubbles()
 if(S.flash>0)box(-40,-40,1680,980,'rgba(255,244,206,'+S.flash*.042+')')
 end()
 if(S.overlay)panel(t)
 if(player){mark(132,854,'回放中 · 点按退出')}
 canvas.style.cursor=buttons.some(o=>abs(mx-o.x)<o.w/2&&abs(my-o.y)<o.h/2)?'pointer':m==='ready'?'crosshair':'default'
}

function breach(t){
 let p=clamp(S.age/96),x=mix(S.bx,1002,p)+133*env(p),y=431-226*env(p)
 fish(9,x,y,450+181*env(p),1,t*.12,-.69*cos(PI*p))
 for(let i=0;i<44;i++)star(x-rand(i+12)*530*env(p),y+rand(i)*112,7*env(p),butter,t*.04)
 caption('它借着浪跳起来了！',800,818,butter)
}

let origin={},tapePos=0,queue=[],justReset=false
function reinit(book){
 if(!player&&S&&S.phase!=='menu'&&tickNo>30)storeTape()
 origin={...book};init(origin);record=[];justReset=true;draw()
}
function storeTape(){
 if(!S||qa||player||S.phase==='menu'||tickNo<30)return
 let snap={events:record,origin,frames:tickNo}
 try{localStorage.setItem(slot,JSON.stringify(snap));lastTape=snap}catch{}
}
function startReplay(){
 player=lastTape
 init(player.origin);tapePos=0;record=[];justReset=true;draw()
}
function frame(actions=[],paint=true){
 if(!player&&actions.length)audioEnabled=true
 if(player){
  if(tickNo>=player.frames||actions.some(a=>a[0]==='down'||a[0]==='press')){
   player=null;reinit(best);justReset=false;draw();return
  }
  actions=[]
  while(tapePos<player.events.length&&player.events[tapePos][0]===tickNo)actions.push(player.events[tapePos++].slice(1))
 }else if(!film)for(let a of actions)record.push([tickNo,...a])
 input(actions)
 if(justReset){justReset=false;return}
 if(!S.overlay)update()
 tickNo++
 if(paint)draw()
 if(!qa&&tickNo%420===0)storeTape()
}
function state(){
 let a=S.pool[S.focus]
 return {tick:tickNo,t:S.t,phase:S.phase,age:S.age,z:S.z,spot:places[S.z],overlay:S.overlay,hook:S.hook&&{...S.hook},focus:S.focus,aim:[aimX,aimY],tension:S.tension,dist:S.dist,dir:S.dir,charge:S.charge,cool:S.cool,counter:S.counter,held:held(),book:{...S.book},broken:S.broken,caught:S.caught,fish:S.pool.map(f=>({...f,name:fishData[f.id][0]})),buttons:buttons.map(b=>({...b})),muted}
}
function buildDemo(){
 let tape=[],k=0,want=[0,1,3,4,6,7,9]
 let muteBefore=muted;muted=true
 init({});draw()
 for(let i=0;i<5400;i++){
  let a=[]
  if(i===116||S.phase==='sail'&&S.age===94||S.phase==='result'&&S.age===114)a=[['down','Space']]
  if(S.phase==='ready'&&S.age>52){
   let id=want[S.caught],f=S.pool.find(v=>v.id===id)
   if(!f)break
   a=[['press',round(f.x),round(f.y)]]
  }
  if(S.phase==='bite'&&S.age===22)a=[['down','Space']]
  if(S.phase==='fight'){
   if(S.charge>0&&S.z!==0&&S.charge===dashLength(S.pool[S.focus].id)-15)a=[['down',S.dir===1?'ArrowLeft':'ArrowRight']]
   if(held()&&(S.tension>78||S.charge>0))a.push(['up','Space'])
   if(!held()&&S.tension<48&&S.charge===0)a.push(['down','Space'])
  }else{
   if(!a.length&&downKey)a=[['up','Space']]
   if(!a.length&&down)a=[['release',mx,my]]
  }
  if(tape.at(-1)?.[1]==='down'&&tape.at(-1)[2].startsWith('Arrow'))a.push(['up',tape.at(-1)[2]])
  for(let e of a)tape.push([i,...e])
  frame(a,false)
  if(S.phase==='end'&&S.age>410)break
 }
 tape.push([tickNo-1,'up','KeyZ'])
 init({});record=[];muted=muteBefore;audioEnabled=false;draw()
 return tape
}
async function start(){
 await Promise.all([0,1,2].map(async i=>{let im=imgs[i]=new Image();im.src=i+'.webp';await im.decode()}))
 if(!qa)try{
  best=JSON.parse(localStorage.getItem(key)||'{}');lastTape=JSON.parse(localStorage.getItem(slot)||'null')
 }catch{}
 let demo=film?buildDemo():[]
 init(best);draw()
 if(film||qa)window.showcase={step:a=>frame(a),state,demo}
 if(film)return
 let seen=0,acc=0
 function raf(ts){
  acc+=min(100,seen?ts-seen:0);seen=ts
  if(acc>=1000/60){
   while(acc>=1000/60){frame(queue,false);queue=[];acc-=1000/60}
   draw()
  }
  requestAnimationFrame(raf)
 }
 requestAnimationFrame(raf)
 function mouse(a,e){
  let r=canvas.getBoundingClientRect()
  queue.push([a,round(1600*(e.clientX-r.x)/r.width),round(900*(e.clientY-r.y)/r.height)])
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);mouse('press',e)}
 canvas.onpointermove=e=>mouse('move',e)
 canvas.onpointerup=canvas.onpointercancel=e=>mouse('release',e)
 window.onkeydown=e=>{if(e.repeat)return;if(!e.metaKey&&!e.ctrlKey){if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();queue.push(['down',e.code])}}
 window.onkeyup=e=>queue.push(['up',e.code])
 window.onblur=()=>{if(!S.overlay&&S.phase!=='menu'&&!player)queue.push(['up','Space'],['release',0,0],['down','Escape']);storeTape()}
 window.addEventListener('pagehide',storeTape)
}
start()