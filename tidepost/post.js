'use strict';
const $=id=>document.getElementById(id),ui=$('ui'),overlay=$('overlay'),stage=$('stage');
const audio=window.Snd||{init(){},set(){},fx(){},pause(){},music(){},motor(){}};
const native=window.TideDesktop,saveKey='tidepost.v1',num=x=>String(x).padStart(2,'0'),sum=a=>a.reduce((a,b)=>a+b,0);
let page='load',modal='',trip=null,section=0,selected=0,zone=0,plate=0,lastMenu='title',tick=0,prev=0,toastTimer=0,shown=0,letterFrom='',stranded=false;
let memory=false,report=null,viewLevel=0;
const newBook=()=>({gold:0,ship:0,pool:0,up:[0,0,0,0,0],photos:Array(24).fill(0),marks:Array(16).fill(0),best:Array(16).fill(0),read:Array(16).fill(false),voyages:0,post:0,chain:0,night:0,music:.65,sfx:.8,assist:false,reduce:false,intro:false,last:0,finale:false});
function openBook(){
 try{
  for(let k of [saveKey,saveKey+'.prev']){
   try{
    let h=JSON.parse(localStorage.getItem(k));if(!h||typeof h!=='object')continue;
    let base=newBook();
    if(!Object.keys(base).every(key=>!(key in h)||(Array.isArray(base[key])?Array.isArray(h[key])&&h[key].length===base[key].length:typeof base[key]===typeof h[key])))continue;
    return Object.assign(base,h)
   }catch{}
  }
 }catch{memory=true}
 return newBook()
}
let book=openBook();
function save(){
 try{
  const old=localStorage.getItem(saveKey);
  if(old)try{if(JSON.parse(old)?.marks?.length===16)localStorage.setItem(saveKey+'.prev',old)}catch{}
  localStorage.setItem(saveKey,JSON.stringify(book))
 }catch{memory=true;toast('本机不允许存档，进度仅在本次游戏中保留。')}
}
function toast(msg,d=2300){
 const b=$('toast');b.textContent=msg;b.classList.add('visible');
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>b.classList.remove('visible'),d)
}
const unlocked=()=>Math.min(15,book.marks.filter(Boolean).length),
 img=(name,css='')=>`<img class="${css}" src="art/${name}.webp" draggable="false" alt="">`,
 btn=(act,txt,style='',data='')=>`<button class="${style}" data-cmd="${act}" ${data}>${txt}</button>`,
 main=(act,txt)=>btn(act,txt,'primary'),
 glyph=(act,txt,label)=>btn(act,txt,'circle',`title="${label}" aria-label="${label}"`),
 money=(n=book.gold)=>`<span class="money">${img('coin')}${n}</span>`,
 stars=n=>`<span class="stars">${[0,1,2].map(i=>img('star',i<n?'':'empty')).join('')}</span>`;
const closeX=()=>glyph('close','×','关闭');
function scene(p,html){
 page=p;modal='';overlay.innerHTML='';ui.inert=false;ui.className=p;ui.innerHTML=html;
 clearInput();audio.pause(false);audio.motor('idle');
 $('toast').classList.remove('visible');
 const f=$('fade');f.getAnimations().forEach(a=>a.cancel());
 if(!book.reduce)f.animate([{opacity:.85},{opacity:0}],{duration:350,easing:'ease-out'});
}
function panel(id,contents,cls=''){
 modal=id;clearInput();ui.inert=true;
 overlay.innerHTML=`<div class="veil"><article class="letter ${cls}">${contents}</article></div>`;
 if(page==='play'){audio.motor('idle');audio.pause(id!=='mail')}
}
function hide(){
 modal='';overlay.innerHTML='';ui.inert=false;clearInput();audio.pause(false)
}
function title(){
 trip=null;audio.music('menu');lastMenu='title';
 scene('title',`<section class="mast">${img('logo','logo')}<h3>✦　 T I D E P O S T　 ✦</h3>
 <div class="sail">${main('start',book.intro?'继续航行':'开始航行')}
 ${book.intro?btn('pool','瓶 中 海','tlink'):''}${btn('guide','玩法指南','tlink')}
 ${btn('settings','设　置','tlink')}${btn('hall','回游戏厅','tlink')}</div></section>
 <div class="rightTop">${glyph('full','⛶','切换全屏')}</div>
 <small class="edition">洄游邮局　 /　1.0</small>`);
 if(memory)toast('浏览器禁用了本地存档。')
}
function start(){
 if(book.intro){chart(unlocked());return}
 panel('intro',`<div class="from">橘灯湾 · 交班便笺</div><h2>今晚，你替我跑一趟吧。</h2>
 <div class="intro-box">${img('icon')}<p>昨天的大浪把十六封信卷进了海里。<br>第一封就漂在灯塔边。<br><br>找到发光的<span>漂流瓶</span>，把钩子移过去。<br>碰到鱼也没关系，绞盘会帮你拍照。</p></div>
 <footer>${btn('close','稍后再来')}${main('first','去捞第一封信')}</footer>`,'intro')
}
function chart(idx=selected,tab=0){
 const fresh=page!=='chart';trip=null;lastMenu='chart';
 selected=clamp(idx,0,15);section=tab;
 if(fresh){audio.music('menu');scene('chart','')}else hide();
 const labels=['航海图','造船铺','海洋图鉴','信匣'];
 let bar=labels.map((v,i)=>btn('tab:'+i,v,'tab '+(section===i?'active':''))).join('');
 ui.innerHTML=`<div class="charts"><header>${btn('home','‹　主菜单','back')}<nav>${bar}</nav>
 <div class="utilities">${money()}${glyph('settings','⚙','设置')}</div></header><div class="sheet" id="sheet"></div></div>`;
 if(section===0)route();else if(section===1)shop();else if(section===2)album();else letters();
}
function route(){
 const z=Math.floor(selected/4),n=selected,j=jobs[n],limit=unlocked(),local=n%4;
 let islands=areas.map((s,i)=>btn('zone:'+i,`${img('i'+i)}<b>${s}</b>`,'isle '+(i===z?'current ':'')+(limit<i*4?'locked':''))).join('');
 let stops=Array.from({length:4},(_,i)=>{
  let v=z*4+i,a=v>limit?'待投递':flagNames[v];
  return btn('station:'+v,`<span>${num(v+1)}</span><b>${a}</b>${stars(book.marks[v])}`,'stop '+(i===local?'here ':'')+(v>limit?'locked':''))
 }).join('');
 $('sheet').innerHTML=`<div class="islands">${islands}</div><div class="stops">${stops}</div>
 <div class="route-bottom"><div><div class="inkred">第 ${num(n+1)} 站　/　${areas[z]}　·　${j[0]+book.up[4]+(book.assist?2:0)} 钩</div>
 <h2>${goalLine(j[1],z)}</h2><p>${j[4]}</p><div class="subgoals">✦　${goalLine(j[2],z)}　　　✦　${goalLine(j[3],z)}</div></div>
 <aside>${book.best[n]?`本航次纪录　${book.best[n]}`:`已投递　${book.marks.filter(Boolean).length} / 16`}${main('sail',book.marks[n]?'再次出航':'出　航')}</aside></div>
 <div class="chart-bottom"><span>${img('star')} ${sum(book.marks)} / 48</span>${btn('dock','换船','plain')} ${btn('pool','瓶中海','plain')}${btn('night',book.marks[3]?'夜班快递　›':'第 4 站后开启夜班','plain')}
 ${book.marks[15]?btn('ending','重看结局','plain'):''}${btn('guide','玩法指南','plain')}</div>`;
}
function shop(){
 $('sheet').innerHTML=`<div class="shophead"><h2>造船铺</h2><p>永久升级，整条航线都能用。夜班使用统一装备。</p></div>
 <div class="shoplist">${gears.map(([name,art,txt,inc,cost],i)=>{
 let v=book.up[i],price=cost[v];
 return `<section>${img(art)}<b>${name}</b><span class="rank">${'◆'.repeat(v)}<em>${'◇'.repeat(cost.length-v)}</em></span>
 <p>${txt}<small>${inc}</small></p>${btn('buy:'+i,price?`升级　${money(price)}`:'已满级',price&&book.gold>=price?'primary':'muted')}</section>`
 }).join('')}</div>`
}
function album(){
 const cnt=book.photos.filter(Boolean).length;
 const sel=plate+zone*6,a=species[sel],have=book.photos[sel];
 $('sheet').innerHTML=`<div class="bookhead"><h2>海洋图鉴　<small>${cnt} / 24</small></h2>${btn('pool','瓶中海　›','poolbtn')}${areaButtons()}</div>
 <div class="atlas"><div class="specimens">${species.slice(zone*6,zone*6+6).map((sp,i)=>{
 let r=i+zone*6,h=book.photos[r];
 return btn('plate:'+i,img('f'+r,h?'':'unknown')+`<b>${h?sp[0]:'未记录'}</b>`,'plate '+(i===plate?'active':''))
 }).join('')}</div>
 <section class="plateInfo">${img('f'+sel,have?'':'unknown')}<h2>${have?a[0]:'未记录'}</h2>
 <b>${areas[zone]}　·　${depthNames[plate]}　·　${plate===5?'传说':plate>=3?'少见':'常见'}</b>
 <p>${have?a[1]:'让邮钩碰到它，拍下第一张照片。'}</p>
 <small>照片 ${have} 张　·　基础得分 ${val[plate]} 分</small></section></div>`;
}
function areaButtons(){return `<div class="areaTabs">${areas.map((a,i)=>btn('area:'+i,a,i===zone?'active':'')).join('')}</div>`}
function letters(){
 $('sheet').innerHTML=`<div class="bookhead"><h2>信匣　<small>${book.marks.filter(Boolean).length} / 16</small></h2>${areaButtons()}</div>
 <div class="mailbox">${jobs.slice(zone*4,zone*4+4).map((j,i)=>{
 let n=zone*4+i,h=book.marks[n];return btn('read:'+n,`${img('i'+zone)}<div><small>NO. ${num(n+1)}　${h?book.read[n]?'已阅':'未读':'航程未完成'}</small><b>${h?j[5]:'尚未收到'}</b></div>${stars(h)}`,h?'':'locked')
 }).join('')}</div><div class="stats">累计出航　${book.voyages} 次　　　照片　${sum(book.photos)} 张　　　最多一钩　${book.chain} 张　　　夜班纪录　${book.night}</div>`;
}
function readMail(n,from){
 viewLevel=n;letterFrom=from;book.read[n]=true;save();audio.fx('letter');
 let label=from==='album'?'收进信匣':n===15?'看日出':'下一站　›';
 panel('mail',`<div class="lettertop"><span>${areas[Math.floor(n/4)]}　·　NO. ${num(n+1)}</span>${img('i'+Math.floor(n/4))}</div><h2>${jobs[n][5]}</h2>
 <p class="prose">${jobs[n][6]}</p><footer>${from==='album'?'':btn('backchart','回航海图')}${main('aftermail',label)}</footer>`,'story chapter'+n)
}
function ending(){
 trip=null;scene('ending',`<div class="dawn"><div class="overline">第 十 六 封 信　 ·　 终</div><h1>天亮了。</h1><p>十六封信都有了着落。<br>窗台上的葱，也发了新芽。</p>
 <p>这一次，轮到鲸送你回家。</p><small>${sum(book.marks)} 枚星章　 /　${book.photos.filter(Boolean).length} 种海洋生物</small>
 <div>${main('chart','返回航海图')}${btn('night','夜班快递','plain')}</div></div>`);
 book.finale=true;save();audio.music('end');audio.fx('finish');
}
function preflight(n,arcade=false){
 viewLevel=n;
 if(!arcade&&n===0){launch(n,-1);return}
 if(arcade){
  panel('night',`${closeX()}<div class="from">夜班快递　 /　个人纪录 ${book.night}</div><h2>八钩，能跑多远？</h2>
  <p>四片海域的生物会聚在一起。每只信瓶额外值 100 分，<br>每张传说照片额外值 120 分。水母会逐钩增多。</p>
  <p>全员使用同一套装备，独立记录最高分。<br>本次也会获得邮币和图鉴记录，轻松模式在夜班不生效。</p>
  <footer>${btn('close','返回')}${main('shift','开始夜班')}</footer>`,'night');return;
 }
 const z=n>>2,job=jobs[n],first=[1,2].includes(n)&&!book.marks[n];
 const list=[0,1,2,3,4,5],picks=[];
 while(picks.length<3)picks.push(list.splice(Math.floor(Math.random()*list.length),1)[0]);
 panel('perk',`${closeX()}<div class="from">${areas[z]}　 /　${num(n+1)} · ${flagNames[n]}</div>
 <h2>本航次　${goalLine(job[1],z)}</h2>
 <p class="challenge">额外星章　　${goalLine(job[2],z)}　　 / 　　${goalLine(job[3],z)}</p>
 <div class="perktip">${job[4]}</div>
 <b>选一件随船物品，立即出航</b>
 <div class="options">${picks.map(i=>btn('perk:'+i,`${img(perks[i][1])}<b>${perks[i][0]}</b><span>${perks[i][2]}</span>`,'ticket')).join('')}</div>`,'perk')
}