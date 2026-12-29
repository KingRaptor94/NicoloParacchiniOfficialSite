/* Prima legge i contenuti aggiornati, poi avvia la pagina */
Contenuti.sincronizza().then(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function press(list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', String(b === on)); }); }
  function clock(t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }

  /* Un solo suono alla volta in tutta la pagina */
  var stopOthers = [];
  function solo(me) { stopOthers.forEach(function (s) { if (s !== me) s(); }); }

  var calm = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var head = $('.site-head'), menu = $('.menu-btn'), nav = $('.nav');

  /* Menu telefono */
  function setMenu(open) {
    head.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menu.addEventListener('click', function () { setMenu(!head.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && head.classList.contains('open')) { setMenu(false); menu.focus(); } });
  window.matchMedia('(min-width:861px)').addEventListener('change', function () { setMenu(false); });

  /* Scorrimento: barra, testata, parallasse */
  var ready0 = false, bar = $('.progress'), heroBg = $('.hero-bg'), wides = $$('.wide'), queued = false;
  function onScroll() {
    queued = false;
    var y = window.scrollY, vh = window.innerHeight, max = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    head.classList.toggle('solid', y > 40); document.body.classList.toggle('past', y > vh * .7); if (ready0) scenes();
    if (calm) return;
    if (heroBg && y < vh * 1.2) heroBg.style.transform = 'translateY(' + y * .3 + 'px) scale(' + (1 + y / vh * .08) + ')';
    wides.forEach(function (w) { var r = w.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) w.firstElementChild.style.transform = 'translateY(' + (r.top + r.height / 2 - vh / 2) * -.12 + 'px)'; });
  }
  window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Titoli che entrano parola per parola */
  $$('.split').forEach(function (h) {
    var i = 0; h.innerHTML = h.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w"><span style="--i:' + (i++) + '">' + w + '</span></span>'; }).join(' ');
  });

  /* Frase che si accende e nomi che corrono con lo scorrimento */
  var say = $('.say p'), words = [], runs = $$('.names p');
  if (say) { say.innerHTML = say.textContent.trim().split(/\s+/).map(function (w) { return '<span>' + w + '</span>'; }).join(' '); words = $$('span', say); }
  function scenes() {
    var vh = window.innerHeight;
    if (say) { var r = say.getBoundingClientRect(), p = (vh * .85 - r.top) / (vh * .45 + r.height * .4); words.forEach(function (w, i) { w.classList.toggle('lit', calm || p * words.length > i); }); }
    if (!calm) runs.forEach(function (n, i) { var q = n.parentNode.getBoundingClientRect(); if (q.bottom > -80 && q.top < vh + 80) n.style.setProperty('--sx', (i % 2 ? 1 : -1) * (vh - q.top) * .3 + 'px'); });
  }

  /* Elementi spenti ai bordi, accesi al centro dello schermo */
  if ('IntersectionObserver' in window) {
    var lit = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('lit', e.isIntersecting); }); }, { rootMargin: '-18% 0px -18% 0px', threshold: .25 });
    $$('.grid .work').forEach(function (w) { lit.observe(w); });
    var float = $('.float'), con = $('#contact');
    if (float && con) new IntersectionObserver(function (e) { float.classList.toggle('away', e[0].isIntersecting); }, { threshold: .02 }).observe(con);
  }

  /* Inclinazione delle copertine e pulsanti magnetici, solo con il mouse */
  if (!calm && window.matchMedia('(hover:hover)').matches) {
    $$('.work a, .feature .cover').forEach(function (a) {
      var p = $('.pic', a) || a;
      a.addEventListener('pointermove', function (e) { var r = a.getBoundingClientRect(); p.style.transform = 'perspective(700px) rotateY(' + ((e.clientX - r.left) / r.width - .5) * 16 + 'deg) rotateX(' + ((e.clientY - r.top) / r.height - .5) * -14 + 'deg) scale(1.03)'; });
      a.addEventListener('pointerleave', function () { p.style.transform = ''; });
    });
    $$('.btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) { b.style.translate = (e.offsetX - b.offsetWidth / 2) * .12 + 'px ' + (e.offsetY - b.offsetHeight / 2) * .2 + 'px'; });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
  }

  /* Cenere sospesa nell'aria */
  (function () {
    var c = $('.ash'); if (!c || calm) return;
    var x = c.getContext('2d'), w, h, ps = [], small = window.innerWidth < 700, lastY = window.scrollY;
    function size() { w = c.width = window.innerWidth; h = c.height = window.innerHeight; }
    size(); window.addEventListener('resize', function () { if (window.innerWidth !== w) size(); });
    for (var i = 0; i < (small ? 22 : 52); i++) ps.push({ x: Math.random() * w, y: Math.random() * h, r: .5 + Math.random() * 1.5, v: .1 + Math.random() * .4, s: Math.random() * 6.3, g: Math.random() < .3 });
    (function f(t) {
      requestAnimationFrame(f); if (document.hidden) return;
      var dy = (window.scrollY - lastY) * .12; lastY = window.scrollY; x.clearRect(0, 0, w, h);
      ps.forEach(function (p) {
        p.y -= p.v * (1 + (amp || 0) * 5) + dy * p.r; p.x += Math.sin(t / 1900 + p.s) * .25;
        if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; } if (p.y > h + 6) p.y = -4;
        x.globalAlpha = Math.min(1, .16 + .24 * Math.abs(Math.sin(t / 1300 + p.s)) + (amp || 0) * .3); x.fillStyle = p.g ? '#7fd934' : '#c8cfd0';
        x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.3); x.fill();
      });
    })(0);
  })();

  /* Comparsa degli elementi */
  var rv = $$('.rv, .split');
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (x) { seen.observe(x); });
    /* Voce di menu attiva */
    var links = $$('.nav a[data-s]').filter(function (l) { return document.getElementById(l.dataset.s); });
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) { links.forEach(function (l) { if (l.dataset.s === e.target.id) l.classList.toggle('on', e.isIntersecting); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { spy.observe(document.getElementById(l.dataset.s)); });
    /* Numeri che salgono */
    var nums = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; nums.unobserve(e.target);
        var el = e.target, end = +el.dataset.n, t0 = performance.now();
        if (calm) return;
        (function step(t) {
          var p = Math.min(1, Math.max(0, (t - t0) / 1500)); p = 1 - Math.pow(1 - p, 4);
          el.textContent = Math.round(end * p).toLocaleString('en-US') + (el.dataset.p || '');
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: .6 });
    $$('[data-n]').forEach(function (n) { nums.observe(n); });
  } else rv.forEach(function (x) { x.classList.add('in'); });

  /* Luce che segue il mouse sulle schede */
  $$('.spot').forEach(function (c) {
    c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); });
  });

  ready0 = true; scenes();

  /* Bagliore di fondo che segue la musica */
  var root = document.documentElement, amp = 0, ampTo = 0;
  function pulse(v) { ampTo = v; }
  if (!calm) (function f() { if (Math.abs(ampTo - amp) > .004) { amp += (ampTo - amp) * .12; root.style.setProperty('--amp', amp.toFixed(3)); } requestAnimationFrame(f); })();

  /* Motore audio. Le tracce di un gruppo stanno in memoria e partono nello stesso istante:
     A/B, Solo e Mute cambiano solo i volumi, quindi non c'e' niente da risincronizzare. */
  var AC = null, Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  function audio() {
    if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); try { navigator.audioSession.type = 'playback'; } catch (e) {} }
    if (AC.state !== 'running') AC.resume();
    return AC;
  }
  function decode(url, rate) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (ok, no) { new Offline(2, 1, rate).decodeAudioData(b, ok, no); }); });
  }
  function Rig() { this.bufs = []; this.vol = []; this.trim = []; this.skew = []; this.now = null; this.zero = 0; }
  Rig.prototype.start = function (off) {
    this.halt(); var c = audio(), at = c.currentTime + .02, me = this, out = c.createGain();
    out.gain.setValueAtTime(0, at); out.gain.linearRampToValueAtTime(1, at + .02); out.connect(c.destination);
    this.now = { out: out, parts: this.bufs.map(function (b, i) {
      if (!b) return null; var n = c.createBufferSource(), g = c.createGain(); n.buffer = b; g.gain.value = (me.vol[i] || 0) * (me.trim[i] || 1); n.connect(g); g.connect(out); n.start(at, Math.min(off + (me.skew[i] || 0), b.duration)); return { n: n, g: g };
    }) };
    this.zero = at - off;
  };
  Rig.prototype.halt = function () {
    var o = this.now, c = AC; if (!o) return; this.now = null; var t = c.currentTime;
    o.out.gain.cancelScheduledValues(t); o.out.gain.setTargetAtTime(0, t, .008);
    o.parts.forEach(function (p) { if (p) try { p.n.stop(t + .06); } catch (e) {} });
    setTimeout(function () { o.out.disconnect(); }, 200);
  };
  Rig.prototype.level = function (i, v) { this.vol[i] = v; var p = this.now && this.now.parts[i]; if (p) p.g.gain.setTargetAtTime(v * (this.trim[i] || 1), AC.currentTime, .015); };
  Rig.prototype.time = function () { return Math.max(0, AC.currentTime - this.zero); };

  /* Confronto prima / dopo. La posizione cambia solo con un tocco secco, mai scorrendo la pagina. */
  var deck = $('#deck');
  if (deck) (function () {
    var data = JSON.parse($('#deck-data').textContent), rig = new Rig();
    var wave = $('.wave', deck), canvas = $('canvas', deck), ctx = canvas.getContext('2d'), play = $('.play', deck), time = $('.time', deck), name = $('.now', deck);
    var tracks = $$('.tracks button', deck), abBox = $('.ab', deck), ab = $$('button', abBox);
    var cur = 0, playing = false, want = false, sec = 0, grow = calm ? 1 : 0, morph = 1, mode = 'final', job = null;
    function draw() {
      var d = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight, t = data[cur], pos = sec / t.len;
      if (canvas.width !== Math.round(w * d)) { canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); }
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
      var n = Math.min(220, Math.floor(w / 5)), st = w / n;
      for (var i = 0; i < n; i++) {
        var k = Math.floor(i * 220 / n), v = t.pre[k] + (t.post[k] - t.pre[k]) * morph;
        v = Math.max(2, v / 100 * h * Math.min(1, Math.max(0, grow * 2 - i / n)));
        ctx.fillStyle = pos > 0 && i / n <= pos ? '#7fd934' : '#5b6461'; ctx.fillRect(i * st, (h - v) / 2, 2.4, v);
      }
      time.textContent = clock(sec) + ' / ' + clock(t.len); wave.setAttribute('aria-valuenow', Math.round(pos * 100)); wave.setAttribute('aria-valuetext', clock(sec));
    }
    function ease(from, to, ms, set) { if (calm) { set(to); return draw(); } var t0 = performance.now(); (function f(t) { var p = Math.min(1, Math.max(0, (t - t0) / ms)); set(from + (to - from) * (1 - Math.pow(1 - p, 3))); draw(); if (p < 1) requestAnimationFrame(f); })(t0); }
    function ui() { var on = playing || want; play.classList.toggle('on', on); play.classList.toggle('wait', want && !playing); deck.classList.toggle('live', playing); play.setAttribute('aria-label', on ? 'Pause' : 'Play'); }
    function prep() {
      if (job) return job; var i = cur, src = data[i].src, rate = 48000;
      job = Promise.all([decode(src + '-pre.mp3', rate), decode(src + '-post.mp3', rate)]).then(function (b) { if (i !== cur) return; rig.bufs = b; rig.trim = data[i].gain; rig.skew = data[i].skew; if (want) go(); });
      job.catch(function () { if (i !== cur) return; job = null; want = false; ui(); time.textContent = 'Audio not loaded. Press play to try again.'; });
      return job;
    }
    function go() { want = false; playing = true; ui(); rig.start(sec); requestAnimationFrame(tick); }
    function stop() { want = false; if (playing) { playing = false; rig.halt(); pulse(0); } ui(); }
    stopOthers.push(stop);
    function start() { solo(stop); audio(); want = true; ui(); if (rig.bufs.length) go(); else prep(); }
    function tick() {
      if (!playing) return; sec = rig.time();
      if (sec >= data[cur].len) { stop(); sec = 0; return draw(); }
      pulse(data[cur][mode === 'raw' ? 'pre' : 'post'][Math.min(219, Math.floor(sec / data[cur].len * 220))] / 100); draw(); requestAnimationFrame(tick);
    }
    function setMode(m) {
      mode = m; name.textContent = m === 'raw' ? 'Raw recording' : 'Finished master'; rig.level(0, m === 'raw' ? 1 : 0); rig.level(1, m === 'raw' ? 0 : 1);
      press(ab, ab.filter(function (b) { return b.dataset.mode === m; })[0]); abBox.classList.toggle('b', m === 'final');
      ease(morph, m === 'final' ? 1 : 0, 450, function (v) { morph = v; });
    }
    function seek(t) { sec = Math.min(data[cur].len - .2, Math.max(0, t)); if (playing) rig.start(sec); draw(); }
    function load(i) {
      var was = playing || want; stop(); cur = i; sec = 0; job = null; rig.bufs = [];
      press(tracks, tracks[i]);
      if (grow) ease(0, 1, 900, function (v) { grow = v; }); else draw();
      if (was) start();
    }
    play.addEventListener('click', function () { playing || want ? stop() : start(); });
    ab.forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });
    tracks.forEach(function (b, i) { b.addEventListener('click', function () { if (i !== cur) load(i); }); });
    wave.addEventListener('click', function (e) { var r = wave.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * data[cur].len); });
    wave.addEventListener('keydown', function (e) { var k = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (k) { e.preventDefault(); seek(sec + k); } });
    load(0); setMode('final'); window.addEventListener('resize', draw);
    if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; o.disconnect(); if (!grow) ease(0, 1, 1200, function (v) { grow = v; }); prep(); }, { threshold: .4 }); o.observe(deck);
    } else { grow = 1; draw(); }
  })();

  /* Video con Solo e Mute. Finche' non si tocca il mixer suona il mix dentro al video.
     Poi l'audio passa al motore qui sopra ed e' l'immagine, muta, a seguire il suono. */
  $$('.console').forEach(function (box) {
    var v = $('video', box), rows = $$('.lane-row', box), orig = $('.orig', box), stop = function () { v.pause(); };
    stopOthers.push(stop); v.addEventListener('play', function () { solo(stop); });
    if (!rows.length) return;
    var peaks = JSON.parse($('script', box).textContent), len = +box.dataset.len, rig = new Rig(), isOrig = false, on = false, busy = null, busyO = null;
    var rate = window.innerWidth < 900 ? 32000 : 44100;
    var ch = rows.map(function (r) { return { row: r, s: $('.s', r), m: $('.m', r), solo: false, mute: false, p: peaks[r.dataset.k], cv: $('canvas', r) }; });
    function heard(c) { return !isOrig && !c.mute && (!ch.some(function (x) { return x.solo; }) || c.solo); }
    function run() { if (on && !v.paused && !v.ended && !v.seeking && v.readyState > 2) rig.start(v.currentTime); }
    function engage() {
      if (!busy) {
        box.classList.add('wait');
        busy = Promise.all(rows.map(function (r) { return decode(r.dataset.src, rate); })).then(function (b) { rig.bufs[0] = b[0]; rig.bufs[1] = b[1]; rig.bufs[2] = b[2]; on = true; v.muted = true; box.classList.add('own'); box.classList.remove('wait'); run(); });
        busy.catch(function () { busy = null; box.classList.remove('wait'); ch.forEach(function (c) { c.solo = c.mute = false; }); isOrig = false; apply(); });
      }
      if (isOrig && !busyO) { box.classList.add('wait'); busyO = Promise.all([decode(box.dataset.orig, rate), busy]).then(function (b) { rig.bufs[3] = b[0]; box.classList.remove('wait'); apply(); run(); }); busyO.catch(function () { busyO = null; isOrig = false; box.classList.remove('wait'); apply(); }); }
    }
    function apply() {
      var swap = isOrig && !!rig.bufs[3], any = ch.some(function (x) { return x.solo; });
      ch.forEach(function (c, i) { rig.level(i, !swap && !c.mute && (!any || c.solo) ? 1 : 0); c.s.setAttribute('aria-pressed', String(c.solo)); c.m.setAttribute('aria-pressed', String(c.mute)); c.row.classList.toggle('off', !heard(c)); c.row.classList.toggle('is-solo', c.solo); c.row.classList.toggle('is-mute', c.mute); });
      rig.level(3, swap ? 1 : 0); orig.setAttribute('aria-pressed', String(isOrig)); draw();
    }
    function draw() {
      var d = window.devicePixelRatio || 1, pos = v.currentTime / (v.duration || len);
      ch.forEach(function (c) {
        var w = c.cv.clientWidth, h = c.cv.clientHeight, x = c.cv.getContext('2d'); if (!w) return;
        if (c.cv.width !== Math.round(w * d)) { c.cv.width = Math.round(w * d); c.cv.height = Math.round(h * d); }
        x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
        var n = Math.min(260, Math.floor(w / 4)), st = w / n, ok = heard(c);
        for (var i = 0; i < n; i++) { var b = Math.max(1.5, c.p[Math.floor(i * 260 / n)] / 100 * h); x.fillStyle = !ok ? '#2a302e' : pos > 0 && i / n <= pos ? '#7fd934' : '#5b6461'; x.fillRect(i * st, (h - b) / 2, 1.9, b); }
      });
    }
    function loop() {
      if (v.paused || v.ended) return;
      if (on && rig.now && !v.seeking) { var gap = rig.time() - (AC.outputLatency || AC.baseLatency || 0) - v.currentTime; if (Math.abs(gap) > .7) rig.start(v.currentTime); else v.playbackRate = Math.abs(gap) < .02 ? 1 : 1 + Math.max(-.12, Math.min(.12, gap * .7)); }
      var k = Math.min(259, Math.floor(v.currentTime / (v.duration || len) * 260));
      pulse(isOrig ? .4 : Math.max.apply(0, ch.map(function (c) { return heard(c) ? c.p[k] / 100 : 0; }))); draw(); requestAnimationFrame(loop);
    }
    function touch(play) { audio(); engage(); apply(); if (play && v.paused) v.play().catch(function () {}); }
    ch.forEach(function (c) {
      c.s.addEventListener('click', function () { isOrig = false; c.solo = !c.solo; if (c.solo) c.mute = false; touch(true); });
      c.m.addEventListener('click', function () { isOrig = false; c.mute = !c.mute; if (c.mute) c.solo = false; touch(false); });
    });
    orig.addEventListener('click', function () { isOrig = !isOrig; touch(isOrig); });
    v.addEventListener('playing', function () { if (!rig.now) run(); requestAnimationFrame(loop); });
    ['pause', 'ended', 'waiting', 'seeking'].forEach(function (e) { v.addEventListener(e, function () { rig.halt(); v.playbackRate = 1; if (e !== 'seeking') pulse(0); draw(); }); });
    v.addEventListener('seeked', function () { run(); draw(); });
    v.addEventListener('volumechange', function () { if (on && !v.muted) v.muted = true; });
    window.addEventListener('resize', draw); draw();
  });

  /* Reel: uno in scena, gli altri a portata di tocco */
  var pickers = $$('.pickers button');
  if (pickers.length) (function () {
    var reels = $$('.reel');
    function show(id, go) {
      if (!reels.some(function (r) { return r.id === id; })) return false;
      reels.forEach(function (r) { var on = r.id === id; if (!on) $('video', r).pause(); r.hidden = !on; });
      press(pickers, pickers.filter(function (b) { return b.dataset.reel === id; })[0]);
      window.dispatchEvent(new Event('resize'));
      if (go) $('#reels').scrollIntoView();
      return true;
    }
    pickers.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.reel); }); });
    if (!show(location.hash.slice(1), true)) show(reels[0].id);
    window.addEventListener('hashchange', function () { show(location.hash.slice(1), true); });
  })();
  $$('.console').forEach(function (box) {
    var v = $('video', box), go = $('.go', box); v.controls = false;
    go.addEventListener('click', function () { v.play().catch(function () {}); });
    v.addEventListener('play', function () { box.classList.add('on'); v.controls = true; });
    v.addEventListener('ended', function () { box.classList.remove('on'); v.controls = false; });
  });

  /* Striscia dei dischi: scorre da sola, si trascina con dito o mouse, gira all'infinito */
  var strip = $('.strip');
  if (strip) (function () {
    var ul = $('ul', strip), own = $$('li', ul), pos = 0, idle = 0, vis = false, over = false, held = false, drag = null, last = 0;
    [0, 1].forEach(function () { own.forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $('a', c).tabIndex = -1; ul.appendChild(c); }); });
    var all = $$('li', ul);
    function span() { return all[own.length].offsetLeft - all[0].offsetLeft; }
    function wrap() { var s = span(), x = strip.scrollLeft; if (!s) return; if (x < s * .5) strip.scrollLeft = x + s; else if (x > s * 1.6) strip.scrollLeft = x - s; pos = strip.scrollLeft; }
    function rest(ms) { idle = performance.now() + ms; }
    strip.scrollLeft = span(); pos = strip.scrollLeft;
    var quiet; strip.addEventListener('scroll', function () { if (Math.abs(strip.scrollLeft - pos) < 2) return; rest(2200); clearTimeout(quiet); quiet = setTimeout(function () { if (!held && !drag) wrap(); }, 160); }, { passive: true });
    strip.addEventListener('touchstart', function () { held = true; }, { passive: true });
    ['touchend', 'touchcancel'].forEach(function (e) { strip.addEventListener(e, function () { held = false; rest(2200); }, { passive: true }); });
    strip.addEventListener('mouseenter', function () { over = true; }); strip.addEventListener('mouseleave', function () { over = false; });
    strip.addEventListener('dragstart', function (e) { e.preventDefault(); });
    strip.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button === 0) { wrap(); drag = { x: e.clientX, s: strip.scrollLeft, moved: false, v: 0, at: e.clientX }; } });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return; var d = e.clientX - drag.x; if (Math.abs(d) > 5) { drag.moved = true; strip.classList.add('drag'); }
      if (drag.moved) { strip.scrollLeft = drag.s - d; drag.v = drag.v * .6 + (drag.at - e.clientX) * .4; drag.at = e.clientX; }
    });
    window.addEventListener('pointerup', function () {
      if (!drag) return; var g = drag; drag = null; strip.classList.remove('drag'); rest(1800); if (!g.moved) return;
      strip.addEventListener('click', stopClick, { capture: true, once: true }); setTimeout(function () { strip.removeEventListener('click', stopClick, true); }, 50);
      var v = g.v; (function coast() { if (drag || Math.abs(v) < .4 || calm) { wrap(); return; } strip.scrollLeft += v; v *= .94; requestAnimationFrame(coast); })();
    });
    function stopClick(e) { e.preventDefault(); e.stopPropagation(); }
    strip.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); rest(4000); strip.scrollBy({ left: d * all[1].offsetWidth, behavior: calm ? 'auto' : 'smooth' }); } });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(strip);
    if (!calm) (function f(t) {
      requestAnimationFrame(f); var dt = Math.min(50, t - last || 0); last = t;
      if (!vis || over || held || drag || t < idle || strip.contains(document.activeElement)) { pos = strip.scrollLeft; return; }
      if (Math.abs(strip.scrollLeft - pos) > 2) pos = strip.scrollLeft;
      pos += dt * .035; if (pos > span() * 1.6) pos -= span(); strip.scrollLeft = pos;
    })(0);
  })();

  /* Apertura: profondita' con mouse e scorrimento */
  var open0 = $('.open');
  if (open0 && !calm) (function () {
    var tx = 0, ty = 0, x = 0, y = 0, p = -1;
    if (window.matchMedia('(hover:hover)').matches) open0.addEventListener('pointermove', function (e) { tx = e.clientX / window.innerWidth - .5; ty = e.clientY / window.innerHeight - .5; });
    (function f() {
      requestAnimationFrame(f); var q = Math.min(1.1, window.scrollY / open0.offsetHeight); if (q >= 1.1 && p >= 1.1) return;
      if (Math.abs(tx - x) + Math.abs(ty - y) < .0005 && q === p) return;
      x += (tx - x) * .06; y += (ty - y) * .06; p = q;
      open0.style.setProperty('--mx', x.toFixed(4)); open0.style.setProperty('--my', y.toFixed(4)); open0.style.setProperty('--p', p.toFixed(4));
    })();
  })();

  /* Spettro in fondo alle aperture: respira da solo, si alza vicino al mouse e con la musica */
  $$('.spec').forEach(function (c) {
    var x = c.getContext('2d'), w = 0, h = 0, n = 0, lv = [], mx = -1, seenIt = true, box = c.parentNode;
    function size() { var d = Math.min(2, window.devicePixelRatio || 1); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); n = Math.floor(w / (w < 700 ? 7 : 10)); if (calm) paint(900); }
    function paint(t) {
      x.clearRect(0, 0, w, h); var st = w / n, g = x.createLinearGradient(0, h, 0, 0); g.addColorStop(0, 'rgba(127,217,52,.95)'); g.addColorStop(1, 'rgba(88,171,24,.12)'); x.fillStyle = g;
      for (var i = 0; i < n; i++) {
        var u = i / n, edge = .35 + .65 * Math.pow(Math.abs(u - .5) * 2, 1.2);
        var v = (.5 + .5 * Math.sin(t / 620 + i * .55)) * (.5 + .5 * Math.sin(t / 1430 - i * .21)) * .55 + Math.abs(Math.sin(t / 240 + i * 1.7)) * .1;
        if (mx >= 0) v += .55 * Math.exp(-Math.pow((u - mx) * 11, 2));
        v = Math.min(1, v * edge * (1 + amp * 1.6) + .03); lv[i] = (lv[i] || 0) + (v - (lv[i] || 0)) * .14; if (calm) lv[i] = v;
        x.fillRect(i * st, h - lv[i] * h, st * .56, lv[i] * h);
      }
    }
    size(); window.addEventListener('resize', function () { if (c.clientWidth !== w) size(); });
    if (calm) return;
    box.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') mx = e.clientX / w; }); box.addEventListener('pointerleave', function () { mx = -1; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seenIt = e[0].isIntersecting; }).observe(c);
    (function f(t) { requestAnimationFrame(f); if (seenIt && !document.hidden) paint(t); })(0);
  });

  /* Recensioni: tutte alte uguali, il resto si apre a richiesta */
  $$('.car figure').forEach(function (f) {
    var q = $('blockquote', f), b = $('.more', f);
    function check() { if (b.getAttribute('aria-expanded') === 'false') b.hidden = q.scrollHeight < q.clientHeight + 4; }
    b.addEventListener('click', function () { var on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', String(on)); b.textContent = on ? 'Show less' : 'Read it all'; f.classList.toggle('all', on); });
    check(); window.addEventListener('resize', check); if (document.fonts) document.fonts.ready.then(check);
  });

  /* Recensioni */
  var car = $('.car');
  if (car) (function () {
    var tr = $('.car-track', car), figs = $$('figure', car), dots = $('.dots', car), at = 0, hold = calm, vis = false;
    figs.forEach(function (f, i) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show review ' + (i + 1)); b.addEventListener('click', function () { hold = true; go(i); }); dots.appendChild(b); });
    function mark() { $$('button', dots).forEach(function (b, i) { b.setAttribute('aria-current', String(i === at)); }); }
    function last() { return tr.scrollLeft >= tr.scrollWidth - tr.clientWidth - 8; }
    function go(i) { at = (i + figs.length) % figs.length; tr.scrollTo({ left: figs[at].offsetLeft - figs[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' }); mark(); }
    var tm; tr.addEventListener('scroll', function () { clearTimeout(tm); tm = setTimeout(function () { if (last() && at >= figs.length - 2) return; at = Math.round(tr.scrollLeft / (figs[1].offsetLeft - figs[0].offsetLeft)); mark(); }, 120); }, { passive: true });
    $$('.arrows button', car).forEach(function (b) { b.addEventListener('click', function () { hold = true; go(+b.dataset.d > 0 ? (last() ? 0 : at + 1) : at - 1); }); });
    ['pointerdown', 'focusin'].forEach(function (e) { tr.addEventListener(e, function () { hold = true; }); });
    var over = false; car.addEventListener('mouseenter', function () { over = true; }); car.addEventListener('mouseleave', function () { over = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }, { threshold: .4 }).observe(car);
    setInterval(function () { if (!hold && !over && vis) go(last() ? 0 : at + 1); }, 6000);
    mark();
  })();

  /* Filtri dei lavori */
  var filters = $$('.filters button');
  if (filters.length) {
    var items = $$('.work'), count = $('#count'), ready = false;
    var apply = function (f) {
      var n = 0;
      items.forEach(function (i) { var ok = f === 'all' || (' ' + i.dataset.tags + ' ').indexOf(' ' + f + ' ') > -1; i.hidden = !ok; i.classList.remove('pop'); if (ok) { if (ready) { void i.offsetWidth; i.classList.add('in', 'pop'); i.style.setProperty('--k', Math.min(n, 14)); } n++; } });
      press(filters, filters.filter(function (b) { return b.dataset.f === f; })[0]); count.textContent = n + ' works shown';
    };
    var fromUrl = function () { var h = location.hash.slice(1); return filters.some(function (b) { return b.dataset.f === h; }) ? h : 'all'; };
    filters.forEach(function (b) { b.addEventListener('click', function () { history.replaceState(null, '', b.dataset.f === 'all' ? location.pathname : '#' + b.dataset.f); apply(b.dataset.f); var g = $('.grid').getBoundingClientRect().top; if (g < 0) window.scrollTo({ top: window.scrollY + g - 160 }); }); });
    window.addEventListener('hashchange', function () { apply(fromUrl()); });
    apply(fromUrl()); ready = true;
  }

  /* Modulo */
  var form = $('#contact-form');
  if (form && window.fetch) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = $('button[type=submit]', form), st = $('.status', form);
    btn.disabled = true; btn.textContent = 'Sending'; st.textContent = '';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; form.reset(); st.textContent = 'Message sent. Your reply will come to the email address you entered.'; })
      .catch(function () { st.textContent = 'The message was not sent. Check your connection and try again, or write to nicoloparacchini@gmail.com.'; })
      .then(function () { btn.disabled = false; btn.textContent = 'Send message'; });
  });
});
