const params=new URLSearchParams(location.search),film=params.has('film'),qa=params.has('qa')
let ac,noise,master
window.FestivalMusic?.bindMuted(()=>muted)
function initAudio(){
 if(!ac){
  try{
   ac=new AudioContext()
   master=ac.createGain();master.gain.value=.47;master.connect((()=>{try{const w=ac.createWaveShaper();w.curve=Float32Array.from({length:4097},(_,i)=>{const x=i/2048-1,v=Math.abs(x);return v<=.52?x:Math.sign(x)*(.52+.21*Math.tanh((v-.52)/.21))});w.connect(ac.destination);return w}catch{return ac.destination}})())
   noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);let ns=noise.getChannelData(0),x=37
   for(let i=0;i<ns.length;i++){x=(x*16807)%2147483647;ns[i]=x/1073741824-1}
  }catch{}
 }
 if(ac?.state==='suspended'&&!film)ac.resume()
}
sfx=(k,n=1)=>{
 if(muted)return
 if(!master)initAudio()
 if(!master)return
 let t=ac.currentTime+.003
 function tone(shape,hz,to,len,amp,delay=0,atk=.005){
  let at=t+delay,env=ac.createGain(),osc
  if(shape==='noise'){
   osc=ac.createBufferSource();osc.buffer=noise
   let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.68
   filter.frequency.setValueAtTime(hz,at);filter.frequency.exponentialRampToValueAtTime(to,at+len)
   osc.connect(filter);filter.connect(env)
  }else{
   osc=ac.createOscillator();osc.type=shape
   osc.frequency.setValueAtTime(hz,at);osc.frequency.exponentialRampToValueAtTime(to,at+len)
   osc.connect(env)
  }
  env.gain.setValueAtTime(.0001,at);env.gain.linearRampToValueAtTime(amp,at+atk)
  env.gain.exponentialRampToValueAtTime(.0001,at+len);env.connect(master)
  osc.start(at);osc.stop(at+len+.02)
 }
 function steel(base,power,len){
  for(let [i,a] of [1,1.56,2.76,3.09,4.93,6.16].entries())tone('sine',base*a,base*a*.982,len/(1+i*.3),power/(1+i*.7),.001*i)
  tone('noise',8500,2723,.147,.53)
 }
 function thump(p=1){tone('sine',173,42,.28,.88*p);tone('noise',680,71,.16,.81*p)}
 if(k==='entry'||k==='fall'){thump();tone('noise',210,167,.92,.68);steel(223,.25,1.72)}
 if(k==='clang'||k==='guard'){steel(k==='clang'?677:969,k==='clang'?.26:.12,.48)}
 if(k==='parry'){steel(774,.4,1.05);thump(.66);tone('noise',501,8282,.26,.39,.08)}
 if(k==='warn'||k==='danger')tone('noise',k==='warn'?659:328,2887,.58,.48,.02,.24)
 if(k==='cue')steel(1020,.16,.25)
 if(k==='whoosh'||k==='slash'||k==='dash'){
  tone('noise',k==='dash'?973:5100/n,243,.27,.92,0,.022)
  tone('triangle',217,56,.159,.29)
 }
 if(k==='hit'){thump();tone('noise',6612,114,.234,1.06);tone('triangle',423,37,.09,.69)}
 if(k==='focus'||k==='full'||k==='dodge'){
  tone('noise',240,3420,.58,.45,0,.22);steel(k==='focus'?263:1364,.106,.683)
 }
}
let pending=[],tape=[],origin=0,previous=[]
function step(events=[],legacy=film&&params.get('legacy')==='1'){
 if(!film&&!qa){
  for(let e of events){
   if(e[0]==='move')continue
   tape.push([frame,...e])
  }
 }
 update(events,legacy);paint()
}
function saveLog(){
 if(film||qa||!tape.length)return
 try{localStorage.setItem('brush.1',JSON.stringify({version:2,frames:frame,events:tape}))}catch{}
}
function wire(){
 let map=e=>{let r=game.getBoundingClientRect();return [round(1600*(e.clientX-r.left)/r.width),round(900*(e.clientY-r.top)/r.height)]}
 onkeydown=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||!bind[alias[e.code]||e.code])return
  e.preventDefault();initAudio();if(!e.repeat)pending.push(['down',e.code])
 }
 onkeyup=e=>{if(bind[alias[e.code]||e.code])pending.push(['up',e.code])}
 game.onpointerdown=e=>{e.preventDefault();initAudio();game.setPointerCapture(e.pointerId);pending.push(['press',...map(e),e.pointerId])}
 game.onpointermove=e=>pending.push(['move',...map(e),e.pointerId])
 game.onpointercancel=e=>pending.push(['release',-5,-5,e.pointerId])
 game.onpointerup=e=>pending.push(['release',...map(e),e.pointerId])
 window.addEventListener('blur',()=>{
  pending=[]
  for(let k of Object.keys(ctrl)){
   const code=Object.keys(bind).find(v=>bind[v]===k)
   if(code)pending.push(['up',code])
  }
  if(pendingPick)pending.push(['release',-5,-5,pendingPick.id])
  for(let id in touches)pending.push(['release',-5,-5,Number(id)])
  if(!S.pause&&['open','fight'].includes(S.mode))pending.push(['down','Escape'],['up','Escape'])
  saveLog()
 })
 window.addEventListener('pagehide',saveLog)
 let last=0,acc=0
 function loop(t){
  acc+=last?Math.min(133,t-last):17;last=t
  while(acc>=1000/60){
   step(pending);pending=[];acc-=1000/60
   if(frame%240===0)saveLog()
  }
  requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}

const demo=[[148,"down","Enter"],[149,"up","Enter"],[223,"down","KeyD"],[269,"up","KeyD"],[336,"down","KeyK"],[361,"up","KeyK"],[361,"down","KeyJ"],[430,"up","KeyJ"],[470,"down","KeyK"],[497,"up","KeyK"],[497,"down","KeyJ"],[524,"up","KeyJ"],[524,"down","KeyL"],[525,"down","KeyJ"],[531,"up","KeyL"],[619,"up","KeyJ"],[653,"down","KeyK"],[679,"up","KeyK"],[679,"down","KeyJ"],[751,"up","KeyJ"],[797,"down","KeyK"],[819,"up","KeyK"],[819,"down","KeyJ"],[828,"up","KeyJ"],[954,"down","Enter"],[961,"up","Enter"],[1029,"down","KeyD"],[1029,"down","Space"],[1035,"up","Space"],[1060,"up","KeyD"],[1133,"down","Space"],[1140,"up","Space"],[1158,"down","KeyJ"],[1230,"up","KeyJ"],[1305,"down","KeyJ"],[1345,"up","KeyJ"],[1365,"down","KeyA"],[1391,"up","KeyA"],[1422,"down","Space"],[1428,"up","Space"],[1442,"down","KeyJ"],[1505,"up","KeyJ"],[1505,"down","KeyL"],[1506,"down","KeyJ"],[1510,"up","KeyL"],[1600,"up","KeyJ"],[1636,"down","KeyK"],[1660,"up","KeyK"],[1660,"down","KeyJ"],[1732,"up","KeyJ"],[1776,"down","Space"],[1782,"up","Space"],[1797,"down","KeyD"],[1797,"down","KeyJ"],[1804,"up","KeyD"],[1824,"up","KeyJ"],[1824,"down","KeyL"],[1825,"down","KeyJ"],[1830,"up","KeyL"],[1842,"up","KeyJ"],[1968,"down","Enter"],[1974,"up","Enter"],[2043,"down","KeyD"],[2043,"down","Space"],[2051,"up","Space"],[2062,"down","KeyJ"],[2065,"up","KeyD"],[2069,"up","KeyJ"],[2096,"down","KeyK"],[2122,"up","KeyK"],[2122,"down","KeyJ"],[2194,"up","KeyJ"],[2235,"down","Space"],[2241,"up","Space"],[2255,"down","KeyA"],[2255,"down","KeyJ"],[2261,"up","KeyA"],[2318,"up","KeyJ"],[2318,"down","KeyL"],[2319,"down","KeyJ"],[2323,"up","KeyL"],[2413,"up","KeyJ"],[2475,"down","KeyK"],[2499,"up","KeyK"],[2499,"down","KeyJ"],[2571,"up","KeyJ"],[2621,"down","Space"],[2627,"up","Space"],[2642,"down","KeyD"],[2642,"down","KeyJ"],[2649,"up","KeyD"],[2684,"up","KeyJ"],[2684,"down","KeyL"],[2685,"down","KeyJ"],[2689,"up","KeyL"],[2779,"up","KeyJ"],[2844,"down","Space"],[2850,"up","Space"],[2868,"down","KeyJ"],[2940,"up","KeyJ"],[2958,"down","KeyK"],[2980,"up","KeyK"],[2980,"down","KeyJ"],[3007,"up","KeyJ"],[3007,"down","KeyL"],[3008,"down","KeyJ"],[3013,"up","KeyL"],[3025,"up","KeyJ"],[3490,"up","KeyZ"]]
Promise.all(sceneKeys.map(async k=>{let im=new Image();im.src=artFiles[k];await im.decode();art[k]=im})).then(()=>{
 paint()
 if(film||qa)window.showcase={step,state:stat,demo,stepRecording(record,frame,actions=[]){step(actions,film&&record.version!==2)}}
 if(!film)wire()
})