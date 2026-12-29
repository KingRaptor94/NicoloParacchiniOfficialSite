(function () {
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
  var bar = $('.progress'), heroBg = $('.hero-bg'), wides = $$('.wide'), queued = false;
  function onScroll() {
    queued = false;
    var y = window.scrollY, vh = window.innerHeight, max = document.documentElement.scrollHeight - vh;
    bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    head.classList.toggle('solid', y > 40);
    if (calm) return;
    if (heroBg && y < vh * 1.2) heroBg.style.transform = 'translateY(' + y * .3 + 'px) scale(' + (1 + y / vh * .08) + ')';
    wides.forEach(function (w) { var r = w.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) w.firstElementChild.style.transform = 'translateY(' + (r.top + r.height / 2 - vh / 2) * -.12 + 'px)'; });
  }
  window.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Comparsa degli elementi */
  var rv = $$('.rv');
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

  /* Confronto prima / dopo */
  var deck = $('#deck');
  if (deck) (function () {
    var data = JSON.parse($('#deck-data').textContent);
    var raw = new Audio(), fin = new Audio(), all = [raw, fin];
    var canvas = $('canvas', deck), ctx = canvas.getContext('2d'), range = $('input', deck);
    var play = $('.play', deck), time = $('.time', deck), tracks = $$('.tracks button', deck), ab = $$('.ab button', deck);
    var cur = 0, mode = 'final', playing = false, drag = false, grow = calm ? 1 : 0, abBox = $('.ab', deck);
    all.forEach(function (a) { a.preload = 'none'; });

    function draw() {
      var d = window.devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * d)) { canvas.width = w * d; canvas.height = h * d; }
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
      var t = data[cur], n = Math.min(220, Math.floor(w / 4)), step = w / n, pos = Number(range.value) / 1000;
      var up = Math.max.apply(0, t.raw), down = Math.max.apply(0, t.final), unit = (h - 4) / (up + down), mid = up * unit + 2;
      for (var i = 0; i < n; i++) {
        var k = Math.floor(i * 220 / n), done = i / n <= pos;
        [['raw', -1], ['final', 1]].forEach(function (s) {
          var v = Math.max(2, t[s[0]][k] * unit * Math.min(1, Math.max(0, grow * 2 - i / n)));
          ctx.fillStyle = s[0] === mode ? (done && pos > 0 ? '#86e23a' : '#e9ecdf') : '#3f484b';
          ctx.fillRect(i * step, s[1] < 0 ? mid - 1 - v : mid + 1, Math.max(1.5, step - 1.6), v);
        });
      }
    }
    function intro() {
      if (calm) { grow = 1; return draw(); }
      var t0 = performance.now(); (function f(t) { grow = Math.min(1, Math.max(.01, (t - t0) / 1100)); draw(); if (grow < 1) requestAnimationFrame(f); })(t0);
    }
    function setMode(m) {
      mode = m; raw.muted = m !== 'raw'; fin.muted = m !== 'final';
      press(ab, ab.filter(function (b) { return b.dataset.mode === m; })[0]); abBox.classList.toggle('b', m === 'final'); draw();
    }
    function ui() {
      play.classList.toggle('on', playing); play.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    }
    function stop() { if (!playing) return; playing = false; all.forEach(function (a) { a.pause(); }); ui(); }
    stopOthers.push(stop);
    function start() {
      solo(stop); playing = true; ui(); raw.currentTime = fin.currentTime;
      all.forEach(function (a) { a.play().catch(function () { stop(); }); });
      requestAnimationFrame(tick);
    }
    function tick() {
      if (!playing) return;
      if (fin.duration && !drag) range.value = fin.currentTime / fin.duration * 1000;
      time.textContent = clock(fin.currentTime) + ' / ' + clock(fin.duration || data[cur].length);
      if (Math.abs(raw.currentTime - fin.currentTime) > .08 && !raw.seeking && raw.readyState > 1 && fin.readyState > 1) raw.currentTime = fin.currentTime;
      draw(); requestAnimationFrame(tick);
    }
    function load(i) {
      var was = playing; stop(); cur = i;
      raw.src = data[i].src + 'pre.mp3'; fin.src = data[i].src + 'post.mp3';
      range.value = 0; time.textContent = '0:00 / ' + clock(data[i].length); press(tracks, tracks[i]); setMode(mode); if (grow) intro();
      if (was) start();
    }
    fin.addEventListener('ended', function () { stop(); all.forEach(function (a) { a.currentTime = 0; }); range.value = 0; draw(); });
    play.addEventListener('click', function () { playing ? stop() : start(); });
    ab.forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });
    tracks.forEach(function (b, i) { b.addEventListener('click', function () { if (i !== cur) load(i); }); });
    range.addEventListener('input', function () { drag = true; draw(); });
    range.addEventListener('change', function () {
      drag = false; var len = fin.duration || data[cur].length, t = range.value / 1000 * len;
      if (!playing) start();
      var go = function () { all.forEach(function (a) { a.currentTime = t; }); };
      fin.readyState ? go() : fin.addEventListener('loadedmetadata', go, { once: true });
    });
    load(0);
    window.addEventListener('resize', draw);
    if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return; o.disconnect(); intro();
        all.forEach(function (a) { a.preload = 'auto'; if (!playing && !a.readyState) a.load(); });
      }, { threshold: .4 });
      o.observe($('.wave', deck));
    } else intro();
  })();

  /* Video con mixer: Solo e Mute su ogni traccia.
     A mixer neutro suona il mix completo dentro al video; appena si tocca S o M suonano le tracce separate. */
  $$('.console').forEach(function (box) {
    var v = $('video', box), rows = $$('.lane-row', box), orig = $('.orig', box);
    var stop = function () { v.pause(); };
    stopOthers.push(stop);
    v.addEventListener('play', function () { solo(stop); });
    if (!rows.length) return;
    var peaks = JSON.parse($('script', box).textContent), isOrig = false, len = +box.dataset.len;
    var ch = rows.map(function (r) {
      var a = new Audio(r.dataset.src); a.preload = 'none';
      return { row: r, a: a, s: $('.s', r), m: $('.m', r), solo: false, mute: false, p: peaks[r.dataset.k], cv: $('canvas', r), rg: $('input', r) };
    });
    var oa = new Audio(box.dataset.orig); oa.preload = 'none';
    function neutral() { return !ch.some(function (c) { return c.solo || c.mute; }); }
    function heard(c) { return !isOrig && !c.mute && (!ch.some(function (x) { return x.solo; }) || c.solo); }
    function sync(a) { if (Math.abs(a.currentTime - v.currentTime) > .08 && !a.seeking) a.currentTime = v.currentTime; }
    function apply() {
      var own = neutral() && !isOrig; v.muted = !own;
      ch.map(function (c) { return [c.a, !own && heard(c)]; }).concat([[oa, isOrig]]).forEach(function (x) {
        if (x[1] && !v.paused && !v.ended) { sync(x[0]); if (x[0].paused) x[0].play().catch(function () {}); } else x[0].pause();
      });
      ch.forEach(function (c) { c.s.setAttribute('aria-pressed', String(c.solo)); c.m.setAttribute('aria-pressed', String(c.mute)); c.row.classList.toggle('off', !heard(c)); });
      orig.setAttribute('aria-pressed', String(isOrig)); draw();
    }
    function draw() {
      var d = window.devicePixelRatio || 1, pos = v.currentTime / (v.duration || len);
      ch.forEach(function (c) {
        var w = c.cv.clientWidth, h = c.cv.clientHeight, x = c.cv.getContext('2d');
        if (c.cv.width !== Math.round(w * d)) { c.cv.width = Math.round(w * d); c.cv.height = Math.round(h * d); }
        x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
        var n = Math.min(260, Math.floor(w / 4)), st = w / n, on = heard(c);
        for (var i = 0; i < n; i++) {
          var b = Math.max(2, c.p[Math.floor(i * 260 / n)] / 100 * h);
          x.fillStyle = !on ? '#40494c' : i / n <= pos && pos > 0 ? '#86e23a' : '#7d888b'; x.fillRect(i * st, (h - b) / 2, Math.max(1.5, st - 1.6), b);
        }
        if (pos > 0) { x.fillStyle = '#fdfbe8'; x.fillRect(pos * w, 0, 2, h); }
        if (document.activeElement !== c.rg) c.rg.value = pos * 1000;
      });
    }
    function loop() { if (v.paused || v.ended) return; ch.forEach(function (c) { if (!c.a.paused) sync(c.a); }); if (!oa.paused) sync(oa); draw(); requestAnimationFrame(loop); }
    function wake() { if (v.paused) v.play().catch(function () {}); }
    ch.forEach(function (c) {
      c.s.addEventListener('click', function () { isOrig = false; c.solo = !c.solo; if (c.solo) c.mute = false; wake(); apply(); });
      c.m.addEventListener('click', function () { isOrig = false; c.mute = !c.mute; if (c.mute) c.solo = false; apply(); });
      c.rg.addEventListener('input', function () { var t = c.rg.value / 1000 * (v.duration || len); if (v.readyState) v.currentTime = t; else { v.addEventListener('loadedmetadata', function () { v.currentTime = t; }, { once: true }); v.preload = 'metadata'; v.load(); } });
    });
    orig.addEventListener('click', function () { isOrig = !isOrig; if (isOrig) wake(); apply(); });
    v.addEventListener('playing', function () { apply(); requestAnimationFrame(loop); });
    ['pause', 'ended', 'waiting'].forEach(function (e) { v.addEventListener(e, function () { ch.forEach(function (c) { c.a.pause(); }); oa.pause(); draw(); }); });
    v.addEventListener('seeked', function () { apply(); });
    window.addEventListener('resize', draw); draw();
    if ('IntersectionObserver' in window) { var o = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; o.disconnect(); ch.forEach(function (c) { c.a.preload = 'auto'; if (c.a.paused) c.a.load(); }); }, { threshold: .3 }); o.observe(box); }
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
})();
