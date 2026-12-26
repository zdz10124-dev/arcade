'use strict';
let menuAge=0;
const ease=t=>1-(1-clamp(t,0,1))**3;
const numerals='一二三四五六七八九十';
function sealStars(x,y,n,gap=27,s=10){
 for(let i=-1;i<2;i++){
  let cx=x+i*gap,co=n>i+1?GOLD:'#534d62';
  star(cx,y,s+3,INK);star(cx,y,s,co)
 }
}
function scenery(){
 const bg=art[game.zone.bg];
 c.drawImage(bg,-3,-2,W+6,H+4);
 const z=game.ch,t=clock;
 if(z===1){
  for(let i=0;i<12;i++){let x=(100*t+i*321)%1600-80,y=200+(i*517%385)+Math.sin(i+t)*35;line(x,y,x+82,y-10,1.8,'#a3ffc52b')}
 }else if(z===2){
  for(let i=0;i<12;i++){let r=(t*.33+.149*i)%1;c.save();c.globalAlpha=Math.sin(r*3.14)*.21;c.translate(197+(i*423%1032),143+(i*325%502));c.scale(1,.36);ring(0,0,r*88,1.6,JADE);ring(0,0,r*65,2,JADE);c.restore()}
 }else if(z===3){
  for(let i=0;i<7;i++)light(i*227+94,H,130+Math.sin(t*4+i)*12,'#ff450267')
 }else if(z===4&&game.bossPhase){
  let a=Math.sin(t*3);if(a>.95&&!book.calm)box(0,0,W,H,'rgba(180,142,255,'+((a-.95)*1.7)+')')
 }
}
function propsView(){
 const g=game, t=clock;
 for(const v of g.props){
  let {x,y,r,kind:k,lit}=v;
  if(g.sun&&v===g.props[3]){if(g.phase!=='solved')sun(x,y,r*1.25);continue}
  if(v.broken&&!g.path.some(s=>s.obj===v))continue;
  c.save();c.translate(x,y);
  let s=1+v.flash*.77;
  if(v.broken)c.globalAlpha=.37;
  if(k==='P'){
   oval(0,3,53,53,'#040114');light(0,0,84,'#06bfff90');
   pic('gate',0,0,99*s,99*s,-t*1.8);ring(0,0,55,2,JADE,t*3,t*3+4)
  }else if(k==='D'||k==='R'){
   let glow=g.seal&&(g.ch===1||g.ch===3);
   if(glow){light(0,0,94,'#ffbf14b5');reticle(0,0,58+Math.sin(t*5)*3,GOLD,true)}
   oval(0,7,r*1.05,r,INK);
   pic(k==='D'?'drum':'rock',0,0,2*r*s,2*r*s,k==='R'?.13:t*.42);
   if(k==='D')ring(0,0,r+2,2,'#ffd55d')
  }else{
   const gold=k==='G',col=gold?GOLD:JADE;
   const highlight=lit||g.seal||!g.en.length;
   light(0,0,highlight?82:58,lit?'#ffa912ba':col+'42');
   if(gold&&!lit){
    c.rotate(.7854);box(-r,-r,2*r,2*r,INK);
    c.lineWidth=3.7;c.strokeStyle=GOLD;c.strokeRect(-r,-r,r*2,r*2);c.rotate(-.7854)
   }else{oval(0,0,r+3,r+3,INK);ring(0,0,r+2,2.5,lit?GOLD:col)}
   c.save();
   if(!lit)c.globalAlpha=.68;
   pic('lamp',0,0,1.49*r*s,1.8*r*s,.13*Math.sin(t*2+x));c.restore();
   if(lit){light(0,0,50,'#ffd122ec');star(0,-5,16,CREAM);check(0,19,1)}
   else if(highlight)reticle(0,0,r+10,col,false)
  }
  c.restore()
 }
}
function check(x,y,z){
 c.save();c.translate(x,y);c.scale(z,z);
 oval(0,0,13,13,'#174d43');line(-7,0,-2,6,4,JADE);line(-3,6,8,-6,4,JADE);c.restore()
}
function spirit(){
 const g=game;
 if(g.echo){
  c.save();c.globalAlpha=.66;light(g.echo.x,g.echo.y,54,'#71dbffb0');
  pic('dash',g.echo.x,g.echo.y,54);c.restore()
 }
 if(g.forecast&&g.hold&&!g.puzzle){
  let p=g.p,path=plan(p.x,p.y,2*p.x-mouse.x,mouse.y,1220);
  c.save();c.setLineDash([10,12]);for(let s of path)line(s.x,s.y,s.ex,s.ey,3,'#dfb1ffb0');c.restore()
 }
}
function aboveBoss(){
 let g=game,e=g.boss;
 if(!e||e.dead)return;
 if(g.seal){
  light(e.x,e.y,145,'#51caff2f');ring(e.x,e.y,112,3,JADE,clock,clock+5.4);
  ring(e.x,e.y,117,2,JADE,-clock,-clock+4.4);
  swash(e.x,e.y+105,104,34,INK);text('结 界',e.x,e.y+105,20,JADE)
 }else if(e.ice>.15){
  swash(e.x,e.y+105,123,35,'#ad1b18');
  text('破绽！',e.x,e.y+105,21,GOLD)
 }
}
function aimTip(g){
 if(g.puzzle)return;
 if(g.needsLamp&&g.interrupted>=1&&g.props.some(v=>v.kind==='G'&&!v.lit))return '让金线穿过菱形灯，弹回来前先别点';
 if(g.seal)return ['','撞击风鼓，打散白狐的结界','点亮三盏灯，打破结界','撞碎两块岩石，打破铁甲','点亮双灯破阵，金灯要先反弹'][g.ch];
 if(g.boss&&g.boss.ice>0)return '结界已破，趁现在连击！';
 if(g.charge>=g.cap)return '爆炎就绪！下一击变成巨型火球';
 if(g.boss&&g.ch>0)return g.bossPhase?'首领暴走，先守住红线':'弹墙重击首领，顺手清掉小鬼';
 if(g.needsLamp&&!g.en.length)return g.props.some(v=>v.kind==='G'&&!v.lit)?'等饭团先撞墙，再用金线点亮菱形灯':'点亮剩余的灯就能过关';
 if(shieldHint>0)return '蓝鬼有甲，先撞墙再撞它';
 if(g.level)return g.level[1];
 return ''
}
function homeTools(){
 const b=book.resume, v=b?'继续 · '+realms[b.ch].name:!book.scores.some(Boolean)?'开始 · 夏夜祭':book.scores[4]?'五境通关 · 夜袭':'下一章 · '+realms[book.unlocked].name;
 butt(b?'resume':!book.scores.some(Boolean)?'opening':book.scores[4]?'tier':'chapter:'+book.unlocked,729,745,316,50,v,GOLD,INK,22);
 butt('leave',432,745,212,50,'五境绘卷',CREAM,INK,23);
 butt('library',1026,745,212,50,'一笔点灯',CREAM,INK,23);
 if(!storageOK)text('当前浏览器无法保存进度',720,701,17,GOLD,800,bodyFont,4)
}
function puzzleHUD(){
 let g=game;if(!g.sun){swash(256,45,407,59);
 text('一笔点灯    '+(g.index+1)+' / 10    '+g.spec.name,256,45,27,GOLD);
 butt('lampHint',802,45,176,46,g.tip?'收起提示':'看提示',CREAM,INK,21);
 butt('library',1020,45,180,46,'选 题',CREAM,INK,21);controls()}
 if(g.tip&&!g.moving&&g.phase==='fight'){
  let a=g.spec.angle,p=g.p;
  let s=plan(p.x,p.y,p.x+100*Math.cos(a),p.y+100*Math.sin(a),1600)[0];
  let d=Math.min(s.l,226),x=p.x+d*s.vx,y=p.y+d*s.vy;
  line(p.x,p.y,x,y,5,'#ff81a6');reticle(x,y,17,'#ff9c90',true);
  star(x,y,7,'#ffbdd3')
 }
 if(g.sun){sunScene();return}
 if(g.phase==='solved'){
  buttons=[];box(0,0,W,H,'#060920a8');swash(720,352,595,150,INK,-.025);
  title('一 笔 点 亮',720,353,75,GOLD);
  butt('againLamp',475,510,190,59,'再试一次',CREAM);
  butt('lampNext',722,510,212,59,g.index===9?'选 题':'下一题');
  butt('leave',968,510,185,59,'回绘卷',CREAM)
 }else if(g.phase==='miss'){
  ribbon('还差 '+g.props.filter(v=>!v.lit).length+' 盏，再试一次',758,GOLD)
 }else ribbon(g.tip?'瞄准粉色准星，松手后等饭团停下':g.index<2?'一发点亮所有圆灯，松手后不能改向':'一发点亮全部灯，菱形金灯要先弹墙',758,CREAM)
}
function result(){
 let g=game,win=g.phase==='win',u=clamp((g.timer-.18)*3.8,0,1);
 buttons=[];c.save();c.globalAlpha=u;box(0,0,W,H,'#07091be2');c.translate(0,(1-u)*64);
 let x=720;
 if(g.night){
  const wait=win&&g.ch<4;
  if(wait){
   title('第 '+numerals[g.ch]+' 战  胜',720,352,82,GOLD);
   text('恢复一颗心   ·   下一战  '+realms[g.ch+1].boss,720,472,29,CREAM)
  }else{
   pic(win?'dash':g.zone.face,720,167,204);
   title(win?'五 王 退 散':'止步于 '+g.zone.boss,720,345,73,win?GOLD:CREAM);
   text('夜袭得分  '+g.score+'      最高连击  '+g.best+'      击败首领  '+(win?5:g.ch)+'/5',720,458,26,CREAM);
   text(win&&g.record?'新的夜袭纪录！':'全胜最高分  '+book.nightBest,720,518,24,GOLD);
   if(u>.7){
    butt('leave',454,641,206,64,'五境绘卷',CREAM);butt('againRush',720,641,241,66,'重选招式');butt('home',986,641,206,64,'回首页',CREAM)
   }
  }
  c.restore();return
 }
 if(win){
  light(x,179,288,'#fe932d83');
  pic(g.buff==='spark'?'shock':'fire',x,162,342,0,.03*Math.sin(clock*3));
  title(g.ch===4?'日 出 之 时':g.zone.name+'  平安',x,323,66,GOLD);
  sealStars(x,393,g.tier,49,17);
  text(['','守住本章','一命通关','毫发无伤'][g.tier],x,436,20,GOLD);
  text(g.zone.clear,x,487,25,CREAM);
  text('本章得分  '+g.score+'     最高连击  '+g.best+'     反弹命中  '+g.banks,x,549,23,'#ffe5ba');
  if(u>.7){
   butt('leave',440,655,198,65,'五境绘卷',CREAM);
   butt('nextChapter',720,655,297,70,g.ch===4?'看日出':'前往'+realms[g.ch+1].name);
   butt('revisit',1000,655,198,65,'再战本章',CREAM)
  }
 }else{
  light(720,182,262,'#e447315f');pic(g.wave===4?g.zone.face:g.ch?['blue','tengu','frost','slime','blue'][g.ch]:['red','blue','bomb','blue'][g.wave],720,180,195);
  title('小鬼溜进去了！',720,344,70,CREAM);
  text(g.level?.[1]||['按住减速，横扫最靠近红线的一排。','沿着金色反弹线破甲。','引爆黑炸弹，连蓝鬼也能炸飞。','先守红线，再找能串起一排的角度。','弹墙重击鼓王，顺手清掉小鬼。'][g.wave],720,421,25,GOLD);
  text(g.zone.name+'  第 '+(g.wave+1)+' 波    ·    重新挑战时恢复全部体力',720,504,23);
  if(u>.7){
   butt('leave',448,620,214,65,'五境绘卷',CREAM);
   butt('retryWave',720,620,249,69,'重试本波');
   butt('restart',992,620,214,65,'从头开始',CREAM)
  }
 }
 c.restore()
}
function pauseScreen(){
 const g=game;buttons=[];box(0,0,W,H,'#07091ce0');
 pic('rice',720,132,133);title('暂停一下',720,246,61,GOLD);
 if(g.puzzle){
   text('一口气点亮所有灯。金灯只能靠反弹点亮。',720,337,26);
   text('松手后不能改向，找不到路线就点「看提示」。',720,396,23)
 }else{
   text('按住慢下来，松开发射。飞到半路再按住就能转向。',720,326,24);
   text('先弹墙，再用金线破甲。漏过红线掉一颗心。',720,372,24);
   text(g.skills.length?'已学会    '+g.skills.map((k,i)=>moves[i].find(v=>v[0]===k)[1]).join('   ·   '):'命中 '+g.cap+' 次蓄满气，下一发自动变成火球。',720,425,22,'#ffe082');
   if(g.night)text('夜袭连战中，回绘卷会结束本次挑战。',720,474,19,GOLD);else if(g.phase==='fight')text(storageOK?'已保存到 '+g.zone.name+' · 第 '+(g.wave+1)+' 波开头':'浏览器未允许保存进度',720,474,18,'#bcd0d9')
 }
 butt('continue',589,566,252,65,g.puzzle?'继续点灯':'继续战斗');
 butt('settings',858,566,203,65,'偏好设置',CREAM);
 butt('leave',363,670,195,54,'五境绘卷',CREAM,INK,23);
 butt(g.puzzle?'library':g.night?'againRush':'restart',614,670,183,54,g.puzzle?'选 题':g.night?'重选招式':'从头开始',CREAM,INK,23);
 butt('hall',1068,670,172,54,'回游戏厅',CREAM,INK,22);
 butt('full',848,670,172,54,document.fullscreenElement?'退出全屏':'全屏',CREAM,INK,22);
 
}
function rollChoices(skip=false){
 let g=game,ch=skip?0:g.ch;buttons=[];
 box(0,0,W,H,'#08091ad9');petals(true);
 title(skip?'启程前，选一招':'再学一招',720,120,71,GOLD);
 text(skip?'从风鸣竹林开始，略过夏夜祭。':g.hp<5?'选好回一颗心，之前的招式也保留。':ch?'学会的新招会和旧招一起生效。':'两招都能破甲，你想怎么打？',720,192,23);
 for(let i=0;i<2;i++){
    let [key,nm,desc]=moves[ch][i];
    let x=i?966:474,hi=mouse.inside&&Math.abs(mouse.x-x)<211&&mouse.y>245&&mouse.y<677;
    buttons.push({id:'pick:'+key,x,y:462,w:430,h:420});
    c.save();c.translate(x,hi?447:461);c.rotate(i?.035:-.035);
    let col=i?'#fc6535':'#4fdcc5';
    swash(0,0,433,413,hi?GOLD:INK);swash(0,0,414,398,CREAM);
    swash(0,-75,405,211,i?'#671e26':'#143b51');
    light(0,-77,156,i?'#ff460678':'#00d7f490');
    for(let n=0;n<11;n++)star(147*Math.sin(n*1.73),-67+81*Math.cos(n*1.79),6+Math.sin(clock*4+n)*3,col,n);
    const artName=[['shock','fire'],['tengu','frost'],['gate','lamp'],['rock','bomb'],['dragon','rice']][ch][i];
    pic(artName,0,-78,ch?182:337,0,Math.sin(clock*3)*.045);
    title(nm,0,83,55,INK,0);text(desc,0,146,22,INK);c.restore()
 }
 if(skip)butt('home',720,742,152,48,'返回',CREAM,INK,22)
}
function hub(){
 buttons=[];
 const g=game;
 if(page==='ending'){
   c.drawImage(art.summit,0,0,W,H);const gr=c.createLinearGradient(0,0,950,0);
   gr.addColorStop(0,'#060819e8');gr.addColorStop(.56,'#08112d92');gr.addColorStop(1,'#0d173800');
   box(0,0,W,H,gr);petals(true);light(794,293,158,'#ff95252b');
   c.save();c.globalAlpha=ease(menuAge*1.4);
   title('天 亮 了',300,257,82,GOLD);
   text('天狗收起了扇子，白狐打起了哈欠。',300,363,24,CREAM,800,bodyFont,3);
   text('饭团把茶喝完，跳下屋檐。',300,410,24,CREAM,800,bodyFont,3);
   text('“老板，来份早饭！”',300,486,30,CREAM,900,bodyFont,4);
   butt('leave',193,640,202,60,'五境绘卷',CREAM);
   butt('tier',428,640,207,60,'五王连战');
   c.restore();return
 }
 c.drawImage(art.map,0,0,W,H);box(0,0,W,H,page==='map'?'#07091a39':'#080c21cd');
 if(page==='deck'){deckScreen();return}
 if(page==='map'){
   swash(720,87,410,109,INK,-.04);title('五 境 绘 卷',720,83,61,GOLD);
   butt('home',121,69,146,46,'回首页',CREAM,INK,21);
   
   if(book.scores[4])butt('sunrise',331,69,178,46,'再看日出',CREAM,INK,21);
   for(let j=0;j<5;j++){
    let x=[157,453,717,981,1266][j],y=[353,451,337,408,285][j],z=realms[j];
    let ok=book.unlocked>=j,hi=ok&&mouse.inside&&Math.abs(mouse.x-x)<111&&Math.abs(mouse.y-y-29)<126;
    c.save();c.translate(x,y-(hi?10:0));c.globalAlpha=ok?1:.83;
    oval(0,0,80,80,INK);ring(0,0,79,5,ok?hi?CREAM:GOLD:'#807479');
    if(ok){pic(z.face,0,-4,144);buttons.push({id:'chapter:'+j,x,y:y+29,w:225,h:254})}
    else{pic(z.face,0,-4,135);oval(0,0,77,77,'#0c0d1dcf');text('未解锁',0,0,22,CREAM)}
    swash(0,100,191,58,hi?GOLD:INK,-.037);title(z.name,0,100,36,hi?INK:CREAM,0);
    if(book.scores[j]){swash(0,149,171,45,INK);sealStars(0,137,book.crowns[j],23,8);text(book.scores[j],0,160,19,CREAM,900,'Consolas')}
    c.restore()
   }
   let gr=c.createLinearGradient(0,570,0,810);gr.addColorStop(0,'#090c2000');gr.addColorStop(1,'#090c20f4');box(0,570,W,240,gr);
   const resume=book.resume;
   butt('library',310,697,235,61,'一笔点灯  '+book.puzzle.filter(Boolean).length+'/10',CREAM,INK,23);
   let dest=resume?'resume':book.scores[4]?'tier':'chapter:'+(book.scores.some(Boolean)?book.unlocked:0);
   butt(dest,720,697,455,66,resume?'续战  '+realms[resume.ch].name+' · 第 '+(resume.wave+1)+' 波':book.scores[4]?'夜袭  ·  五王连战':'前往  '+realms[book.scores.some(Boolean)?book.unlocked:0].name);
   butt('settings',1130,697,235,61,'偏好设置',CREAM,INK,23);
   text(book.nightBest?'夜袭最高分  '+book.nightBest:'通关得一星，不重试得两星，全程不掉心得三星。',720,774,19,CREAM,700,bodyFont,4)
 }else if(page==='library'){
   title('一 笔 点 灯',720,97,75,GOLD);
   text('一发点亮所有灯。圆灯随便碰，菱形金灯要先反弹。',720,179,25,CREAM);
   for(let i=0;i<10;i++){
    let x=246+(i%5)*237,y=i>4?534:315,yes=book.puzzle[i];
    let active=mouse.inside&&Math.abs(mouse.x-x)<104&&Math.abs(mouse.y-y)<99;
    c.save();c.translate(x,y-(active?6:0));swash(0,0,194,176,active?GOLD:INK);swash(0,0,180,163,yes?'#3f201d':'#122f48');
    if(yes)light(0,-23,79,'#ffcc3c92');
    pic('lamp',0,-21,74,94);if(yes)check(28,-47,1.05);
    text((i+1)+'  '+puzzles[i].name,0,51,24,yes?GOLD:CREAM);
    buttons.push({id:'puzzle:'+i,x,y,w:203,h:188});c.restore()
   }
   butt('leave',720,717,231,57,'回绘卷')
 }else if(page==='settings'){
   title('偏好设置',720,113,67,GOLD);
   for(let [i,key] of ['music','sound'].entries()){
    let y=254+i*98,level=Math.round(book[key]*10);
    text(i?'音 效':'音 乐',411,y,28);
    butt('set:'+key+':-0.1',541,y,59,47,'−',CREAM);
    for(let n=0;n<10;n++){
     box(607+30*n,y-11,26,22,n<level?GOLD:'#464758');
     buttons.push({id:'volume:'+key+':'+(n+1),x:620+30*n,y,w:30,h:48})
    }
    butt('set:'+key+':0.1',969,y,59,47,'＋',CREAM);
    text(level*10+'%',1072,y,23)
   }
   butt('mute',568,497,212,60,book.quiet?'已静音':'声音 开',CREAM);
   butt('motion',869,497,260,60,book.calm?'减震 开':'减震 关',CREAM);
   butt('setback',720,676,215,63,'返回');
   text('M  静音       F  全屏       Esc  暂停或返回',720,587,22,'#bdccd9')
 }else if(page==='startBuild')rollChoices(true);
 else if(page==='restart'||page==='replace'){
   title('重新出发？',720,255,71,GOLD);
   text('将替换正在挑战的波次。通关记录和灯谜进度会保留。',720,381,25);
   butt(page==='restart'?'backPause':'leave',570,528,219,61,'取消',CREAM);
   butt(page==='restart'?'yesRestart':'replaceOK',870,528,219,61,'重新出发')
 }
}

function sun(x,y,r){
 light(x,y,r*3.43,'#ff9c2fa6');oval(x,y,r,r,'#fc5416');
 ring(x,y,r,4,GOLD);oval(x,y-3,r*.83,r*.84,'#ffdb55');
 for(let i=0;i<12;i++){
  let a=i*TAU/12+clock*.5,d=r*1.34;
  star(x+d*Math.cos(a),y+d*Math.sin(a),r*.18,GOLD,a)
 }
}
function sunScene(){
 let g=game;buttons=[];
 if(g.phase==='solved'){
   const t=clamp(g.timer/1.65,0,1),u=ease(t);
   box(0,0,W,H,'rgba(19,13,56,'+.58*u+')');
   sun(1205-440*u,435-194*u-117*Math.sin(t*3.14),41+81*u);
   if(g.timer>1.23)box(0,0,W,H,'rgba(255,236,170,'+clamp((g.timer-1.23)/.7,0,1)+')')
 }else{
   swash(711,46,500,60,INK);
   title('最后一击  ·  送日归天',711,45,33,GOLD);
   butt('lampHint',1062,47,146,43,g.tip?'收起提示':'看提示',CREAM,INK,21);
   butt('skipEnd',1280,47,167,43,'直接看结局',CREAM,INK,20);
   ribbon(g.tip?'瞄准粉色准星，松手弹射':'一发串起三盏灯，反弹撞向太阳',760,GOLD)
 }
}
function announce(){
 if(herald<=0||paused)return;
 const z=game.zone,a=clamp(Math.min(herald*3.8,(1.36-herald)*4),0,1);
 c.save();c.globalAlpha=a;
 box(0,0,W,H,'#090c22a0');
 let x=book.calm?0:(1-ease(a))*615;
 c.translate(720-x,392);c.rotate(-.075);
 swash(0,0,1580,225,INK);swash(0,-3,1570,191,'#ab2821');
 for(let i=0;i<50;i++){
   let y=Math.sin(i*117)*92,w=38+Math.cos(i*1.7)*33,p=(i*241+clock*760)%1680-835;
   line(p-w,y,p+w,y,1+(i%4),'#ffc34d47')
 }
 pic(z.face,-280,0,381,0,.09);
 title(z.boss,159,-12,94,CREAM,8);
 text('第 '+numerals[game.ch]+' 境    ·    '+z.name,160,63,24,GOLD,800,bodyFont,5);
 c.restore()
}

function deckScreen(){
 title('夜袭  ·  五王连战',720,79,65,GOLD);
 text('每行选一招。连战五位首领，每胜一场回一颗心，落败从头再来。',720,154,22,CREAM);
 for(let j=0;j<5;j++){
  let y=235+86*j;
  for(let i=0;i<2;i++){
   const x=i?985:455,[key,name,desc]=moves[j][i],sel=key===deck[j],hot=mouse.inside&&Math.abs(mouse.x-x)<238&&Math.abs(mouse.y-y)<35;
   buttons.push({id:'deck:'+j+':'+i,x,y,w:480,h:70});
   swash(x,y,482,68,sel?GOLD:hot?CREAM:'#23243d');
   if(sel)check(x-206,y,1.04);
   title(name,x-122,y,34,hot||sel?INK:CREAM,0);
   text(desc,x+78,y,18,hot||sel?INK:'#d1d0dd',700)
  }
 }
 butt('leave',527,701,212,60,'回绘卷',CREAM);
 butt('rush',862,701,290,68,'开始夜袭')
}
