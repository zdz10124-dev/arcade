'use strict';
const canvas=document.getElementById('game'),c=canvas.getContext('2d',{alpha:false})
const sin=Math.sin,cos=Math.cos,pi=Math.PI,abs=Math.abs,round=Math.round,min=Math.min,max=Math.max
const ink='#071d29',dark='#031520',teal='#104452',jade='#67dfc6',red='#bb331c',hot='#ee5732',gold='#fac55e',paper='#ffefc2',brown='#663115'
const Kai='KaiTi',Song='SimSun',Hei='Microsoft YaHei'
const inside=(x,y,w,h,m=pointer)=>abs(m.x-x)<=w/2&&abs(m.y-y)<=h/2
function push(x=0,y=0,r=0,scale=1){c.save();c.translate(x,y);if(r)c.rotate(r);if(scale!==1)c.scale(scale,scale)}
function pop(){c.restore()}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(a,fill,stroke,w,close=true){
 c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);if(close)c.closePath()
 paint(fill,stroke,w)
}
function paint(fill,stroke,w=1.5){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function line(a,col,w=2){path(a,null,col,w,false)}
function tag(x,y,w,h,b,col,edge,n=2){
 const l=x-w/2,f=x+w/2,u=y-h/2,d=y+h/2
 path([l+b,u,f-b,u,f,u+b,f,d-b,f-b,d,l+b,d,l,d-b,l,u+b],col,edge,n)
}
function rr(x,y,w,h,r,col,edge,n){c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);paint(col,edge,n)}
function ring(x,y,r,col,edge,n){c.beginPath();c.arc(x,y,r,0,pi*2);paint(col,edge,n)}
function el(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);paint(col)}
function gradient(x,y,h,a,b){let z=c.createLinearGradient(x,y,x,y+h);z.addColorStop(0,a);z.addColorStop(1,b);return z}
function txt(s,x,y,size,col=paper,font=Hei,align='center',limit=1600,bold=800){
 c.font=bold+' '+size+'px "'+font+'", "Microsoft YaHei",sans-serif';c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y+1,limit)
}
function stamp(s,x,y,r=0,size=23,col=red){
 push(x,y,r);rr(0,0,size*1.5,s.length*size+size*.48,4,col,paper,1.3)
 for(let i=0;i<s.length;i++)txt(s[i],0,(i-(s.length-1)/2)*size,size,paper,Kai)
 pop()
}
function diamond(x,y,r,col,b){path([x,y-r,x+r,y,x,y+r,x-r,y],col,b)}
function glint(x,y,r,col=paper,a=0){push(x,y,a);path([0,-r,r*.19,-r*.2,r,0,r*.19,r*.2,0,r,-r*.19,r*.2,-r,0,-r*.19,-r*.2],col);pop()}
function motif(x,y,w,col=gold){
 line([x-w/2,y,x-14,y],col);line([x+14,y,x+w/2,y],col)
 diamond(x,y,9,col);diamond(x-w/2,y,4,col);diamond(x+w/2,y,4,col)
}
function sprite(i,x,y,w,h=w,angle=0){
 push(x,y,angle)
 c.drawImage(art.pieces,(i%3)*512,Math.floor(i/3)*512,512,512,-w/2,-h/2,w,h)
 pop()
}
function coin(x,y,r=15){
 ring(x,y+2,r,'#9b4920',ink,1.5);ring(x,y,r,'#ffbf38',paper,2)
 ring(x,y,r*.76,null,'#ad5822',1.5);rect(x-r*.34,y-r*.34,r*.68,r*.68,brown)
}
function drop(x,y,r=15){push(x,y,0,r/16);c.beginPath();c.moveTo(0,-20);c.bezierCurveTo(-8,-8,-20,1,-11,12);c.bezierCurveTo(0,25,21,10,11,-4);c.closePath();paint('#33c7cf','#f6f1cb',1.8);line([-5,2,-5,7,-1,10],paper,2.5);pop()}
function silk(x,y,r=16){push(x,y,-.35,r/16);for(let i=0;i<2;i++){let u=i*13-7;rr(0,u,39,14,4,i?red:'#ef6336',paper,1.6);ring(14,u,6,red,paper,1.5);ring(14,u,2,paper);rect(-8,u-6,5,13,gold)}pop()}
function btn(id,x,y,w,h,s,kind=0,fs=27,on=true){
 let hover=hit(id,x,y,w,h),p=held?.id===id
 let off=p?4:hover?-3:0
 const m=c.getTransform();x-=m.e;y-=m.f
 let fill=[teal,red,paper,'#08716e'][kind]
 if(!on)fill='#17303a'
 if(on&&hover)fill=[ '#236675',hot,'#fff9d5','#119189'][kind]
 push(x,y+off)
 tag(0,6-off,w,h,10,'#030e17')
 tag(0,0,w,h,10,fill,on?hover?paper:gold:'#4e6667',2)
 tag(0,0,w-10,h-10,7,null,on&&kind===2?brown:'#ffe9b754',1)
 if(kind===1&&w>=200){diamond(-w*.41,0,6,gold);diamond(w*.41,0,6,gold)}
 txt(s,0,-2,fs,on?kind===2?ink:paper:'#8da5a3',Hei,'center',w-20)
 pop()
}
function tool(id,x,y){
 let h=hit(id,x,y,61,62)
 ring(x,y,25,h?teal:ink,h?paper:'#ccad6c',2)
 push(x,y)
 if(id==='audio'){
  path([-14,-5,-8,-5,0,-12,0,12,-8,5,-14,5],paper)
  if(muted){line([6,-5,14,5],hot,3);line([6,5,14,-5],hot,3)}
  else for(let r of [9,15]){c.beginPath();c.arc(0,0,r,-.69,.69);paint(null,paper,2.5)}
 }else if(id==='pause'){rect(-9,-10,6,20,paper);rect(3,-10,6,20,paper)}
 else txt('?',0,1,30,paper,'Georgia')
 pop()
}
function dots(n,x,y,len,col){
 let u=len*.268
 function pip(a,b){ring(x+a*u,y+b*u,len*(n===1?.151:.083),n===1||n===4?red:col)}
 if(n%2)pip(0,0)
 if(n>=2){pip(-1,-1);pip(1,1)}
 if(n>=4){pip(-1,1);pip(1,-1)}
 if(n===6){pip(-1,0);pip(1,0)}
}
function tumble(n,t,match){
 let ax=t*2*pi,ay=t*pi*(n%2?2:-2),X=[cos(ay),sin(ay)*sin(ax),-sin(ay)*cos(ax)],Y=[0,cos(ax),sin(ax)],Z=[sin(ay),-cos(ay)*sin(ax),cos(ay)*cos(ax)]
 let sides=[1,2,3].filter(v=>n!==v&&7-n!==v)
 for(let [x,y,z,k] of [[X,Y,Z,n],[Y,Z,X,sides[0]],[Z,X,Y,sides[1]]]){
  let dir=z[2]<0?-1:1
  if(abs(z[2])<.003)continue
  push();c.transform(x[0]*dir,x[1]*dir,y[0],y[1],42*z[0]*dir,42*z[1]*dir)
  rr(0,0,86,86,4,match?'#ffda7b':'#fdead2',brown,2)
  rr(0,0,84,84,3,'rgba(114,49,3,'+(.5*(1-abs(z[2]))+.09)+')')
  dots(dir===1?k:7-k,0,0,82,ink)
  pop()
 }
}
function cube(n,x,y,size,rot,turn,selected=false,match=false){
 push(x,y,rot,size/90)
 const q=Math.min(1,Math.max(0,turn)),a=(q*2.5)%1
 let shrink=1-.45*sin(a*pi)
 el(1,49,56,11,'#0005')
 if(selected){rr(0,7,110,116,20,null,jade,3);rr(0,7,119,125,23,null,'#67dfc659',2)}
 if(turn>0){tumble(n,q,match);pop();return}
 rr(0,8,90,92,14,'#93582a',ink,2)
 rr(0,6,90,92,14,'#be884a')
 if(turn>0)c.scale(1,shrink)
 rr(0,0,90,90,14,gradient(0,-44,85,match?'#ffde85':'#fffcdb',match?'#efad3d':'#edcb8b'),'#fff7d5',2)
 rr(0,0,79,79,10,null,'#ad693c62',2)
 dots(turn>0?1+((n+Math.floor(q*10))%6):n,0,0,88,ink)
 pop()
}
function decor(){
 const w=6*sin(f*.008)
 c.drawImage(art.title,-8+w,-5,1616,910)
 for(let i=0;i<88;i++){
  let x=(i*576.37+f*.35)%1700-45,y=(1100+i*139.9-f*.12%1000)%1000-50
  c.globalAlpha=.45+.41*sin(i*21+f*.04)
  glint(x,y,2+i%5,gold,f*.006)
 }
 c.globalAlpha=1
}
function menu(){
 decor();rect(0,0,678,900,(()=>{let a=c.createLinearGradient(0,0,665,0);a.addColorStop(0,'#031823b8');a.addColorStop(1,'#00192c00');return a})())
 push(350,317+sin(f*.035)*4,-.065)
 motif(0,-164,415);txt('S I L K    R O A D     /     X I I I',0,-127,22,gold,'Georgia')
 for(let [dy,col] of [[9,'#9e331d'],[0,paper]])txt('驼铃十三夜',0,dy,112,col,'FZShuTi','center',590)
 stamp('西行',299,36,.16,26)
 pop()
 txt('十三夜内，带 135 金赶到玉门关。',346,447,30,paper,Kai)
 btn('start',320,554,414,79,'启 程',1,35)
 btn('hard',320,653,414,65,'风沙局   ·   225 金',0,25)
 btn('manual',211,744,190,58,'玩法',0,24)
 btn('watch',428,744,190,58,'上局回放',0,24,!!recent)
 txt(best.normal||best.hard?'最佳商誉    普通 '+(best.normal||'—')+'    风沙 '+(best.hard||'—'):'回车启程    ·    M 静音',318,829,21,'#f7dfaf')
 tool('audio',1544,56)
}
function head(){
 rect(0,0,1600,93,ink)
 for(let x of [237,561,847,1060,1261]){line([x,20,x,69],'#476064',1);diamond(x,45,4,gold)}
 tag(114,44,196,61,10,'#76251b',gold,2)
 txt('第 '+g.night+' 夜 / 13',114,44,26,paper)
 txt('玉门关',320,43,26,paper,Kai)
 for(let i=1;i<=12;i++){
  let x=369+i*14
  diamond(x,44,i%3===0?8:5,i<=g.pos?gold:teal,i<=g.pos?gold:'#9e996b')
 }
 coin(602,43,20);txt('金',646,43,24,gold);txt(g.gold+' / '+g.goal,745,43,34,g.gold>=g.goal?jade:paper,'Georgia')
 drop(888,42,18);txt('水',928,43,24,jade);txt(g.water+'/'+waterMax(g),995,43,30,paper,'Georgia')
 silk(1100,45,17);txt('丝',1141,43,24,'#ff9a69');txt(g.silk+'/'+silkMax(g),1203,43,30,paper,'Georgia')
 tool('manual',1360,45);tool('audio',1446,45);tool('pause',1532,45)
}
const rx=[225,647,1066,1433]
function py(i,lane){return !i||i===12?344:lane?449:222}
function mapPos(i,lane,k){return [225+(i-g.pos+k)*410,py(i,lane)]}
function details(model,id,dy){
 let t=f+id*56
 push(0,dy)
 if(model===2){
  for(let i=0;i<9;i++){
   let u=(t+i*67)%85/85
   c.globalAlpha=.87*sin(pi*u)
   let x=sin(i*1.72)*49-7+22*u,y=19+i%4*4
   line([x-7,y,x+7,y],paper,1.5)
   if(i===6)glint(x,y,7,paper)
  }
 }
 if(model===1||model===4||model===3){
  for(let j=0;j<3;j++){
   let u=((t+j*47)%138)/138,x=-44+28*u,y=-58-u*44
   c.globalAlpha=(1-u)*.48
   el(x,y,8+15*u,4+4*u,'#fff5cd')
  }
  c.globalAlpha=1
  if(model===4||model===1){let h=sin(t*.094);path([-15,-71,-15,-94,20,-88+h*2,30,-79+h*3,12,-81+h,-15,-84],red);line([-15,-71,-15,-98],brown,1.6);diamond(-15,-98,3,gold)}
 }
 if(model===5){
  for(let j=0;j<2;j++){
   let x=-42+sin(t*.023)*11+j*17,y=-67+cos(t*.034)*6-j*10
   let k=6*sin(t*.16+j*.3)
   line([x-8,y-k,x,y,x+8,y-k],ink,2)
  }
 }
 pop()
}
function stage(){
 let move=journey&&f-journey.start<58,age=move?f-journey.start:60
 let k=move?1-ease(limit((age-18)/40)):0
 let ty=py(g.pos,g.lane),oy=py(g.pos-1,journey?.from||0)
 let cx=225+(move?410*(ease(limit(age/50))+k-1):0),cy=move?oy+(ty-oy)*ease(limit(age/48)):ty
 push();c.beginPath();c.rect(0,90,1600,528);c.clip()
 c.drawImage(art.map,-46+38*k,86,1656,534)
 let tint=.04+.12*(1-cos(g.night*.52))
 rect(0,90,1600,532,'rgba(157,49,16,'+tint+')')
 for(let i=0;i<100;i++){
  let x=(i*139.223+f*(storm(g)?4.3:.31))%1680-40,y=150+(i*213.4%432)
  rect(x,y,i%7+1,2,i%3?'#fff1ab82':'#8e472540')
 }
 if(g.pos>=10){
  const i=12-g.pos+k,u=845+(i-1)*410
  push()
  c.beginPath();c.moveTo(u+61,85);c.lineTo(u-66,620);c.lineTo(1610,620);c.lineTo(1610,85);c.closePath();c.clip()
  c.drawImage(art.gate,u-202,89,949,535)
  rect(u-80,88,912,535,gradient(0,92,528,'#6f240c20','#041a27ab'))
  for(let j=0;j<26;j++)glint(u+j*61%820,93+(j*137+f*.65)%525,2+j%5,gold)
  pop()
  line([u+61,84,u-66,620],ink,9);line([u+61,84,u-66,620],gold,4)
  if(i<2.9){
   tag(u+100,489,203,68,13,ink,gold)
   txt('玉门关',u+100,487,40,paper,Kai)
  }
 }
 for(let a=max(g.pos-1,0);a<min(12,g.pos+4);a++){
  let here=a===g.pos||a===g.pos-1,past=a<g.pos
  let lanes=here?[a?g.journey[a-1]:0]:[0,1]
  for(let j of lanes)for(let l of past?[g.lane]:a===11?[0]:[0,1]){
   let [x,y]=mapPos(a,j,k),[u,v]=mapPos(a+1,l,k)
   let active=here&&!past
   c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+179,y,u-176,v,u,v)
   c.setLineDash(active||past?[13,10]:[6,12]);c.lineDashOffset=active?-f*.75:0
   paint(null,active?(check(g,l?'b':'a')?'#875132':'#006557'):past?red:'#b4743b',active?5:3)
   c.setLineDash([])
  }
 }
 for(let i=min(12,g.pos+3);i>g.pos;i--)for(let j=0;j<g.roads[i].length;j++){
  let r=g.roads[i][j],[x,y]=mapPos(i,j,k),now=i===g.pos+1,id=j?'b':'a'
  const gate=i===12,free=!check(g,id),hover=now&&hit(id,x,y,337,191)
  push(x,y,0,now?(hover?1.054:1):.89)
  if(now){
   let shine=free?teal:'#74461f'
   el(0,23,124,33,'#79331838')
   if(free){el(0,9,132+3*sin(f*.083),51,'#fff1ac94');el(0,16,101,28,'#fcf1ae99')}
   if(hover)tag(0,0,332,192,20,'#ffe6a447',shine,3)
  }else c.globalAlpha=.82
  let model=gate?1:route[r.k][2]
  el(0,29,84,17,'#76361142')
  sprite(model,0,-30+(hover?-8:0),model===2?175:157,137)
  details(model,i*2+j,hover?-8:0)
  let cost=required(g,r)
  let label=r.k===2?'金 +'+(r.gold+4):gate?'入关 · '+g.goal+' 金':(route[r.k][1]+(r.gold?'  +'+r.gold+'金':''))
  let w=label.length>=9?305:266
  tag(0,56,w,51,9,now?(free?teal:'#672e20'):'#85532c',now&&free?paper:'#f6cc82',2.3)
  rr(-w/2+26,56,34,34,5,paper);dots(cost,-w/2+26,56,31,ink)
  drop(-w/2+58,56,11)
  txt('−'+(now?toll(g,r):r.water),-w/2+86,55,21,paper)
  txt(label,50,55,23,gold,Hei,'center',w-119)
  if(now){
   tag(-123,-34,67,35,6,free?teal:'#7c4628',paper)
   txt(cost+'点+',-123,-34,19,paper)
   if(free)glint(87,-68,11+6*sin(f*.1),paper)
  }
  pop()
 }
 if(move)sprite(g.pos===12?1:route[g.roads[g.pos][g.lane].k][2],225+k*410,ty-20,130,124)
 for(let j=0;j<15;j++)if(move){
  let p=(age*2+j*6)%45
  el(cx-70-p*3,cy+38-p*.37+sin(j)*5,14-p*.23,8-p*.14,'#fff5c880')
 }
 el(cx,cy+43,88,16,'#693b2377')
 let step=move?sin(f*.42)*6:sin(f*.065)*2
 sprite(0,cx,cy-31+step,186,167,move?.042*sin(f*.38):.024*sin(f*.05))
 if(!move){
  tag(cx,cy+62,218,47,9,red,paper,2)
  txt(names[g.pos]+'  '+g.pos+'/12',cx,cy+61,24,paper)
 }
 if(!move&&g.pos<12){
  let tips=g.pos===0?'点一座驿站出发':g.pos===11?'下一站 · 玉门关':'再走 '+(12-g.pos)+' 站到玉门关'
  tag(217,py(g.pos,g.lane)<310?445:190,310,44,8,'#ffedbcdd',brown);txt(tips,217,py(g.pos,g.lane)<310?445:190,24,ink)
 }
 pop()
 if(g.night>=2&&g.pos<12){
  const msg=storm(g)&&fair(g)?'大集 +2 金  ·  风沙 −1 水':storm(g)?'风沙 · 每站多耗 1 水':fair(g)?'大集 · 每匹多卖 2 金':g.night===13?'最后一夜 · 赶快入关':(g.night+1)%3===0?'明夜大集 · 卖价上涨':(g.night+1)%(g.hard?2:4)===0?'明夜起风 · 备足清水':'明夜风平'
  tag(1308,119,338,43,7,storm(g)?red:teal,gold)
  txt(msg,1308,119,22,paper)
 }
 if(g.pos>=3)Object.keys(g.h).forEach((e,i)=>{
  let x=56+110*i;hit('perk'+e,x,565,109,45)
  tag(x,565,106,40,7,teal,gold)
  txt(talents[e][0],x,565,20,paper)
 })
}

function suggestion(){
 if(toast&&toast.until>f)return toast.s
 if(g.nextFlip)return '扎营后，明夜额外可翻面 '+g.nextFlip+' 次。'
 if(!g.dice.some(Boolean))return g.night===13?'最后一夜，骰子已用尽。收队清点行囊。':'骰子用尽。扎营过夜，重新投骰。'
 if(g.pos===11&&g.gold<g.goal)return '关前还差 '+(g.goal-g.gold)+' 金。'+(g.sold?'此地已卖过丝，每匹压价 3 金。':'小点进货，大点卖丝。')
 if(g.pos===0&&g.used===0)return '已选一枚骰。点数够就能赶路，点驿站或把骰子拖过去。'
 if(g.water<1)return '水袋空了，先用一枚骰子打水。'
 if(g.last&&g.last===g.dice[g.sel]&&!g.combo)return '再用一次 '+g.last+' 点就连响，白赚一枚骰子！'
 if(g.pos>=10&&g.gold<g.goal)return '还有 '+(12-g.pos)+' 站，入关前还得赚 '+(g.goal-g.gold)+' 金。'
 if(g.sold)return '此地已卖过丝，每匹压价 3 金。前往下一站，卖价恢复。'
 if(g.pos===1&&g.silk)return '试试卖丝。4 点以上一次能卖 2 匹。'
 if(g.pos<12&&check(g,'a')&&g.flip)return '点数不够就换一枚，或翻面。正反两面加起来是 7。'
 if(!g.silk)return '进货用 1 至 3 点划算，两匹只要 4 金。'
 return '抵达玉门关还需 '+(12-g.pos)+' 站  ·  '+(g.gold>=g.goal?'钱已备齐，尽快进关':'还差 '+(g.goal-g.gold)+' 金')+'  ·  余 '+(13-g.night)+' 次扎营'
}
function tray(){
 rect(0,607,1600,293,ink)
 rect(0,604,1600,6,brown);rect(0,609,1600,3,gold)
 for(let i=0;i<51;i++){let x=i*32;diamond(x,892,12,teal);diamond(x,892,5,'#8a6843')}
 tag(810,603,900,57,9,ink,gold,2)
 txt(suggestion(),810,601,25,toast?.until>f?gold:paper,Hei,'center',854)
 let count=g.dice.length,wait=0
 for(let i=0;i<count;i++){
  const x=89+129*i,y=757,n=g.dice[i]
  let h=n&&hit('d'+i,x,750,124,155)
  rr(x,y+4,104,111,18,dark,'#956f3e',1.5)
  if(!n){txt('·',x,y,53,teal);continue}
  let active=i===g.sel,match=n===g.last&&!g.combo
  wait++
  let dt=limit((f-rollAt-2*i)/33),b=1-dt,st=limit((f-flipped)/18),sp=(i===flippedId?1-st:0)
  let dy=(active?12:0)+(h?6:0)+Math.abs(sin(dt*3.4*pi))*b*73+28*sin(sp*pi)
  if(!(drag&&drag.i===i))cube(n,x+b*(i%2?24:-24),y-dy,count===4&&i===3?(active?78:76):active?96:87,b*6.28+(active?.037*sin(f*.067):0)+sp*3.14,max(b,sp),active,match)
  if(active)path([x-8,827,x+8,827,x,815],jade)
  if(match)glint(x+44,y-60,14+4*sin(f*.1),paper)
 }
 let title=g.last?g.combo?'连响已得  ·  明夜再试':'上一枚 '+g.last+' 点  ·  同点送骰':'同点连用，送一枚骰'
 txt(title,45,660,23,gold,Hei,'left',380)
 txt('1 — '+count+'   选骰',43,853,20,'#e6d89c',Hei,'left')
 txt(wait?'还剩 '+wait+' 枚':'该扎营了',313,852,22,wait?jade:gold)
 let n=g.dice[g.sel]||0,q=price(g)
 btn('flip',604,747,155,124,'',0,26,n&&g.flip)
 txt('翻面',604,720,26,g.flip?paper:'#869b98')
 txt(n?n+' → '+(7-n):'—',604,766,30,g.flip?gold:'#869b98')
 txt(g.nextFlip?'明夜 +'+g.nextFlip+' 次':'余 '+g.flip+' 次',604,844,20,g.nextFlip?jade:paper)
 let opts=[['water','打水',q.water?'+'+q.water+' 水':'水囊已满','点越大水越多',drop],['buy','进货',q.buy?(q.cost?'−'+q.cost+' 金   ':'')+'+'+q.buy+' 丝':'货舱已满',q.credit?'赊一匹应急':'1–3 点更便宜',silk],['sell','卖丝',q.sell?'−'+q.sell+' 丝   +'+q.cash+' 金':'无货可卖',g.sold?'本地已卖 · 压价':fair(g)?'大集 · 每匹 +2':'4–6 点卖高价',coin]]
 opts.forEach(([id,title,desc,foot,icon],i)=>{
  const x=812+i*218,y=747,on=!check(g,id),hot=hit(id,x,758,204,206),lit=n&&(i===1&&n<=3||i===2&&n>=4)
  push(x,y+(hot?-6:0))
  tag(0,7,197,180,13,dark)
  tag(0,0,197,180,13,on?hot?paper:lit?'#f6d79b':'#e9c283':'#a99878',on?hot?jade:gold:teal,hot?5:2)
  tag(0,0,186,170,10,null,brown,1)
  icon(-49,-44,17);txt(title,20,-46,29,ink,Kai)
  line([-78,-17,78,-17],brown,1)
  txt(n?desc:'—',0,11,24,ink,Hei,'center',177)
  tag(0,55,174,37,6,on&&lit?red:teal)
  txt(foot,0,54,18,paper)
  pop()
 })
 btn('camp',1482,751,193,139,'',wait?0:1,28)
 txt(g.night<13?'扎营':'收队',1482,725,32,paper,Kai)
 txt(g.night<13?'重投骰子':'期限已到',1482,775,21,gold)
 txt('空格',1482,854,21,paper)
 if(f<block&&g.mode==='play'&&f-flipped<12)rect(702,638,898,237,'#04162442')
 if(hoverId.startsWith('perk')){
  let e=+hoverId.slice(4)
  tag(364,502,642,56,11,teal,gold)
  txt(talents[e][1],364,501,25)
 }
}
function eventPanel(){
 let t=f-showAt,pick=g.mode==='talent',a=pick?null:deals[g.event]
 rect(0,90,1600,810,'#041624a6')
 push(800,450+(1-ease(limit(t/22)))*112)
 tag(0,10,1112,553,29,dark)
 tag(0,0,1112,553,29,paper,gold,3)
 tag(0,0,1092,533,22,null,brown,2)
 for(let i of [-1,1]){diamond(i*510,228,13,red);diamond(i*510,-228,13,red)}
 tag(0,-253,325,63,9,red,gold)
 txt(pick?'商队添宝':'路遇 · '+names[g.pos],0,-253,31,paper,Kai)
 if(pick){
  txt('挑一件带上，沿途一直生效。',0,-168,29,ink)
  g.choices.forEach((v,i)=>{
   let [name,desc,key]=talents[v],x=(i-1)*333
   let hov=hit('o'+i,x+800,492,306,319)
   push(x,41+(hov?-8:0)+3*sin(f*.053+i),hov?0:(i-1)*.019)
   tag(0,7,302,310,18,brown)
   tag(0,0,302,310,18,hov?teal:ink,gold,3)
   ring(0,-64,57,null,gold);ring(0,-64,48,red,gold,3);txt(key,0,-63,57,paper,Kai)
   txt(name,0,18,34,gold,Kai)
   let lines=desc.split('，')
   lines.forEach((s,j)=>txt(s,0,74+j*33,23,paper,Hei,'center',272))
   glint(47,-94,12+6*sin(f*.09+i),paper)
   pop()
  })
 }else{
  sprite(a[4],-321,13+sin(f*.04)*5,369,345)
  txt(a[0],154,-158,51,ink,Kai)
  txt(a[1],154,-86,25,brown,Hei,'center',670)
  for(let i=0;i<2;i++){
   let d=a[i+2],y=17+i*112,ok=canDeal(g,d)
   btn('o'+i,957,450+y,641,90,'',i?0:1,26,ok)
   txt(d[0],-31,y-2,30,ok?paper:'#9ba1a1',Kai)
   txt(ok?eventReward(g,d).label:'物资不足',267,y,24,ok?gold:'#9ba1a1',Hei,'center',316)
  }
 }
 pop()
}
function winPanel(){
 const won=g.mode==='won',t=f-showAt
 if(!won)decor()
 else{
  let k=ease(limit(t/145))
  c.drawImage(art.gate,-132+129*k,-42+40*k,1742-128*k,980-72*k)
  for(let i=0;i<5;i++){
   let progress=((t+151-i*82)%459)/459
   if(progress<0)continue
   let dist=ease(limit((progress-.63)*2.71))
   let x=progress*1494-190,y=847-93*dist+3*sin(t*.33+i)
   let size=209-dist*131
   c.globalAlpha=1-limit((progress-.95)*20)
   el(x,y,size*.45,size*.054,'#7a4524aa')
   sprite(0,x,y-size*.42,size,size*.95,.027*sin(t*.31+i));c.globalAlpha=1
  }
  rect(0,0,1600,900,'rgba(255,234,154,'+(.71*limit(1-t/25))+')')
 }
 if(won)for(let i=0;i<69;i++){
  let x=(i*283.6+t*.61)%1610,y=(i*293+3*t)%(1170)-100
  push(x,y,t*.047+i);rect(-4,-6,8,18,i%2?hot:gold);pop()
 }
 push(407,450+(1-ease(limit((t-(won?78:0))/36)))*880)
 tag(0,4,700,745,25,dark)
 tag(0,0,700,745,25,paper,brown,4)
 tag(0,0,675,720,25,null,brown,2)
 txt(won?'玉门关开':'关门已闭',0,-278,73,ink,'FZShuTi')
 motif(0,-211,470,brown)
 txt(won?'「客官，你这趟来得正好。」':'十三夜已过，下一趟再会。',0,-160,30,brown,Kai)
 txt('第 '+g.night+' 夜      '+g.pos+' 站      '+g.gold+' 金      '+g.total+' 次连响',0,-80,25,ink)
 if(won){
  txt('商誉',-144,6,32,brown,Kai)
  txt(round(g.score*ease(limit((t-106)/52))),6,0,63,red,'Georgia')
  stamp(g.hard?'大漠':'玉门',146,6,.15,28)
  txt('金钱 + 余夜×7 + 丝×3 + 水 + 连响×3',0,79,22,brown)
 }else{
  txt(g.gold<g.goal?'还差 '+(g.goal-g.gold)+' 金。高点卖丝，小点进货。':'钱已够，下回早些上路。',0,5,30,red,Kai)
 }
 if(t<(won?114:36)){pop();return}
 btn('next',407,620,495,70,won&&!g.hard?'挑战风沙局':'再走一趟',1,29)
 btn('menu',277,719,238,60,'回到桌前')
 btn('watch',550,719,230,60,'回放',0,26)
 pop()
}
function overlay(){
 const help=panel==='manual',ask=panel==='ask'
 rect(0,0,1600,900,'#031522ce')
 tag(800,448,help?1030:670,help?703:580,28,ink,gold,3)
 tag(800,448,help?1007:647,help?680:557,21,null,'#a97344')
 if(help){
  txt('西 行 路 引',800,170,49,gold,Kai)
  const rows=[
   ['过关','十三夜内走完 12 站，进玉门关时带够 '+(g?.goal||135)+' 金。'],
   ['上路','选骰后点驿站。看路标扣水，风沙夜多耗 1 水。'],
   ['生意','小点进货，大点卖丝。每站首卖后，每匹压价 3 金。'],
   ['连响','同夜连续用两枚相同点数，送一枚骰。每夜一次。'],
   ['翻面','每夜可把一枚骰翻到背面。1 变 6，2 变 5，3 变 4。'],
   ['扎营','弃掉余骰，进入下一夜。驼队的宝物一直有效。']]
  rows.forEach(([k,s],i)=>{
   let y=246+63*i
   tag(414,y,116,45,7,i%2?red:teal,gold)
   txt(k,414,y,26,paper,Kai);txt(s,503,y,24,paper,Hei,'left',718)
  })
  txt('1–4 选骰    ↑ ↓ 选路    Q 打水    W 买    E 卖    F 翻面    空格 扎营',800,640,21,gold)
  btn('back',800,722,327,62,'明白了',1,26)
 }else if(ask){
  txt(confirmId==='camp'?(g.night===13?'收队就此结束？':'弃掉余骰，提前扎营？'):confirmId==='restart'?'重走这条商路？':'离开这局？',800,340,38,paper,Kai)
  btn('yes',800,469,382,65,'确定',1)
  btn('back',800,578,382,65,'再想想')
 }else{
  txt('歇 歇 脚',800,248,57,paper,Kai);motif(800,309,288)
  btn('back',800,375,380,62,'继续赶路',1)
  btn('manual',800,457,380,56,'玩法')
  btn('restart',800,537,380,56,'重来')
  btn('menu',800,616,380,56,'回到桌前')
  txt('Esc 继续    ·    M 静音',800,686,21,gold)
 }
}
function draw(){
 buttons=[];hoverId=''
 c.lineJoin='round';c.lineCap='round'
 if(!g)menu()
 else if(ended())winPanel()
 else{
  stage();head();tray()
  if(g.mode!=='play'&&f>=showAt){buttons=[];eventPanel();tool('pause',1532,45)}
 }
 for(let o of effects){
  let t=(f-o.t)/o.life
  if(t>=1||t<0)continue
  push(o.x+o.dx*t,o.y+o.dy*t-(o.label?0:130*t*(1-t)),o.label?0:t*7)
  c.globalAlpha=limit((1-t)*3)
  if(o.label){
   tag(0,0,Math.max(143,o.label.length*24+26),47,7,ink,gold)
   txt(o.label,0,0,23,o.col)
  }else diamond(0,0,o.r,o.col)
  pop()
 }
 if(drag)cube(g.dice[drag.i],pointer.x,pointer.y-22,97,.13,0,true,false)
 if(panel){buttons=[];overlay()}
 if(replay){
  tag(795,94,309,40,9,ink,gold)
  txt('回放中  ·  Esc 或点击退出',795,93,20,gold)
 }
 canvas.style.cursor=drag?'grabbing':hoverId?'pointer':'default'
}
