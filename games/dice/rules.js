"use strict";
const route=[
 ['泉眼','水 +3',2],['集市','丝 +1',3],['驿馆','金 +4',4],['雪岭','翻面 +1',5],['古城','金 +2 · 丝 +1',1],['关口','添一枚骰',4]
];
const names=['沙州','鸣沙','星峡','古渡','大漠','盐泽','阳关','赤山','碎叶','石窟','流沙','月牙','玉门关'];
const talents=[
 ['琉璃盏','取水多得 2 袋，水囊扩至 9','水',0],
 ['双峰驼','每次进货多带 1 匹，货舱扩至 7','运',1],
 ['胡商印','每匹丝多卖 2 金','商',2],
 ['星罗盘','所有路程少要 1 点','行',3],
 ['金驼铃','每次连出同点，额外得 5 金','双',4],
 ['阴阳钱','每夜多翻面 1 次，立刻补满','转',5],
 ['飞天图','每用一次 6 点，额外得 4 金','六',6],
 ['古井绳','每过两站，免费补 2 袋水','泉',7],
 ['风帆','每晚开局多得一枚骰子','风',8]
];
const deals=[
 ['山道上的货郎','车轴断了，绸子得赶在天黑前卖完。',['买下余货','花 3 金，收 3 丝',-3,0,3],['帮忙修车','得 3 金',3,0,0],3],
 ['沙海沉船','桅杆上，半面残旗还在迎风打旋。',['钻进船舱','花 2 水，找出 11 金',11,-2,0],['沿船底找水','补 3 水',0,3,0],2],
 ['赶集的乐手','「给我两匹丝，明晚就穿新衣登台！」',['量体裁衣','卖 2 丝，得 17 金',17,0,-2],['听一支曲','得一次翻面',0,0,0,'flip'],3],
 ['野驼引路','眼看天边发白，前面多了一串脚印。',['追上去','花 1 水，添一枚骰',0,-1,0,'die'],['原地扎营','补 2 水，得 2 金',2,2,0],0],
 ['孤城放粮','门口守着一位旧识。',['换路书','花 4 金，添一枚 6 点骰',-4,0,0,'six'],['捎一程','得 1 丝，补 1 水',0,1,1],1],
 ['石壁藏经','壁画里的人，腰间也挂着你的驼铃。',['拓下图样','花 1 丝，得 10 金',10,0,-1],['对照星图','得 2 次翻面',0,0,0,'two'],5],
 ['夜半叩门','守关人想用家中的织锦换几袋清水。',['匀出水来','花 2 水，得 3 丝',0,-2,3],['替他送信','得 5 金',5,0,0],4],
 ['断桥','绳桥断在河心，摆渡人正好收桨。',['包下渡船','花 6 金，添 2 枚骰',-6,0,0,'twice'],['找浅滩','补 3 水',0,3,0],2]
];
const RULE_VERSION=2
function makeGame(seed=0,hard=false,version=RULE_VERSION){
 let g={mode:'play',seed,hard,rng:(seed*991+65791)>>>0,night:1,pos:0,lane:0,gold:hard?5:9,sold:false,goal:hard?225:135,water:5,silk:2,flip:1,dice:[],sel:-1,used:0,last:0,combo:false,total:0,score:0,bag:[],roads:[],choices:[],journey:[],h:{},phase:0,bonus:0};
 // Keep the v1 state shape and rules intact for recordings made before the fix.
 if(version>=2){g.rules=version;g.nextFlip=0}
 g.roads.push([{icon:1}])
 for(let i=1;i<=12;i++){
  let r=[],idx=rand(g,4)
  for(let j=0;j<(i===12?1:2);j++){
   let k=(idx+j*(1+rand(g,3)))%4
   let road={k,pip:(j===0?2:4)+rand(g,2)+(i>6?1:0),water:j===0?1:2,gold:0}
   if(j===1){road.gold=2+rand(g,4);if(i>2&&rand(g,4)===0)road.k=rand(g,2)+4}
   r.push(road)
  }
  if(i===1)r=[{k:0,pip:3,water:1,gold:0},{k:1,pip:5,water:2,gold:4}]
  if(i===12)r=[{k:6,pip:5,water:2,gold:0}]
  g.roads.push(r)
 }
 g.bag=shuffled(g,deals.length)
 g.deck=shuffled(g,8)
 roll(g)
 return g
}
function rand(g,n){g.rng=(Math.imul(g.rng,1664525)+1013904223)>>>0;return Math.floor((g.rng/4294967296)*n)}
function shuffled(g,n){let a=Array.from({length:n},(_,i)=>i);for(let j=n-1;j>0;j--){let i=rand(g,j+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function roll(g){
 g.last=0;g.combo=false;g.flip=1+Number(!!g.h[5])
 if(g.nextFlip){g.flip+=g.nextFlip;g.nextFlip=0}
 g.dice=Array.from({length:g.h[8]?4:3},()=>1+rand(g,6))
 if(!g.seed&&!g.hard&&g.night===1)g.dice=[5,5,2]
 g.sel=g.dice.findIndex(n=>n>=4);if(g.sel<0)g.sel=0
 g.mode='play'
}
function waterMax(g){return g.h[0]?9:6}
function silkMax(g){return g.h[1]?7:5}
function fair(g){return g.night%3===0}
function storm(g){return g.night%(g.hard?2:4)===0}
function toll(g,r){return r.water+(storm(g)?1:0)}
function required(g,r){return Math.max(1,r.pip-(g.h[3]?1:0))}
function canDeal(g,c){return g.gold+c[2]>=0&&g.water+c[3]>=0&&g.silk+c[4]>=0}
function change(g,a,b,c){g.gold+=a;g.water=Math.min(waterMax(g),g.water+b);g.silk=Math.min(silkMax(g),g.silk+c)}
function add(g,n){let j=g.dice.indexOf(0);if(j<0)j=g.dice.length;if(j>3){g.gold+=5;return}g.dice[j]=n||rand(g,6)+1;if(g.sel<0)g.sel=j}
function eventReward(g,c){
 const count=c[5]==='two'?2:c[5]==='flip'?1:0
 if(!count)return {label:c[1]}
 if(!g.rules||g.dice.some(Boolean))
  return {field:'flip',value:count,label:g.rules?'今夜翻面 +'+count+' 次':c[1]}
 if(g.night<13)
  return {field:'nextFlip',value:count,label:'明夜翻面 +'+count+' 次'}
 // No dice and no next night. Convert just this reward, never unused regular flips.
 return {field:'gold',value:count*2,label:'末夜折金 +'+count*2+' 金'}
}
function offer(g,idx){
 if(g.mode==='talent'){
  let c=g.choices[idx];if(c==null)return
  g.h[c]=1
  if(c===5)g.flip=2
  g.mode='play'
  return talents[c][0]
 }
 if(g.mode==='deal'){
  let c=deals[g.event][idx+2];if(!c||!canDeal(g,c))return
  change(g,...c.slice(2,5))
  const reward=eventReward(g,c)
  if(reward.field)g[reward.field]+=reward.value
  if(['die','six','twice'].includes(c[5]))add(g,c[5]==='six'?6:0)
  if(c[5]==='twice')add(g)
  g.mode='play';return reward.field&&g.rules?reward.label:c[0]
 }
}
function price(g,n=g.dice[g.sel]||0){
 let buy=Math.min(silkMax(g)-g.silk,n<=3?2:1)
 if(g.h[1])buy=Math.min(buy+1,silkMax(g)-g.silk)
 let cost=buy*(n<=3?2:3)
 let credit=!g.silk&&g.gold<cost
 if(credit){buy=1;cost=Math.min(2,g.gold)}
 let sell=Math.min(g.silk,n>=4?2:1)
 let cash=sell*((n>=4?7:5)+(g.h[2]?2:0)+(fair(g)?2:0)-(g.sold?3:0))
 let water=Math.min(waterMax(g)-g.water,2+Math.floor(n/2)+(g.h[0]?2:0))
 return {buy,cost,sell,cash,water,credit}
}
function check(g,a){
 if(g.mode!=='play')return '等一等'
 if(a==='camp')return ''
 let n=g.dice[g.sel];if(!n)return '骰子用完了，扎营过夜'
 if(a==='flip')return g.flip<1?'翻面用完了':''
 let q=price(g,n)
 if(a==='water')return q.water===0?'水袋满了':''
 if(a==='buy')return !q.buy?'驼背装满了':q.cost>g.gold?'钱不够，先卖丝':''
 if(a==='sell')return !q.sell?'先在集市进货':''
 if(a==='a'||a==='b'){
  let r=g.roads[g.pos+1][+(a==='b')]
  if(!r)return '没有路'
  if(n<required(g,r))return '换一枚大骰子，或点「翻面」'
  if(g.water<toll(g,r))return '清水不够，先打水'
  if(g.pos===11&&g.gold<g.goal)return '还差 '+(g.goal-g.gold)+' 金，卖丝凑够再进关'
  return ''
 }
 return '无效'
}
function consume(g,a){
 if(check(g,a))return null
 if(a==='camp'){
  if(g.night===13){g.mode='lost';return '逾期'}
  g.night++;roll(g);return '新月'
 }
 const sel=g.sel,n=g.dice[sel],q=price(g,n)
 if(a==='flip'){g.dice[sel]=7-n;g.flip--;return '翻面'}
 let pair=g.last===n&&!g.combo
 g.dice[sel]=0;g.used++
 if(a==='water')g.water+=q.water
 if(a==='buy')change(g,-q.cost,0,q.buy)
 if(a==='sell'){change(g,q.cash,0,-q.sell);g.sold=true}
 if(n===6&&g.h[6])g.gold+=4
 if(pair){g.combo=true;g.total++;add(g);if(g.h[4])g.gold+=5}
 g.last=n
 if(a==='a'||a==='b'){
  g.sold=false;g.pos++;g.lane=+(a==='b');g.journey.push(g.lane)
  let r=g.roads[g.pos][g.lane];g.water-=toll(g,r);g.gold+=r.gold
  if(g.pos%2===0&&g.h[7])change(g,0,2,0)
  switch(r.k){
   case 0:change(g,0,3,0);break
   case 1:change(g,0,0,1);break
   case 2:g.gold+=4;break
   case 3:g.flip++;break
   case 4:change(g,2,0,1);break
   case 5:add(g);break
  }
  if(g.pos===12){
   g.mode='won';g.score=g.gold+(13-g.night)*7+g.silk*3+g.water+g.total*3
  }else if(g.pos%3===0){
   g.mode='talent';g.choices=g.deck.splice(0,2)
   if(g.pos===9)g.choices.push(8);else g.choices.push(g.deck.shift())
  }else if(g.pos===2||g.pos===5||g.pos===7||g.pos===10){
   g.mode='deal';g.event=g.bag.shift()
  }
 }
 g.sel=g.dice.findIndex(d=>d===n)
 if(g.sel===-1)g.sel=g.dice.findIndex(Boolean)
 return pair?'双响':a
}
