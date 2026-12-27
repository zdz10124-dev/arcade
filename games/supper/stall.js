'use strict';
// A film step and a real frame pass through the same event dispatcher and clock.
const saveKey='supper.v5.campaign',logKey='supper.v5.input',muteKey='supper.v5.sound';
const read=k=>{try{return !film&&JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const write=(k,value)=>{if(!film&&!replay)try{localStorage.setItem(k,JSON.stringify(value))}catch(e){}};
let replay=null,rec=[],recStart=0,saved=read(saveKey),last=read(logKey),silent=!!read(muteKey);
let ac=null,bus,noise,fire;
function soundSetup(){
 if(film||ac||silent)return;
 try{
 ac=new AudioContext();bus=ac.createGain();bus.gain.value=.72;bus.connect(ac.destination);
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
 let d=noise.getChannelData(0);
 for(let i=0;i<d.length;i++)d[i]=nz(i*.63)*2-1;
 let src=ac.createBufferSource(),band=ac.createBiquadFilter();src.buffer=noise;src.loop=true;band.type='highpass';band.frequency.value=1800;
 fire=ac.createGain();fire.gain.value=0;src.connect(band).connect(fire).connect(bus);src.start()
 }catch(e){}
}
function fx(kind){
 if(!ac||!bus||silent)return;
 let tm=ac.currentTime;
 function pulse(hz,to,d,v,type='sine',wait=0,filter=2000){
  let tm0=tm+wait,n=type==='noise',o=n?ac.createBufferSource():ac.createOscillator(),vol=ac.createGain();
  if(n){o.buffer=noise;let band=ac.createBiquadFilter();band.type='bandpass';band.frequency.value=filter;o.connect(band).connect(vol)}
  else {o.type=type;o.frequency.setValueAtTime(hz,tm0);o.frequency.exponentialRampToValueAtTime(to,tm0+d);o.connect(vol)}
  vol.gain.setValueAtTime(.0001,tm0);vol.gain.exponentialRampToValueAtTime(v,tm0+.009);vol.gain.exponentialRampToValueAtTime(.0001,tm0+d);
  vol.connect(bus);o.start(tm0);o.stop(tm0+d+.01)
 }
 function tap(v=.14){pulse(460,96,.09,v,'triangle');pulse(1,1,.065,.13,'noise',0,740)}
 if(kind==='tick'){pulse(1,1,.043,.034,'noise',0,2600)}
 else if(kind==='drop'){pulse(265,105,.2,.2);pulse(1,1,.42,.16,'noise',.04,5500);tap(.1)}
 else if(kind==='flip'||kind==='perfect'){
  pulse(1,1,.53,.29,'noise',0,900);pulse(199,53,.37,.18,'triangle');
  if(kind==='perfect'){pulse(1294,1272,.44,.09,'sine',.07);pulse(1980,1930,.25,.04,'sine',.07)}
 }
 else if(kind==='serve'||kind==='coin'){
  for(let i=0;i<(kind==='serve'?4:1);i++){
   pulse(1484,1471,.26,.08,'sine',i*.068);pulse(2983,2629,.17,.045,'sine',i*.068+.01);pulse(1,1,.09,.08,'noise',i*.068,4700)
  }
 }
 else if(kind==='fail'){pulse(225,72,.46,.14,'triangle');pulse(1,1,.26,.18,'noise',0,470)}
 else if(kind==='tea'){for(let i=0;i<9;i++)pulse(310+130*nz(i),676+nz(i+2)*352,.084,.06,'sine',i*.041);pulse(1,1,.5,.13,'noise',0,2800)}
 else if(kind==='bell'){pulse(776,776,.62,.09);pulse(1595,1587,.39,.055);pulse(1267,1248,.44,.053,'sine',.1)}
 else tap()
}
function ambience(){
 if(!ac||!fire)return;
 let s=scene==='night'&&!paused&&!silent&&g.pan.length&&!g.ready?(g.heating?.052:.017):0;
 fire.gain.setTargetAtTime(s,ac.currentTime,.054);
 if(s&&t%13===0&&nz(t)>.48)fx('tick')
}
const nights=['试营业','伞下双人桌','加一勺鲜','末班车来了','花灯前夜'];
const recipes=[
 [[0,'0'],[1,'01'],[3,'02']],
 [[1,'01'],[2,'03'],[0,'13'],[4,'02']],
 [[2,'013'],[5,'12'],[3,'012'],[4,'03'],[0,'123']],
 [[5,'012'],[0,'03'],[4,'023'],[1,'13'],[2,'123'],[3,'02']],
 [[0,'013'],[3,'23'],[5,'0123'],[1,'12'],[4,'023'],[2,'012'],[0,'123']]
];
const dishNames={'0':'金黄蛋炒饭','01':'葱花蛋炒饭','02':'香菇蛋炒饭','03':'滑蛋虾仁饭','12':'葱香菌菇饭','13':'葱爆虾仁饭','23':'菇香虾仁饭','012':'山野三宝饭','013':'鲜虾芙蓉饭','023':'海陆双鲜饭','123':'无蛋三鲜饭','0123':'巷尾满堂彩'};
const personalities=['赶车 · 快手奖 ¥3','温吞 · 等你慢炒','爱茶 · 喝茶加 ¥3','随和 · 失手免一次','挑嘴 · 全金奖 ¥5','听歌 · 慢慢等'];
const story=[
 ['趁红灯来一份！','今天有人帮我收车。','我给你留了靠窗的座。','今晚的车直达花灯会！'],
 ['好香，书读不下去啦。','昨晚那道题，解开啦！','我画了张灯会地图。','小摊也在地图上。'],
 ['换班了，来点热乎的。','谢谢你，值夜也暖和。','我攒了休假看花灯。','护士站都在替你加油！'],
 ['巡街到这儿，刚好饿。','这条巷子归我罩啦！','路口新挂了两盏灯。','灯串我都检查过了。'],
 ['晚饭是今天的模特。','我想画一张你的摊。','招牌那抹红，真好看。','画好啦，给你挂门口。'],
 ['雨点正好踩着拍子。','今天的节拍是锅铲。','把雨声也录进唱片吧。','这张唱片就叫巷尾。']
];
const thanks=['赶上了！','脑袋又转啦！','暖到爪子了。','香！明晚见。','这色泽真美！','滋啦声，绝了！'];
const upgrades=[
 ['厚底锅',32,'翻锅的绿区更宽','锅'],
 ['暖帘',23,'客人多等 6 秒','帘'],
 ['铜茶壶',25,'茶只需 6 秒回满','茶'],
 ['招财猫',33,'每份好评多赚 ¥3','福']
];
const seatX=[570,1030],ticketX=[274,1326];
let scene='home',paused=false,age=0,frame=0,confirming=false,resetAt=0;
let hand={x:-100,y:-100,drag:null,touch:null},buttons=[],particles=[],banner=null,bump=0;
function fresh(){
 return {day:0,cash:12,stock:[3,1,1,0],gear:[false,false,false,false],served:0,sigs:0,wins:0,sales:0,streak:0,peak:0,nightSigs:0,nightCash:0,nightLost:0,nightPerfect:0,seats:[null,null],next:0,clock:0,delay:0,tea:0,tip:0,rush:false,
 ...emptyPan()}
}
function emptyPan(){return {pan:[],heat:0,heating:false,flip:0,ready:false,marks:[],flips:0,done:0,rating:'',flash:0}}
let g=fresh();
function go(s){scene=s;age=0;paused=false;confirming=false;particles=[];bump=0;banner=null;hand.drag=null;hand.touch=null}
function save(){g.at=scene;write(saveKey,g);if(!film&&!replay)saved=structuredClone(g)}
function newRun(){
 if(!replay){rec=[[0,'down','Enter']];recStart=frame}
 g=fresh();t=0;beginNight()
}
function beginNight(){
 Object.assign(g,emptyPan(),{seats:[null,null],next:0,clock:0,delay:0,tea:0,nightSigs:0,nightCash:0,nightLost:0,nightPerfect:0,tip:0});
 if(g.day>0&&g.gear[1])g.tea=0;
 go('night');sit(0);save()
}
function sit(i){
 let [id,dish]=recipes[g.day][g.next++], patience=([21,38,29,28,26,40][id]+(g.gear[1]?6:0)-max(0,g.day-2)*2)*(g.rush?.74:1);
 g.seats[i]={id,dish,order:Array.from(dish,Number),idx:i,life:patience*60,cap:patience*60,status:'eating',age:0,leave:0,tea:false,words:story[id][min(3,Math.max(0,g.day-[0,0,1,0,1,2][id]))],earn:0,said:0};
 fx('bell')
}
function all(){return g.seats.filter(Boolean)}
function guests(){return all().filter(r=>r.status==='eating')}
function matches(r){return r&&g.pan.every(v=>r.order.includes(v))}
function exact(){return guests().find(r=>matches(r)&&r.order.length===g.pan.length)}
function need(){return 2+(g.pan.length>=3?1:0)}
function zone(){
 let center=[.55,.72,.46,.61,.68][(g.served+g.flips*2+g.day)%5];
 let width=(g.day===0?.171:g.day===1?.136:.114)+(g.gear[0]?.055:0);
 return {a:center-width,b:center+width}
}
function life(r){return max(0,r.life/r.cap)}
function show(m,ttl=100,bad=false){banner={m,ttl,bad};if(bad)fx('fail')}
function float(m,x,y,c=ivory,sz=32){particles.push({kind:'label',m,x,y,c,sz,ttl:68,span:68})}
function burst(x,y,c,n=14){
 for(let i=0;i<n;i++){
  let a=nz(i)*tau,s=2+nz(i+15)*7;
  particles.push({kind:'spark',x,y,c,dx:s*cos(a),dy:-4+s*sin(a),ttl:36,span:36,k:i})
 }
}
function addFood(k){
 if(!guests().length||g.heating||g.flip||g.flips||g.ready)return;
 if(g.pan.includes(k)){undo(k);return}
 if(!guests().some(r=>matches(r)&&r.order.includes(k))){show('看一下点单，这锅用不上'+ingredients[k],85,true);return}
 if(g.stock[k]<=0){
  g.cash-=costs[k]+4;g.stock[k]++;
  float('临补 −¥'+(costs[k]+4),145+k%2*232,503+floor(k/2)*204,'#ffc692',27)
 }
 g.stock[k]--;g.pan.push(k);fx('drop');banner=null;
 particles.push({kind:'food',k,x:145+(k%2)*233,y:519+floor(k/2)*204,ttl:22,span:22})
}
function undo(k=g.pan[g.pan.length-1]){
 if(g.flips||g.heating||g.ready||!g.pan.length)return;
 g.pan.splice(g.pan.indexOf(k),1);g.stock[k]++;fx('tap')
}
function heatOn(){
 if(g.heating||g.flip||g.ready||!guests().length)return;
 if(!exact()){
 let r=guests().find(matches);
 if(r)show('还少 '+r.order.filter(k=>!g.pan.includes(k)).map(k=>ingredients[k]).join('、'),65,true);
 return
 }
 g.heating=true;g.heat=0;banner=null;fx('tap')
}
function toss(){
 if(!g.heating||g.flip||g.ready)return;
 let {a,b}=zone(),q=g.heat,mark=abs(q-(a+b)/2)<=.054?2:q>=a&&q<=b?1:0;
 g.flip=38;g.flips++;g.marks.push(mark);g.heating=false;g.heat=0;g.flash=41;
 g.rating=mark===2?'金 火！':mark?'正 好！':q<a?'早 了':'过 火';
 let good=mark>0;
 if(good)burst(X,Y-60,mark===2?lemon:mint,20);
 bump=good?7:4;fx(mark===2?'perfect':'flip')
}
function deliver(i){
 if(!g.ready)return;
 let r=g.seats[i];
 if(!r||r.status!=='eating'||!matches(r)||r.order.length!==g.pan.length){show('认准点了这份饭的客人',74,true);return}
 let great=g.marks.every(m=>m===2),good=g.marks.filter(m=>m>0).length+(r.id===3?1:0)>=need()-1;
 let tips=g.marks.reduce((a,b)=>a+b,0)+(great?3:0)+(r.id===0&&life(r)>.56?3:0)+(r.id===2&&r.tea?3:0)+(r.id===4&&great?5:0)+(good&&g.gear[3]?3:0);
 if(!good)tips=0;
 g.streak=good?g.streak+1:0;g.peak=max(g.streak,g.peak);
 if(g.streak>=3)tips+=2;
 let earned=6+g.pan.reduce((a,k)=>a+costs[k]+1,0)+tips+(g.rush?4:0);
 g.cash+=earned;g.sales+=earned;g.nightCash+=earned;g.served++;
 if(good){g.sigs++;g.nightSigs++}if(great){g.wins++;g.nightPerfect++}
 r.earn=earned;r.status=good?'happy':'ok';r.leave=124;r.words=good?thanks[r.id]:'下次火候再好点。';r.said=t;r.tips=tips;
 particles.push({kind:'meal',x:1375,y:729,items:g.pan.slice(),target:seatX[i],ttl:32,span:32});
 burst(seatX[i],293,lemon,23);fx('serve');banner=null;Object.assign(g,emptyPan());
 g.delay=18
}
function pourTea(){
 if(g.tea>0)return;
 let list=guests().filter(r=>!r.tea);
 if(!list.length){show('每位客人喝一杯就够啦',78);return}
 for(let r of list){
  r.tea=true;r.life=min(r.cap,r.life+480);burst(seatX[r.idx],300,mint);
  float(r.id===2?'好茶！ +¥3':'喝茶歇口气',seatX[r.idx],252,mint,28)
 }
 g.tea=g.gear[2]?360:810;fx('tea')
}
function numbers(day=g.day){
 let qty=[0,0,0,0];for(let [,d] of recipes[day])for(let c of d)qty[+c]++;
 let diff=qty.map((a,i)=>max(0,a-g.stock[i]));
 return {qty,diff,cost:diff.reduce((a,v,i)=>a+costs[i]*v,0)}
}
function buy(k){
 let {diff}=numbers();if(!diff[k])return;
 if(g.cash<costs[k]){show('余额不足，开摊后可临时赊货',94,true);return}
 g.cash-=costs[k];g.stock[k]++;fx('coin');save()
}
function fullStock(){
 let {cost,diff}=numbers();if(g.cash<cost){show('钱不够，挑贵的先备吧',86,true);return}
 for(let i=0;i<4;i++)g.stock[i]+=diff[i];
 g.cash-=cost;fx('coin');save()
}
function upgrade(i){
 if(g.gear[i])return;
 if(g.upgradedAt===g.day){show('每夜只能安装一件家当',86,true);return}
 let price=upgrades[i][1];
 if(g.cash<price){show('再攒 ¥'+(price-g.cash)+' 就能添置了',86,true);return}
 g.cash-=price;g.upgradedAt=g.day;g.gear[i]=true;fx('bell');save()
}
function advance(){
 if(g.day===4){go('ending');write(saveKey,null);if(!film&&!replay)saved=null;return}
 g.day++;g.rush=false;go('shop');save()
}
function finishNight(){
 go('summary');save();
 if(!film&&!replay){last={rec,frames:frame-recStart,first:rec[0]?.[1]==='resume'};write(logKey,last)}
 fx('bell')
}
function tickNight(){
 g.clock++;if(g.tea>0)g.tea--;if(g.delay)g.delay--;
 let list=all();
 for(let r of list){
 r.age++;
 if(r.leave>0){
  if(--r.leave<=0)g.seats[r.idx]=null;
  continue
 }
 if(g.day===0||r.age<66)continue;
 if(--r.life<=0){
  r.status='wait';r.words='赶时间，下回再来。';r.leave=90;r.said=t;g.streak=0;g.nightLost++;fx('fail');
  if(g.pan.length&&((g.flips||g.heating)?!exact():!guests().some(matches))){
   if(!g.flips)for(let k of g.pan)g.stock[k]++;
   Object.assign(g,emptyPan());show('客人走了，看看下一单',95)
  }
 }
 }
 if(g.next<recipes[g.day].length){
  let i=g.seats.findIndex(r=>!r);
  if(i!==-1&&(!g.day?!all().length:g.clock>145)&&!g.delay){sit(!g.day?g.next%2:i);g.delay=82}
 }else if(!all().length){finishNight();return}
 if(g.heating){
 g.heat+=1/(g.day===0?109:g.day===1?91:82-3*(g.day-2));
 if(g.heat>=1)toss()
 }
 if(g.flash)g.flash--;
 if(g.flip&&!--g.flip){
 fx('tap');
 if(g.flips>=need()){
 g.ready=true;g.done=t;
 burst(1372,700,lemon)
 }
 }
}
function tick(){
 if(paused)return;
 t++;age++;if(bump>0)bump--;
 if(banner&&!--banner.ttl)banner=null;
 for(let p of particles){
 if(p.kind==='label')p.y-=.82;
 if(p.kind==='spark'){p.x+=p.dx;p.y+=p.dy;p.dy+=.285}
 p.ttl--
 }
 particles=particles.filter(p=>p.ttl>0);
 if(scene==='night')tickNight()
}


// Painted controls and ticket slips
function hit(id,x,y,w,h){buttons.push({id,x,y,w,h})}
function inside(b,x,y){return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h}
function under(x,y){return buttons.findLast(b=>inside(b,x,y))?.id}
function hover(id){return hand.touch===id||buttons.some(b=>b.id===id&&inside(b,hand.x,hand.y))}
function button(id,x,y,w,h,msg,kind=0,size=28){
 hit(id,x-w/2,y-h/2,w,h);
 let v=hover(id),u=hand.touch===id;
 layer(x,y+(u?4:v?-3:0));
 let col=[[gold,'#ed713a',ink],['#427588','#255160',ivory],['#f16048','#b62d37',white],['#fce1a0','#f0b15f',choco],['#5bb995','#2f8075',white]][kind];
 box(-w/2,-h/2+7,w,h,17,ink,ink,6);
 box(-w/2,-h/2,w,h,17,grad(-h/2,h/2,v&&kind===0?lemon:col[0],col[1]),ink,5);
 box(-w/2+7,-h/2+7,w-14,h-14,11,null,v?ivory:'#fff1ba55',2);
 txt(msg,0,-1,size,col[2],sans,'center',null,0,w-21);
 end()
}
function coin(x,y,s=1){
 layer(x,y,0,s);
 dot(0,3,20,'#ac4b2a',ink,4);dot(0,0,20,gold,ink,4);dot(0,0,15,lemon,'#e8932d',2);txt('¥',0,0,25,'#964723');end()
}
function seal(x,y,s=1){
 layer(x,y,-.08,s);box(-22,-22,44,44,9,'#dd4435',choco,3);box(-17,-17,34,34,5,null,ivory,2);paw(0,1,13,ivory);end()
}
function controls(playing=true){
 for(let i=0;i<(playing?2:1);i++){
 let x=playing?1450+i*83:1525,id=i?'pause':'sound';
 hit(id,x-33,17,66,66);
 dot(x,53,33,ink,ink);dot(x,49,33,hover(id)?'#d8884d':teal,ink,5);dot(x,49,27,null,'#ffe2909c',2);
 if(i){for(let d of [-1,1])box(x+d*9-4,34,8,30,2,ivory)}
 else{
 poly([x-17,42,x-10,42,x,33,x,65,x-10,56,x-17,56],ivory);
 if(silent){line([x+6,42,x+18,56],scarlet,5);line([x+18,42,x+6,56],scarlet,5)}
 else{arc(x+1,49,9,9,-.97,.97,ivory,3);arc(x+1,49,17,17,-.89,.89,ivory,3)}
 }
 }
}
function home(){
 let z=t*.028;
 street();ctx.drawImage(timber,0,158);
 halo(1145,279,438,'#ffd57587');
 friend(0,1135,333,2.16,'ok',0,true);
 for(let d of [-1,1]){
 layer(1131+175*d,524+sin(z)*6,d===1?.5:-.4,1.2);
 line([0,-32,2,83],ink,24);line([0,-32,2,83],brown,14);
 if(d===1){oval(0,-54,47,38,'#d4a88a',ink,6);oval(3,-54,35,25,'#92624e',ink,4);arc(2,-55,36,25,pi+.5,pi*1.5,ivory,4)}
 else{poly([-28,-33,-46,-109,45,-109,29,-33],grad(-90,-29,'#e6ae73','#9c583a'),ink,6);for(let i=-1;i<2;i++)line([i*21,-88,i*18,-53],choco,5)}
 oval(0,13,49,37,'#ffb156',ink,6);for(let i of [-11,12])line([i,36,i,44],brown,5);end()
 }
 layer(363,91,0,.98);pan(true);end();
 bowl(792,768,.73,[0,1,3]);
 tea(1490,740,.89);
 for(let i=0;i<14;i++)sparkle(784+nz(i)*628,145+nz(i*11)*457,7+9*sin(z+i*3.1),ivory,z);
 // Painted sign suspended on rope.
 layer(424,344,-.05);
 for(let i of [-246,252]){
 line([i,-388,i,-139],ink,15);line([i,-390,i,-139],'#cf7944',8);
 for(let j=0;j<15;j++)line([i-5,-351+j*14,i+5,-345+j*14],'#7b4235',3)
 }
 box(-360,-156,720,324,36,ink,ink,9);
 box(-361,-166,722,315,32,grad(-161,148,'#bb4937','#8f2b34','#601e32'),ink,8);
 box(-348,-153,696,289,26,null,'#f7a454',6);
 box(-337,-142,674,267,17,null,'#e38150',2);
 for(let i of [-1,1])for(let j of [-1,1])bloom(322*i,-8+j*121,12,lemon,brown);
 for(let i=0;i<21;i++)arc(-289+i*29,99,16,16,pi,tau,'#f5ac6256',3);
 for(let i of [-246,252]){dot(i,-133,16,'#71313a',ink,4);dot(i-3,-136,9,'#df9344',choco,3)}
 txt('五  夜  限  定',0,-117,26,'#ffce7b',song);
 for(let i=0;i<4;i++){
  layer(-235+i*155,-8+cos(i*2.8)*6,(i%2?1:-1)*.045);
  txt('巷尾翻锅'[i],2,11,164,ink,kai,'center',ink,14,175);
  txt('巷尾翻锅'[i],0,0,164,i===2?'#ffce54':'#fff1be',kai,'center',ink,7,175);
  end()
 }
 txt('✦   深夜炒饭屋   ✦',0,101,32,'#ffdf86',song,'center',ink,4);
 end();
 for(let i=0;i<3;i++)sparkle([82,730,217][i],[296,158,478][i],18+9*sin(z+2*i),lemon,.17);
 button(saved?'restart':'new',418,613,407,93,saved?'重新开摊':'点 火 开 摊',0,42);
 if(saved)button('resume',418,732,407,79,'继续 · 第 '+(saved.day+1)+' 夜',4,30);
 if(last?.rec?.length)button('replay',418,saved?832:731,300,62,'回看上次经营',1,24);
 if(!saved)txt('按 Enter 开始  ·  鼠标或触屏操作',418,830,23,ivory,sans,'center',ink,6);
 controls(false)
}
function ticket(r){
 let i=r.idx,x=ticketX[i],y=265,v=r.status==='eating';
 let exactMatch=matches(r)&&g.pan.length===r.order.length&&v,active=exactMatch&&g.ready;
 hit('seat'+i,i?896:445,137,260,284);
 hit('seat'+i,x-148,y-120,296,246);
 layer(x,y+sin(t*.04+i)*2,(i?.018:-.021),.82+.18*pop(r.age/18));
 const edge=active?mint:ivory;
 if(active||hover('seat'+i)&&v)halo(0,0,194,'#ffd86e63');
 box(-149,-122,298,244,20,ink,ink,5);
 box(-149,-128,298,244,20,grad(-115,109,'#fff1cb','#ffdc9a'),active?mint:ink,active?9:5);
 poly(i?[-146,-11,-169,11,-145,21]:[146,-11,169,11,145,21],ink,ink,5);
 poly(i?[-146,-13,-166,10,-146,17]:[146,-13,166,10,146,17],'#ffe6b0');
 box(-137,-115,274,43,11,v?teal:r.status==='happy'?'#20805f':scarlet);
 txt(neighbors[r.id][0]+'  ·  '+neighbors[r.id][1],0,-94,23,ivory,sans,'center',null,0,253);
 if(v){
 txt(dishNames[r.dish],0,-46,32,choco,song);
 let pitch=65;
 r.order.forEach((k,j)=>{
  let x=(j-(r.order.length-1)/2)*pitch,chosen=g.pan.includes(k)&&matches(r);
  dot(x,13,32,chosen?'#87dec0':'#ffecc8',chosen?'#257065':'#dd9e5f',3);
  food(k,x,12,r.order.length>=4?.6:.67);
  if(chosen)check(x+20,30,13)
 });
 let ratio=life(r);
 box(-119,57,238,13,6,'#723337');box(-116,60,max(1,232*ratio),7,3,ratio<.25?'#ff5446':ratio<.5?'#ffc342':'#6fd692');
 let note=active?'点我，上菜！':g.day===0?'慢慢来 · 首夜不限时':r.tea&&r.id===2?'好茶 · 小费 +¥3':personalities[r.id];
 txt(note,0,90,21,active?'#145c52':brown,sans,'center',null,0,257)
 }else{
 txt(r.words,0,-33,26,choco,sans,'center',null,0,259);
 if(r.earn){
 coin(-75,26,.9);txt('+'+r.earn,-3,28,43,scarlet,numb);
 if(r.status==='happy')seal(78,23,.95);
 txt(r.status==='happy'?'好评 +1  ·  小费 ¥'+r.tips:'火候欠佳，没拿到好评',0,84,19,brown)
 }else{txt('下回早点招呼我呀',0,40,22,brown)}
 }
 end()
}
function people(){
 for(let r of all()){
 let i=r.idx;
 let hidden=(1-ease(r.age/31))*208+(r.leave>0&&r.leave<28?(1-r.leave/28)**2*222:0);
 let mood=r.status==='eating'?life(r)<.24?'wait':r.id===5&&r.age%420>316?'sleep':'ok':r.status;
 layer(0,0);ctx.beginPath();ctx.rect(0,0,W,446);ctx.clip();
 friend(r.id,seatX[i],299,1,mood,hidden);
 end()
 }
 ctx.drawImage(timber,0,0);
 for(let r of all()){
  ticket(r);
  if(r.status==='eating'&&r.age>25&&r.age<148){
  layer(seatX[r.idx],128);
  opacity(min(1,(148-r.age)/14,(r.age-25)/12));
  box(-129,-19,258,38,19,ink,'#f7cc80',2);
  txt(r.words,0,0,19,ivory,sans,'center',null,0,235);end()
  }
  if(r.status==='happy'&&r.leave<99)bowl(seatX[r.idx],420,.58,r.order)
  if(r.tea&&r.status==='eating'){
   let x=seatX[r.idx]+(r.idx?-123:123);
   box(x-22,374,44,49,9,'#98ceb1',ink,4);oval(x,375,22,8,brown,ink,4);bloom(x,403,10,ivory);steam(x,380,.6)
  }
 }
}
function signs(){
 box(35,15,394,69,16,ink,ink,6);
 coin(76,48,.95);txt(''+g.cash,106,47,36,lemon,numb,'left');
 line([191,26,191,72],'#704048',3);
 seal(228,49,.81);txt('好评 '+g.sigs+' / 18',261,48,24,ivory,sans,'left');
 box(576,12,448,75,17,ink,'#d37743',4);
 txt('第 '+'一二三四五'[g.day]+' 夜   ·   '+nights[g.day],800,48,31,custard,song);
 if(scene==='night'){
 box(1110,15,272,69,15,teal,ink,5);
 let total=recipes[g.day].length;
 let past=g.next-guests().length;
 txt('出摊',1161,48,24,ivory);
 for(let i=0;i<total;i++){
 dot(1209+i*24,49,9,i<past?gold:i<g.next?mint:'#18283b',ink,3)
 }
 }
 if(!paused)controls()
}
function rightBoard(){
 let hasTea=g.day>0||g.day===0&&g.next>1;
 if(hasTea){
 hit('tea',1206,439,365,161);
 tea(1354,537,.91);
 box(1412,464,151,85,14,ink,choco,5);
 txt(g.tea?'等 '+Math.ceil(g.tea/60)+' 秒':'T   斟茶',1487,490,24,g.tea?custard:mint);
 txt('每客一杯',1487,525,19,ivory)
 }else{
 tea(1354,537,.91);
 txt('茉莉花茶',1490,510,26,ivory,song,'center',ink,5)
 }
 let u=1371,v=727;
 let lifted=hand.drag==='bowl'&&g.ready;
 hit('bowl',1195,619,366,238);
 layer(u,v);
 oval(0,34,178,78,grad(-42,98,'#3b6771','#255368'),ink,5);
 oval(0,28,167,66,null,'#e5b46c',4);
 if(g.ready)halo(0,0,202,'#ffcb4288');
 for(let d of [-1,1])line([-86,71+10*d,142,28+11*d],ink,9);
 for(let d of [-1,1])line([-86,71+10*d,142,28+11*d],'#ffa859',4);
 if(!lifted)bowl(0,g.ready?sin(t*.12)*5-6:-10,g.ready?pop((t-g.done+2)/14):.97,g.pan,g.ready,g.flips);
 if(g.ready)for(let i=0;i<5;i++)sparkle(137*cos(i*1.83),-35+74*sin(i*1.83),12+7*sin(t*.063+i),lemon);
 end();
 box(1245,816,252,52,13,g.ready?'#21816b':ink,ink,4);
 txt(g.ready?'拖碗或点客人':'等候出锅',1370,842,24,g.ready?white:custard);
 if(lifted)bowl(hand.x,hand.y,.78,g.pan,true,g.flips)
}
function prompt(){
 let order=exact(),msg='',main='',ready=g.ready;
 if(ready){msg='开饭啦！';main='点击客人上菜'}
 else if(g.flip){msg=g.rating;main='第 '+g.flips+' / '+need()+' 次翻锅'}
 else if(g.heating){msg=g.heat>=zone().a&&g.heat<=zone().b?'松  手 ！':'继续按住…';main='绿区松手   ·   白心金火'}
 else if(order){msg='按住锅  ·  绿区松手';main='翻锅 '+(g.flips+1)+' / '+need()+'    按住锅或空格'}
 else if(guests().length){msg=g.pan.length?'再加点料':'照单点食材';main=g.pan.length?'再点同种食材，可撤回':'点击食材下锅  ·  白饭免费'}
 else {msg='炒好一锅，暖一条巷';main=g.streak>=3?g.streak+' 连赞！每份多赚 ¥2':'花灯会入场需 18 个好评'}
 if(banner)msg=banner.m;
 let w=max(298,msg.length*28+56);
 layer(800,420);
 box(-w/2,-32,w,64,19,banner?.bad?'#9b2d35':ready?'#216f60':ink,banner?.bad?'#f4a660':order||ready?mint:'#e7995b',4);
 txt(msg,0,0,28,g.flip?(g.marks.at(-1)===2?lemon:g.marks.at(-1)?mint:'#ff9f76'):ivory,sans,'center',null,0,w-26);
 end();
 box(568,818,456,65,18,ink,'#b46340',4);
 if(ready&&order){
  txt('按',684,850,28,ivory);
  box(714,830,49,44,9,brown);
  box(714,826,49,44,9,lemon);
  txt(order.idx+1,739,848,31,ink);
  txt(order.idx?'给右桌上菜':'给左桌上菜',855,850,29,mint);
 }else txt(main,796,850,25,g.heating||order?mint:ivory,sans,'center',null,0,422)
}
function effects(){
 for(let p of particles){
 let v=1-p.ttl/p.span;
 layer(0,0);
 if(p.kind==='label'){opacity(min(1,p.ttl/12));txt(p.m,p.x,p.y,p.sz,p.c,sans,'center',ink,6)}
 if(p.kind==='spark'){opacity(1-v);sparkle(p.x,p.y,8+10*v,p.c,v*3)}
 if(p.kind==='food'){food(p.k,p.x+(X-p.x)*v,p.y+(Y-p.y)*v-143*sin(pi*v),.9-.36*v,4*v)}
 if(p.kind==='meal')bowl(p.x+(p.target-p.x)*ease(v),p.y+(420-p.y)*v-115*sin(v*pi),.97-.4*v,p.items);
 end()
 }
}
function night(){
 street();people();signs();
 provisions();rightBoard();
 hit('pan',491,463,686,345);
 layer(bump*sin(t*2.6),bump*cos(t*2.39));
 pan();end();
 if(g.pan.length&&!g.flips&&!g.heating){
 let cx=X+g.pan.length*30+38;
 hit('undo',cx-26,Y-104,52,54)
 }
 prompt();effects();
 if(typeof hand.drag==='number')food(hand.drag,hand.x,hand.y,1,.22);
 if(age<110&&g.day>0){
 layer(800,285);opacity(min(1,age/12,(110-age)/12));
 box(-148,-43,296,86,19,ink,gold,4);
 txt(g.rush?'夜班快单':'今夜双人桌',0,-16,29,custard,song);txt(g.rush?'多赚 ¥4 · 耐心减 26%':'注意耐心条，茶能续时',0,19,20,mint);end()
 }
}


// Between nights. A ledger sits open on the same stall counter.
function interlude(){
 street();
 for(let i=0;i<2;i++)friend((g.day+i+1)%6,i?1431:167,302,.93,'happy');
 ctx.drawImage(timber,0,0);
 rect(0,0,W,H,'#19152e73');
 signs()
}
function shopButton(...args){layer(-800,-476);button(...args);end()}
function shop(){
 interlude();
 let {qty,diff,cost}=numbers();
 layer(800,476+400*(1-ease(age/20)));
 box(-659,-350,1318,718,34,ink,ink,5);
 box(-661,-361,1322,719,32,'#913c30',ink,7);
 for(let d of [-1,1]){
  layer(d*314,0);
  box(-318,-338,636,684,28,'#cb864f',choco,4);
  box(-318,-348,636,682,22,d<0?horiz(-318,318,'#fbd092','#ffefc5','#ffc679'):horiz(-318,318,'#ffc679','#fff0c5','#ffdfa0'),choco,4);
  for(let i=0;i<13;i++)line([-274,-244+i*42,274,-244+i*42],'#bd553331',2);
  end()
 }
 for(let i=0;i<8;i++){
 let y=-281+i*77;for(let d of [-1,1])dot(d*25,y,9,choco);box(-32,y-7,64,14,6,'#d19663',choco,3)
 }
 txt('备  货  簿',-321,-298,42,choco,song);
 txt('按今晚的点单备齐，临补每份贵 ¥4',-323,-246,24,brown);
 txt('家  当  铺',311,-298,42,choco,song);
 txt('每晚添一件  ·  一直用到第五夜',315,-246,23,brown);
 for(let i=0;i<4;i++){
  let y=-172+i*92;
  food(i,-550,y,.82,.2);
  txt(ingredients[i],-487,y,29,choco,song,'left');
  txt(g.stock[i]+' / '+qty[i]+' 份',-320,y,24,diff[i]?brown:'#276455');
  if(!diff[i]){check(-140,y,20);txt('齐了',-194,y,21,'#327852')}
  else shopButton('buy'+i,800-164,476+y,157,57,'＋ 1  ¥'+costs[i],1,23);
  let [label,price,desc,token]=upgrades[i];
  dot(98,y,34,[brown,teal,'#256c65',scarlet][i],ink,4);
  txt(token,98,y,38,lemon,kai);
  txt(label,149,y-15,27,choco,song,'left');txt(desc,149,y+19,20,brown,sans,'left');
  if(g.gear[i]){check(485,y,23);txt('已添置',553,y,20,'#236054')}
  else shopButton('gear'+i,800+517,476+y,143,58,'¥ '+price,g.cash>=price&&g.upgradedAt!==g.day?0:3,26)
 }
 if(cost)shopButton('stock',472,687,378,63,'一键备齐   ¥'+cost,4,29);
 else txt('✓   今晚的食材都齐了',-323,214,27,'#216b5b');
 shopButton('rush',1115,687,408,63,g.rush?'夜班快单   每单 +¥4':'常客慢单   切换到快单',g.rush?2:1,25);
 txt(g.rush?'快单客人少等 26%，多赚 ¥4':'快单客人会少等 26%，报酬更高',315,276,19,brown);
 txt('没备齐的食材，开摊后可赊账',-324,277,20,brown);
 end();
 button('open',800,821,333,76,'开摊迎客',0,31);
 if(banner)warning()
}
function warning(){
 let w=max(340,banner.m.length*26+80);
 box(800-w/2,331,w,68,24,ink,banner.bad?'#e96642':gold,5);
 txt(banner.m,800,363,26,ivory)
}
function summary(){
 interlude();
 let count=recipes[g.day].length;
 layer(800,443+334*(1-ease(age/24)),-.027);
 box(-322,-324,644,691,12,'#321b2d9a');
 box(-330,-333,650,684,14,grad(-331,363,'#ffeecc','#ffdb94'),ink,6);
 for(let k=0;k<18;k++)dot(-301+k*35,329,7,'#76422d');
 for(let k=0;k<10;k++)line([-286,-169+k*43,274,-169+k*43],'#b64b3145',2);
 box(-73,-356,146,49,4,'#da9949bb');
 txt('收 摊 小 票',-8,-255,52,choco,song);
 txt('第 '+(g.day+1)+' 夜    巷尾炒饭屋',-10,-201,25,brown);
 let rows=[['出锅份数',(count-g.nightLost)+' / '+count],['金火满分',g.nightPerfect+' 份'],['今晚进账','¥ '+g.nightCash],['新增好评','+'+g.nightSigs]];
 rows.forEach(([a,b],i)=>{txt(a,-244,-135+i*58,29,choco,sans,'left');txt(b,220,-135+i*58,33,i===3?scarlet:choco,sans,'right')});
 txt('花灯会 · 集满 18 个好评入场',-13,116,26,choco,song);
 for(let i=0;i<18;i++)dot(-246+i*28,164,10,i<g.sigs?scarlet:'#d2935b',brown,2);
 if(g.day===4)seal(253,-237,1.73);
 end();
 button('next',800,684,393,76,g.day===4?'看结局':'去市场 · 备明晚',0,30)
}
function ending(){
 let pass=g.sigs>=18,elite=g.sigs>=24&&g.wins>=8;
 street();
 if(pass){
 for(let i=0;i<30;i++){
  let x=nz(i)*1590,y=(nz(i+18)*757+2000-t*(.9+nz(i+11)))%757;if(y<0)y+=757;
  layer(x,y,sin(t*.02+i)*.1,.4+nz(i+18)*.55);halo(0,0,86,'#ff9a3477');
  box(-26,-28,52,61,13,grad(-28,33,'#f94d2e','#ffe073'),choco,4);oval(0,28,18,6,lemon);end()
 }
 }
 for(let i=0;i<6;i++)friend(i,155+256*i,503+sin(t*.031+i)*9,.99,pass?'happy':'ok');
 ctx.drawImage(timber,0,212);
 for(let i=0;i<6;i++)bowl(155+256*i,651,.68,[i%4,(i+1)%4]);
 box(348,52,904,286,33,'#231b32ed',gold,6);
 txt(elite?'金 锅 灯 王':pass?'灯 火 一 巷':'留 一 盏 灯',800,128,63,lemon,song);
 txt(elite?'花灯会头席留给了你。六个老朋友，凑成了第一桌。':pass?'灯会的邀请到了。巷尾的小摊，今晚摆在长街正中央。':'还差 '+(18-g.sigs)+' 个好评。灯会散场后，大伙又回到你摊前。',800,209,25,ivory);
 txt('五夜售出 '+g.served+' 份   ·   好评 '+g.sigs+'   ·   满分 '+g.wins+'   ·   营收 ¥'+g.sales,800,275,24,mint);
 button('new',634,802,285,75,'再摆五夜',0,30);
 button('home',965,802,285,75,'回到招牌',1,30);
 controls(false)
}
function pauseScreen(){
 rect(0,0,W,H,'#141025ad');
 buttons=[];controls(false);
 box(491,154,618,610,36,ink,gold,6);
 txt(confirming?'重新点火？':'歇 一 歇',800,237,54,lemon,song);
 txt(confirming?'将从第一夜开始，覆盖当前进度。':'A S D F 抓料   ·   空格蓄力   ·   T 斟茶',800,321,24,ivory);
 txt(confirming?'':'松开翻锅   ·   1 / 2 端碗   ·   M 静音',800,366,23,ivory);
 button(scene==='home'?'resume':'pause',800,455,409,73,confirming?'继续摆摊':'继续   Esc',0,29);
 button(confirming?'new':'restart',800,558,409,73,confirming?'确认重开':'从头再来',confirming?(frame<resetAt?3:2):1,28);
 button('home',800,660,409,73,'回到招牌',1,28)
}
function render(){
 buttons=[];
 ({home,night,shop,summary,ending})[scene]();
 if(paused||(scene==='home'&&confirming))pauseScreen();
 if(replay){
 box(0,841,351,59,13,ink,gold,3);
 txt('回放中  ·  Esc 退出',175,871,24,lemon);hit('exitReplay',0,838,351,62)
 }
 finish();
 canvas.style.cursor=hand.drag!==null?'grabbing':under(hand.x,hand.y)?'pointer':'default'
}


function toggleMute(){
 silent=!silent;write(muteKey,silent);
 if(!silent)soundSetup();
 if(bus)bus.gain.value=silent?0:.72;
 window.FestivalMusic?.setMuted(silent);fx('tap')
}
function restore(s){
 g=structuredClone(s);t=g.clock;go(g.at||'night');
 if(!replay){rec=[[0,'resume',s]];recStart=frame}
}
function pauseToggle(){
 if(scene==='home'){confirming=false;return}
 if(scene==='ending')return;
 paused=!paused;hand.drag=null;hand.touch=null;confirming=false;
 if(g.heating){g.heating=false;g.heat=0}
 fx('tap')
}
function activate(id){
 if(!id)return;
 if(id==='pause')pauseToggle();
 else if(id==='sound')toggleMute();
 else if(id==='home'){replay=null;go('home')}
 else if(id==='new'){if(!confirming||frame>=resetAt)newRun()}
 else if(id==='restart'){confirming=true;resetAt=frame+24}
 else if(id==='resume'&&saved)restore(saved);
 else if(id==='replay'&&last){replay={f:0,k:0};go('home')}
 else if(paused)return;
 else if(id==='next')advance();
 else if(id==='stock')fullStock();
 else if(id==='rush'){g.rush=!g.rush;fx('tap');save()}
 else if(id==='open')beginNight();
 else if(id.startsWith('gear'))upgrade(+id.at(-1));
 else if(id.startsWith('buy'))buy(+id.at(-1));
 else if(id==='tea')pourTea();
 else if(id.startsWith('seat'))deliver(+id.at(-1));
 else if(id==='undo')undo();
}
function input([a,x,y]){
 if(a==='resume'){restore(x);return}
 if(a==='down'){
  if(x==='KeyM'){toggleMute();return}
  if(x==='Escape'||x==='KeyP'){pauseToggle();return}
  if(paused)return;
  if(x==='Enter'){
   if(scene==='home'&&saved&&!replay)restore(saved);
   else if(scene==='home'||scene==='ending')newRun();
   else if(scene==='summary')advance();
   else if(scene==='shop')beginNight();
   else if(g.ready&&exact())deliver(exact().idx)
  }else if(scene==='night'){
   if(x==='Space')heatOn();
   if(x==='KeyT')pourTea();
   if(x==='Backspace'||x==='KeyZ')undo();
   if(x==='Digit1'||x==='Digit2')deliver(+x.at(-1)-1);
   if(keys.includes(x.slice(3)))addFood(keys.indexOf(x.slice(3)))
  }else if(scene==='shop'&&x==='KeyB')fullStock()
  return
 }
 if(a==='up'){if(x==='Space'&&!paused&&scene==='night')toss();return}
 if(!['press','move','release'].includes(a))return;
 hand.x=x;hand.y=y;
 let id=under(x,y);
 if(a==='press'){
  hand.touch=id;
  if(id?.startsWith('i'))hand.drag=+id[1];
  else if(id==='pan')heatOn();
  else if(id==='bowl'&&g.ready)hand.drag='bowl';
  else activate(id)
 }
 if(a==='release'){
  if(!paused&&scene==='night'){
   if(typeof hand.drag==='number'&&(id===hand.touch||id==='pan'||id==='undo'))addFood(hand.drag);
   else if(hand.drag==='bowl'&&id?.startsWith('seat'))deliver(+id.at(-1));
   else if(hand.touch==='pan')toss()
  }
  hand.touch=null;hand.drag=null
 }
}
function flow(actions=[]){
 let rep=replay;
 if(rep){
  if(actions.some(([a,x,y])=>a==='down'&&x==='Escape'||a==='press'&&under(x,y)==='exitReplay')||rep.f>last.frames+100){
   replay=null;go('home')
  }else{
   while(rep.k<last.rec.length&&last.rec[rep.k][0]===rep.f)input(last.rec[rep.k++].slice(1));
   rep.f++
  }
 }else{
 for(let a of actions){
  if(!film&&scene!=='home'&&rec.length&&a[0]!=='move'&&a[1]!=='KeyM'&&!(a[0]==='press'&&under(a[1],a[2])==='sound'))rec.push([frame-recStart,...a]);
  input(a)
 }
 }
 tick();frame++;ambience()
}
function state(){
 let {a,b}=zone();
 return {scene,paused,muted:silent,replay:!!replay,frame,t,age,day:g.day+1,cash:g.cash,stock:g.stock.slice(),gear:g.gear.slice(),sigs:g.sigs,served:g.served,perfect:g.wins,streak:g.streak,next:g.next,count:recipes[g.day].length,
 guests:all().map(r=>({seat:r.idx+1,name:neighbors[r.id][0],order:r.order,life:life(r),status:r.status,tea:r.tea})),
 tea:g.tea,pan:g.pan.slice(),heat:g.heat,zone:[a,b],pressed:g.heating,flip:g.flip,marks:g.marks.slice(),flipsNeeded:need(),ready:g.ready,
 bill:scene==='shop'?numbers():undefined,rush:g.rush,controls:buttons.map(b=>[b.id,b.x+b.w/2,b.y+b.h/2]),notice:banner?.m}
}
function step(actions=[]){flow(actions);render()}
let inputs=[],activePointer=null;
const point=e=>{let r=canvas.getBoundingClientRect();return [round(W*(e.clientX-r.left)/r.width),round(H*(e.clientY-r.top)/r.height)]};
function enable(){
 window.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
  if(['Space','Backspace','Enter','KeyP'].includes(e.code))e.preventDefault();
  soundSetup();inputs.push(['down',e.code])
 });
 window.addEventListener('keyup',e=>inputs.push(['up',e.code]));
 canvas.addEventListener('pointerdown',e=>{
  e.preventDefault();if(activePointer!==null||e.button!==0)return;
  activePointer=e.pointerId;canvas.setPointerCapture(activePointer);soundSetup();inputs.push(['press',...point(e)])
 });
 canvas.addEventListener('pointermove',e=>{
  if(activePointer===null||activePointer===e.pointerId)inputs.push(['move',...point(e)])
 });
 const release=e=>{
 if(e.pointerId!==activePointer)return;
 activePointer=null;inputs.push(['release',...point(e)])
 };
 canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('blur',()=>{
  if(!paused&&!replay&&scene==='night')inputs.push(['down','Escape']);
  activePointer=null;if(fire)fire.gain.value=0
 });
 let lastTime=performance.now(),lag=0;
 const raf=now=>{
  lag+=clamp(now-lastTime,0,150);lastTime=now;
  let drawn=false;
  while(lag>=1000/60){flow(inputs);inputs=[];lag-=1000/60;drawn=true}
  if(drawn)render();
  requestAnimationFrame(raf)
 };
 requestAnimationFrame(raf)
}
function demoEvents(){
 const ev=[],pitch=[.55,.72,.46,.61,.68];
 let f=144,n=0,day=0;
 const at=(a,x,y)=>ev.push([f,a,x,y]);
 function click(x,y,gap=25){
  at('press',x,y);f+=6;at('release',x,y);f+=gap
 }
 function order(items,seat,delay=32,tea=false){
  if(tea)click(1359,523,32);
  for(let k of items)click(143+k%2*236,548+floor(k/2)*204,18);
  f+=delay;
  for(let i=0;i<(items.length>=3?3:2);i++){
   let target=pitch[(n+day+i*2)%5],speed=[109,91,82][day];
   at('press',789,596);
   f+=round(target*speed)+((n+i)%3-1)*2;
   at('release',789,596);
   f+=i===0?57:53
  }
  f+=13;at('press',1371,730);
  for(let i=1;i<=22;i++){
   f++;at('move',round(1371+(seatX[seat]-1371)*i/22),round(730-429*i/22-72*sin(pi*i/22)))
  }
  at('release',seatX[seat],301);n++
 }
 click(420,611,88);order([0],0);f+=180;order([0,1],1);f+=178;order([0,2],0,19);
 f+=226;click(800,684,76);click(472,687,55);click(1317,304,61);click(800,821,177);day++;
 order([0,1],0,14,true);f+=61;order([0,3],1);f+=72;order([1,3],0,24);f+=69;order([0,2],1,25,true);
 f+=221;click(800,684,68);click(472,687,34);click(1317,396,54);click(1115,686,52);click(800,821,161);day++;
 order([1,3,0],0,21,true);f+=98;
 ev.push([f,'up','KeyZ']);
 return ev
}
function initialize(){
 window.FestivalMusic?.bindMuted(()=>silent);
 render();
 if(film)window.showcase={step,state,demo:demoEvents()};
 else enable()
}
initialize()

