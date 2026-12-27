/* 潮生旅社 · 1967   /   All drawings & effects are rendered on the same 16:9 canvas. */
(() => {
'use strict';
const canvas=document.getElementById('game'), c=canvas.getContext('2d',{alpha:false});
const W=1600,H=900,pi=Math.PI,tau=pi*2,{sin,cos,abs,min,max,floor}=Math;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)), ease=v=>1-(1-clamp(v))**3;
const film=new URLSearchParams(location.search).has('film');
const CREAM='#fff1c9', SILK='#f1dfb3', GOLD='#dfb367', CYAN='#8af3e4', RED='#ff8362', INK='#071619';
const KAI='"KaiTi","STKaiti","Kaiti SC","FangSong",serif',SONG='"STZhongsong","Songti SC","SimSun",serif', HEI='"Microsoft YaHei","PingFang SC",sans-serif',FIG='Georgia,serif';
const storage='tz-chaosheng-67-v1', getLocal=key=>{if(!film)try{return JSON.parse(localStorage.getItem(storage+key))}catch{}}, saveLocal=(key,v)=>{if(!film)try{localStorage.setItem(storage+key,JSON.stringify(v))}catch{}};
let muted=getLocal(':mute')===true;
window.FestivalMusic?.bindMuted(()=>muted);
let nights=getLocal(':nights')||0, record=getLocal(':last')||null, collection=getLocal(':ends')||[];
const art={};
const save=()=>c.save(),rest=()=>c.restore(),tr=(x,y)=>c.translate(x,y),rot=t=>c.rotate(t),sc=(x,y=x)=>c.scale(x,y),fade=a=>c.globalAlpha*=clamp(a);
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function edge(x,y,w,h,col,n=1){c.strokeStyle=col;c.lineWidth=n;c.strokeRect(x,y,w,h)}
function series(g,cols){cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
const ramp=(x,y,a,b,...cols)=>series(c.createLinearGradient(x,y,a,b),cols),vert=(y,h,...cols)=>ramp(0,y,0,y+h,...cols);
function glow(x,y,r,color,amount=1){save();fade(amount);let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g);rest()}
function finish(fill,stroke,n=1){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=n;c.stroke()}}
function oval(x,y,w,h,fill,stroke,n=1){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);finish(fill,stroke,n)}
function dot(x,y,r,fill,stroke,n){oval(x,y,r,r,fill,stroke,n)}
function arc(x,y,r,s,t,col,n){c.beginPath();c.arc(x,y,r,s,t);finish(null,col,n)}
function line(x,y,a,b,col,n=1){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);finish(null,col,n)}
function poly(pts,fill,stroke,n=1){c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();finish(fill,stroke,n)}
function draw(d,fill,stroke,n=1){let p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=n;c.stroke(p)}}
function text(str,x,y,size,col=CREAM,align='center',font=HEI,bold=0,limit){
 c.font=(bold?'bold ':'')+size+'px '+font;c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(str,x,y,limit??1800)
}
function diamond(x,y,r,fill,stroke,n){poly([x,y-r,x+r,y,x,y+r,x-r,y],fill,stroke,n)}
function near(x,y,r){return (mx-x)**2+(my-y)**2<=r*r}
function box(x,y,w,h){return abs(x-mx)<=w/2&&abs(y-my)<=h/2}
function rng(seed){return()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}}
const rand=rng(6767),rain=Array.from({length:185},()=>[rand()*W,rand()*H,rand()*7+8,rand()]);
function soft(x,y,r){c.shadowColor='#030808eb';c.shadowOffsetX=x;c.shadowOffsetY=y;c.shadowBlur=r}
function uiclear(){c.shadowColor='transparent';c.shadowOffsetX=0;c.shadowOffsetY=0;c.shadowBlur=0}
let ac,master,hiss,noise,ambient;
function wake(){
 if(film||muted)return;
 try{
 if(!ac){
  ac=new AudioContext();master=ac.createGain();master.connect(ac.destination);master.gain.value=.63;
  noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);let b=noise.getChannelData(0),rnd=rng(47);for(let i=0;i<b.length;i++)b[i]=rnd()*2-1;
  let sea=ac.createBufferSource();sea.buffer=noise;sea.loop=true;
  hiss=ac.createBiquadFilter();hiss.frequency.value=400;hiss.type='lowpass';
  ambient=ac.createGain();ambient.gain.value=.065;sea.connect(hiss).connect(ambient).connect(master);sea.start();
 }
 if(ac.state==='suspended')ac.resume();master.gain.setTargetAtTime(.63,ac.currentTime,.025)
 }catch{}
}
function burst(f1,f2,dur,vol,delay=0,type='sine'){
 if(!ac||muted||film)return;
 let a=ac.currentTime+delay, g=ac.createGain(),src,osc;
 if(type==='noise'){
   src=ac.createBufferSource();src.buffer=noise;osc=ac.createBiquadFilter();osc.type='bandpass';osc.Q.value=.69;src.connect(osc)
 }else{src=osc=ac.createOscillator();src.type=type}
 osc.frequency.setValueAtTime(f1,a);osc.frequency.exponentialRampToValueAtTime(f2,a+dur);
 g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(vol,a+.007);g.gain.exponentialRampToValueAtTime(.0001,a+dur);
 osc.connect(g).connect(master);src.start(a);src.stop(a+dur+.01)
}
function sound(id){
 if(!ac||muted||film)return;
 switch(id){
 case 'click':burst(995,334,.065,.04);burst(3800,600,.06,.06,0,'noise');break;
 case 'shutter':burst(1800,200,.09,.31,0,'noise');burst(430,97,.11,.14);burst(5500,150,.14,.34,.10,'noise');burst(700,305,.08,.06,.12);break;
 case 'mark':burst(3000,700,.17,.18,0,'noise');burst(2200,900,.13,.12,.085,'noise');break;
 case 'stamp':burst(126,42,.27,.24);burst(1300,170,.29,.25,0,'noise');burst(580,410,.12,.037,.08);break;
 case 'bell':for(const [f,v]of[[1191,.075],[1186,.05],[2354,.042],[3632,.02]])burst(f,f-.7,1.5,v);burst(4170,590,.09,.08,0,'noise');break;
 case 'chill':burst(114,33,2.7,.25);burst(71,30,2.1,.22,.09);burst(3100,280,1.25,.16,0,'noise');burst(907,94,1,.027,.03,'triangle');break;
 case 'surf':burst(430,128,2.4,.4,0,'noise');burst(91,35,2.3,.18);break;
 case 'horn':burst(141,139,2.8,.083,.06,'triangle');burst(138,138,2.67,.072,.084);burst(278,277,2.11,.048,.12);break;
 case 'drop':burst(380,1222,.141,.1);burst(1107,807,.36,.034,.057);break;
 case 'phone':for(let i=0;i<8;i++){burst(1260,1257,.118,.062,.047*i);burst(2027,2038,.156,.047,.047*i)}break;
 }
}
function toggleMute(){
 muted=!muted;saveLocal(':mute',muted);window.FestivalMusic?.setMuted(muted);
 if(!muted){wake();sound('click')}else if(ac)master.gain.setTargetAtTime(0,ac.currentTime,.015)
}
// Each exposure can carry one discrepancy. The first negative teaches the comparison.
const names=['雨衣姑娘','摆渡人','三〇七室','青衣','记者','故人'],
times=['00:07','01:14','02:30','03:09','04:21','04:57'],
talk=['“ 给三〇七的信。您还记得我吗？ ”','“ 有个小姑娘，让我给你留个座。 ”','','“ 您还是那晚的模样，一点没老。 ”','“ 这张讣告上的照片，是您吧？ ”','“ 爸，我来接你下班了。 ”'],
echoes=[
 ['雨衣落在地上。里面只有一封信。','「 爸，我梦见有个和我长得一样的人，先我一步去了旅社。」'],
 ['他留下一把小钥匙，齿缝里都是沙。','楼上响起电话铃。那间屋子，已经二十年没住过人了。'],
 ['枕头下有一行铅笔字。「 爸爸，等我长大就来接班。」','海啸那晚，我把六岁的阿汐抱上渡船，转身回来敲钟。'],
 ['她哼的那支摇篮曲，我也会唱。','「 爸，我今年二十六了。镇上再也没人唱那支歌了。」'],
 ['一张发黄的旧报纸，从照相机背后掉出来。','一九四七年，潮生旅社沉没。守夜人林舟，殉职。'],
 ['信末的落款，被泪水洇开了。','「 海上那间旅社，每年今夜都会亮灯。我认得，是你。」']
];
const endings=[
 ['满潮','第三盏灯熄了。门外的海水涌上柜台。','有谁在我耳边说，明晚，又该你值班了。'],
 ['错渡','渡船吃不住一个亡魂的重量。','我踏上甲板，海就从脚底漫了上来。'],
 ['留灯','我挂上「客满」的牌子。','明年此夜，我还会为她亮一盏灯。'],
 ['潮汐信','我把回信折成小船，轻轻搁上水面。','那天早上，阿汐终于收到我迟了二十年的信。'],
 ['日出','「 阿汐，今天我下班了。陪你看一场日出吧。」','她笑着抬起头。海上那间旅社，一盏一盏地熄了灯。']
];
const clues=['眼睛','胸针','挂钟','鱼缸','窗玻璃','房牌','船画'],
proof=['双眼变得惨白，淌下两行黑泪','胸前的月牙变成了八角星','挂钟的长针指向了另一边','一条游鱼只剩下鱼骨','窗上多了一只手印','三〇七的房牌变成了七〇三','画里的帆船烧了起来'];
const actors=[0,1,null,2,3,0];
const person=[
 [0,448,227,190,212,267,203,123,500],
 [450,442,665,638,184,709,181,741,485],
 [893,437,1104,1068,235,1146,227,1018,594],
 [1335,439,1565,1526,203,1596,201,1472,501]];
const roomItems=[[251,518,80,'小熊'],[1520,270,80,'雨衣'],[1430,480,68,'电话'],[420,770,95,'木马'],[988,772,73,'纸船']];
let phase='title', index=0, t=0, f=0, sceneAge=0, lastSwitch=-40, mx=-300,my=-300;
let rules=false,pause=false,pressing=null,note='',expiry=-1,plate=0,seen=1,marked=-1;
let plan, lamps=3, verdict, rStep=0, rStart=0, rWatch=false, rSolved=false, end=0, seed=0;
let tape=[],watch=null,runLast=false;
let spots,cast,plates,folding=false,fold=0,foldTarget=0,launch=0; const pending=[];
function pickPlan(n){
 const r=rng((n+8)*112397);let mixed=[1,2,3,4,5,6,0];for(let i=mixed.length-1;i;i--){let j=floor(r()*(i+1));[mixed[i],mixed[j]]=[mixed[j],mixed[i]]}
 const pair=v=>r()<.5?[v,-1]:[-1,v];
 return {frames:n===0?[[0],[-1],[],[5,-1],[-1,3],[-1,-1]]:[[0],[r()<.47?mixed[0]:-1],[],pair(mixed[1]),pair(r()<.55?mixed[2]:-1),pair(r()<.5?mixed[3]:-1)],
 mem:n===0?[0,1,4]:[r()<.5?1:2,r()<.5?3:0,4]}
}
function alertFor(s,length=148){note=s;expiry=f+length}
function change(next){phase=next;sceneAge=0;pressing=null;expiry=-1}
function visit(i){
 index=i;cast=actors[i];plate=0;seen=1;marked=-1;plates=plan.frames[i];lastSwitch=-80;
 if(i===2){change('room');rStart=75;rWatch=true;rStep=0;sound('phone');return}
 change('inspect');let a=person[cast],offset=800-a[2];
 spots=[[800,55+(a[4]+a[6])/2,86,59],[offset+a[7],55+a[8],57,59],[1385,198,69,72],[462,640,104,91],[532,303,79,112],[1134,286,59,91],[161,206,104,112]];
 sound('bell')
}
function start(n,replay=null){
 seed=n;plan=pickPlan(n);watch=replay?{data:replay.e,i:0,limit:replay.length}:null;
 f=0;pause=false;rules=false;lamps=3;rSolved=false;tape=[];runLast=false;
 visit(0);sound('surf')
}
function title(){
 watch=null;pause=false;rules=false;change('title');window.FestivalMusic?.setPaused(false)
}
function paused(v){
 if(v&&!watch&&(pressing||folding))tape.push([f,'cancel']);
 pause=v;rules=false;pressing=null;folding=false;window.FestivalMusic?.setPaused(v);
 if(ac)ambient.gain.setTargetAtTime(v?0:.065,ac.currentTime,.06);sound('click')
}
function anomaly(){return plates.find(v=>v>=0)??-1}
function fullSeen(){return seen===(1<<(plates.length+1))-1}
function switchPlate(){
 let p=(plate+1)%(plates.length+1);plate=p;seen|=1<<p;lastSwitch=f;
 expiry=-1;sound('shutter');if(plate&&plates[p-1]===0)sound('chill')
}
function decide(){
 if(!fullSeen()){alertFor('还差一张底片。先按空格换片。');sound('click');return}
 const found=anomaly(),ok=found===marked;verdict={ok,found,marked,action:marked<0?'上船':'留店'};
 if(!ok)lamps--;savingResolve()
}
function savingResolve(){
 change('response');
 if(index!==2){plate=verdict.found<0?0:plates.indexOf(verdict.found)+1;sound(verdict.ok?'stamp':'chill')}
 else sound(verdict.ok?'bell':'chill')
}
function nextPage(){
 if(!lamps){complete(0);return}
 if(index===5){change('choice');sound('horn');return}
 visit(index+1)
}
function complete(k){
 change('ending');end=k;if(k>=2)sound('horn');else sound('surf')
 if(!watch&&!film){
  if(!collection.includes(k))collection.push(k);nights++;
  record={n:seed,e:tape,length:f+1};saveLocal(':last',record);saveLocal(':nights',nights);saveLocal(':ends',collection)
 }
}
function memoryHit(h){
 if(h<0)return;
 if(rWatch){alertFor('等三处回忆依次亮完，再照顺序轻触。',94);return}
 if(plan.mem[rStep]===h){
  ++rStep;sound('drop');expiry=-1;
  if(rStep===3){rSolved=true;verdict={ok:true};savingResolve()}
 }else{rStep=0;sound('chill');alertFor('顺序不对。按空格可重看倒影。')}
}
function findHot(){
 const items=phase==='room'?roomItems:spots;
 return items?.findIndex(([x,y,w,h])=>((x-mx)/w)**2+((y-my)/(typeof h==='number'?h:w))**2<1.18)??-1
}

function canNext(){return sceneAge>28}
function select(h){if(h<0)return;marked=marked===h?-1:h;sound('mark');expiry=-1}
function replay(){if(record)start(record.n,record);else{alertFor('完成一次值夜后，底片会保存在这里。');sound('click')}}
function rewindMem(){rStep=0;rStart=sceneAge+18;rWatch=true;expiry=-1;sound('shutter')}
function clickOn(key,point){
 let yes=key==='Enter',sp=key==='Space',esc=key==='Escape',tap=(x,y,w,h)=>point&&box(x,y,w,h);
 if(key==='KeyM'||(point&&near(1431,57,38))){toggleMute();return}
 if(rules){if(esc||yes||sp||point){rules=false;sound('click')}return}
 if(phase==='title'){
  if(yes||sp||tap(348,556,396,90)){start(nights);return}
  if(key==='KeyH'||tap(348,662,334,69)){rules=true;sound('click');return}
  if(key==='KeyR'||tap(348,741,355,65)){replay();return}
  return
 }
 if(phase==='ending'){
  if(sceneAge>36&&(esc||yes||sp||tap(1320,820,390,100))){title();sound('click');return}
  if(sceneAge>36&&(key==='KeyR'||tap(266,820,400,100))){start(watch?seed:nights);return}
  return
 }
 if(key==='KeyP'||esc||(point&&near(1529,57,40))){paused(!pause);return}
 if(pause){
  if(yes||sp||tap(800,386,460,77))paused(false);
  else if(key==='KeyH'||tap(800,478,460,75)){rules=true;sound('click')}
  else if(key==='KeyR'||tap(800,572,460,75)){paused(false);start(seed)}
  else if(key==='KeyQ'||tap(800,666,460,75)){paused(false);title()}
  return
 }
 if(watch&&!runLast)return;
 if(phase==='response'){
   if(canNext()&&(yes||sp||point))nextPage();return
 }
 if(phase==='choice'&&canNext()){
   if(key==='Digit1'||tap(800,446,546,89)){if(rSolved){change('fold');fold=foldTarget=launch=0;folding=false;sound('mark')}else alertFor('纸船留在三〇七，已无法寄信。')}
   if(key==='Digit2'||tap(800,562,546,82))complete(2);
   if(key==='Digit3'||tap(800,677,546,82))complete(1);
   return
 }
 if(phase==='fold'){
  if(launch)return;
  if(yes||sp){foldTarget=1;sound('mark')}
  if(point&&my>198&&my<824){folding=true;foldTarget=max(fold,clamp((mx-480)/640));sound('mark')}
  return
 }
 let n=key?.startsWith('Digit')?Number(key.slice(-1))-1:-1;
 if(phase==='inspect'){
   if(sp||key==='Tab'||tap(199,808,354,148)){switchPlate();return}
   if(yes||tap(1397,809,351,143)){decide();return}
   if(key==='Backspace'){marked=-1;sound('click');return}
   if(n>=0&&n<spots.length){select(n);return}
   if(point&&my<725){pressing={x:mx,y:my,s:f,h:findHot()}}
 }
 else if(phase==='room'){
   if(sp||tap(195,833,308,100)){rewindMem();return}
   if(key==='KeyQ'||tap(1399,833,308,100)){rSolved=false;verdict={ok:false};savingResolve();return}
   memoryHit(n<0?(point?findHot():-1):n)
 }
}
function route(a,fromTape=false){
 const [kind,k,y]=a,click=kind==='press',key=kind==='down'?k:'';
 if(watch&&!fromTape&&!pause&&phase!=='ending'&&kind==='release')return;
 if(kind==='move'||click||kind==='release'){mx=k;my=y}
 if(kind==='up')return;
 if(kind==='cancel'){folding=false;pressing=null;return}
 if(!fromTape&&!watch&&phase!=='title'&&phase!=='ending'&&!pause&&!rules){
  const control=click&&(near(1431,57,39)||near(1529,57,42))||['KeyM','Escape','KeyP'].includes(key);
  if(!control)tape.push([f,...a])
 }
 if((fromTape||!watch)&&phase==='fold'&&folding&&(kind==='move'||kind==='release')){
   foldTarget=max(fold,clamp((mx-480)/640));
   if(kind==='release')folding=false
 }
 if((fromTape||!watch)&&kind==='release'&&pressing){
   if(f-pressing.s<15&&pressing.h>=0&&phase==='inspect'&&pressing.h===findHot())select(pressing.h);
   pressing=null
 }
 if(click||key)clickOn(key,click)
}
function simulate(actions){
 for(const a of actions)route(a);
 if(pause||rules)return;
 if(watch&&phase!=='ending'){
  runLast=true;
  while(watch&&watch.i<watch.data.length&&watch.data[watch.i][0]===f)route(watch.data[watch.i++].slice(1),true);
  runLast=false
 }
 ++f;++sceneAge;t=phase==='title'?t+1:f;
 if(phase==='fold'){
  let before=fold;fold=min(foldTarget,fold+.014);
  if(floor(before*3)!==floor(fold*3))sound('mark');
  if(fold>=.999){
   if(!launch)sound('drop');
   if(++launch>65)complete(lamps===3?4:3)
  }
 }
 if(phase==='room'&&rWatch){
   if(sceneAge>=rStart&&(sceneAge-rStart)%64===0&&sceneAge-rStart<191)sound('drop');
   if(sceneAge>=rStart+192){rWatch=false;expiry=-1;sound('bell')}
 }
 if(phase==='response'&&sceneAge===24&&verdict.ok&&index!==2)sound('bell');
 if((phase==='inspect'||phase==='room')&&sceneAge===87&&index===5)sound('horn');
 if(phase==='inspect'&&sceneAge%60===28){burst(1380,420,.068,.019,0,'noise');burst(680,420,.034,.010)}
 if(phase==='title'&&t%643===200||phase==='inspect'&&sceneAge%793===554)sound('surf');
 if(ac&&t%20===1){hiss.frequency.setTargetAtTime(510+sin(t*.028)*141,ac.currentTime,.13);ambient.gain.setTargetAtTime(phase==='room'?.032:.063+.009*sin(t*.034),ac.currentTime,.12)}
}
function snowRain(whole){
 save();
 if(!whole){c.beginPath();c.rect(433,0,771,480);c.clip()}
 c.beginPath();
 for(let [x,y,s,a]of rain){
  let b=(y+t*s)%940-18, l=(x-(whole?b*.19:b*.028)+1750)%1750;
  if(!whole&&(l<457||l>1188||abs((l-450)%95)<9))continue;
  c.moveTo(l,b);c.lineTo(l-(whole?5:1),b+s*(whole?1.8:1.14))
 }
 finish(null,whole?'#bee7dd2b':'#d6fff954',1.25);rest()
}
function waves(dawn){
 save();
 for(let i=0;i<32;i++){
  let [x,y,s,a]=rain[i],dy=y*.35+551,dx=x+sin(t*.03+a*9)*12;
  if(dawn||dx<467||dx>1080){
   line(dx,dy,dx+(s+5)*a,dy+sin(t*.06+a*3.5)*3,'rgba(255,240,186,'+(sin(a*47+t*.054)+1)*.25+')',1.85)
  }
 }
 rest()
}
function firefly(x,y,s){
 save();tr(x+10*cos(t*.042+s),y+9*sin(t*.038+s));rot(-.35);let k=3+2*sin(t*.4+s);oval(-k,0,k,6,'#ffeabe');oval(k,0,k,6,'#ffdda3');dot(0,0,2.3,'#9a6132');rest()
}
function storm(){
 let wave=t%643;
 if(wave>160&&wave<194){
  let strength=wave<167?.22:wave>178?.14:0;
  save();fade(strength*(1-(wave%11)/20));rect(0,0,W,H,'#c6f5fa');rest()
 }
}
function outScene(){
 c.drawImage(art.outside,0,0,W,H);
 waves(false);snowRain(true);storm();
 for(let [x,y]of[[674,669],[864,347],[1030,281],[1371,143],[1416,375],[883,435],[1040,527],[638,547]]){
  glow(x,y,65,'#ff6b17',.20+.076*sin(t*.06+x))
 }
}
function headerButtons(withPause=true){
 save();
 for(let i=0;i<(withPause?2:1);i++){
  let x=1431+98*i;save();tr(x,57);
  let over=near(x,57,38),a=over?CREAM:GOLD;
  dot(0,0,32,over?'#29423c':'#041415d9',a,1.6);
  if(i===0){poly([-15,-5,-9,-5,0,-13,0,13,-9,5,-15,5],a);
   if(muted){line(7,-6,18,6,a,3);line(7,6,18,-6,a,3)}
   else{arc(0,0,8,-1,1,a,2);arc(0,0,15,-1,1,a,2)}
  }else if(pause){poly([-7,-12,13,0,-7,12],a)}
  else{rect(-9,-11,6,22,a);rect(3,-11,6,22,a)}
  rest()
 }
 rest()
}
function ruleLine(x,y,w,col){
 line(x-w/2,y,x-9,y,col);line(x+9,y,x+w/2,y,col);diamond(x,y,5,col)
}
function stamp(x,y,a,b,sz=42){
 save();tr(x,y);rot(-.043);rect(-sz/2,-sz,sz,sz*2,'#a62d1e');edge(-sz/2+3,-sz+4,sz-6,sz*2-8,'#ffbd81',1.3);
 text(a,0,-sz*.42,sz*.77,'#ffe0b1','center',KAI,1);text(b,0,sz*.42,sz*.77,'#ffe0b1','center',KAI,1);rest()
}
function carved(x,y,w,h,str,accent=GOLD,active=true,size=34){
 let hi=box(x,y,w,h)&&active;save();tr(x,y);
 if(!active)fade(.57);
 let ww=w/2,hh=h/2;
 if(hi)glow(0,0,w*.57,accent,.13);
 const cut=(s)=>[-ww+s+10,-hh+s,ww-s-10,-hh+s,ww-s,-hh+s+10,ww-s,hh-s-10,ww-s-10,hh-s,-ww+s+10,hh-s,-ww+s,hh-s-10,-ww+s,-hh+s+10];
 poly(cut(0),vert(-hh,h,hi?'#305552':'#183338',hi?'#132624':'#09171a'),accent,2);
 poly(cut(5),null,accent+'7a',1);
 for(let m of [-1,1]){diamond(m*(ww-26),0,hi?7:5,null,accent,1.7);if(hi)diamond(m*(ww-26),0,2,accent)}
 text(str,0,2,size,hi?CREAM:accent,'center',SONG,1,w-86);rest()
}
function titleScreen(){
 outScene();rect(0,0,980,H,ramp(0,0,950,0,'#02111595','#02111553','#02111500'));
 save();tr(0,4*sin(t*.011));
 text('一 九 六 七    ·    溪 霞 港',346,155,23,GOLD,'center',SONG);
 ruleLine(347,194,315,GOLD+'a1');
 save();soft(4,6,9);let title='潮生旅社';
 for(let i=0;i<4;i++){
  save();tr(134+i*143,312+[1,-11,3,-6][i]);rot([-.075,.056,-.04,.055][i]);
  text(title[i],0,0,i===0?164:152,vert(-77,145,'#fffadc','#f3dc9b','#c79653'),'center',KAI,1);rest()
 }
 rest();
 stamp(661,314,'夜','渡',35);
 text('海 底 的 旅 社 ， 今 夜 有 客 。',344,435,27,CREAM,'center',KAI);rest();
 carved(348,556,372,84,nights?'再 值 一 夜':'接 过 夜 班',GOLD,true,36);
 for(let [y,label]of[[662,'值 夜 须 知'], [741,'回 看 昨 夜']]){
   let over=box(348,y,345,69),a=over?CREAM:SILK;
   if(y===741&&!record)a='#aab7ad';
   text(label,348,y,29,a,'center',SONG);if(over){diamond(225,y,5,GOLD);diamond(471,y,5,GOLD)}
 }
 if(collection.length)text('已 见 结 局   '+collection.length+'  /  5',348,833,21,GOLD,'center',HEI);
 headerButtons(false);
 if(f<expiry)notice()
}
function helpPage(){
 rect(0,0,W,H,'#041315e9');edge(300,95,1000,716,GOLD,2);edge(309,104,982,698,GOLD+'6a');
 text('值 夜 须 知',800,189,55,CREAM,'center',KAI,1);ruleLine(800,244,520,GOLD);
 for(let [i,[title,cap]] of [
 ['目 标','凌晨五点前，送活人上船，把亡魂留在旅社。'],
 ['换 片','点左下相机或按空格。在现场与每张底片间切换。'],
 ['辨 认','只看框内物件的形状。色调、光影和动作不算变化。'],
 ['判 定','点击变化处，再按右下角留店。全都一样就送上船。'],
 ['灯 火','每次错判熄一盏灯。灯全灭，旅社就会沉入海底。']
 ].entries()){
  text(title,410,318+i*69,30,GOLD,'left',SONG,1);text(cap,546,318+i*69,27,CREAM,'left',HEI,0,666)
 }
 text('长按放大   ·   再点取消标记   ·   回车确认   ·   Esc 暂停   ·   M 静音',800,665,23,CYAN);
 carved(800,746,250,65,'返 回')
}
function pausePage(){
 rect(0,0,W,H,'#041315dc');
 text(watch?'放 映 暂 停':'值 夜 暂 停',800,235,63,CREAM,'center',KAI,1);
 ruleLine(800,293,408,GOLD);for(let [i,label]of['继 续','值 夜 须 知','重 开 本 夜','回 到 门 厅'].entries())carved(800,386+i*93,410,71,label);
 headerButtons()
}

function clock(odd){
 save();tr(1386,198);sc(.91,1);rot(.02);
 const brass=vert(-53,104,'#74451c','#d59742','#ffe494','#93622b');
 dot(0,0,53,'#2d180d',brass,3);dot(0,0,48,brass,'#402009',2);
 for(let i=0;i<12;i++){
  const th=i*pi/6;save();rot(th);line(0,-46,0,i%3?-42:-40,'#351604',1.7);rest();
  text(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],sin(th)*34,-cos(th)*34,10.5,'#371c0a','center',FIG,1)
 }
 for(let [a,len]of [[index*.54+.32,25],[odd?pi*.70:-pi*.70,39]]){
  save();rot(a);line(0,6,0,-len,'#321809',3);diamond(0,-len+6,4,'#261407');rest()
 }
 dot(0,0,4,'#e5aa4e','#47200c',2);rest();
 save();tr(1385,319);
 let wood=ramp(-25,0,25,0,'#1b1005','#25160d','#1d1008');rect(-27,57,54,72,wood);
 rot(.118*sin(t*pi/64));line(0,0,0,90,'#82622a',3);line(-1,0,-1,90,'#fee98a',.6);
 oval(0,92,19,23,vert(70,42,'#81511b','#f4cc67','#7c4916'),'#c08635',1);line(-12,109,13,76,'#ffe88a',1);rest()
}
function glassFish(odd){
 save();tr(462,640);oval(0,85,107,9,'#070e0fd4');
 let glass=ramp(-95,0,95,0,'#87d8cd7d','#1a4548ac','#265851bd','#093f41d1','#a3ebc39c');
 let bronze=vert(61,29,'#351d0a','#cb8e3c','#50300e','#a06523');
 rect(-53,72,106,15,bronze);oval(0,81,61,9,bronze,'#d79a48',2);
 draw('M -64 -67 Q -53 -58 -66 -50 C -119 10 -65 78 -38 78 Q 0 86 38 78 C 65 78 119 10 66 -50 Q 55 -60 64 -67 Z',glass,'#aedfd5bf',1.5);
 oval(0,-67,64,9,'#15373780','#c0ebddcd',2.5);
 draw('M -76 -32 Q 4 -20 76 -32 C 103 23 56 76 39 76 Q 0 85 -39 76 C -56 76 -103 25 -76 -32Z',vert(-28,106,'#65d7bd6b','#0c6671d3','#001e28ed'));
 oval(0,-32,76,10,'#7ec5b357','#b2edd686',2);
 for(let i=0;i<8;i++){
  let v=(i*17+t*.42)%78;dot(42+sin(v*.113+i)*7,51-v,1+i%3,null,'#d9fff7a3')
 }
 save();tr(sin(t*.019)*14,12+cos(t*.031)*5);rot(sin(t*.021)*.083);sc(1.12);
 if(odd){
  line(-25,0,26,0,'#f6e7c9',3.5);poly([25,0,41,-14,38,0,41,14],'#fde8c2','#434433');
  for(let i=0;i<5;i++){let x=i*7-11,y=14-i;line(x,0,x-4,y,'#f6ebc2',2.5);line(x,0,x-4,-y,'#f6ebc2',2.5)}
  draw('M-38 -2 Q-32 -16 -18 -10 L-18 11 Q-33 12 -38 -2','#f5dbad');dot(-29,-4,4,'#12171a')
 }else{
  save();tr(19,0);rot(.18*sin(t*.081));
  draw('M-8 0 C9 -11 20 -20 30 -17 Q16 -7 30 16 Q 16 18 -8 0','#fb6026','#edab51',1.5);rest();
  draw('M-38 -1 Q-17 -31 20 0 Q -14 30 -38 -1',vert(-15,30,'#ffdc75','#f44a16','#ffb36a'),'#ffe192',1.25);
  draw('M -21 -11 Q -13 -22 8 -18 L-4 -11','#e77b3b');draw('M-13 2 L -2 13 L -5 1','#ffe39a');
  dot(-26,-4,3,'#211611','#f9d376',1.5)
 }
 rest();
 draw('M-71 -24 Q-84 11 -57 45 Q-74 12 -60 -21','#e6fff64a');draw('M64 -26 Q76 -10 67 11',null,'#fef9d58f',4);rest()
}
function keyTag(odd){
 save();tr(1134,156);rot(.044*sin(t*.022));let metal=vert(66,151,'#f0c776','#956026','#eed588','#513010');
 dot(0,-5,6,'#855123','#ffcf7f',1.75);line(-3,-3,4,68,'#45100d',5);line(-3,-3,4,68,'#c8543a',2);
 oval(0,69,14,17,null,metal,5);poly([-31,94,-12,73,12,73,31,94,31,170,21,181,-21,181,-31,170],metal,'#281c0d',2);
 poly([-26,96,-10,79,10,79,26,96,26,166,17,176,-17,176,-26,166],vert(86,91,'#60230c','#a73520','#481707'),'#f4bb5b',1.3);
 dot(0,90,5,'#321108',GOLD,1.5);text(odd?'703':'307',0,128,27,CREAM,'center',FIG,1,54);
 ruleLine(0,156,35,GOLD);
 for(let i=0;i<7;i++)line(i-3,180,2*sin(t*.039)+i*2-6,208-i%3*3,['#aa2d1b','#ff6341','#5c0a06'][i%3],2);
 rest()
}
function pin(odd){
 save();tr(...spots[1].slice(0,2));rot(-.24);
 let bronze=ramp(-28,-40,36,36,'#dc9d49','#f2d799','#72440e','#f3c673','#a67b36');
 for(let i=0;i<18;i++){save();rot(i*tau/18);diamond(0,-30,6,bronze,'#42200a',1);rest()}
 dot(0,1,34,bronze,'#412513',2);dot(0,0,29,'#122322',bronze,2);
 for(let i=0;i<19;i++)dot(cos(i*tau/19)*26,sin(i*tau/19)*26,1.1,bronze);
 if(odd){for(let i=0;i<8;i++){rot(pi/4);poly([-5,-5,0,-24,5,-5,0,8],i%2?GOLD:'#fff0b3')}}
 else{dot(-1,0,20,vert(-19,35,'#ffedab','#e0ad5b'));dot(7,-5,17,'#122322');diamond(12,-4,5,CREAM)}
 rest();
}
// Extend the reporter's cropped shoulders with cloth sampled from each sleeve.
// Local +x points outwards. The fishbowl is composited in front of the jacket.
function reporterSleeve(left){
 const x=left?1345:1765;
 save();tr(x,418);sc(left?-1:1,1);
 const edge=left
  ?'M-2 -1 Q16 5 20 27 Q27 57 28 96 L31 159 Q32 183 35 194 L32 202 Q36 218 35 258'
  :'M-2 -1 Q14 5 20 19 C32 45 30 81 35 107 L41 177 Q45 194 40 206 L44 214 L46 258';
 const shape=new Path2D(edge+' L-4 258 L-4 0 Z');
 c.clip(shape);
 if(left)c.drawImage(art.guests,x-2,418,20,258,-2,0,43,258);
 else{save();sc(-1,1);c.drawImage(art.guests,x-34,418,36,258,-48,0,50,258);rest()}
 const shade=c.createLinearGradient(0,0,left?34:44,0);
 shade.addColorStop(0,'#28161700');shade.addColorStop(.52,'#32162214');
 shade.addColorStop(.88,left?'#11252950':'#45241b2b');
 shade.addColorStop(1,left?'#5cd4cd36':'#ffdfa13a');
 c.fillStyle=shade;c.fillRect(-4,0,55,258);
 draw(edge,null,left?'#84eee4ab':'#ffe3a6ab',4);
 draw('M-2 153 Q14 181 30 189 Q14 178 -2 170 M1 203 Q19 204 42 214 L22 211 Q13 209 1 203','#37212930');
 rest()
}
function face(odd){
 const [l,w,x,ax,ay,bx,by]=person[cast];
 save();tr(800-x,55);
 if(cast===3){reporterSleeve(true);reporterSleeve(false)}
 c.drawImage(art.guests,l,0,w,676,l,0,w,676);
 for(let [i,[x,y]]of [[ax,ay],[bx,by]].entries()){
  save();tr(x,y);rot(i?-.105:.076);
  if(odd){
   glow(0,0,57,'#061f20',.85);
   for(let j=0;j<3;j++){
    let len=46+(j+1)%3*19+7*cos(t*.016+i*3+j);
    let a=j*9-10;draw('M'+(a-4)+' 0 Q '+(a-6)+' 16 '+a+' '+len+' L '+(a+3)+' 0','#071010d9');dot(a,len,1.75,'#050e10')
   }
   draw('M-20 0 Q-3 -16 19 0 Q-2 16 -20 0','#e1fff7','#112421',2.1);
   glow(0,0,35,'#7ffff4',.58)
  }else{
   let s=(t+88*cast)%247;if(s<10){save();sc(1,sin(s/10*pi));draw('M-18 1 Q -2 -13 18 1 Q 0 13 -18 1',vert(-8,18,'#74452f','#ae6948'));draw('M-17 0 Q0 8 17 0',null,'#291511',2);rest()}
   if(s>11)dot(2,-1,1.2,'#fff9c3bc')
  }rest()
 }
 if(cast===1){
   glow(778,277,14,'#f55715',.43+.29*cos(t*.08));
   for(let i=0;i<9;i++){
    let k=(t*.75+18*i)%163;oval(780+k*.23+14*sin(t*.023+k*.078),272-k,4+k*.098,7+k*.14,'rgba(200,219,203,'+(.17*(1-k/163))+')')
   }
 }else if(cast===0){
   let sway=sin(t*.041)*3;
   draw('M145 171 Q 90 289 '+(154+sway)+' 330 Q '+(106+sway)+' 270 145 171','#130f10bd');
   draw('M166 179 Q '+(129+sway)+' 210 158 267',null,'#100e0fa1',1.9);
   draw('M301 162 Q 337 222 '+(291+sway)+' 267 Q '+(325+sway)+' 219 301 162','#140f0f9e');
   for(let i=0;i<9;i++){
    let k=(t*2.5+i*61)%370,x=51+(i*63)%333;
    if(k>60)continue;line(x,424+k,x+1,432+k,'#e5ffff9c',1.3);dot(x+1,432+k,1.8,'#d4f8f5ae')
   }
 }else if(cast===2){
   let a=sin(t*.033)*5;
   for(let [x,y]of [[1238,273],[962,219]]){
    line(x,y,x+a,y+26,'#bc8533',1.3);
    diamond(x+a,y+30,4,'#fcd275','#7f410d',1.4);
    line(x+a,y+35,x+a*2,y+44,'#ba7b2a',1.5);
    oval(x+a*2,y+48,3,5,'#fbc86c','#6c450f')
   }
   glow(1236,272,12,'#ffd95e',.55+.4*sin(t*.09));glow(961,210,12,'#ffd95e',.5+.4*cos(t*.09))}
 else {
  for(let x of [1526,1598]){
   save();tr(x,202);c.beginPath();c.ellipse(0,0,30,26,0,0,tau);c.clip();let s=(t*1.33)%375-45;line(s,35,s+24,-35,'#a7faff42',10);line(s-8,35,s+16,-35,'#e9ffff6c',2);rest()
  }
 }
 rest();pin(plate&&plates[plate-1]===1)
}
function windowPrint(){
 save();tr(529,297);rot(-.27);fade(.84);
 for(let [x,y,h,a] of [[-26,-30,24,-.14],[-10,-42,31,-.04],[8,-44,34,.09],[25,-36,28,.14],[37,2,26,.54]]){
   save();tr(x,y);rot(a);oval(0,0,5,h,'#c2efde');rest()
 }
 oval(1,14,32,39,'#dbeed3');for(let i=0;i<8;i++)line(5*i-20,28,5*i-32,43+(i*29)%55,'#dbeed3',1.6);
 rest()
}
function burn(){
 glow(160,205,120,'#fe6716',.4);
 for(let i=0;i<13;i++){
  let x=109+i*6.7,y=235-(i%4)*8,h=33+28*sin(i*37+t*.12)+i%3*10;
  poly([x-11,y,x+6,y-h,x+10,y],vert(y-h,h,'#f2351400','#ff6a06','#fedf54'))
 }
}
function hall(){
 c.drawImage(art.hall,0,0,W,H);snowRain(false);clock(plate&&plates[plate-1]===2);
 const odd=plate?plates[plate-1]:-1;
 glow(377,181,85,'#ffa838',.24+.085*sin(t*.1));glow(1546,348,132,'#ffe6a3',.13+.058*cos(t*.082));
 glow(969,302,66,'#ffbd54',.23+.19*sin(t*.031));
 firefly(323,202,2);firefly(1462,368,4);
 if(odd===6)burn();if(odd===4)windowPrint();
 keyTag(odd===5);
 save();
 const arriving=phase==='inspect'?ease(sceneAge/35):1;
 fade(arriving);tr((1-arriving)*-45,0);
 face(odd===0);rest();
 glassFish(odd===3);
 if(plate){
   save();c.globalCompositeOperation='color';rect(0,0,W,732,plate===1?'#315f779a':'#9551369c');rest();
   rect(0,0,W,732,plate===1?'#0b566034':'#a03b1335');edge(21,14,1558,703,plate===1?'#bdfcf377':'#ffeeaf80',2);
   for(let x of [7,1584])for(let y=26;y<709;y+=34)rect(x,y,9,20,'#ecdca977');
   for(let i=0;i<6;i++){
    let x=((t>>3)*73+i*76)%1600;line(x,217*i%423,x+2,(217*i%423)+200,'#ffffff19')
   }
 }
 if(phase==='inspect'){
   let age=f-lastSwitch;if(age<10){let k=(1-age/10)**2;rect(0,0,W,731,k>.7?'#050908bb':'rgba(231,250,214,'+k*.49+')')}
 }
}
function ring(x,y,r,color,fill){
 save();tr(x,y);rot(-.16);sc(1,.95);arc(0,0,r,.18,6.76,color,4.3);arc(-2,3,r+2,4.22,8.26,color,1.85);if(fill)dot(0,0,r,fill);rest()
}
function reticle(x,y,w,h,lit,tag,num){
 save();tr(x,y);
 const col=lit?CREAM:'#ffedbbb9';
 let a=lit?16:10;
 for(let m of [-1,1])for(let n of [-1,1]){
  line(m*w,n*h,m*(w-a),n*h,col,lit?2.8:1.8);line(m*w,n*h,m*w,n*(h-a),col,lit?2.8:1.8)
 }
 if(tag){
  if(lit){
    let yy=(y+h+48>727?-h-21:h+23);
    rect(-67,yy-19,134,37,'#061818ea');edge(-67,yy-19,134,37,GOLD+'a8',1);
    text(num+'  '+tag,0,yy,21,SILK)
  }else{
    dot(-w+3,-h+2,12,'#071514dc');text(num,-w+3,-h+2,17,GOLD,'center',FIG,1)
  }
 }
 rest()
}

function lantern(x,y,alive,i){
 save();tr(x,y);rot(.045*sin(t*.031+i));line(0,-56,0,-21,'#ac743e',2);
 if(alive)glow(0,0,46,'#ff681c',.46+.17*sin(t*.071+i));
 oval(0,0,18,22,alive?ramp(-18,0,18,0,'#a21b0e','#ffae38','#b2260f'):'#0a1c1d',alive?'#ffba54':'#7d7458',1.8);
 for(let a of [6,12])oval(0,0,a,22,null,alive?'#8228089f':'#544937');
 rect(-9,-23,18,5,'#92632a');rect(-9,18,18,5,'#92632a');line(0,23,0,28,'#faa344',2);
 poly([0,25,-4,38,4,38],alive?'#ff783a':'#56452c');rest()
}
function header(){
 rect(0,0,W,118,vert(0,118,'#010b0fea','#010b0f87','#010b0f00'));
 text(times[index],51,53,40,CREAM,'left','Cambria,serif',1,125);line(195,31,195,74,GOLD,2);
 text(index===2?'三〇七室':'第 '+['一','二','','三','四','五'][index]+' 位',222,54,27,GOLD,'left',SONG,1);
 for(let i=0;i<3;i++)lantern(396+i*54,45,lamps>i,i);
 if(watch){rect(1100,26,230,57,'#091416dc');text('昨 夜  ·  回 放',1215,55,22,CYAN)}
 if(phase==='inspect'){
  save();tr(800,43);let a=plate===1?CYAN:plate===2?RED:CREAM;
  poly([-116,-23,116,-23,126,0,116,23,-116,23,-126,0],'#081517df',a,1.3);
  text(['现  场','蓝  底  片','红  底  片'][plate],0,0,24,a,'center',SONG,1);
  for(let i=0;i<=plates.length;i++)diamond((i-plates.length/2)*28,39,i===plate?8:6,(seen&(1<<i))?a:'#0a181bee',a,1.5);rest()
 }
 headerButtons()
}
function aperture(x,y,col){
 save();tr(x,y);rot((1-ease((f-lastSwitch)/17))*1.07+plate*.66);
 dot(0,0,38,'#011313',col,2);dot(0,0,32,null,col,1.4);
 for(let i=0;i<6;i++){rot(pi/3);poly([-9,-27,8,-27,22,-16,-10,-11,-15,-12],col)}rest()
}
function bar(room){
 rect(0,675,W,225,vert(675,225,'#08141600','#081416bc','#061315e9'));
 rect(0,731,W,169,vert(731,169,'#142222ea','#081518fa','#050e10'));
 line(20,732,1580,732,'#fcc577',2);line(20,738,1580,738,'#b0834a8a',1);
 const left=box(199,808,354,148),right=box(1397,809,351,143),a=left?CREAM:GOLD;
 if(left)rect(24,745,344,138,ramp(24,0,370,0,'#ab852332','#edc26800'));
 aperture(100,811,a);
 for(let x of [377,1223]){line(x,761,x,875,GOLD+'73');diamond(x,817,5,GOLD)}
 const str=room?'重现倒影':plate===plates.length?'回到现场':plate===0?'看蓝底片':'看红底片';
 text(str,251,793,34,a,'center',SONG,1);
 text('[ 空 格 ]   换 片',251,845,21,SILK);
 let color=room?SILK:marked>=0?RED:CYAN;
 if(!room&&!fullSeen())color='#b0afa2';
 if(right)color=CREAM;
 if(!room){
   save();tr(1303,812);rot(-.13);edge(-36,-37,72,74,color,2);edge(-32,-33,64,66,color,1.3);
   text(marked>=0?'留':'渡',0,2,48,color,'center',KAI,1);rest()
 }
 text(room?'放弃纸船':marked>=0?'留在店里':'送上渡船',room?1403:1459,793,33,color,'center',SONG,1);
 text(room?'不写回信   [ Q ]':!fullSeen()?'先看完底片':'[ 回车 ]   盖 章',room?1403:1459,847,21,color);
}
function magnifier(){
 if(!pressing||f-pressing.s<15||my>728)return;
 let x=clamp(mx,146,1454),y=clamp(my-100,144,582),r=130;
 save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();c.drawImage(canvas,mx-72,my-72,144,144,x-r,y-r,r*2,r*2);rest();
 dot(x,y,r,null,'#050c10',10);dot(x,y,r+1,null,GOLD,4);dot(x,y,r-7,null,'#cdebea88',1);dot(x,y,2,'#f0fffb80')
}
function inspect(){
 hall();
 if(index===5&&plate){
   let x=clamp(mx,105,1495),y=clamp(my,140,567);
   let cone=c.createRadialGradient(x,y,97,x,y,373);
   cone.addColorStop(0,'#ffcb4a10');cone.addColorStop(1,'#010f1ca6');rect(0,0,W,731,cone)
 }
 header();let h=findHot();
 if(pressing&&f-pressing.s>=15)h=-1;
 for(let [i,[x,y,w,z]] of spots.entries()){
  let cue=index===0&&i===0&&plate===1&&marked<0&&sceneAge>430;
  if(pressing&&f-pressing.s>=15)continue;
  if(cue){glow(x,y,120,'#70fff9',.09+.05*sin(t*.08))}
  if(marked===i)ring(x,y,max(w,z)+9,'#f25738');
  reticle(x,y,w*.86,z*.84,h===i||cue,clues[i],i+1)
 }
 magnifier();bar(false);
 text(names[index]+'   '+talk[index],800,788,33,CREAM,'center',KAI,1,790);
 let info=marked>=0?'已圈出「'+clues[marked]+'」 · 再点取消，确认异常就留店':
 index===5&&plate?(fullSeen()?'灯快灭了。移动鼠标照亮疑点，相同就上船。':'移动鼠标照亮疑点，别漏了红底片。'):!fullSeen()?(index===0?'先按空格看底片，找出变样的地方':plates.length===2?'蓝、红两张都要看。任一处有变就点它。':'空格切换底片  ·  看物件的形状，忽略光影'):
 index===0&&sceneAge>430?'仔细看看她的眼睛。点不同处，再留店。':'点不同之处留店  ·  完全相同就上船  ·  长按放大';
 text(info,800,849,25,marked>=0?RED:index===0||!fullSeen()?CYAN:GOLD,'center',HEI,0,793)
}
function roomScene(){
 c.drawImage(art.room,0,0,W,H);
 glow(1336,365,154,'#ffcb55',.12+.08*sin(t*.113));
 for(let i=0;i<32;i++){
  let [x,y,s,a]=rain[i];let b=686+(y%189)+4*sin(t*.042+i);line(x,b,x+s*1.43,b+sin(t*.022+i),'#a7ffe33b',1.9)
 }
 for(let i=0;i<23;i++){let [x,y,s,a]=rain[i];dot(990+x%242+sin(t*.04+i)*8,448-(t*.57+y)%465,a*2+.7,null,'#a1f3da73')}
}
function roomView(){
 roomScene();
 const lapse=sceneAge-rStart,i=floor(lapse/64),which=rWatch?plan.mem[i]:-1;
 if(rWatch){
  save();fade(.46);rect(0,0,W,H,'#001312');rest();
  if(lapse>=0){
   let [x,y,r,label]=roomItems[which],a=.94-.26*cos(lapse%64*tau/64);
   glow(x,y,r*1.9,'#fff28a',a*.64);ring(x,y,r,'#ffdb7c');
   save();tr(819,355);let k=ease((lapse%64)/22);fade(k);
   dot(0,0,135,'#05222e',GOLD,2);dot(0,0,125,'#0c2a2d',GOLD,1.6);c.beginPath();c.arc(0,0,116,0,tau);c.clip();
   c.drawImage(art.room,(x-r)*art.room.width/W,(y-r)*art.room.height/H,2*r*art.room.width/W,2*r*art.room.height/H,-116,-116,232,232);rest();
   text('第 '+(i+1)+' 件   ·   '+label,819,538,32,CREAM,'center',KAI,1)
  }
 }else{
  const h=findHot();for(let [j,[x,y,r,name]] of roomItems.entries()){
   reticle(x,y,r*.84,r*.84,h===j,name,j+1);
   if(plan.mem.slice(0,rStep).includes(j))ring(x,y,r,CYAN)
  }
 }
 header();
 save();tr(0,-0);
 rect(320,104,960,79,ramp(320,0,1280,0,'#07121300','#061b1cec','#061b1cec','#061b1cec','#07121300'));
 text(rWatch?'“ 爸，照着镜子里的顺序，把这三样东西找回来。”':'按倒影顺序轻触三件旧物    ·    已找回  '+rStep+' / 3',800,143,31,CREAM,'center',KAI,1);rest();
 for(let [x,l,r]of [[195,'重看倒影','[ 空格 ]'],[1399,'放弃纸船','不写回信   [ Q ]']]){
  save();tr(x,833);let hi=box(x,833,354,112);rect(-154,-50,308,100,'#04181ae8');edge(-154,-50,308,100,hi?CREAM:GOLD);text(l,0,-12,30,hi?CREAM:GOLD,'center',SONG,1);text(r,0,26,21,SILK);rest()
 }
}
function response(){
 let room=index===2;
 if(room)roomScene();else hall();
 let a=verdict.ok?CYAN:RED,age=sceneAge;
 if(!verdict.ok&&!room&&age<72){
  save();let k=ease(age/9);fade((1-age/72)*.63*k);rect(0,0,W,H,'#8e1f0b85');tr(800,387);rot(.27);sc(2+7*k);tr(-529,-297);windowPrint();rest()
 }
 if(!room&&verdict.found>=0){let [x,y,w,h]=spots[verdict.found];ring(x,y,max(w,h)+11,a)}
 rect(0,0,W,H,vert(0,H,'#0107074a','#02090962','#031313eb','#010b0eff'));header();
 save();fade(ease(age/23));tr(0,15*(1-ease(age/23)));
 let title=room?rSolved?'找到纸船':'空手而归':verdict.ok?verdict.found<0?'活人 · 已登船':'亡魂 · 已留店':'错判 · 熄灭一盏灯';
 text(title,800,463,47,a,'center',SONG,1);
 let s=room?rSolved?'船底的铅笔画里，父女俩正坐在屋顶等日出。':'你把纸船留在了水里。':verdict.found<0?'底片和现场完全相同。':(plate===1?'蓝':'红')+'底片里，'+proof[verdict.found]+'。';
 text(s,800,531,26,SILK);ruleLine(800,580,768,GOLD+'b6');
 let lines=echoes[index].slice();
 if(!verdict.ok&&index===0)lines[0]='她掠过柜台。一封信从空荡荡的袖口滑出来。';
 if(index===5&&verdict.found>=0)lines[0]='又一件空雨衣。幸好，信还在。';
 for(let [i,l]of lines.entries())text(l,800,642+i*60,38,CREAM,'center',KAI,1,1430);
 if(canNext()){
  text(!lamps?'海 水 涌 进 来 了':index===1?'去 三 〇 七 室':index===5?'最 后 一 班 船':'继 续 值 夜',800,817,28,GOLD,'center',SONG,1);
  diamond(984+sin(t*.061)*5,817,6,GOLD);diamond(616-sin(t*.061)*5,817,6,GOLD)
 }
 rest()
}
function choice(){
 outScene();rect(0,0,W,H,'#031115b8');
 text('五 点 整',800,134,28,GOLD,'center',SONG);text('我该怎么回信？',800,234,68,CREAM,'center',KAI,1);
 text('还有一张船票。可登船的规矩，是我亲手写的。',800,330,31,SILK,'center',KAI,1);
 carved(800,446,529,89,rSolved?'折一只纸船，寄出回信':'没能带走纸船',CYAN,rSolved);
 carved(800,562,529,82,'点亮灯，明年再见',GOLD);
 carved(800,677,529,82,'用掉船票，跟船离开',GOLD);
 headerButtons()
}
// The red paper is folded from one scored sheet. Drag along the crease.
function paper(){
 let zoom=1+(.3*(1-ease(launch/65)));
 c.drawImage(art.dawn,-W*(zoom-1)*.5,-H*(zoom-1)*.20,W*zoom,H*zoom);waves(true);
 rect(0,0,W,H,vert(0,H,'#180d08ac','#09151990','#062027a2','#010c0cee'));
 let q=ease(launch/65);
 save();fade(1-q);
 text('阿汐，今天我下班了。',800,126,54,CREAM,'center',KAI,1);
 text('陪你看一场日出吧。',800,205,41,SILK,'center',KAI,1);
 rest();
 save();tr(800+q*590,447+q*287);sc(1-.79*q);rot((.031+.02*q)*sin(t*.027));
 const w=292, h=143, k=clamp(fold*3), v=clamp(fold*3-1), p=clamp(fold*3-2);
 let base=vert(-h,299,'#fe6c43','#bd2517','#78130d');
 if(fold<.667){
   let y=-h*(1-v*.1),s=1-k;
   poly([-w,h,-w,50,-w*s,y, w*s,y,w,50,w,h],base,'#ffb075',2);
   for(let a of [1,-1]){
    save();sc(a,1);
    if(k<.999)poly([0,y,w,50,w*s,y],'#da4324','#ffac79',1.4);
    poly([0,y,w,50,(1-k)*w,y+k*(50-y)],vert(y,215,'#ef764c','#ca2412'),'#ffa16d',1.6);
    rest()
   }
   let yy=h-v*186;
   poly([-w,50,w,50,w,yy,-w,yy],vert(-52,189,'#ff7942','#9d2012'),'#ff9772',1.8);
   if(v>0)poly([-w,yy,w,yy,w,50,-w,50],vert(yy,115,'#f65223','#d73b18'),'#ffbb85',2)
 }else{
   let rise=123*p;
   poly([-w,-43-rise*.42,0,11+rise*.16,w,-43-rise*.42,163,51+p*68,-163,51+p*68],'#7a100b','#ffa776',2);
   let tip=-129+p*36;
   poly([-191,64,0,tip,191,64],'#f24922','#ffe3a0',2);
   poly([0,tip,0,63,191,64],'#bd2218','#ff8d61',1.6);
   for(let a of [1,-1]){
    save();sc(a,1);
    poly([w,-43-rise*.42,w-117*p,51+p*68,0,51+p*70,0,-43+rise*.65],a===-1?vert(-86,211,'#f34321','#a81c10'):vert(-78,209,'#fe6225','#d02b14'),'#ffb36f',2.2);
    line(w,-43-rise*.42,0,-43+rise*.65,'#ffda84',2);rest()
   }
 }
 rest();
 if(launch){save();fade(1-q);oval(800+q*590,447+q*287+100*(1-.79*q),110+98*q,19+16*q,null,'#fedaa0',1.8);rest()}
 else{
  line(480,719,1120,719,'#ddbd7f66',4);line(480,719,480+640*fold,719,GOLD,4);
  for(let i=0;i<4;i++)diamond(480+i*640/3,719,9,i/3<=fold?GOLD:'#173036',GOLD,1.8);
  let x=480+fold*640;dot(x,719,22,'#092523',CREAM,2);poly([x-5,710,x+9,719,x-5,728],CREAM);
  text('向右拖动，折好纸船    ·    也可按空格',800,805,30,CREAM,'center',SONG,1)
 }
 headerButtons()
}
function ending(){
 let good=end>=3;
 if(good){c.drawImage(art.dawn,0,0,W,H);waves(true)}
 else if(end===2)outScene();
 else{roomScene();rect(0,0,W,H,'#0117209b')}
 let [name,q,w]=endings[end];rect(0,0,W,H,vert(0,H,'#06121900','#09172206','#07101570','#071518e0','#061318f0'));
 save();fade(ease(sceneAge/48));tr(0,(1-ease(sceneAge/65))*39);
 text('结 局   '+['壹','贰','叁','肆','伍'][end]+'   /   伍',800,454,24,CREAM,'center',SONG,1);
 soft(0,3,10);text(name,800,542,78,CREAM,'center',KAI,1);uiclear();
 text(q,800,640,37,SILK,'center',KAI,1);text(w,800,699,37,SILK,'center',KAI,1);
 if(end===3||end===2)text('带上纸船、守住三盏灯，能陪她等到日出。',800,826,23,GOLD);
 if(sceneAge>36){carved(266,820,327,74,watch?'重 玩 昨 夜':'再 值 一 夜');carved(1320,820,315,74,'回 到 门 厅')}
 rest();headerButtons(false)
}
function notice(){
 rect(409,116,782,64,'#021618f0');edge(409,116,782,64,GOLD+'84');text(note,800,149,27,CREAM)
}
function render(){
 c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.lineCap='round';c.lineJoin='round';c.imageSmoothingEnabled=true;
 switch(phase){case'title':titleScreen();break;case'inspect':inspect();break;case'room':roomView();break;case'response':response();break;case'choice':choice();break;case'fold':paper();break;case'ending':ending();break}
 if(phase!=='title'&&f<expiry)notice();
 if(phase!=='title'&&sceneAge<24&&phase!=='response')rect(0,0,W,H,'rgba(1,8,9,'+(.78*(1-ease(sceneAge/24)))+')');
 if(pause)pausePage();if(rules)helpPage();
 canvas.style.cursor=phase==='inspect'&&!pause&&!rules&&my>98&&my<726?'crosshair':'pointer'
}
function state(){
 return {phase,index,time:times[index],frame:f,age:sceneAge,night:seed,lamps,paused:pause,rules,muted,replay:!!watch,
  guest:names[index],plate,seen,marked,allow:phase==='inspect'?fullSeen():phase==='response'||phase==='choice'?canNext():true,
  clues:phase==='inspect'?spots.map(([x,y],i)=>[clues[i],x,y]):undefined,
  memory:phase==='room'?{watching:rWatch,step:rStep,current:rWatch?plan.mem[floor((sceneAge-rStart)/64)]??-1:-1,objects:roomItems}:undefined,
  boat:rSolved,fold:phase==='fold'?fold:undefined,verdict:phase==='response'?verdict:undefined,ending:phase==='ending'?endings[end][0]:undefined,
  toast:f<expiry?note:'',saved:!!record,unlocked:[...collection]}
}
function step(actions=[]){simulate(actions);render()}
function buildDemo(){
 let events=[],x=596,y=690;
 function tap(t,a,b){let ax=x,ay=y;for(let i=1;i<=23;i++){let p=(1-cos(i*pi/23))/2;events.push([t-25+i,'move',Math.round(ax+(a-ax)*p),Math.round(ay+(b-ay)*p)])}x=a;y=b;events.push([t,'press',a,b],[t+5,'release',a,b])}
 function view(t){tap(t,155,804)}
 function seal(t){tap(t,1380,806)}
 function next(t){tap(t,815,820)}
 tap(201,338,554);view(406);tap(533,799,264);seal(676);next(898);
 view(1100);view(1221);seal(1325);next(1523);
 tap(1872,250,518);tap(1961,1520,271);tap(2049,990,765);next(2262);
 view(2414);tap(2566,1137,282);view(2670);seal(2796);next(3012);
 view(3162);view(3298);tap(3424,457,638);seal(3536);next(3709);
 view(3851);
 function inspectAt(frame,duration,ex,ey){
  let ox=x,oy=y;
  for(let i=1;i<=duration;i++){let k=(1-cos(i*pi/duration))/2;events.push([frame+i,'move',Math.round(ox+(ex-ox)*k),Math.round(oy+(ey-oy)*k)])}
  x=ex;y=ey
 }
 inspectAt(3858,33,520,300);inspectAt(3892,33,816,246);view(3961);
 inspectAt(3967,30,1132,289);inspectAt(3998,36,795,257);view(4067);seal(4178);next(4358);tap(4552,788,441);
 events.push([4642,'move',480,719],[4649,'press',480,719]);
 for(let i=0;i<=170;i++)events.push([4650+i,'move',Math.round(480+320*(1-cos(pi*i/170))),719+Math.round(4*sin(i/27))]);
 events.push([4825,'release',1120,719],[5189,'up','KeyZ']);return events
}
function input(){
 function pointer(e,name){
   e.preventDefault();if(!e.isPrimary)return;
   let r=canvas.getBoundingClientRect(),x=Math.round((e.clientX-r.left)/r.width*W),y=Math.round((e.clientY-r.top)/r.height*H);
   if(name==='press'){wake();canvas.setPointerCapture?.(e.pointerId)}
   if(name==='move'&&pending.at(-1)?.[0]==='move')pending.pop();
   pending.push([name,x,y])
 }
 for(let [k,v]of Object.entries({pointermove:'move',pointerdown:'press',pointerup:'release',pointercancel:'release'}))canvas.addEventListener(k,e=>pointer(e,v));
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;let key=e.code;if(!/^(Space|Tab|Escape|Enter|Key[PMHRQ]|Backspace|Digit[1-7])$/.test(key))return;e.preventDefault();wake();pending.push(['down',key])});
 function blur(){pending.length=0;if(phase!=='title'&&phase!=='ending'&&!pause){paused(true);render()}}
 window.addEventListener('blur',blur);document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()})
}
async function load(){
 rect(0,0,W,H,INK);text('潮 生 旅 社',800,420,61,GOLD,'center',KAI,1);text('正 在 显 影',800,508,23,CREAM);
 await Promise.all(['guests','hall','room','outside','dawn'].map(name=>new Promise((resolve,reject)=>{let img=art[name]=new Image();img.onload=resolve;img.onerror=()=>reject(name);img.src=name+'.webp'})));
 render();let api={step,state,demo:buildDemo()};
 if(film){window.showcase=api;return}
 input();window.tideNight={state};
 let previous=performance.now(),lag=0;const tick=1000/60;
 function raf(now){
  lag+=min(170,now-previous);previous=now;let changed=false;
  while(lag>=tick){if(pending.length||!pause&&!rules){simulate(pending.splice(0));changed=true}lag-=tick}
  if(changed)render();requestAnimationFrame(raf)
 }
 requestAnimationFrame(raf)
}
load().catch(name=>{text('缺少画面文件  '+name+'.webp',800,602,28,RED);console.error(name)});
})();

