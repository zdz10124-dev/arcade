/* 洄游邮局 · Browser mixer with lazy sample loading. */
(() => {
  'use strict';
  const bank = window.TideBank || {};
  const tracks = { menu:'post', 0:'jetty', 1:'tidal', 2:'rose', 3:'whale', end:'post' };
  const clamp = (x, fallback = 0) => Number.isFinite(+x) ? Math.min(1, Math.max(0,+x)) : fallback;
  const rand = (lo,hi) => lo + Math.random()*(hi-lo);
  let ctx, out, musicBus, musicDuck, effects, ocean, surface, score, machine, echo, ambience;
  let volumeMusic=.7, volumeFx=.8, scene='menu', mode='idle', paused=false, hidden=document.hidden;
  let focusFilter, inFocus=false, voices=null;
  let nextScene = 0, duckUntil=0, webAudioFailed=false;
  const ready = new Map(), pending = new Map(), starts = Object.create(null);
  const gain = (target, level=1) => {
    const g=ctx.createGain();
    g.gain.value=level;
    if(target) g.connect(target);
    return g;
  };
  function slew(param, dest, duration=.04) {
    const now=ctx.currentTime;
    param.cancelScheduledValues(now);
    param.setTargetAtTime(dest,now,duration/3.5);
    param.setValueAtTime(dest,now+duration*1.6);
  }
  function filter(target, hz) {
    const lp=ctx.createBiquadFilter();
    lp.type='lowpass'; lp.frequency.value=hz; lp.Q.value=.35; lp.connect(target);
    return lp;
  }
  // In-flight decodes are shared. Keep only the playing scores and the small effects decoded.
  function decode(id) {
    if(ready.has(id)) return Promise.resolve(ready.get(id));
    if(pending.has(id)) return pending.get(id);
    if(!bank[id]) return Promise.resolve(null);
    const load=bank[id].url ? fetch(bank[id].url).then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()}) :
      Promise.resolve(Uint8Array.from(atob(bank[id].data),x=>x.charCodeAt(0)).buffer);
    const job=load.then(data=>ctx.decodeAudioData(data)).then(b=>{
      pending.delete(id);
      if(!Object.values(tracks).includes(id) || tracks[scene]===id) ready.set(id,b);
      return b;
    }).catch(e=>{
      pending.delete(id);
      console.warn('Audio decode failed',id,e);
      return null;
    });
    pending.set(id,job);
    return job;
  }
  function mix() {
    if(!ctx) return;
    slew(musicBus.gain,paused?0:.64*volumeMusic, .2);
    slew(effects.gain,volumeFx,.045);
    slew(ocean.gain,paused?0:1,.15);
    slew(out.gain,hidden?0:.92,.09);
  }
  function set(m,s) {
    volumeMusic=clamp(m,volumeMusic); volumeFx=clamp(s,volumeFx);
    mix();
  }
  function pause(value) {
    if(paused===!!value) return;
    paused=!!value;
    mix();
  }
  function loop(id,buffer,target,volume=0,rate=1) {
    const channel=gain(target,volume);
    const node=ctx.createBufferSource();
    node.buffer=buffer; node.loop=true;
    node.loopStart=.25; node.loopEnd=.25+bank[id].length;
    node.playbackRate.value=rate;
    node.connect(channel); node.start(0,.25);
    node.onended=()=>{node.disconnect();channel.disconnect()};
    return {id,node,channel};
  }
  function music(id) {
    if(!Object.prototype.hasOwnProperty.call(tracks,id)) return;
    const before=scene;
    scene=id;
    if(!ctx) return;
    const key=tracks[scene];
    // The game can report the current scene every frame.
    if(before===scene && (score?.id===key || pending.has(key))) return;
    if(before!==scene) {
      focus(false);
      motor('idle');
      if(voices) {
        const old=voices;
        slew(old.gain,0,.35);
        setTimeout(()=>old.disconnect(),700);
        voices=null;
      }
      if(scene==='end') {
        voices=gain(ocean);
        spot('echoA',.095,.84,.67,-.25,voices);
        spot('echoB',.108,.92,4.95,.32,voices);
      }
      if(ambience) slew(ambience.channel.gain,scene==='menu'||scene==='end' ? .16 : .23,1);
    }
    const token=++nextScene;
    if(score?.id===key) return;
    decode(key).then(b=>{
      if(!b || token!==nextScene) return;
      if(score){
        const old=score;
        slew(old.channel.gain,0,1.05);
        old.node.stop(ctx.currentTime+1.65);
        ready.delete(old.id);
      }
      score=loop(key,b,musicDuck);
      slew(score.channel.gain,1,.91);
    });
  }
  function updateMotor() {
    if(!machine) return;
    const up=mode==='up', idle=mode==='idle';
    slew(machine.node.playbackRate,(up ? .92 : .61)*(inFocus ? .68 : 1),.22);
    slew(machine.channel.gain,idle ? 0 : up ? .097 : .049,.14);
    slew(surface.frequency,inFocus ? 840 : idle ? 9200 : up ? 3200 : 1750,.38);
  }
  function motor(direction) {
    if(direction!=='up' && direction!=='down') direction='idle';
    if(direction==='idle') focus(false);
    if(direction===mode) return;
    mode=direction;
    updateMotor();
  }
  function focus(value) {
    if(inFocus===!!value) return;
    inFocus=!!value;
    if(!ctx) return;
    const hz=focusFilter.frequency, t=ctx.currentTime;
    hz.cancelScheduledValues(t);
    hz.setValueAtTime(Math.max(1,hz.value),t);
    hz.exponentialRampToValueAtTime(inFocus ? 1150 : 18200,t+(inFocus ? .27 : .35));
    if(inFocus && !paused) {
      spot('bubble',.106,.65);
      glass((+scene===0||+scene===2)?392:293.665,.077,0,.72,1.28);
    }
    updateMotor();
  }
  function init() {
    if(webAudioFailed) return;
    if(ctx) {
      if(ctx.state==='suspended' || ctx.state==='interrupted') ctx.resume().catch(()=>{});
      return;
    }
    try {ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})}
    catch(e){webAudioFailed=true;return}
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
    const compressor=ctx.createDynamicsCompressor();
    compressor.threshold.value=-8; compressor.knee.value=8; compressor.ratio.value=7;
    compressor.attack.value=.003; compressor.release.value=.18;
    compressor.connect(ctx.destination);
    out=gain(compressor,0);
    musicBus=gain(out,0); focusFilter=filter(musicBus,18200); musicDuck=gain(focusFilter);
    effects=gain(out,volumeFx);
    ocean=gain(effects,0);
    surface=filter(ocean,9200);
    // A very short stereo reflection keeps the glass pings intimate.
    const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*.52),ctx.sampleRate);
    for(let c=0;c<2;c++) {
      const v=ir.getChannelData(c);
      for(let i=0;i<v.length;i++) v[i]=rand(-1,1)*(1-i/v.length)**3;
    }
    echo=ctx.createConvolver(); echo.buffer=ir; echo.connect(filter(gain(effects,.23),6200));
    mix();
    for(const key of Object.keys(bank)) if(bank[key].data) decode(key);
    music(scene);
    decode('wake').then(b=>{
      if(b) ambience=loop('wake',b,surface,scene==='menu'||scene==='end' ? .16 : .23);
    });
    decode('ratchet').then(b=>{
      if(!b) return;
      machine=loop('ratchet',b,filter(ocean,3200)); updateMotor();
    });
  }
  function duck(amount, duration) {
    const t=ctx.currentTime;
    if(t+duration <= duckUntil) return;
    duckUntil=t+duration;
    musicDuck.gain.cancelScheduledValues(t);
    musicDuck.gain.setTargetAtTime(amount,t,.024);
    musicDuck.gain.setTargetAtTime(1,duckUntil,.19);
  }
  function spot(id,vol,rate=1,delay=0,position=0,bus=effects) {
    const time=ctx.currentTime+delay;
    function play(b) {
      if(!b || ctx.currentTime-time>.16) return;
      const node=ctx.createBufferSource();
      node.buffer=b; node.playbackRate.value=rate;
      const pan=ctx.createStereoPanner(); pan.pan.value=position;
      node.connect(pan); pan.connect(gain(bus,vol));
      node.start(time);
    }
    if(ready.has(id)) play(ready.get(id));
    else decode(id).then(play);
  }
  // Short, slightly inharmonic struck-glass resonators. Their root follows each score.
  function glass(hz,volume,delay=0,life=.34,warp=1.014,position=0) {
    const time=ctx.currentTime+delay;
    const pan=ctx.createStereoPanner(); pan.pan.value=position;
    pan.connect(effects); pan.connect(echo);
    for(const [f,a,d] of [[1,1,1],[2.006,.24,.52],[3.88,.12,.29],[5.11,.048,.23]]) {
      if(f*hz>8000) continue;
      const o=ctx.createOscillator(), env=gain(pan,0);
      o.frequency.setValueAtTime(hz*f*warp,time);
      o.frequency.exponentialRampToValueAtTime(hz*f,time+.038);
      env.gain.setValueAtTime(0,time);
      env.gain.linearRampToValueAtTime(Math.max(.0002,volume*a),time+.005);
      env.gain.exponentialRampToValueAtTime(.0001,time+life*d+.005);
      o.connect(env); o.start(time); o.stop(time+life*d+.018);
    }
  }
  function fx(name,n=1) {
    if(!ctx || hidden || volumeFx<=0) return;
    if(paused && !['hover','click','open','close','page','buy','letter','fail'].includes(name))return;
    const now=ctx.currentTime;
    const interval=name==='hover' ? .080 : name==='splash' ? .115 : name==='hurt' ? .14 : .038;
    if(now-(starts[name]??-1)<interval) return;
    starts[name]=now;
    const root=(+scene===0||+scene===2)?392:293.665;
    const pitch=rand(.94,1.045);
    const count=Math.max(0,Math.min(7,(n|0)-1));
    const pan=rand(-.24,.24);
    if((name==='catch'||name==='chain') && now-(starts.shutter??-1)>.075) {
      starts.shutter=now;
      spot('shutter',.27,1.11*pitch,0,pan);
      spot('lever',.21,1.09*pitch,.067,-pan);
    }
    switch(name) {
      case 'hover':
        spot('click',.046,1.04*pitch); spot('wood',.064,1.51*pitch);
        break;
      case 'click':
        spot('wood',.33,.965*pitch); spot('click',.14,.77*pitch,.016);
        break;
      case 'open':
        spot('paper',.30,1.48*pitch); spot('clack',.23,.89,.074);
        break;
      case 'close':
        spot('snap',.41,1.44*pitch); spot('wood',.32,.69,.066);
        break;
      case 'page':
        spot('page',.54,1.57*pitch,0,pan);
        break;
      case 'cast':
        spot('clack',.32,.79*pitch); spot('flick',.32,.89*pitch,.038);
        spot('tug',.091,.75,.018);
        break;
      case 'splash':
        spot('dive',.75,pitch,0,pan); spot('drop',.29,.87*pitch,.04);
        break;
      case 'catch': {
        const f=root*[1,1.125,1.25,1.5,1.667,2,2.25,2.5][count];
        spot('drop',.128,pitch*(1+count*.05),0,pan);
        spot('pick',.047,.75*pitch,.009);
        glass(f,.132,.011,.39,1.075,pan);
        break;
      }
      case 'chain':
        glass(root*[1,1.125,1.25,1.5,1.667,2,2.25,2.5][count],.098,.003,.35,1.045,pan);
        glass(root*[1.5,1.667,2,2.25,2.5,3,3.33,4][count],.069,.067,.47,1.022,pan);
        spot('droplet',.108,pitch*1.37,.07,-pan);
        break;
      case 'reel':
        spot('wood',.35,.76*pitch); spot('tug',.072,pitch);
        spot('bubble',.12,1.75*pitch,.01);
        break;
      case 'return':
        spot('shore',.80,.924*pitch); spot('wet',.39,1.20*pitch,.034,pan);
        spot('wood',.35,.67*pitch,.166);
        break;
      case 'hurt':
        duck(.68,.26);
        spot('thud',.23,.76*pitch); spot('wet',.42,.65*pitch);
        glass(133,.17,0,.33,2.2); glass(84,.14,.022,.42,1.7);
        break;
      case 'rare':
        duck(.78,.30); spot('clack',.26,1.29);
        glass(root*2,.12,.025,.62,1.007,-.09);
        glass(root*3,.094,.123,.8,1.003,.09);
        break;
      case 'buy':
        spot('clack',.39,1.04); spot('clack',.25,1.32,.058);
        glass(root*2,.108,.062,.32);
        break;
      case 'unlock':
        spot('snap',.5,1.22); spot('clack',.3,.91,.097);
        glass(root,.123,.10,.53); glass(root*2,.112,.21,.59);
        break;
      case 'letter':
        duck(.78,.41);
        spot('seal',.5,.85); spot('paper',.45,1.14,.072); spot('page',.29,1.17,.262);
        glass(root*1.5,.084,.27,.63); glass(root*2,.095,.39,.9);
        break;
      case 'win': case 'finish': case 'perfect': {
        const big=name==='finish';
        duck(.65,big?1:.45);
        spot('clack',.32,.80); spot('droplet',.22,1.42,.096);
        [1,1.5,2,2.5].forEach((r,i)=>glass(root*r,.126-i*.01,i*(big ? .144 : .074),big ? 1.27 : .77,1.005,(i-1.5)*.16));
        if(big) glass(root*3,.074,.67,1.54);
        break;
      }
      case 'fail':
        spot('wood',.32,.61); spot('click',.14,.58,.082); glass(root/2,.097,.056,.33,1.37);
        break;
      case 'sonar':
        glass(root*2,.115,0,1.28,1.09);
        glass(root*2,.042,.31,.88,1.014,-.38); glass(root*2,.022,.59,.7,1.012,.38);
        break;
      case 'dash':
        spot('flick',.27,.65*pitch); spot('bubble',.17,1.50*pitch,.025,pan);
        break;
    }
  }
  function visibility() {
    hidden=document.hidden;
    mix();
  }
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',()=>{hidden=true;mix()});
  window.addEventListener('pageshow',visibility);
  for(const key of ['pointerdown','keydown','touchend']) window.addEventListener(key,init,{capture:true,passive:true});
  window.Snd = Object.freeze({init,music,fx,set,pause,motor,focus});
})();
