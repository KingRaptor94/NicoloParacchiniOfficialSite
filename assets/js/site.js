(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function press(list, on) { list.forEach(function (b) { b.setAttribute('aria-pressed', String(b === on)); }); }
  function clock(t) { t = Math.floor(t || 0); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }

  /* Un solo suono alla volta in tutta la pagina */
  var stopOthers = [];
  function solo(me) { stopOthers.forEach(function (s) { if (s !== me) s(); }); }

  /* Menu telefono */
  var menu = $('.menu-btn'), nav = $('.nav');
  if (menu) {
    var setMenu = function (open) {
      nav.classList.toggle('open', open);
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? 'Close' : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menu.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); }
    });
    window.matchMedia('(min-width:821px)').addEventListener('change', function () { setMenu(false); });
  }

  /* Confronto prima / dopo */
  var deck = $('#deck');
  if (deck) (function () {
    var data = JSON.parse($('#deck-data').textContent);
    var raw = new Audio(), fin = new Audio(), all = [raw, fin];
    var canvas = $('canvas', deck), ctx = canvas.getContext('2d'), range = $('input', deck);
    var play = $('.play', deck), time = $('.time', deck), tracks = $$('.tracks button', deck), ab = $$('.ab button', deck);
    var cur = 0, mode = 'final', playing = false, drag = false;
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
          var v = Math.max(2, t[s[0]][k] * unit);
          ctx.fillStyle = s[0] === mode ? (done && pos > 0 ? '#ffd21f' : '#fff') : '#6c5ea6';
          ctx.fillRect(i * step, s[1] < 0 ? mid - 1 - v : mid + 1, Math.max(1.5, step - 1.6), v);
        });
      }
    }
    function setMode(m) {
      mode = m; raw.muted = m !== 'raw'; fin.muted = m !== 'final';
      press(ab, ab.filter(function (b) { return b.dataset.mode === m; })[0]); draw();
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
      range.value = 0; time.textContent = '0:00 / ' + clock(data[i].length); press(tracks, tracks[i]); setMode(mode);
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
        if (!e[0].isIntersecting) return; o.disconnect();
        all.forEach(function (a) { a.preload = 'auto'; if (!playing && !a.readyState) a.load(); });
      }, { threshold: .6 });
      o.observe($('.wave', deck));
    }
  })();

  /* Video: mix completo dentro al video, tracce singole a richiesta */
  $$('.reel video').forEach(function (v) {
    var box = v.closest('.reel'), btns = $$('.stems button', box), extra = null, name = '';
    var stop = function () { v.pause(); };
    stopOthers.push(stop);
    function sync() { if (extra && Math.abs(extra.currentTime - v.currentTime) > .1 && !extra.seeking) extra.currentTime = v.currentTime; }
    function go() { if (extra) { sync(); extra.play().catch(function () {}); } }
    v.addEventListener('play', function () { solo(stop); go(); });
    ['pause', 'ended', 'waiting'].forEach(function (e) { v.addEventListener(e, function () { if (extra) extra.pause(); }); });
    v.addEventListener('playing', go);
    v.addEventListener('seeked', sync); v.addEventListener('timeupdate', sync);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        press(btns, b); if (extra) { extra.pause(); extra = null; }
        name = b.dataset.src || ''; v.muted = !!name;
        if (name) { extra = new Audio(name); extra.preload = 'auto'; }
        if (v.paused) v.play().catch(function () {}); else go();
      });
    });
  });

  /* Filtri dei lavori */
  var filters = $$('.filters button');
  if (filters.length) {
    var items = $$('.work'), count = $('#count');
    var apply = function (f) {
      var n = 0;
      items.forEach(function (i) { var ok = f === 'all' || (' ' + i.dataset.tags + ' ').indexOf(' ' + f + ' ') > -1; i.hidden = !ok; if (ok) n++; });
      press(filters, filters.filter(function (b) { return b.dataset.f === f; })[0]); count.textContent = n + ' works shown';
    };
    var fromUrl = function () { var h = location.hash.slice(1); return filters.some(function (b) { return b.dataset.f === h; }) ? h : 'all'; };
    filters.forEach(function (b) { b.addEventListener('click', function () { history.replaceState(null, '', b.dataset.f === 'all' ? location.pathname : '#' + b.dataset.f); apply(b.dataset.f); }); });
    window.addEventListener('hashchange', function () { apply(fromUrl()); });
    apply(fromUrl());
  }

  /* Modulo */
  var form = $('#contact-form');
  if (form && window.fetch) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var btn = $('button', form), st = $('.status', form);
    btn.disabled = true; btn.textContent = 'Sending'; st.textContent = '';
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw 0; form.reset(); st.textContent = 'Message sent. Your reply will come to the email address you entered.'; })
      .catch(function () { st.textContent = 'The message was not sent. Check your connection and try again, or write to nicoloparacchini@gmail.com.'; })
      .then(function () { btn.disabled = false; btn.textContent = 'Send message'; });
  });
})();
