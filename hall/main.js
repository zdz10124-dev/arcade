'use strict';
const $=s=>document.querySelector(s);
const palette={a:'#fff4d0',b:'#c8bcff',c:'#8472ec',d:'#383461',e:'#ffd563',f:'#ff8267',g:'#8c82c2',h:'#85f9fb'};
const shapes={
  speaker:['.....aa....','....aaa..a.','...aaaa...a','aaaaaaa.a.a','aaaaaaa.a.a','aaaaaaa.a.a','aaaaaaa.a.a','...aaaa...a','....aaa..a.','.....aa....'],
  mute:['.....aa.....','....aaa.....','...aaaa.f..f','aaaaaaa..ff.','aaaaaaa..ff.','aaaaaaa.f..f','...aaaa.....','....aaa.....','.....aa.....'],
  pad:['...aaaaaa.....aaaaaa...','..abbbbbbaaaaabbbbbba..','.abbbbbbbbbbbbbbbbbbba.','.abbddbbbbbbbbbbffbbba.','.abbddbbbbbbbbbbffbbba.','aaddddddbbbbbeebbbbbbaa','abddddddbbbbbeebbhhbbba','abbbddbbbddddbbbbhhbbba','abbbddbbbbbbbbbbbbbbbba','acbbbbbbcccccccbbbbbbca','acbbbbcc.......ccbbbbca','acbbbc...........cbbbca','.cccc.............cccc.'],
  dice:['.bbbbbbbb.','baaaaaaaab','baddaaaaab','baddaaaaab','baaaacc aab'.replace(' ',''),'baaccaaaab','baaaaaddab','baaaaaddab','baaaaaaaab','.cccccccc.'],
  book:['.bbbb..bbbb.','baaaabbaaaab','baaaabbaafab','baccabbaafab','baaaabbaaaab','baccabbaccab','baaaabbaaaab','bbbbbbbbbbbb','.....bb.....'],
  star:['.....e.....','....eee....','....eae....','eeeeaaaeeee','.eeaeeeeee.','..eeeeeee..','..eeeeeee..','..eeefeee..','.eeef.feee.','.ef.....fe.']
};
function icon(canvas,id,frac=1){
 const s=shapes[id],w=s[0].length;
 canvas.width=w;canvas.height=s.length;
 const c=canvas.getContext('2d');
 s.forEach((row,y)=>[...row].forEach((k,x)=>{
  if(palette[k]){c.fillStyle=x<w*frac?palette[k]:'#4b4776';c.fillRect(x,y,1,1)}
 }));
 canvas.style.width=w*2+'px';canvas.setAttribute('aria-hidden',true)
}
document.querySelectorAll('[data-icon]').forEach(c=>icon(c,c.dataset.icon));
function marquee(){
 const el=$('#logo'),c=el.getContext('2d');
 const bits=[
 ['001111100','011111110','111000111','111000111','111111111','111111111','111000111','111000111','111000111'],
 ['011111111','111111111','111000000','111111110','011111111','000000111','000000111','111111111','111111110'],
 ['111111111','111111111','000111000','000111000','000111000','000111000','000111000','000111000','000111000'],
 ['111111110','111111111','111000111','111000111','111111110','111111100','111011110','111001111','111000111']];
 el.width=202;el.height=50;
 const stamp=(dx,dy,tint)=>{
  [0,1,2,3,0].forEach((k,j)=>bits[k].forEach((row,y)=>[...row].forEach((bit,x)=>{
   if(bit==='0')return;
   c.fillStyle=tint||['#fffddd','#ffefab','#ffe18b','#ffda71','#ffce5a','#ffbe54','#ffac54','#ff9963','#ff806b'][y];
   c.fillRect(3+dx+j*40+4*x,3+dy+4*y,4,4)
  })))
 };
 for(let y=-3;y<=10;y++)for(let x=-3;x<=3;x++)stamp(x,y,'#140e39');
 stamp(0,7,'#902459');stamp(0,4,'#eb4055');stamp(0,0);
}
marquee();
for(let j=0;j<58;j++){
 const b=document.createElement('b');b.style.left=(j*17.827%98)+'%';b.style.top=(j*37.17%(j%5?48:88))+'%';
 b.style.animationDelay=-(j*0.33%3)+'s';$('#glints').append(b)
}
const info=[
 [1.5,'点海面下钩，左右移动把钩子送到金圈里的漂流瓶。碰到鱼也有收获，邮差会自动拍照。','不是很好玩。没达到我的标准',[2,2,.5,1.5,1.5,1,.5,1.5,1]],
 [4.5,'按住瞄准，松手弹出饭团。蓝鬼有盔甲，先碰一次墙，让弹道变成金色。','玩家有时候必须静下心来瞄准，着急出招反而会适得其反。',[4.5,4,4.5,3.5,3,3.5,3.5,3,3.5,4.5,4.5,4,4]],
 [4,'按住不放，划过三个枪手再松手。碰上铁甲，就划出目标再划回来。暂停后可以看回放。','你这个游戏单拿出来或许还不错，但是我在他上面看到了太多前一个游戏的影子。',[4.5,3.5,3.5,4,4,4,4,4,4,4,3.5,3,3.5]],
 [null,'先点亮起的草地，给阿棉盖一间小屋。接新居民上岛时，记得把重量分到鲸背两侧。需要浏览器支持 WebGL 2。','那个游戏刚出生就被我打回去了，感觉不好玩。',[]]
];
const labels='第一印象 引导性 可玩性 美术 音效 动效 交互感 文案 操作手感 游戏体量 长期可玩性 商业化价值 整体完成度'.split(' ');
const dialog=$('dialog'),content=$('section'),cards=[...document.querySelectorAll('article')];
let ac,on=true;
try{on=localStorage.getItem('astra.sfx')!=='0'}catch{}
function refresh(){
 $('#sound').setAttribute('aria-pressed',String(on));$('#sound').title=on?'关闭大厅音效':'打开大厅音效';
 icon($('#sound canvas'),on?'speaker':'mute')
}
refresh();
function clickFX(f=520){
 if(!on)return;
 try{
  ac??=new AudioContext();if(ac.state==='suspended')ac.resume();
  const s=ac.createOscillator(),a=ac.createGain(),now=ac.currentTime;s.type='square';s.frequency.value=f;
  s.frequency.setValueAtTime(f*1.5,now+.04);a.gain.value=.035;a.gain.exponentialRampToValueAtTime(.0001,now+.145);
  s.connect(a).connect(ac.destination);s.start();s.stop(now+.15)
 }catch{}
}
$('#sound').onclick=()=>{on=!on;try{localStorage.setItem('astra.sfx',on?'1':'0')}catch{}refresh();clickFX()};
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}};
dialog.onclose=()=>clickFX(286);
$('#about').onclick=()=>{
 clickFX();
 content.innerHTML='<h2 id="heading">Astra 游戏厅</h2><p>零点游戏展分午夜线和破晓线，每条线有 12 款游戏。点「玩法图解」看实机提示。早期作品保留了当时的试玩手记。</p><p>点封面就能玩。部分游戏需要键盘和鼠标，推荐使用电脑。全屏时按 Esc 退出全屏，左上角可回大厅。</p><p>存档保存在当前浏览器。游戏按需加载，只有选中的游戏才会下载。</p><p>游戏制作、美术和音频有 AI 参与。<br>字体使用 <a href="hall/OFL.txt">缝合像素字体</a>。</p>';
 dialog.showModal()
};
cards.filter(c=>!c.dataset.line).forEach((card,j)=>{
 card.querySelector('.note').onclick=()=>{
  clickFX();
  const [score,tips,note,list]=info[j];
  content.innerHTML='<h2 id="heading">'+card.querySelector('img').alt+'</h2><p>第 0'+(j+1)+' 轮 · 试玩者评分</p><div class="stars"><span>'+(score==null?'未打分':score.toFixed(1))+' / 5</span></div><blockquote>“'+note+'”</blockquote><details><summary>分项评分</summary><dl>'+list.map((n,i)=>'<dt>'+labels[i]+'</dt><dd>'+n.toFixed(1)+'</dd>').join('')+'</dl></details><strong>怎么玩</strong><p>'+tips+'</p><a class="launch" href="./'+card.id+'/"><i></i>开始游戏</a>';
  if(score==null){$('.stars').remove();content.querySelector('details').remove();content.querySelector('p').textContent='第 04 轮 · 开场试玩'}
  else for(let k=4;k>=0;k--){let c=document.createElement('canvas');icon(c,'star',score-k);$('.stars').prepend(c)}
  dialog.showModal();dialog.scrollTop=0
 }
});

const dice=$('#shuffle'), search=$('#search'), groups=[...document.querySelectorAll('[data-group]')];
const available=()=>cards.filter(c=>!c.hidden);
const loadCover=img=>{if(img.dataset.src){img.src=img.dataset.src;delete img.dataset.src}};
const observer='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting){loadCover(e.target);observer.unobserve(e.target)}
},{rootMargin:'160px 0px'}) : null;
for(const img of document.querySelectorAll('img[data-src]'))observer?observer.observe(img):loadCover(img);
let active='early', timer;
function filter(group=active){
 active=group;
 const q=search.value.trim().toLowerCase();
 for(const b of groups)b.setAttribute('aria-pressed',String(b.dataset.group===active));
 for(const c of cards){
  const title=c.querySelector('h3').textContent;
  const other=({tidepost:'钓鱼摄影',onigiri:'弹球退魔肉鸽',sundown:'射击快枪手',whale:'小镇建造',duet:'双人',putt:'双人'})[c.id]||'';
  c.hidden=(active!=='all' && active!==(c.dataset.line||'early'))||!(title+other).toLowerCase().includes(q);
  c.classList.remove('pick')
 }
 clearTimeout(timer);
 dice.disabled=!available().length;
 $('#empty').hidden=!dice.disabled;
}
for(const b of groups)b.onclick=()=>{clickFX();search.value='';filter(b.dataset.group)};
search.oninput=()=>filter('all');
$('#empty button').onclick=()=>{search.value='';filter('all');search.focus()};
function restore(){
 const target=cards.find(c=>location.hash==='#'+c.id);
 if(target){search.value='';filter(target.dataset.line||'early');loadCover(target.querySelector('img'));target.scrollIntoView({block:'center'})}
 else filter()
}
window.addEventListener('pageshow',restore);
window.addEventListener('hashchange',restore);
filter();
dialog.addEventListener('close',()=>dialog.classList.remove('guide'));
for(const c of cards.filter(c=>c.dataset.line)){
 c.querySelector('.note').onclick=()=>{
  clickFX();
  const g=guides[c.id], name=c.querySelector('img').alt;
  dialog.classList.add('guide');
  content.innerHTML='<h2 id="heading">'+name+'</h2><div class="subtitle">'+(c.dataset.line==='midnight'?'午夜线':'破晓线')+' · 暂未评分</div><p>'+g.goal+'</p>'+
   '<div class="scene"><img src="hall/stills/'+c.id+'.webp" alt="'+name+'实机画面" width="1088" height="612">'+
   g.points.map((pt,i)=>'<b style="left:'+pt.x+'%;top:'+pt.y+'%">'+(i+1)+'</b>').join('')+'</div>'+
   '<ol>'+g.points.map(pt=>'<li>'+pt.text+'</li>').join('')+'</ol><p class="keys">'+g.keys+'</p><a class="launch" href="'+c.querySelector('.cover').getAttribute('href')+'"><i></i>开始游戏</a>';
  dialog.showModal();dialog.scrollTop=0;
 }
}
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
$('.enter').onclick=e=>{
 e.preventDefault();clickFX(710);
 (available()[0]?.querySelector('.cover')||search).focus({preventScroll:true});
 $('#games').scrollIntoView({behavior:reduced()?'instant':'smooth'})
};
dice.onclick=()=>{
 const pool=available();
 if(dice.disabled||!pool.length)return;
 dice.disabled=true;
 const target=pool[Math.floor(Math.random()*pool.length)];
 loadCover(target.querySelector('img'));
 target.classList.add('pick');
 target.scrollIntoView({block:'center',behavior:reduced()?'instant':'smooth'});
 clickFX(710);
 timer=setTimeout(()=>location.assign(target.querySelector('.cover').href),reduced()?80:740)
};
window.addEventListener('keydown',e=>{
 if(dialog.open||e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
 const pool=available();
 if(!pool.length)return;
 if(e.target===search){
  if(e.key==='Enter')pool[0].querySelector('.cover').focus();
  return
 }
 const sel=pool.indexOf(document.activeElement.closest('article'));
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();pool[sel<0?0:(sel+(e.key==='ArrowRight'?1:pool.length-1))%pool.length].querySelector('.cover').focus();clickFX(420)
 }else if(e.key==='Enter'&&document.activeElement===document.body){e.preventDefault();$('.enter').click()}
});
