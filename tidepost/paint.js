'use strict';
const canvas=document.getElementById('world'),c=canvas.getContext('2d',{alpha:false}),
 imgs={},assetList=['cove','moon','reef','polar','port','boat','logo','icon','paper','desk','ending','whale','hook','bottle','chest','star','jelly','coin','i0','i1','i2','i3','camera','winch','clock','life','spool','mail','station','workshop','garden','ruin','winter','navy','flora','sled','window','ride','bell','g0','g1','g2','g3','g4','g5',...species.map((v,i)=>'f'+i)];
async function loadArt(){
 await hallLayers(imgs,assetList,'port logo icon g0 g1 g2 g3 g4 g5'.split(' '),n=>{$('loadtext').textContent='正在装船　'+Math.round(n*100)+'%'},()=>{lastDraw=''})
}
function sizeCanvas(){
 let s=Math.min(innerWidth/W,innerHeight/H),d=clamp(devicePixelRatio*s,1,1.65);
 document.getElementById('stage').style.transform='translate(-50%,-50%) scale('+s+')';
 canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);c.imageSmoothingQuality='high';
}
window.addEventListener('resize',sizeCanvas);sizeCanvas();
const sparkles=Array.from({length:160},()=>[Math.random(),Math.random(),rand(.5,2.8),rand(0,TAU)]);
let cards=[],motes=[],trail=[],swells=[],fxText=[],shake=0,flash=0;
const pi=Math.PI,sin=Math.sin,cos=Math.cos;
function stamp(name,x,y,w,h,ang=0,alpha=1){
 const img=imgs[name];h=h||img.height*w/img.width;
 c.save();c.translate(x,y);if(ang)c.rotate(ang);c.globalAlpha*=clamp(alpha,0,1);
 c.drawImage(img,-w/2,-h/2,w,h);c.restore();
}
function flare(x,y,size,color,a){
 c.save();c.globalAlpha*=clamp(a,0,1);c.translate(x,y);c.fillStyle=color;
 c.beginPath();c.moveTo(0,-size);for(let i=0;i<4;i++){c.quadraticCurveTo(size*.11,-size*.11,size,0);c.rotate(pi/2)}
 c.fill();c.restore()
}
function dot(x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function halo(x,y,r,rgb='255,215,116',a=.48){
 let f=c.createRadialGradient(x,y,0,x,y,r);
 f.addColorStop(0,'rgba('+rgb+','+a+')');f.addColorStop(.5,'rgba('+rgb+','+(a*.4)+')');f.addColorStop(1,'rgba('+rgb+',0)');
 c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r)
}
function ring(x,y,r,ink,width=1.7,gap=0,start=0,end=TAU){
 c.save();c.strokeStyle=ink;c.lineWidth=width;
 if(gap)c.setLineDash([gap,gap*1.3]);
 c.beginPath();c.arc(x,y,r,start,end);c.stroke();c.restore()
}
function titleScene(time,end){
 const t=time*.54,k=1.025+.009*sin(t*.46);
 stamp(end?'ending':'port',720+sin(t*.48)*6,405+cos(t*.5)*4,W*k,H*k);
 if(!end){
  halo(1360,387,100,'255,198,86',.2+.09*sin(t));
  for(let i=0;i<10;i++){
   let y=708+i*11;
   c.save();c.beginPath();c.rect(0,y,W,12);c.clip();
   stamp('port',720+sin(t*.48)*6+sin(t*2+i*.4)*2.3,405+cos(t*.5)*4+sin(t*2.8+i*.42)*1.9,W*k,H*k);
   c.restore();
  }
  for(let i=0;i<65;i++){
   const [x,y,r,q]=sparkles[i];
   let X=(x*1440+t*18)%1440,Y=(y*720-t*9%720+720)%720;
   flare(X,Y,1.8*r,'#ffe9a3',.13+.47*sin(t*2+q));
  }
  for(let i=0;i<27;i++){
   const [x,y,r,q]=sparkles[i];flare(924+x*298,103+y*61+sin(x*4)*26,r*2,'#fff7c3',.5+.48*sin(t*3+q))
  }
  let m=(time%11)/1.7;
  if(m<1){
   const x=745-515*m,y=16+158*m;
   c.save();c.globalAlpha=sin(pi*m);const g=c.createLinearGradient(x,y,x+132,y-38);
   g.addColorStop(0,'#ffedab');g.addColorStop(1,'#ffedab00');
   c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+132,y-40);c.stroke();
   flare(x,y,5,'#fff0bb',1);c.restore()
  }
 }else{
  halo(1080,211,325,'255,209,98',.23+.06*cos(t));
  for(const [x,y,r,q] of sparkles)flare((x*1440+t*28)%1440,(y*810+810-(t*12)%810)%810,r*2,'#ffd678',.45+.35*sin(t*2+q));
 }
}
function ocean(s){
 const z=s.zone,time=s.clock,l=s.life,sea=[181,179,180,177][z],tex=imgs[scenes[z]],scaleH=tex.height/H;
 c.drawImage(tex,0,0,tex.width,sea*scaleH,0,0,W,SURF);
 c.drawImage(tex,0,sea*scaleH,tex.width,tex.height-sea*scaleH,0,SURF,W,H-SURF);
 c.save();
 c.beginPath();c.rect(0,SURF,W,H);c.clip();
 c.globalCompositeOperation='screen';
 for(let i=0;i<6;i++){
  let xx=i*310+sin(time*.22+i)*33;
  c.fillStyle='rgba(94,201,224,'+(.032+.017*sin(l*.7+i))+')';c.beginPath();
  c.moveTo(xx-20,SURF);c.lineTo(xx+32,SURF);c.lineTo(xx+192*sin(time*.14+i)+203,759);c.lineTo(xx+91*sin(time*.14+i)+90,759);c.fill();
 }
 c.restore();
 sky(s);
 if(s.n%4===3||s.arcade){
  const x=((time*38+400)%2400)-450;
  stamp('whale',x,520+sin(time*.37)*52,795,null,-.12+.08*sin(time*.45),.19);
 }
 for(let j=0;j<3;j++){
  const ex=1650-(time*(24+j*5)+j*623)%1940;
  for(let i=0;i<16;i++){
   const [xm,ym,r,p]=sparkles[i+j*14];
   stamp('f'+(z*6+1),ex+xm*210,341+152*j+ym*78+sin(time*1.6+p)*9,21+r*5,null,.06*sin(time+p),.105)
  }
 }
 if(s.n>=4||s.arcade){
  let current=s.current;
  c.save();c.globalAlpha=.08+.20*Math.abs(current)/190;
  let yy=s.band,g=c.createLinearGradient(0,yy-60,0,yy+60);
  g.addColorStop(0,'#52dced00');g.addColorStop(.5,'#52dced99');g.addColorStop(1,'#52dced00');
  c.fillStyle=g;c.fillRect(0,yy-60,W,120);
  c.strokeStyle='#93ffff';c.lineWidth=3;
  const dir=Math.sign(current);
  for(let i=0;i<18;i++){
   let x=i*92+(s.n>=12||s.arcade?sin(time*1.11)*134:(time*current)%92);
   for(let k=0;k<2;k++){let dx=x+dir*k*11;c.beginPath();c.moveTo(dx,yy-7);c.lineTo(dx+dir*8,yy);c.lineTo(dx,yy+7);c.stroke()}
  }c.restore();
 }
 for(let i=0;i<sparkles.length;i++){
  let [px,py,r,q]=sparkles[i],x=px*W+sin(time*.7+q)*11,y=(py*640+640-time*(4+r*4)%640)%640+180;
  if(i%5===0)ring(x,y,r*1.6,'#b4faff55',1.15);
  else dot(x,y,r*.62,'rgba(182,246,244,'+(.27+.19*sin(l+q))+')')
 }
 for(let j=0;j<35;j++){
  const [x,y,r,p]=sparkles[j];
  c.fillStyle='rgba(255,254,211,'+(.26+.24*sin(time*2+p))+')';
  c.fillRect(x*W+7*cos(p+time),SURF+y*y*18,7+r*11,1+r*.28)
 }
}
function vessel(s){
 const t=s.life,x=s.boat,y=141+sin(t*2.25)*3.1,a=sin(t*1.87)*.025+s.vx*.000045;
 c.save();c.beginPath();c.rect(0,0,W,SURF+5);c.clip();
 stamp(hulls[book.ship],x,y,228,112,a);
 c.restore();
 c.save();c.translate(x,SURF+9);c.scale(1,-.31);stamp(hulls[book.ship],0,-54,213,107,-a,.17);c.restore();
 halo(x-47,y,52,'255,177,58',.42+.09*sin(t*3));halo(x+33,y-18,40,'255,194,98',.28);
 for(let i=0;i<6;i++){let q=(t*.59+i/6)%1;dot(x-70-34*q+sin(9*q)*4,y-23-q*59,3+q*6,'rgba(255,245,220,'+(.32*(1-q))+')')}
 paintWave(s)
}
function animal(a,s){
 const t=s.clock,p=a.phase,u=t*3+p,x=a.x,y=a.y,k=a.key,i=a.id%6,main=s.target(a);
 let w=a.id>=0?[83,99,94,102,116,142][i]:({bottle:61,chest:77,jelly:66,star:50})[k];
 let h=imgs[k].height*w/imgs[k].width;
 if(h>w*.94){w*=.82;h*=.82}
 if(main||k==='bottle')halo(x,y,70+5*sin(u),'255,215,100',main?.54:.26);
 if(i===5){
  halo(x,y,107,'255,206,101',.45);
  for(let j=0;j<7;j++){const f=sparkles[j];flare(x+(f[0]-.5)*170,y+(f[1]-.5)*110,f[2]*3,'#fff2a9',.45+.52*sin(u+f[3]))}
 }
 if(main){
  const r=43+3*sin(u)+(i===5?18:0);
  ring(x,y,r,'#ffe984',2.3,6,t,t+TAU);
  flare(x+r*.68,y-r*.7,9+2*sin(u),'#fff5b7',1)
 }
 if(k==='jelly')halo(x,y,62+sin(u)*6,'255,54,51',.35);
 if(k==='star'){halo(x,y,51,'255,203,79',.68);flare(x+21,y-19,7+3*sin(u),'#fff5cf',1)}
 c.save();c.translate(x,y);
 if(a.id>=0){
  const angle=clamp(.068*sin(t*1.85+p)+a.lift*.0016,-.28,.28),vel=Math.abs(a.flip);
  c.rotate(angle*a.dir);c.scale(a.flip*(.971+sin(2.2*u)*.029),1+.02*sin(u*1.2));
  c.globalAlpha=.9+vel*.1;
  c.drawImage(imgs[k],-w/2,-h/2,w,h);
 }else{
  if(k==='jelly')c.scale(1+sin(u)*.07,1-.08*sin(u));
  c.rotate(sin(u*.7)*(k==='star'?.26:k==='bottle'?.15:.05));
  c.drawImage(imgs[k],-w/2,-h/2,w,h);
 }
 c.restore()
}
function hook(s){
 const x=s.x,y=s.y,top=s.boat+86,t=s.life;
 c.save();c.lineCap='round';
 if(s.ready){
  c.setLineDash([3,9]);c.lineWidth=2;c.strokeStyle='#fff4bd9e';
  c.beginPath();c.moveTo(x,y+30);c.lineTo(x,DEEP);c.stroke();c.setLineDash([]);
  ring(x,DEEP,8,'#ffeb9d88',2)
 }
 c.beginPath();c.moveTo(top,146+sin(t*2.25)*3);c.quadraticCurveTo((top+x)/2-.068*s.vx, (y+146)/2+Math.abs(top-x)*.095,x,y-16);
 c.strokeStyle='#09233f77';c.lineWidth=4;c.stroke();
 c.strokeStyle='#fff2c7';c.lineWidth=1.9;c.stroke();
 if(s.resonance&&s.live){ring(x,y,225,'#9df8ec42',1.5,7,t*.24,TAU+t*.24)}
 if(s.live){
  const r=s.reach+(s.power?66:0);
  const ink=s.power?'#ffe074':s.slow?'#80fff2':'#fff5c8';
  halo(x,y,r+8,s.power?'255,191,40':'120,235,255',.28);
  ring(x,y,r,ink+'99',1.7,5,t,t+TAU);
  if(s.slow)ring(x,y,r+5,'#94fff9',4,0,-pi/2,TAU*s.focus/s.focusMax-pi/2);
 }
 if(s.shield){
  halo(x,y,41,'97,212,249',.56);ring(x,y,34,'#a5fff3bb',2);
  ring(x,y,30,'#eeffff',2.7,0,3.6,4.34);
 }
 halo(x,y,36,'255,199,73',.37);
 stamp('hook',x,y,36,49,s.vx*.00053+sin(t*4)*.055);
 c.restore()
}
function burst(x,y,count,kind='sun'){
 const water=kind==='water';if(water)ripple(x,-346);
 for(let i=0;i<count;i++){
  const a=water?rand(-2.9,-.24):rand(0,TAU),v=rand(60,water?310:222),life=rand(.32,.81);
  motes.push({x,y,vx:cos(a)*v,vy:sin(a)*v,life,left:life,r:rand(2,7),kind})
 }
 swells.push({x,y,l:.62,kind});
}
function sendPhoto(x,y,name){
 cards.push({x,y,name,time:0,spin:rand(-.24,.24)});
 if(cards.length>5)cards.shift()
}
function postmark(dt){
 for(const card of cards){
  card.time+=dt;
  let u=Math.min(1,card.time/.86),mail=card.name==='mail',k=Math.pow(u,2.4),endX=mail?134:1175,
    endY=mail?77:49,px=card.x+(endX-card.x)*k,py=card.y+(endY-card.y)*k-90*sin(u*pi);
  let w=(mail?51:67)*(.24+.79*sin(u*pi)**.55);
  c.save();c.translate(px,py);c.rotate(card.spin+.37*sin(u*pi));
  c.globalAlpha=.88*clamp((1-u)*6,0,1);
  if(!mail){
   c.fillStyle='#fff1ce';c.fillRect(-w*.52,-w*.47,w*1.04,w*.94);
   c.fillStyle='#135467';c.fillRect(-w*.46,-w*.41,w*.92,w*.73)
  }
  const f=imgs[card.name];let scale=Math.min(1,mail?1:.68*f.width/f.height);
  stamp(card.name,0,0,w*scale);c.restore()
 }
 cards=cards.filter(v=>v.time<.86)
}
function pop(x,y,str,color='#ffed91',size=26,d=1.06){
 x=clamp(x,126,W-126);y-=20;
 for(let p=0;p<5;p++){
  const overlap=fxText.find(a=>Math.abs(a.x-x)<150&&Math.abs(a.y-60*(1-(a.left/a.d)**2)-y)<33&&a.left>.2);
  if(!overlap)break;
  y+=36;
  if(y>710)y-=148
 }
 fxText.push({x,y,str,color,size,left:d,d})
}
function particles(dt,s){
 for(const a of swells){
  a.l-=dt;let v=.62-a.l;c.save();c.globalAlpha=clamp(a.l*1.6,0,1);
  c.translate(a.x,a.y);if(a.kind==='water')c.scale(1,.18);
  ring(0,0,22+v*(a.kind==='water'?230:94),a.kind==='bad'?'#ff855c':'#fff7ce',Math.max(.1,a.l*4));c.restore()
 }
 swells=swells.filter(a=>a.l>0);
 for(const m of motes){
  m.left-=dt;m.x+=m.vx*dt;m.y+=m.vy*dt;let water=m.kind==='water',f=clamp(m.left/m.life,0,1);
  m.vy+=dt*(water?690:120);m.vx*=Math.exp(-dt*1.9);
  if(water){dot(m.x,m.y,m.r*f,'#e2fbffb5')}
  else flare(m.x,m.y,m.r*f*1.6,m.kind==='bad'?'#ff755c':m.kind==='blue'?'#b9fffc':'#ffdf78',f)
 }
 motes=motes.filter(m=>m.left>0);
 for(const a of fxText){
  a.left-=dt;let f=1-a.left/a.d;
  c.save();c.globalAlpha=clamp((1-f)*3,0,1);c.textAlign='center';
  c.translate(a.x,a.y-60*(1-Math.pow(1-f,2)));let k=1+sin(Math.min(1,f*3)*pi)*.17;
  c.scale(k,k);c.fillStyle=a.color;c.font='900 '+a.size+'px "Microsoft YaHei",sans-serif';
  c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#082744d9';c.strokeText(a.str,0,0);c.fillText(a.str,0,0);c.restore()
 }
 fxText=fxText.filter(a=>a.left>0)
}
function drawSea(s,dt,reduced){
 c.save();
 if(s.shake&&!reduced)c.translate(rand(-1,1)*14*s.shake,rand(-1,1)*10*s.shake);
 ocean(s);water(s,dt);
 if(s.slow){
  const f=c.createRadialGradient(s.x,s.y,105,s.x,s.y,640);
  f.addColorStop(0,'#10245400');f.addColorStop(1,'#0c1b5e73');c.fillStyle=f;c.fillRect(0,0,W,H);
 }
 c.save();
 if(!reduced&&s.phase==='surface')c.globalAlpha=clamp((.92-s.wait)*2.65,0,1);
 if(!reduced&&s.cast&&s.ready)c.globalAlpha=clamp(.22+s.wait*3.4,0,1);
 for(let pass=0;pass<3;pass++)for(const a of s.animals){
  if(!a.dead&&pass===(a.key==='jelly'?2:s.target(a)||a.id<0?1:0))animal(a,s)
 }
 c.restore();
 if(s.live){
  if(dt>0)trail.push({x:s.x,y:s.y,l:.26});
  for(let a of trail){a.l-=dt;if(a.l>0)ring(a.x,a.y,6+(1-a.l/.26)*7,'rgba(206,248,255,'+a.l*.65+')',1.5)}
  trail=trail.filter(a=>a.l>0)
 }else trail=[];
 if(s.echoTime>0){
  const t=1-s.echoTime/.95,x=s.echoX,y=s.echoY;
  c.save();
  c.beginPath();c.rect(0,SURF,W,H-SURF);c.clip();
  c.globalCompositeOperation='screen';
  halo(x,y,258,'86,224,251',(.46-.28*t)*(1-t));
  stamp('whale',x+640*(t-.48),y-80*sin(t*pi),505,null,-.22,.72*sin(t*pi));
  for(let i=0;i<4;i++){
   const q=clamp((t-i*.085)*1.5,0,1);
   if(q>0&&q<1)ring(x,y,225*(1-(1-q)**3),'rgba(200,255,241,'+(1-q)+')',4-3*q)
  }c.restore()
 }
 vessel(s);hook(s);postmark(dt);particles(dt,s);
 if(s.shake&&!reduced){c.fillStyle='rgba(242,73,34,'+s.shake*.51+')';c.fillRect(0,0,W,H)}
 c.restore()
}
// Damped surface waves. The hull, cast and return share the same surface.
let levels=new Float32Array(241),velocities=new Float32Array(241),lastHull=660,acc=0;
function ripple(x,v){
 const k=Math.round(x/6);
 for(let i=Math.max(1,k-4);i<=Math.min(239,k+4);i++)velocities[i]+=v*Math.exp(-.35*sqr(i-k));
}
function water(s,dt){
 if(dt<=0)return;
 if(s.life<=dt+.001){lastHull=s.boat;levels.fill(0);velocities.fill(0)}
 const dx=s.boat-lastHull;
 if(Math.abs(dx)>.1){
  ripple(s.boat+Math.sign(dx)*95,-Math.min(22,Math.abs(dx)*.85));
  ripple(s.boat-Math.sign(dx)*92,Math.min(18,Math.abs(dx)*.55))
 }
 lastHull=s.boat;acc+=dt;
 const step=1/120;
 while(acc>=step){
  for(let i=1;i<240;i++)velocities[i]+=((levels[i-1]+levels[i+1]-2*levels[i])*1740-levels[i]*38-velocities[i]*4.3)*step;
  for(let i=1;i<240;i++)levels[i]=clamp(levels[i]+velocities[i]*step,-11,11);
  acc-=step
 }
}
function paintWave(s){
 const t=s.life;
 c.save();c.beginPath();
 for(let i=0;i<=240;i++){
  const x=i*6,y=SURF+levels[i]+sin(i*.17+t*2.3)*1.4+sin(i*.39-t*2.7)*.55;
  c.lineTo(x,y);
 }
 c.lineWidth=2.2;c.strokeStyle=['#fff1c9bb','#bfe9ffca','#ffbfa9ca','#beffd3c9'][s.zone];c.stroke();
 c.lineTo(W,SURF+34);c.lineTo(0,SURF+34);c.closePath();
 const f=c.createLinearGradient(0,SURF-3,0,SURF+32);
 f.addColorStop(0,'#7fece142');f.addColorStop(1,'#35a9da00');c.fillStyle=f;c.fill();
 for(let i=0;i<28;i++){
  let [dx,dy,r,p]=sparkles[i],x=clamp(s.boat-134+dx*245+sin(t*2+p)*8,0,W);
  let y=SURF+dy*11+levels[Math.round(x/6)];
  c.fillStyle='rgba(255,248,216,'+(.38+.28*sin(t*3+p))+')';
  c.beginPath();c.ellipse(x,y,r*6,.7+r*.26,.09*cos(p+t),0,TAU);c.fill()
 }
 c.restore();
}
function sky(s){
 const t=s.life,z=s.zone;
 if(z===0||z===2){
  const x=(t*89+364)%2530-160;
  for(let i=0;i<3;i++){
   const u=t+i*.45,f=Math.floor((u*7.8)%6),h=19+i*3;
   const frame=imgs['g'+f],wide=[33,44,51,32,35,36][f],high=wide*frame.height/frame.width;
   stamp('g'+f,x-i*63,51+sin(u*.82)*16+i*14+[-13,-8,-3,10,-4,-8][f],wide,high,.04*cos(u*2),.88);
  }
 }else if(z===1){
  for(let i=0;i<36;i++){
   const [x,y,r,p]=sparkles[i];flare(x*W,y*146,r*1.25,'#fffed4',.33+.27*sin(t*2+p))
  }
 }else{
  for(let i=0;i<93;i++){
   const [px,py,r,p]=sparkles[i],x=(px*W+2*W+sin(t*.86+p)*9-(t*17)%W)%W;
   const y=(py*200+t*(14+r*6))%200;
   dot(x,y,.78*r,'rgba(235,252,252,'+clamp((185-y)/58,0,.67)+')')
  }
 }
}