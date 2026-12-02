/* sfx.js —— 轻量级程序化 Web Audio 音效引擎（零外部音频文件） */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'epirus.sfx';
  var ctx = null;

  function isEnabled() {
    try {
      return global.localStorage && global.localStorage.getItem(STORAGE_KEY) !== '0';
    } catch (e) {
      return true;
    }
  }

  function setEnabled(on) {
    try {
      if (global.localStorage) global.localStorage.setItem(STORAGE_KEY, on ? '1' : '0');
    } catch (e) { /* ignore */ }
    return !!on;
  }

  function toggle() {
    return setEnabled(!isEnabled());
  }

  function ensureCtx() {
    if (!isEnabled()) return null;
    if (ctx) {
      try { if (ctx.state === 'suspended' && ctx.resume) ctx.resume(); } catch (e) { /* ignore */ }
      return ctx;
    }
    var Ctor = global.AudioContext || global.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    } catch (e) {
      ctx = null;
    }
    return ctx;
  }

  function tone(ac, opts) {
    var t0 = ac.currentTime + (opts.delay || 0);
    var dur = opts.dur || 0.08;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.f0 || 440, t0);
    if (opts.f1 && opts.f1 !== opts.f0) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.f1), t0 + dur);
    }
    var vol = opts.vol != null ? opts.vol : 0.12;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.01, dur * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noisePop(ac, delay, dur, freq, vol) {
    var t0 = ac.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ac.sampleRate * dur));
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var ch = buf.getChannelData(0);
    for (var i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    var src = ac.createBufferSource();
    src.buffer = buf;
    var filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq || 1400, t0);
    filter.Q.setValueAtTime(1.6, t0);
    var gain = ac.createGain();
    gain.gain.setValueAtTime(vol || 0.14, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  }

  function play(kind, delay) {
    var ac = ensureCtx();
    if (!ac) return;
    var d = delay || 0;
    try {
      switch (kind) {
        case 'clap':
          noisePop(ac, d, 0.055, 1600, 0.13);
          tone(ac, { type: 'triangle', f0: 520, f1: 360, dur: 0.045, vol: 0.06, delay: d });
          break;
        case 'hit':
          tone(ac, { type: 'sawtooth', f0: 190, f1: 68, dur: 0.11, vol: 0.13, delay: d });
          noisePop(ac, d, 0.04, 650, 0.09);
          break;
        case 'laser':
          tone(ac, { type: 'sawtooth', f0: 980, f1: 240, dur: 0.14, vol: 0.1, delay: d });
          tone(ac, { type: 'sine', f0: 1320, f1: 420, dur: 0.1, vol: 0.06, delay: d + 0.02 });
          break;
        case 'guard':
          tone(ac, { type: 'triangle', f0: 660, f1: 880, dur: 0.08, vol: 0.1, delay: d });
          break;
        case 'reflect':
          tone(ac, { type: 'triangle', f0: 520, f1: 780, dur: 0.08, vol: 0.11, delay: d });
          tone(ac, { type: 'sine', f0: 780, f1: 1120, dur: 0.09, vol: 0.09, delay: d + 0.05 });
          break;
        case 'heal':
          tone(ac, { type: 'sine', f0: 523, f1: 523, dur: 0.09, vol: 0.09, delay: d });
          tone(ac, { type: 'sine', f0: 659, f1: 659, dur: 0.09, vol: 0.09, delay: d + 0.06 });
          tone(ac, { type: 'sine', f0: 784, f1: 784, dur: 0.12, vol: 0.1, delay: d + 0.12 });
          break;
        case 'death':
          tone(ac, { type: 'sawtooth', f0: 260, f1: 85, dur: 0.24, vol: 0.13, delay: d });
          break;
        case 'win':
          tone(ac, { type: 'triangle', f0: 523, f1: 523, dur: 0.1, vol: 0.11, delay: d });
          tone(ac, { type: 'triangle', f0: 659, f1: 659, dur: 0.1, vol: 0.11, delay: d + 0.09 });
          tone(ac, { type: 'triangle', f0: 784, f1: 1046, dur: 0.22, vol: 0.13, delay: d + 0.18 });
          break;
        case 'lose':
          tone(ac, { type: 'triangle', f0: 392, f1: 330, dur: 0.12, vol: 0.11, delay: d });
          tone(ac, { type: 'triangle', f0: 330, f1: 220, dur: 0.22, vol: 0.12, delay: d + 0.11 });
          break;
        default:
          break;
      }
    } catch (e) { /* ignore Web Audio quirks */ }
  }

  function playRoundEvents(events) {
    if (!isEnabled()) return;
    var list = events || [];
    var hasDeath = false, hasLaser = false, hasHit = false;
    var hasReflect = false, hasGuard = false, hasHeal = false;
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (!e) continue;
      if (e.type === 'death') hasDeath = true;
      else if (e.type === 'damage') {
        if (e.via === 'railgun' || e.via === 'bigT' || e.via === 'laserEye' || e.via === 'sword' || e.via === 'unite' || e.via === 'focusCannon' || e.via === 'hop') {
          hasLaser = true;
        } else {
          hasHit = true;
        }
      } else if (e.type === 'reflect' || e.type === 'transfer') hasReflect = true;
      else if (e.type === 'blocked' || e.type === 'rodBlock' || e.type === 'curseBlock' || e.type === 'cancel' || e.type === 'clash') hasGuard = true;
      else if (e.type === 'heal' || e.type === 'revive' || e.type === 'purify') hasHeal = true;
    }
    var cues = [];
    if (hasReflect) cues.push('reflect');
    if (hasGuard) cues.push('guard');
    if (hasLaser) cues.push('laser');
    else if (hasHit) cues.push('hit');
    if (hasHeal) cues.push('heal');
    if (hasDeath) cues.push('death');
    if (!cues.length) cues.push('clap');
    for (var j = 0; j < Math.min(3, cues.length); j++) {
      play(cues[j], j * 0.075);
    }
  }

  global.EpirusSfx = {
    enabled: isEnabled,
    setEnabled: setEnabled,
    toggle: toggle,
    play: play,
    playRoundEvents: playRoundEvents
  };
})(typeof window !== 'undefined' ? window : globalThis);
