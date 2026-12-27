/* 零点游戏展 · Shared optional score. Classic script, no dependencies. */
(() => {
  "use strict";
  const here = document.currentScript, opt = here?.dataset || {};
  const q = new URLSearchParams(location.search);
  const match = location.pathname.match(/\/games\/([a-zA-Z0-9_-]+)(?:\/|$)/);
  const id = opt.id || match?.[1] || 'hall';
  const off = q.has('film') || q.has('nomusic') || !/^[a-zA-Z0-9_-]+$/.test(id);
  if (window.FestivalMusic) return;
  const musicURL = opt.src || (match ? '../../assets/music/' : 'assets/music/') + id + '.mp3';
  let started = false, away = false, paused = false, timer, sound, historyMute;
  let muted = opt.muted === 'true', volume = Math.min(1,Math.max(0,Number(opt.volume ?? (id === 'hall' ? .43 : .36))));
  if (!Number.isFinite(volume)) volume = .36;
  let playing = false, binding;
  function sync() {
    if (off) return;
    const should = started && !(away || document.hidden || paused || muted || !volume);
    if (!should) {
      if (sound && (playing || !sound.paused)) {
        playing = false;
        sound.pause();
      }
      return;
    }
    if (playing || (sound && !sound.paused)) return;
    if (!sound) {
      sound = new Audio();
      sound.loop = true;
      sound.volume = volume;
      sound.src = musicURL;
      sound.addEventListener('pause', () => { if (sound.paused) playing = false; });
      sound.addEventListener('error', () => { playing = false; });
    }
    playing = true;
    const req = sound.play();
    req?.catch(() => { if (sound.paused) playing = false; });
  }
  function update() {
    if (binding) {
      let now;
      try { now = !!binding(); } catch { return; }
      if (now !== historyMute) {
        historyMute = now;
        muted = now;
        sync();
      }
    }
  }
  const api = window.FestivalMusic = window.MidnightMusic = {
    id, off,
    get muted() { return muted; },
    get paused() { return paused; },
    get volume() { return volume; },
    get active() { return !!sound && !sound.paused; },
    setMuted(value) { muted = !!value; sync(); },
    setPaused(value) { paused = !!value; sync(); },
    setVolume(value) {
      if (!Number.isFinite(value)) return;
      volume = Math.max(0, Math.min(1, value));
      if (sound) sound.volume = volume;
      sync();
    },
    bindMuted(fn) {
      clearInterval(timer);
      binding = fn;
      historyMute = undefined;
      if (!off && fn) { update(); timer = setInterval(update, 110); }
    },
    start() { started = true; update(); sync(); }
  };
  if (off) return;
  const gesture = ev => {
    if (!ev.isTrusted || ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    away = false;
    api.start();
    if (binding) queueMicrotask(update);
  };
  for (const ev of ['pointerdown', 'keydown', 'click', 'touchend'])
    addEventListener(ev,gesture,{capture:true,passive:true});
  const inactive = () => { away = true; sync(); };
  const active = () => { away = false; update(); sync(); };
  addEventListener('focus',active);
  addEventListener('blur',inactive);
  addEventListener('pageshow',active);
  addEventListener('pagehide',inactive);
  document.addEventListener('visibilitychange', () => { if (document.hidden) sync(); else active(); });
  addEventListener('festival-mute',e => api.setMuted(e.detail));
})();