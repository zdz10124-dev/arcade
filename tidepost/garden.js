'use strict';
// The collection comes to life in a little tide pool.
let shoal=[],crumbs=[],heart=[],submerged=false,reveal=0,pan=0,originPage='';
const gardens=['garden','ruin','winter'],gardenNames=['玻璃花房','末班列车','圣诞树下'],gardenNeeds=[1,8,16],
 hulls=['boat','navy','flora','sled'],shipNames=['橘灯号','观星号','山茶号','雪橇号'],shipNeeds=[0,6,18,32];
function dock(){
 panel('dock',`${closeX()}<div class="from">船坞　 /　星章 ${sum(book.marks)} 枚</div><h2>挑一艘喜欢的船</h2>
 <div class="hulls">${hulls.map((k,i)=>btn('hull:'+i,`${img(k)}<b>${shipNames[i]}</b><small>${book.ship===i?'正在驾驶':sum(book.marks)>=shipNeeds[i]?'换这艘':shipNeeds[i]+' 星章解锁'}</small>`,(book.ship===i?'active ':'')+(sum(book.marks)<shipNeeds[i]?'unavailable':''))).join('')}</div>
 <small>星章来自每站的额外挑战，换船不消耗星章。</small>`,'dock')
}
function switchHull(i){
 if(sum(book.marks)<shipNeeds[i])return toast('再收集 '+(shipNeeds[i]-sum(book.marks))+' 枚星章就能解锁');
 book.ship=i;audio.fx('unlock');save();dock()
}
function garden(){
 if(!sum(book.photos)){toast('先在航线上拍一张照片，唤醒瓶中海。');return}
 originPage=page;scene('garden','');crumbs=[];heart=[];pan=0;
 submerged=false;shoal=[];
 const ids=book.photos.map((q,i)=>q?i:-1).filter(i=>i>=0);
 for(let j=0;j<Math.max(6,ids.length);j++){
  const id=ids[j%ids.length],dir=pick([-1,1]);
  shoal.push({id,x:rand(130,1300),y:rand(160,640),vx:dir*rand(35,83),vy:rand(-12,12),flip:dir,
   depth:rand(.72,1.15),t:rand(0,20),fed:0,home:rand(168,630)})
 }
 openGarden(book.pool);
}
function openGarden(i){
 const have=book.photos.filter(Boolean).length;
 if(have<gardenNeeds[i])return toast('再记录 '+(gardenNeeds[i]-have)+' 种生物，就能去'+gardenNames[i]);
 book.pool=i;audio.music([0,1,3][i]);save();
 ui.innerHTML=`<header>${btn('dry','‹　返回','back')}<div class="lagoon">${gardenNames.map((l,k)=>btn('garden:'+k,l+(have<gardenNeeds[k]?'　'+gardenNeeds[k]+' 种':''),k===i?'active':'')).join('')}</div>${btn('hide','隐藏界面','back')}</header>
 <div class="gardenFoot">瓶 中 海　 /　${have} 种来客　　　点击水中投喂　 ·　 指向小鱼查看名字　 ·　 空格隐藏界面</div>`;
 ui.classList.toggle('hidden',submerged);
 reveal=0
}
function surfaceGarden(){
 submerged=!submerged;ui.classList.toggle('hidden',submerged);
 if(submerged)toast('空格或 Esc 可重新显示界面',1800)
}
function dry(){
 if(originPage==='title')title();else chart(selected,2)
}
function gardenTap(x,y){
 audio.fx('splash');
 for(let i=0;i<8;i++)crumbs.push({x:clamp(x+rand(-45,45),18,1422),y:clamp(y+rand(-34,24),20,720),life:rand(4.5,6),vel:rand(12,25),p:rand(0,7)});
 crumbs=crumbs.slice(-28)
}
let mouseHere=[-100,-100];
function drawPool(t,dt){
 const z=book.pool;reveal=Math.min(1,reveal+dt*2);pan+=dt;
 stamp(gardens[z],720+sin(t*.25)*6,405,W+14,H+9);
 if(z===2)halo(1150,310,206,'255,193,64',.11+.04*sin(t*2));
 if(sum(book.marks)>=12){
  const x=(pan*38+600)%2460-450;
  stamp('whale',x,360+50*sin(t*.2),830,null,.07*sin(t*.49),.25)
 }
 for(let j=0;j<4;j++){
  const ex=(t*(14+j*4)+j*550)%1900-250;
  for(let i=0;i<12;i++){
   let [xx,yy,r,p]=sparkles[i+j*8];
   stamp('f1',ex+xx*180,141+119*j+yy*72+9*sin(t+p),24+r*4,null,.04*sin(t+p),.17)
  }
 }
 for(const cr of crumbs){
  cr.life-=dt;cr.y+=dt*cr.vel;cr.x+=sin(cr.p+t*4)*dt*17;
  halo(cr.x,cr.y,16,'255,229,150',.55);dot(cr.x,cr.y,4,'#ffd990')
 }
 crumbs=crumbs.filter(v=>v.life>0&&v.y<780);
 let hover=null,dmin=75;
 for(const a of shoal){
  const id=a.id,q=a.t+t;
  let dx=0,dy=0,limit=1000,nearest=null;
  for(const v of crumbs){
   if(v.life<=0)continue;
   const dist=Math.hypot(a.x-v.x,a.y-v.y);
   if(dist<limit){limit=dist;nearest=v}
  }
  a.fed=Math.max(0,a.fed-dt);
  if(nearest&&a.fed<=0){
   dx=(nearest.x-a.x)*2;dy=(nearest.y-a.y)*2;
   if(limit<47){
    nearest.life=0;heart.push({x:a.x,y:a.y,life:1,id});a.fed=2+rand(0,1);
    audio.fx('hover')
   }
  }else{
   dx=(a.vx>=0?1:-1)*(52+sin(q)*25);
   dy=(a.home-a.y)*.4+sin(q*.63)*39;
  }
  for(const b of shoal){
   if(b===a)continue;
   let x=a.x-b.x,y=(a.y-b.y)*1.3,d=x*x+y*y;
   if(d>22400)continue;
   dx+=x*(1-d/22400)*.94;dy+=y*(1-d/22400)*1.45
  }
  if(a.x<130)dx+=185;if(a.x>1310)dx-=185;if(a.y<114)dy+=142;if(a.y>685)dy-=142;
  a.vx+=(clamp(dx,-196,196)-a.vx)*dt*2.2;a.vy+=(clamp(dy,-106,106)-a.vy)*dt*2.2;
  a.x=clamp(a.x+a.vx*dt,45,1395);a.y=clamp(a.y+a.vy*dt,55,755);
  if(Math.abs(a.vx)>8)a.face=a.vx>0?1:-1;
  a.flip+=((a.face||1)-a.flip)*Math.min(1,dt*6);
  const dist=Math.hypot(mouseHere[0]-a.x,mouseHere[1]-a.y);
  if(dist<dmin){hover=a;dmin=dist}
  const w=(id%6===5?204:122+id%6*8)*a.depth,k='f'+id,h=imgs[k].height*w/imgs[k].width;
  if(id%6===5)halo(a.x,a.y,133,'255,226,132',.25);
  c.save();c.translate(a.x,a.y+5*sin(q*2));c.rotate((a.face||1)*a.vy*.002+.04*sin(q*3));
  c.scale(a.flip*(.976+.024*cos(q*4)),1+.012*sin(q*3));c.drawImage(imgs[k],-w/2,-h/2,w,h);c.restore()
 }
 for(const [px,py,r,q] of sparkles){
  let x=px*W+14*sin(t*.9+q),y=(py*810+810-t*(7+r*8)%810)%810;
  if(r>=2.2){ring(x,y,r*2.3,'#d5faff55',1.2);dot(x-r*.73,y-r,1.4,'#dfffff99')}
  else if(z===2)flare(x,y,r*2.4,'#fff2c1',.35+.3*sin(q+t));else dot(x,y,r,'#d4fbff70')
 }
 for(let o of heart){
  o.life-=dt;o.y-=73*dt;flare(o.x,o.y,14,'#ffd784',o.life);
  ring(o.x,o.y,23-o.life*17,'rgba(255,234,176,'+Math.max(0,o.life)+')')
 }
 heart=heart.filter(h=>h.life>0);
 if(hover&&!submerged){
  c.textAlign='center';c.font='bold 25px "STKaiti","KaiTi",serif';let x=clamp(hover.x,100,1340),y=hover.y-61;
  c.strokeStyle='#10283e';c.lineWidth=5;c.strokeText(species[hover.id][0],x,y);
  c.fillStyle='#ffefba';c.fillText(species[hover.id][0],x,y)
 }
 if(reveal<1&&!book.reduce){c.fillStyle='rgba(7,31,51,'+(1-reveal)+')';c.fillRect(0,0,W,H)}
}