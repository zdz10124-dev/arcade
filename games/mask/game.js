'use strict';
const canvas=document.getElementById('game'), c=canvas.getContext('2d',{alpha:false}),pi=Math.PI,TAU=2*pi;
const q=new URLSearchParams(location.search), film=q.has('film'), test=film||q.has('qa'), key='mask.shell.3', seed=806541;
const min=Math.min,max=Math.max,clamp=a=>max(0,min(a,1)),ease=a=>1-(1-clamp(a))**3,lerp=(a,b,k)=>a+(b-a)*k;
let bg,boss,cards,ac,noise,silent=false,lastSound={},t=0,frame=0,events=[],pending=[],buttons=[],mx=-9,my=-9,paused=false,overlay='',frozen=false,history=null,playback=null,ri=0,archive=[],init=0,seeded=seed,saves={rank:0,stars:[0,0,0],times:0};
let gameNo=[0,0,0],g,screen,age,fx=[],hover=-1,ready=false,historyId=0,activeSeed=seed;
function read(k,d){try{return test?d:JSON.parse(localStorage.getItem(key+k))||d}catch{return d}}
function write(k,v){if(!test)try{localStorage.setItem(key+k,JSON.stringify(v))}catch{}}
function noisebuf(){
 let b=ac.createBuffer(1,ac.sampleRate*0.55|0,ac.sampleRate),v=b.getChannelData(0),s=871;
 for(let i=0;i<v.length;i++){s=Math.imul(16807,s)>>>0;v[i]=s/2147483648-1}return b
}
function initAudio(){if(!ac)try{ac=new AudioContext();noise=noisebuf()}catch{};if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})}
function tap(freq,end,dur,gain,at=0,mode='sine',q=1){
 if(!ac||silent)return;
 let now=ac.currentTime+at,env=ac.createGain(),n,flt;
 if(mode==='rustle'){n=ac.createBufferSource();n.buffer=noise;flt=ac.createBiquadFilter();flt.type='bandpass';flt.Q.value=q;n.connect(flt);flt.connect(env)}
 else{n=ac.createOscillator();n.type=mode;n.connect(env)}
 let f=(flt||n).frequency;f.setValueAtTime(freq,now);f.exponentialRampToValueAtTime(end,now+dur);
 env.gain.setValueAtTime(.0001,now);env.gain.linearRampToValueAtTime(gain,now+.004);env.gain.exponentialRampToValueAtTime(.0001,now+dur);env.connect(ac.destination);n.start(now);n.stop(now+dur+.005)
}
function sfx(k){
 if(!ac||silent)return;
 if(k==='card'||k==='deal'){
 for(let i=0;i<(k==='card'?1:3);i++){tap(1200,4800,.155,.22,.057*i,'rustle',1.3);tap(520,120,.08,.072,.057*i+.05,'triangle');tap(2550,1150,.047,.18,.057*i+.05,'rustle',1.9)}
 }else if(k==='bell'){for(let i=0;i<3;i++){tap(1140+i*135,1090+i*135,.31,.055,i*.075);tap(2720,2450,.057,.108,i*.075,'rustle',3)}}
 else if(k==='loss'){tap(204,63,.32,.175,0,'triangle');tap(440,103,.27,.2,.012,'rustle',1.6);tap(138,65,.25,.11,.16)}
 else if(k==='call'){tap(156,83,.22,.22);tap(1200,204,.15,.43,.01,'rustle');tap(454,115,.09,.15,0,'triangle')}
 else if(k==='hint'){tap(425,483,.045,.055);tap(2200,1700,.038,.046,0,'rustle')}
 else if(k==='win'){sfx('bell');tap(810,810,.24,.08,.14);tap(1620,1610,.45,.06,.25);tap(3860,1800,.35,.1,.13,'rustle',3)}
 else {tap(470,280,.078,.099,0,'triangle');tap(1120,790,.058,.12,0,'rustle',3)}
}
function rng(n){seeded=(Math.imul(1664525,seeded)+1013904223)>>>0;return Math.floor((seeded>>>8)*n/16777216)}
const names=['灯下初会','潮来翻面','天亮之前'],limits=[9,12,15],nums=['','一','二','三'],values=['','蟹','鱼','贝'];
function goto(s){age=0;screen=s;hover=-1}
function reset(id,runSeed=seed){paused=false;overlay='';frozen=false;g={level:id,target:limits[id],me:0,him:0,deal:0,turn:0,wins:0,lies:0,badge:0};seeded=activeSeed=runSeed;fx=[];deal()}
function deal(){
 let d=[1,1,2,2,3,3];for(let i=5;i>0;i--){let j=rng(i+1);[d[i],d[j]]=[d[j],d[i]]}
 if(!g.level&&!g.deal)d=[1,3,3,1,2,2];
 g.deal++;g.hand=d.slice(0,3).sort();g.op=d.slice(3);g.out=[];g.rule=g.level===2?rng(2):g.level;
 g.revealed=false;g.opener=g.deal%2===1;g.caught=false;g.turnIn=0;
 turn()
}
function first(){return !g.level&&g.deal===1}
function turn(){
 g.turnIn++;g.turn++;g.chosen=-1;g.actor=g.opener;g.opener=!g.opener;
 g.actual=0;g.claim=0;g.good=false;g.result='';g.doubt=false;g.possible=0;
 if(g.actor){
 let actual=g.op.splice(rng(g.op.length),1)[0],bait=first()&&g.turnIn===1;
 let alt=[1,2,3].filter(a=>a!==actual);
 let fake=bait||rng(100)<(actual===3?31:61);
 g.actual=actual;g.claim=bait?3:fake?alt[rng(2)]:actual;
 g.face=(fake!==!!g.rule)?1:2;
 goto('judge')
 }else{g.face=g.caught?5:0;goto('pick')}
 sfx(g.turnIn===1?'deal':'card')
}
function count(a,n){return a.filter(x=>x===n).length}
function impossible(n,hand){return count(hand,n)+count(g.out,n)>=2}
function pick(i){
 if(i<0||!g.hand[i])return;
 g.chosen=i;sfx('card');goto('say')
}
function announce(n){
 g.claim=n;g.actual=g.hand.splice(g.chosen,1)[0];
 const sure=impossible(n,g.op),only=[1,2,3].filter(k=>!impossible(k,g.op)).length===1;
 g.doubt=sure||(!only&&rng(100)<([0,11,23,38][n]+(g.caught?36:0)+g.level*3));
 g.possible=sure?1:only?2:0;
 sfx('call');goto('wait')
}
function resolve(){
 let fake=g.claim!==g.actual;
 g.good=(g.doubt===fake)===g.actor;
 g.result=g.good?(g.actor?fake?'抓到了！':'信对了！':fake?'瞒过去了！':'他猜错了！'):(g.actor?fake?'上当了…':'冤枉他了…':fake?'被抓到了…':'被看穿了…');
 if(g.actor){g.revealed=true;if(g.good&&fake)g.wins++}
 else{g.caught=fake;if(g.good&&fake)g.lies++}
 if(g.good)g.me+=g.claim;else g.him+=g.claim;
 g.face=g.good?4:3;
 goto('reveal');sfx('card')
}
function advance(){
 if(max(g.me,g.him)>=g.target){
 let v=g.me>=g.target;
 g.badge=v?1+Number(g.him<=g.target*.6)+Number(g.wins>=1&&g.lies>=1):0;
 goto(v?'clear':'lose');sfx(v?'win':'loss');
 if(v){burst(820,300,42);
 if(!playback&&!film){saves.rank=max(saves.rank,min(2,g.level+1));saves.stars[g.level]=max(g.badge,saves.stars[g.level]);if(g.level===2)saves.times++;write('save',saves)}}
 finishTape();return
 }
 g.out.push(g.actual);
 if(g.out.length===6)deal();else turn()
}
function burst(x,y,n){
 for(let i=0;i<n;i++){let a=(i+.45)*2.4;
 fx.push({x,y,u:Math.cos(a)*(3+i%10),v:-6+Math.sin(a)*(4+i%11),life:66+i%17,k:i})}
}
function saveTape(){if(playback||!g||screen==='title'||screen==='select'||!events.length||test)return;
 let tape={version:3,seed:activeSeed,id:g.level,length:frame-init+1,events:events.slice(),final:[g.me,g.him],done:screen==='clear'||screen==='lose'};
 history=tape;write('last',tape)}
function finishTape(){saveTape();if(history&&!playback&&!test){archive.push(history);archive=archive.slice(-16);write('archive',archive)}}
function start(id){if(!playback&&screen!=='clear'&&screen!=='lose')saveTape();playback=null;init=frame;events=[];let n=gameNo[id]++;reset(id,(seed+id*417+n*46393)>>>0);}
function replay(){if(!history)return;playback=history;ri=0;init=frame;reset(playback.id,playback.seed)}
function home(){if(!playback&&screen!=='clear'&&screen!=='lose')saveTape();playback=null;g=null;paused=false;overlay='';fx=[];goto('title')}
function pause(){if(!g||screen==='clear'||screen==='lose')return;paused=!paused;overlay='';sfx('button')}
function help(){overlay=overlay?'':'rules';sfx('card')}
function mute(){silent=!silent;window.FestivalMusic?.setMuted(silent);if(!silent)sfx('button');write('quiet',silent)}
function act(a){
 if(a==='mute'){mute();return}
 if(a==='resume'){pause();return}
 if(a==='rules'){help();return}
 if(a==='home'){sfx('button');home();return}
 if(a==='again'){start(g.level);return}
 if(a==='retry'){start(g.level);return}
 if(a==='watch'){replay();return}
 if(a==='stage'){goto('select');sfx('card');return}
 if(a==='back'){home();return}
 if(a==='begin'){start(0);return}
 if(a==='next'){start(g.level+1);return}
 if(a?.startsWith('level')){start(+a.at(-1));return}
 if(a?.startsWith('hand')){pick(+a.at(-1));return}
 if(a?.startsWith('claim')){announce(+a.at(-1));return}
 if(a==='undo'){g.chosen=-1;goto('pick');sfx('card');return}
 if(a==='trust'||a==='catch'){g.doubt=a==='catch';goto('wait');sfx(g.doubt?'call':'card');return}
 if(a==='more'){advance();return}
}
function keyact(k){
 let enter=k==='Space'||k==='Enter',esc=k==='Escape',d=+k.replace(/^(Digit|Numpad)/,'');
 if(k==='KeyM')return 'mute';
 if(overlay)return esc||enter||k==='KeyH'?'rules':'';
 if(k==='KeyH'&&!paused)return 'rules';
 if(paused)return k==='KeyR'?'retry':k==='KeyQ'?'home':esc||enter||k==='KeyP'?'resume':'';
 if(screen==='title')return enter?'begin':k==='KeyS'?'stage':k==='KeyV'&&history?'watch':'';
 if(screen==='select')return esc?'home':d&&d<=saves.rank+1?'level'+(d-1):'';
 if(screen==='clear'||screen==='lose')return age<30?'':enter?(screen==='lose'?'again':g.level<2?'next':'home'):k==='KeyR'?'again':esc?'home':'';
 if(k==='KeyP'||esc)return esc&&screen==='say'?'undo':'resume';
 
 if(screen==='judge'&&age>=14)return k==='KeyA'||k==='ArrowLeft'?'trust':k==='KeyD'||k==='ArrowRight'?'catch':'';
 if(screen==='reveal'&&age>=28&&enter)return 'more';
 if(screen==='say')return d>0&&d<=3?'claim'+d:k==='Backspace'?'undo':'';
 if(screen==='pick'&&age>8&&d>0&&d<=g.hand.length)return 'hand'+(d-1);
 return ''
}
function which(x,y){return buttons.slice().reverse().find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)?.id||''}
function input(e){
 let [kind,a,b]=e;
 if(kind==='move'||kind==='press'){mx=a;my=b}
 if(kind==='move')return;
 let id=kind==='press'?which(mx,my):kind==='down'?keyact(a):'';
 if(!id)return;
 if(kind==='press'&&['trust','catch'].includes(id)&&screen!=='judge')return;
 if(id.startsWith('claim')&&screen!=='say')return;
 if(id.startsWith('hand')&&!['pick','say'].includes(screen))return;
 if(id==='more'&&screen!=='reveal')return;
 if(playback){if(id==='mute')mute();else home();return}
 if(g&&!paused&&!overlay&&!['mute','resume','rules','retry','home','again','next','watch','stage'].includes(id)&&!test)events.push([frame-init,id]);
 act(id)
}
function tick(actions){
 frame++;
 if(playback){
 let k=frame-init;
 while(ri<playback.events.length&&playback.events[ri][0]<=k){act(playback.events[ri++][1])}
 if(k>=playback.length+140){home();return}
 }
 for(const a of actions)input(a);
 if(overlay||paused){if(g&&!playback)init++;return;}
 age++;t++;
 if(screen==='wait'&&age===35)resolve();
 if(screen==='reveal'&&age===13){sfx(g.good?'bell':'loss');if(g.good)burst(808,570,15)}
 fx.forEach(f=>{f.x+=f.u;f.y+=f.v;f.v+=.41;f.life--});fx=fx.filter(f=>f.life>0);
 if(frame%300===0&&g&&!playback&&!['clear','lose'].includes(screen))saveTape();
}
const cream='#ffefc2',paper='#ffe1a0',amber='#ffb936',scarlet='#cc4427',black='#221c1e',navy='#142b3e',jade='#39af94',mint='#91ecd2',font='"Microsoft Yahei","PingFang SC",sans-serif',kai='KaiTi,STKaiti,"Microsoft Yahei",sans-serif',brush='STXingkai,STKaiti,KaiTi,serif';
function box(x,y,w,h,r,fill,stroke='',sw=2){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=sw;c.strokeStyle=stroke;c.stroke()}}
function circle(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function txt(s,x,y,size,color=cream,f=font,a='center',weight=700,outline=0,ow=black){
 c.font=weight+' '+size+'px '+f;c.textAlign=a;c.textBaseline='middle';c.lineJoin='round';if(outline){c.strokeStyle=ow;c.lineWidth=outline;c.strokeText(s,x,y+1)}
 c.fillStyle=color;c.fillText(s,x,y+1)}
function stroke(x,y,x1,y1,col,width=2){c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineWidth=width;c.strokeStyle=col;c.stroke()}
function pos(x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
function done(){c.restore()}
function area(id,x,y,w,h){if(id)buttons.push({id,x,y,w,h})}
function hot(x,y,w,h){return !playback&&mx>=x&&mx<x+w&&my>=y&&my<y+h}
function btn(id,x,y,w,h,label,mode='orange',size=30){
 area(id,x,y,w,h);let hi=!!id&&hot(x,y,w,h);
 let [col,ink,border]=({orange:[amber,black,cream],red:[scarlet,cream,'#ff9462'],blue:[navy,cream,'#c9c197'],pale:[paper,black,cream],dark:['#162932eb',cream,'#ad975c'],mint:[mint,black,cream]})[mode];
 y-=hi?5:0;box(x,y+6,w,h,12,'#111b1ce8',black,5);box(x,y,w,h,12,col,black,6);
 box(x+4,y+4,w-8,h-8,9,hi?'#ffffff28':'#ffffff00',hi?'white':border,hi?4:2);
 for(let a of [x+14,x+w-14]){circle(a,y+h/2,3,border)}
 txt(label,x+w/2,y+h/2-1,size,ink,kai)
}
const sprites=[[5,5,496,497],[524,6,484,496],[1040,5,488,497],[5,522,495,489],[512,523,501,488],[1038,522,492,489]];
function actor(x,y,size,id=0,tilt=0){
 let [a,b,w,h]=sprites[id];let bob=Math.sin(t/35)*3;
 pos(x,y,tilt+Math.sin(t/69)*.013);c.drawImage(boss,a,b,w,h,-size/2,-size+bob,size,size-bob);done()
}
function shad(x,y,w,h,alp=.4){c.fillStyle='rgba(0,10,12,'+alp+')';c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()}
function card(x,y,num,w=144,r=0,lit=false,s=1){
 let h=w*1.47,a=num===2||num===0?1:0,b=num===3||num===0?1:0;
 pos(x,y,r);c.scale(max(.01,s),1);
 box(-w/2+3,-h/2+9,w,h,w*.08,'#06141599');
 box(-w/2,-h/2,w,h,w*.08,num?'#f4dfb1':'#112234',lit?'#ffbf2e':black,lit?9:4);
 c.save();c.beginPath();c.roundRect(-w/2+2,-h/2+2,w-4,h-4,w*.068);c.clip();c.drawImage(cards,a*512+7,b*768+9,496,749,-w/2,-h/2,w,h);done();
 if(num){let col=[0,'#be2d18','#0d3459','#964e03'][num];
 for(let i=0;i<2;i++){
 let x1=-w*.355,y1=-h*.375;
 circle(x1,y1,w*.137,'#ffefc9');txt(''+num,x1,y1,w*.31,col,'Georgia', 'center',700,1,col);c.rotate(pi)
 }
 }done()
}
function glow(x,y,r,col){let z=c.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,col);z.addColorStop(1,'#f19a1000');c.fillStyle=z;c.fillRect(x-r,y-r,r*2,r*2)}
function wall(){
 c.drawImage(bg,0,0,1600,900);
 c.globalCompositeOperation='screen';
 for(let x of [291,1325]){glow(x,112,215+13*Math.sin(t/29+x),'#ff902951')}
 for(let i=0;i<43;i++){let y=430-(i*177+t*(.24+.004*i))%450;circle((i*193.65+Math.sin(t/65+i)*20)%1600,y,(i%3+1)*.85,'#ffd06c98')}
 c.globalCompositeOperation='source-over'
}
function rail(){box(-2,387,1604,36,0,'#602612',black,4);box(0,390,1600,8,0,'#de7422');box(0,403,1600,6,0,'#9a4118');
 for(let i=0;i<16;i++)circle(40+102*i,405,4,'#ed9d40')}
function shell(x,y,size,col=amber){
 pos(x,y);c.scale(size/48,size/48);for(let i=-3;i<=3;i++){pos(0,10,i*.29);box(-6,-29+Math.abs(i)*1.9,12,30-Math.abs(i)*1.9,6,col,'#65361a',1.7);done()}
 box(-9,9,18,6,3,col,'#753413');done()
}
function common(){
 btn('rules',1340,21,68,55,'？','dark',31);btn('mute',1422,21,68,55,silent?'静':'声','dark',26);
 if(g&&!['lose','clear'].includes(screen))btn('resume',1504,21,68,55,'Ⅱ','dark',24);
 if(screen==='select')btn('home',42,28,135,58,'‹ 返回','dark',26)
}
function title(){
 let e=ease((age+1)/36),j=(age%380);
 shad(1114,673,380,74,.5);actor(1142,675+(1-e)*330,635,j<154?0:j<225?1:j<308?3:5,Math.sin(t*.019)*.036);
 c.fillStyle='#231c1fd9';c.fillRect(0,0,708,395);
 for(let i=0;i<3;i++) {let x=128+217*i;c.fillStyle=i%2?'#113043':'#183b50';box(x-105,-80,210,491+Math.sin(t/45+i)*5,7,c.fillStyle,black,4);stroke(x-95,392,x+95,392,'#ac793e',3);stroke(x-95,398,x+95,398,'#ac793e',2)}
 txt('海　月　茶　屋',346,64,28,amber,kai);
 pos(350,182,-.06);for(let i=0;i<4;i++){let s='狸老板的'[i];txt(s,(i-1.5)*132,6+Math.sin(t/27+i)*3,143,scarlet,brush,'center',700,12,black);txt(s,(i-1.5)*132,Math.sin(t/27+i)*3,143,cream,brush)}
 txt('牌 局',5,151,182,scarlet,brush,'center',700,16,black);txt('牌 局',0,143,182,amber,brush);done();
 txt('看他出牌，听他瞎掰。',355,486,38,cream,kai,'center',700,5,'#112a28');
 btn('begin',126,552,468,94,'入 座  ›','orange',51);
 btn('stage',126,676,224,72,'选 桌','blue',34);btn('rules',370,676,224,72,'玩 法','blue',34);
 if(history)btn('watch',213,777,294,55,'上局回放  V','dark',26);
 else txt('回车入座　·　鼠标选牌',362,810,24,'#d6c696');
 for(let i=0;i<4;i++)card(844+i*174,790+(i%3===0?23:-12)+7*Math.sin(t/31+i),[1,2,3,0][i],190,(i-1.5)*.21);
 common()
}
function score(x,label,n,isMe){
 let width=310;
 box(x,53,width,198,10,'#0c2131ec',black,5);box(x+6,59,width-12,186,8,'#0000','#d3a064',2);
 txt(label,x+155,94,34,isMe?mint:paper,kai);stroke(x+25,123,x+285,123,'#997140');
 shell(x+81,170,62);txt(n,x+166,172,64,cream,'Georgia');
 txt('/ '+g.target,x+249,185,29,'#e0bc81');
 for(let i=0;i<g.target;i++){let a=262/g.target;box(x+24+i*a,216,a-4,11,4,i<n?(isMe?mint:amber):'#455364')}
}
function bubble(msg,small){
 let x=1020,y=127,w=514,h=169;
 box(x+3,y+7,w,h,27,'#160e0bc7');box(x,y,w,h,26,cream,black,6);
 c.beginPath();c.moveTo(x+4,209);c.lineTo(x-33,241);c.lineTo(x+4,240);c.fillStyle=cream;c.fill();stroke(x-34,241,x+2,209,black,5);stroke(x-34,241,x+2,240,black,5);
 txt(msg,x+w/2,y+58,msg.length>10?37:48,'#3c1c18',kai);
 txt(small,x+w/2,y+123,28,'#984223',kai)
}
function table(){
 let a=g.actor,rev=screen==='reveal',waiting=screen==='wait',face=rev&&age<11?0:g.face;
 if(screen==='judge'&&age<19)face=0;
 if(screen==='judge'&&age%180>144)face=0;
 let impact=rev?Math.sin(age*.87)*max(0,1-age/27)*9:0;
 actor(787+impact,409,400+(rev&&age<25?22*Math.sin(pi*age/25):0),face,waiting?-.045:0);
 rail();
 let masked=rev&&age<22;score(34,'你',g.me-(masked&&g.good?g.claim:0),true);
 box(364,59,194,171,12,'#4b2419eb','#d1995a',3);txt('狸老板',461,103,33,cream,kai);
 shell(405,168,47);txt(g.him-(masked&&!g.good?g.claim:0),462,165,54,paper,'Georgia');txt('/'+g.target,522,179,24,cream);
 box(42,277,462,76,9,'#141c27ec','#e19b50',3);txt('第'+nums[g.level+1]+'桌 · '+names[g.level]+'   先得 '+g.target+' 贝',273,315,27,cream,kai);
 let learned=g.level<2&&(g.revealed||g.deal>1);
 let faceTxt=face===1?'眼神躲闪，冒汗了。':face===2?'他摸了摸耳朵。':'……';
 if(rev&&age>=11)bubble(g.good?['嘶……','哎哟，亏了！','你这小子！'][g.turn%3]:['承让，承让！','嘿嘿！','这贝我收了。'][g.turn%3],a?(g.doubt?'你抓了他的谎':'你信了他'):(g.doubt?'他猜你在撒谎':'他信了你'));
 else if(waiting&&!a)bubble(g.doubt?'少唬我！':'成，我信。','你报了「'+g.claim+'」');
 else if(a)bubble('我出「'+g.claim+'」！',faceTxt);
 else bubble(screen==='say'?'报个数吧。':'轮到你了。',g.caught?'刚被你骗过，他正起疑。':'他正等着看你出牌。');
 // The wooden strip holds a public record of discarded cards.
 box(33,444,592,69,13,'#05292ad9','#397367');
 txt('已出',90,479,26,paper,kai);for(let i=0;i<6;i++){let v=g.out[i];box(146+i*79,453,60,51,6,v?cream:'#174944');txt(v||'·',176+i*79,479,32,v?[0,scarlet,navy,'#94520c'][v]:'#83a89c','Georgia')}
 txt('手牌   /   每种数字只有两张',315,555,27,'#e5d9ab',kai);
 if(!g.hand.length)txt('手牌已出完',316,714,35,'#99b4a0',kai);
 let stride=185,spread=g.hand.length;for(let i=0;i<spread;i++){
 let x=324+(i-(spread-1)/2)*stride,sel=g.chosen===i&&!a&&screen==='say',can=screen==='pick'||screen==='say';
 let hi=can&&hot(x-86,595,172,276),y=724-(sel?33:hi?15:0)+65*(1-ease((age-3*i)/17))*(g.turnIn===1&&screen==='judge');
 card(x,y,g.hand[i],157,(i-(spread-1)/2)*.038,sel||hi);
 if(can){if(age>=9||screen==='say')area('hand'+i,x-86,594,172,273);txt('['+(i+1)+']',x,864,23,hi?amber:cream)}
 }
 let X=798,Y=648;
 box(668,491,260,316,23,'#142a27b0','#ada76a',3);
 if(!a&&!waiting&&!rev){
 if(screen==='say')card(X,Y,g.hand[g.chosen],177,-.035);
 else {txt('选一张',X,Y-24,34,cream,kai);txt('扣在这里',X,Y+26,30,'#e2c08b',kai)}
 }else{
 let k=rev?clamp(age/22):0,u=ease((age+1)/18);
 let flight=!rev&&!(waiting&&a),w=flight?lerp(87,181,u):181;
 let y0=a?374:705;
 card(flight?lerp(a?799:330,X,u):X,flight?lerp(y0,Y,u):Y,k>=.5?g.actual:0,w,flight?(1-u)*.35:-.03,false,Math.abs(Math.cos(pi*k)));
 }
 if(g.claim)txt((a?'他':'你')+'报了 '+g.claim,X,854,31,amber,kai)
 else txt(screen==='say'?'已选 '+g.hand[g.chosen]:'先选牌，再报数',X,854,25,paper,kai);
 let rx=1262;
 if(rev&&age>=11){
 let win=g.good;
 txt(g.result,rx,508,60,win?amber:cream,kai,'center',700,7,black);txt((a?'他':'你')+'报 '+g.claim+'，底牌是 '+g.actual,rx,590,34,cream);
 txt((win?'你':'狸老板')+'  +'+g.claim+' 贝',rx,654,43,win?mint:'#ffa56b',kai);
 let tip= a ? ((g.face===3||g.face===4)?((g.actual!==g.claim)!==!!g.rule?'冒汗':'摸耳')+' · 这回说'+(g.actual===g.claim?'真':'假')+'话':'') : g.possible===1?'他数过牌，你手里不可能有 '+g.claim:g.possible===2?'你只剩一种牌，他算得出。':g.actual===g.claim?'说实话也能赢。':'下一手他会更警觉。';
 txt(tip,rx,716,26,paper,kai);
 let end=max(g.me,g.him)>=g.target;
 btn(age>=28?'more':'',1049,765,426,79,end?'收 桌  ›':g.turnIn===6?'重新发牌  ›':'下一手  ›','orange',38)
 }else if(waiting||rev){txt('开 牌',rx,600,75,cream,brush);txt('这一手值 '+g.claim+' 贝',rx,703,31,amber)}
 else if(a){
 txt('他在说真话吗？',rx,509,46,cream,kai);
 let firstTurn=first()&&g.turnIn===1;
 txt(firstTurn?'两张 3 都在你手里！':impossible(g.claim,g.hand)?'数数手牌和已出的牌。':g.level===2?'每次发牌，他都可能换个习惯。':learned?g.rule?'摸耳是假话，冒汗是真话。':'冒汗是假话，摸耳是真话。':g.level?'这桌他的习惯反过来了。':'盯着他的表情。',rx,581,31,amber,kai);
 txt('猜对你拿 '+g.claim+' 贝，猜错他拿。',rx,635,29,cream,kai);
 btn(age>=14?'trust':'',989,696,255,97,'信  他','blue',40);
 btn(age>=14?'catch':'',1275,696,259,97,'抓  谎','red',40);
 txt('[ A ]',1115,844,24,paper);txt(firstTurn?'↑ 点这里  [ D ]':'[ D ]',1405,844,25,firstTurn?amber:paper);
 }else if(screen==='pick'){
 txt('选一张手牌',rx,516,50,cream,kai);
 txt('报几，这一手就值几枚贝。',rx,601,30,paper,kai);
 txt('让他猜错，贝就归你。',rx,655,32,cream,kai);
 txt('←  点左边的牌',rx+5*Math.sin(t*.08),757,38,amber,kai)
 }else{
 txt('你要报几？',rx,511,49,cream,kai);
 txt('报 '+g.hand[g.chosen]+' 是真话，报别的就是唬他。',rx,582,30,paper,kai);
 txt('他猜错你拿，猜对他拿。',rx,630,28,cream,kai);
 for(let i=1;i<=3;i++){btn('claim'+i,976+(i-1)*197,683,174,86,'报 '+i,i===g.hand[g.chosen]?'orange':'red',39);txt(g.hand[g.chosen]===i?'实话':'唬他',1063+(i-1)*197,811,26,cream,kai)}
 txt('点手牌可以换一张',rx,863,23,'#b5d1bd',kai)
 }
 common()

 if(rev&&age>=11&&age<54){
 for(let i=0;i<g.claim;i++){let p=clamp((age-11-6*i)/29);
 if(p>0&&p<1){let x=lerp(843,g.good?115:405,p),y=lerp(546,170,p)-169*Math.sin(pi*p);
 glow(x,y,75,'#ffde7977');shell(x,y,60+25*Math.sin(p*pi),i%2?cream:amber)}}
 }
}
function end(){
 let win=screen==='clear',final=win&&g.level===2;
 if(final){c.fillStyle='#ff9b2d55';c.fillRect(0,0,1600,425);glow(850,70,350,'#ffce73d8')}
 let b=ease(age/34);
 actor(810,414+(1-b)*180,398,win?(age%320<65?4:2):3);rail();
 shad(800,868,590,48);
 for(let i=0;i<18;i++)shell(106+(i%3)*43+(i>8?1190:0),800-32*Math.floor((i%9)/3)-22*Math.sin(t*.04+i),61,i%2?amber:paper)
 txt(final?'天亮了，茶钱算我的！':win?'这桌归你了！':'再坐一会儿？',800,495,71,win?amber:cream,brush,'center',700,8,black);
 txt('你  '+g.me+' 贝     :     '+g.him+' 贝  狸老板',800,591,41,cream,kai);
 txt(win?'抓谎 '+g.wins+' 次　·　骗过老板 '+g.lies+' 次　·　评印 '+g.badge+' / 3':g.level===0?'先数牌，再看他有没有冒汗。':g.level===1?'这桌摸耳是假，冒汗是真。':'换一副牌，先摸清他的习惯。',800,659,30,mint,kai);
 if(age>=30){
 btn(win&&!final?'next':win?'home':'again',594,715,412,88,win&&!final?'去下一桌  ›':win?'打 烊':'再来一桌  ›','orange',41);
 if(win)btn('again',337,723,222,72,'再比一次','blue',30);
 if(!win||!final)btn('home',1041,723,222,72,'回门口','blue',30);
 if(final)btn('stage',1041,723,222,72,'选 桌','blue',30)
 }
 if(win)txt('胜出一印　·　对手不超六成再一印　·　抓谎和唬人都成功再一印',800,855,22,paper,kai)
}
function select(){
 c.fillStyle='#13202db0';c.fillRect(0,0,1600,900);txt('今晚坐哪桌？',800,133,84,cream,brush,'center',700,7,black);
 for(let i=0;i<3;i++){
 let on=i<=saves.rank,x=303+i*497;
 box(x-213,241,426,502,19,'#102b31f0',on?amber:'#697374',4);
 txt(names[i],x,312,49,on?cream:'#bcb49c',kai);
 card(x,476,on?i+1:0,143,Math.sin(t*.029+i)*.08);
 txt('先得 '+limits[i]+' 贝　·　'+['认表情','反着看','见招拆招'][i],x,640,27,paper,kai);
 txt(on?saves.stars[i]?'印　'+'★'.repeat(saves.stars[i]):'未获印':'上一桌获胜后开放',x,698,25,amber);
 if(on)btn('level'+i,x-137,775,274,65,'坐下  ['+(i+1)+']','orange')
 } common()
}
function panel(){
 buttons=[];c.fillStyle='#08161ccf';c.fillRect(0,0,1600,900);
 if(overlay){
 box(247,65,1106,775,28,cream,black,8);box(266,84,1068,735,18,'#0000','#a65a29',3);
 txt('茶 屋 规 矩',800,162,65,'#9e371c',brush);
 let lines=[
 ['牌','1、2、3 各两张，每人三张。打完六张重新发。'],
 ['报','轮流出一张暗牌，报 1、2 或 3，真假自选。'],
 ['猜','对方猜对就拿走报的贝数，猜错归出牌的人。'],
 ['抓','我和已出的牌凑够两张，他就不可能有这张。'],
 ['看','记住他冒汗和摸耳时说的话。换桌后要留神。']
 ];for(let i=0;i<lines.length;i++){let y=259+i*81;circle(347,y,27,scarlet);txt(lines[i][0],347,y,36,cream,kai);txt(lines[i][1],403,y,33,black,kai,'left')}
 txt('A 信他　 D 抓谎　 1 – 3 选牌或报数　 回车继续　 P 暂停',800,665,25,'#7f472d');
 btn('rules',614,718,372,72,'记住了','orange',38)
 }else{
 box(465,136,670,635,30,navy,paper,5);txt('歇口气',800,235,68,cream,brush);
 btn('resume',590,319,420,81,'继 续  ›','orange',41);
 btn('retry',590,438,420,76,'本桌重来','red',34);
 btn('rules',590,548,420,76,'规 矩','blue',33);
 btn('home',590,656,420,64,'回门口','dark',29)
 }
}
function draw(){
 buttons=[];wall();
 if(screen==='title')title();
 else if(screen==='select')select();
 else if(screen==='clear'||screen==='lose')end();
 else table();
 for(let f of fx){c.globalAlpha=clamp(f.life/21);pos(f.x,f.y,(67-f.life)*.13);box(-6,-11,12,22,3,[amber,cream,scarlet,mint][f.k%4]);done()}
 c.globalAlpha=1;
 if(playback){buttons=[];btn('home',530,17,529,48,'正在回放　·　点此退出','dark',24)}
 if(paused||overlay)panel();
 if(!film){
 let h=which(mx,my);canvas.style.cursor=h?'pointer':'default';if(h&&h!==hover&&hover!==-1)sfx('hint');hover=h
 }
}
function state(){return {frame,screen,age,paused,overlay,silent,playingTape:!!playback,...(g?{level:g.level+1,me:g.me,him:g.him,target:g.target,deal:g.deal,turn:g.turn,actor:g.actor?'boss':'player',hand:[...g.hand],selected:g.chosen+1,discard:[...g.out],claim:g.claim,face:screen==='judge'?['','sweat','ear'][g.face]:g.face,real:(screen==='reveal'&&age>=11)||!g.actor?g.actual:null,result:screen==='reveal'?g.result:null,lies:g.lies,wins:g.wins}:{}),buttons:buttons.map(b=>[b.id,b.x+b.w/2,b.y+b.h/2])}}
function step(actions=[]){tick(actions);draw()}
function image(src){return new Promise((ok,err)=>{let a=new Image;a.onload=()=>ok(a);a.onerror=err;a.src=src+'.webp'})}
function posXY(e){let r=canvas.getBoundingClientRect();return [Math.round(1600*(e.clientX-r.left)/r.width),Math.round(900*(e.clientY-r.top)/r.height)]}
function listen(){
 window.addEventListener('keydown',e=>{if(e.metaKey||e.altKey||e.ctrlKey)return;
 if(/^(Key[ADHMPRQSV]|Escape|Backspace|Digit[123]|ArrowLeft|ArrowRight|Space|Numpad[123]|Enter)$/.test(e.code)){e.preventDefault();if(!e.repeat){initAudio();pending.push(['down',e.code])}}});
 canvas.addEventListener('pointermove',e=>{pending.push(['move',...posXY(e)])});
 canvas.addEventListener('pointerleave',()=>pending.push(['move',-50,-50]));
 canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button)return;e.preventDefault();canvas.focus();initAudio();pending.push(['press',...posXY(e)])});
 window.addEventListener('pagehide',saveTape);
 window.addEventListener('blur',()=>{if(!g||overlay||playback||paused||['clear','lose'].includes(screen))return;pause();saveTape()})
}
let last=0,acc=0;
function loop(now){
 acc+=min(100,now-(last||now));last=now;
 while(acc>=1000/60){tick(pending);pending=[];acc-=1000/60}
 draw();requestAnimationFrame(loop)
}
async function boot(){
 [bg,boss,cards]=await Promise.all(['bg','boss','cards'].map(image));
 if(!film){saves=read('save',saves);history=read('last',null);archive=read('archive',[]);silent=read('quiet',false);window.FestivalMusic?.bindMuted(()=>silent)}
 else initAudio();
 goto('title');draw();ready=true;
 if(film||q.has('qa'))window.showcase={step,state,demo:window.MASK_DEMO};
 if(!film){listen();requestAnimationFrame(loop)}
}
boot();
