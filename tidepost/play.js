'use strict';
const input={axis:0,pointer:null,focus:false},keys=new Set();
let held=false,touchId=null,overSea=false,scoreAt=0,nextAction=0;
function clearInput(){
 keys.clear();input.pointer=null;held=false;input.focus=false;input.axis=0;touchId=null
}
function launch(n,perk,arcade=false){
 scene('play',`<div id="target"><div id="location"></div><strong id="counter"></strong><div id="bonus"></div></div>
 <div class="shipStats"><div class="fund">${img('camera')}<b id="balance">0</b></div><div id="lines"></div>
 ${glyph('pause','Ⅱ','暂停　Esc')}</div>
 <div id="tip"></div><div id="song"></div>
 <div id="low">
 <div id="gauge"><div id="focustxt"></div><div id="track"><i id="fuel"></i></div></div>
 <div id="caption"></div><div id="tools"></div></div>
 <div id="notice"></div><div id="multi"></div>`);
 trip=new Voyage(n,arcade?[1,1,1,0,0]:book.up,perk,!arcade&&book.assist,signal,arcade);
 report=null;selected=n;zone=n>>2;audio.music(zone);
 motes=[];swells=[];cards=[];trail=[];fxText=[];scoreAt=0;shown=0;
 $('location').textContent=arcade?'夜班快递　·　八钩挑战':num(n+1)+'　'+areas[zone]+'　/　'+flagNames[n];
 $('multi').textContent='';
 nextAction=performance.now()+190;
 refresh();
}
function textAt(id,v){
 const el=$(id);if(el&&el.textContent!==String(v))el.textContent=v
}
function announce(str,t=1.8){
 let b=$('notice');b.textContent=str;shown=t;
 b.getAnimations().forEach(a=>a.cancel());
 b.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'translateY(0)',offset:.1},{opacity:1,offset:.78},{opacity:0}],{duration:t*1000,fill:'both'})
}
function signal(type,x,y,v,i,combo){
 const s=trip;
 switch(type){
 case 'done':settle();return;
 case 'song':burst(x,y,65,'blue');audio.fx('finish');audio.fx('sonar');return;
 case 'cast':
  burst(x,SURF,18,'water');audio.fx('cast');audio.fx('splash');audio.motor('down');return;
 case 'reel':
  burst(x,y,7,'blue');audio.fx('reel');audio.motor('up');return;
 case 'return':
  burst(x,SURF,21,'water');audio.motor('idle');audio.fx('return');
  if(v)pop(x,SURF-1,'+'+v+' 分','#ffe19b',28,.94);return;
 case 'hurt':
  burst(x,y,28,'bad');audio.fx('hurt');audio.motor('up');pop(x,y,'水母！强制收线','#ff9587',28);
  return;
 case 'shield':
  burst(x,y,22,'blue');audio.fx('dash');pop(x,y,'挡住了','#aefff8');return;
 case 'win':
  audio.fx('win');announce('投递条件达成　·　收线后可返航',2.05);
  return;
 }
 if(!book.reduce){
  if(type==='bottle')sendPhoto(x,y,'mail');
  else if(i>=0&&(!book.photos[i]&&s.photos[i]<=1||i%6===5))sendPhoto(x,y,'f'+i);
 }
 if(type==='star'){audio.fx('sonar');pop(x,y,'星光吸引！','#fff4a2',27)}
 else if(type==='bottle'){audio.fx('letter');pop(x,y,'信瓶 +1','#fff3c1',26)}
 else if(type==='chest'){audio.fx('rare');pop(x,y,'宝箱 +85','#ffca68',28)}
 else if(i>=0){
  audio.fx(i%6===5?'rare':combo>=3?'chain':'catch',Math.min(12,combo));
  const fresh=!book.photos[i]&&s.photos[i]===(s.perk===4&&s.pics===1?2:1);
  pop(x,y,(fresh||i%6===5?species[i][0]+' ':'')+'+'+v,i%6===5?'#ffcf58':fresh?'#e0ffdd':'#fff0be',fresh?25:23);
  if(s.n>=4&&!s.sang&&s.stats.fish===8)announce('鲸歌就绪　·　下潜时按 E 拍下整片鱼群',2.8);
  if(combo>=2){
   textAt('multi',combo+' 连拍');
   $('multi').getAnimations().forEach(a=>a.cancel());
   $('multi').animate([{transform:'scale(1.34) rotate(-7deg)',opacity:0},{transform:'scale(1) rotate(-5deg)',opacity:1,offset:.16},{opacity:1,offset:.7},{opacity:0}],{duration:1250,fill:'both'})
  }
 }
 burst(x,y,i%6===5||i<0?22:10,i>=0&&i%6!==5?'blue':'sun');
}
function refresh(){
 let s=trip,r=s.stats,g=s.job,p=s.progress,early=s.tut&&s.cast===0;
 textAt('counter',s.arcade?'夜班得分　'+nightScore(s):p[0]?'已达成　✓':goalLine(g[1],s.zone,r));
 $('counter').className=p[0]&&!s.arcade?'done':'';
 textAt('bonus',s.arcade?'信瓶 '+r.mail+'　传说 '+r.rare:[2,3].map(i=>(p[i-1]?'★ ':'☆ ')+goalLine(g[i],s.zone,r)).join('　'));
 textAt('balance',r.score);textAt('lines',s.ready?'剩 '+(s.max-s.cast)+' 钩':'第 '+s.cast+' / '+s.max+' 钩');
 const focus=s.focus/s.focusMax;
 textAt('focustxt',s.slow?'专注中':s.struck?'收线中':s.power?'星光保护':s.shield?'护盾 × '+s.shield+'　·　Shift 减速':s.tut?'按住右键 / Shift 减速':'专注　长按右键 / Shift');
 $('fuel').style.transform='scaleX('+focus+')';
 $('gauge').className=s.slow?'on':'';
 let caption=early?'鼠标移到信瓶上，点一下就能下钩':s.ready?'鼠标或 A D 瞄准　·　点击目标或按空格下钩':s.struck?'收线中，照片和信都保住了':s.phase==='surface'?'已收线':s.phase==='down'?'左右移动碰到目标　·　再点一次提前收线':'回程也可以拍照和捞信';
 if(s.power)caption='星光吸引中！靠近鱼群，撞开水母';
 if(s.tut&&s.live&&!r.mail)caption='左右移动鼠标，把钩子对准发光的信瓶';
 if(s.tut&&s.live&&r.mail)caption='捞到信了！左右移动，碰到鱼就能拍照';
 if(s.won&&s.ready)caption='点击海中再下一钩赚星章，或选择返航';
 textAt('caption',caption);
 let tip='';
 if(s.ready&&!s.won){
  if(s.n===0)tip=early?'第一步　点击金圈里的信瓶':'对准金圈，点击下钩';
  if(s.n===1)tip=s.cast?'潮水带来了新信瓶，重新瞄准金圈':'别碰红水母，它会让钩子弹回来';
  if(s.n===2)tip='把钩子移到发光的生物上，长按右键减速';
  if(g[1][0]==='both'&&r.mail>=g[1][1])tip='信瓶已经够了，再去拍 '+(g[1][2]-r.fish)+' 张照片';
  if(s.n===4&&s.cast===0)tip='拍够 8 张，按 E 唤来鲸歌，拍下附近整群鱼';
  if(s.arcade)tip='信瓶 +100 分，传说照片 +120 分';
 }
 textAt('tip',tip);
 $('tip').style.top=early?'508px':'26px';$('tip').className=early?'first':'';
 const songState=s.n<4?'':s.sang?'used':s.resonance?'ready':String(s.stats.fish);
 if($('song').dataset.state!==songState){
  $('song').dataset.state=songState;
  $('song').innerHTML=s.n<4?'':btn('sing',img('whale')+(s.sang?'已用鲸歌':s.resonance?'按 E　鲸歌':'鲸歌　'+s.stats.fish+'/8'),s.resonance?'charged':'');
 }
 const key=s.won&&s.ready?'return':s.ready?'cast':s.live?'dive':'busy';
 if($('tools').dataset.state!==key){
  $('tools').dataset.state=key;
  $('tools').innerHTML=key==='return'?main('finish','返 航　›'):key==='cast'?'<span class="keycap">空格　↓ 下钩</span>':key==='dive'?(touchName()?btn('slow','按住专注','focusBtn'):'<span class="keycap">'+(s.phase==='down'?'空格　↑ 收线':'自动收线　↑')+'</span>'):''
 }
}
function nightScore(s){return s.stats.score+s.stats.mail*100+s.stats.rare*120}
function settle(){
 const s=trip;if(report)return;
 s.phase='done';audio.motor('idle');audio.focus?.(false);
 const n=s.n,clear=s.won||s.arcade,newClear=clear&&!book.marks[n]&&!s.arcade;
 const marks=clear?s.progress.filter(Boolean).length:0;
 const value=s.arcade?nightScore(s):s.stats.score;
 const pay=Math.ceil(s.stats.score*.25)+(newClear?100:0);
 const fresh=s.photos.map((a,i)=>a&&!book.photos[i]?i:-1).filter(i=>i>=0);
 const record=s.arcade?value>book.night:value>book.best[n];
 if(!s.arcade){book.marks[n]=Math.max(book.marks[n],marks);book.best[n]=Math.max(book.best[n],value)}
 else book.night=Math.max(book.night,value);
 book.photos=book.photos.map((a,i)=>a+s.photos[i]);book.gold+=pay;
 book.voyages++;book.post+=s.stats.mail;book.chain=Math.max(book.chain,s.stats.link);book.last=n;
 report={s,n,marks,clear,pay,fresh,value,record,newClear};save();
 audio.fx(!clear?'fail':marks===3?'perfect':'win');results()
}
function results(){
 const {s,n,marks,clear,pay,fresh,value,record,newClear}=report;
 const name=s.arcade?'夜班结束':clear?marks===3?'满星投递':'顺利抵达':'再试一趟吧';
 const summary=s.arcade?`夜班得分　${value}　${record?'新纪录！':'最高 '+book.night}`:clear?'第 '+num(n+1)+' 站　·　'+flagNames[n]:'差一点　·　'+goalLine(s.job[1],s.zone,s.stats);
 panel('report',`<div class="from">${summary}</div><h2>${name}</h2>
 <div class="grades">${s.arcade?img('boat','nb'):s.job.slice(1,4).map((g,i)=>`<div class="${s.progress[i]?'gold':''}">${img('star',s.progress[i]?'':'empty')}<span>${goalLine(g,s.zone,s.stats)}</span></div>`).join('')}</div>
 <p class="payout">本趟报酬　${money(pay)}<small>　得分折算 25%${newClear?'　＋ 首次投递 100':''}</small></p>
 <div class="newphotos">${fresh.length?'新照片　'+fresh.map(i=>img('f'+i)).join(''):`${s.stats.fish} 张照片　 /　${s.stats.mail} 只信瓶　 /　最高 ${s.stats.link} 连拍`}</div>
 ${clear?'':`<small>已保留报酬和图鉴。可以升级装备，或在设置里打开轻松模式。</small>`}
 <footer>${btn('backchart','航海图')}${!clear&&!book.assist?btn('easy','轻松重试'):btn('forge','造船铺')}${clear&&!s.arcade?main('letter','拆　信　›'):main('retry','再跑一趟')}</footer>`,'report')
}
function guide(){
 panel('guide',`${closeX()}<div class="from">邮差手册</div><h2>邮钩碰到目标就能收集</h2>
 <div class="manual">
 ${[['hook','移动与下钩','移动鼠标或用 A D、方向键瞄准。点击或空格下钩，触底自动返回。再点可提前收线。'],['bottle','先找金圈','左上是通关目标。信瓶、宝箱和鱼都能在去程和回程捞到。星章是可选挑战。'],['f0','拍照得分','碰到鱼自动拍照，鱼会被放走。同一钩连拍越多越值钱。结算时每 4 分换 1 邮币。'],['jelly','躲开水母','撞到红水母会立刻收线，已得物品保留。有护盾可抵挡。蓝箭头表示横流。'],['star','金星与专注','碰金星能短暂吸引物品并免伤。按住右键或 Shift 减速，每钩补满专注。'],['i0','返航与存档','达标收线后可提前返航。每次结算和升级自动保存。按 Esc 暂停或返回。']].map(([key,title,body])=>`<div>${img(key)}<section><b>${title}</b><p>${body}</p></section></div>`).join('')}
 </div><footer>${main('close','明白了')}</footer>`,'guide')
}
function settings(){
 panel('settings',`${closeX()}<div class="from">洄游邮局　 /　 TIDEPOST</div><h2>设置</h2>
 <div class="setlist">${[['music','音乐'],['sfx','音效']].map(([k,l])=>`<label>${l}<input aria-label="${l}" type="range" min="0" max="100" data-vol="${k}" value="${Math.round(book[k]*100)}"><b id="${k}val">${Math.round(book[k]*100)}</b></label>`).join('')}
 <label>轻松模式<small>海流放慢、增加两钩、减少水母</small>${btn('assist',book.assist?'开':'关',book.assist?'enabled':'')}</label>
 <label>减少动效<small>关闭震屏与界面过渡</small>${btn('reduce',book.reduce?'开':'关',book.reduce?'enabled':'')}</label></div>
 <small>${trip?'轻松模式从下次出航开始生效。':'进度保存在这台设备上。'}　夜班使用标准难度。</small>
 <footer>${btn('full','切换全屏')}${main('close','完　成')}</footer>`,'settings')
}
function pause(){
 if(page!=='play'||modal||!trip)return;
 panel('pause',`<div class="from">${trip.arcade?'夜班快递':areas[trip.zone]+'　 /　'+flagNames[trip.n]}</div><h2>靠岸歇一会儿</h2>
 <p>${trip.perk>=0?perks[trip.perk][0]+'　·　'+perks[trip.perk][2]:trip.arcade?'八钩挑战　·　统一装备':trip.job[4]}</p>
 <div class="pauserow">${main('resume','继续航行')}${btn('guide','玩法指南')}${btn('settings','设　置')}${btn('restart','重新出航')}${btn('leave','回航海图')}${btn('hall','回游戏厅')}</div>`,'pause')
}
function confirmLeave(retry){
 panel('confirm',`<div class="from">暂别航线</div><h2>本趟收获尚未结算</h2>
 <p>现在离开会放弃这一趟的照片和邮币。<br>之前的存档会保留。</p>
 <footer>${btn('close','取消')}${main(retry?'again':'backchart',retry?'重新出航':'确认离开')}</footer>`,'confirm')
}