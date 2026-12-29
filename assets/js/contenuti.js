/* Trasforma i file della cartella "contenuti" nei blocchi delle pagine.
   Lo usano sia il sito (nel browser) sia aggiorna.js (con Node). */
(function (root) {
  'use strict';
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function big(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function card(w, i) {
    return '<li class="work' + (i == null ? '' : ' rv') + '"' + (i == null ? '' : ' style="--i:' + i + '"') + ' data-tags="' + e(w.tipo.join(' ')) + '"><a href="' + e(w.link) + '" target="_blank" rel="noopener"><span class="pic"><img src="' + e(w.copertina) + '" alt="" width="400" height="400" loading="lazy"></span><span class="name">' + e(w.artista) + '</span>' + (w.titolo ? '<span class="title">' + e(w.titolo) + '</span>' : '') + '<span class="role-t">' + e(w.ruolo) + ', ' + e(w.anno) + '</span></a></li>';
  }
  function has(w, t) { return w.tipo.indexOf(t) > -1; }
  function list(ws, k) { return ws.map(function (w, i) { return card(w, k ? i % k : null); }).join('\n'); }
  var N = { all: 'Everything', records: 'Records', composition: 'Composition', games: 'Games', podcasts: 'Podcasts' };

  /* nome del blocco -> contenuto */
  function blocchi(d, r) {
    var w = d.lavori, f = d.in_evidenza, n = w.length, games = w.filter(function (x) { return has(x, 'games'); });
    return {
      'lavori-tutti': list(w, 4),
      'filtri': Object.keys(N).map(function (t) { var c = t === 'all' ? n : w.filter(function (x) { return has(x, t); }).length; return '<button type="button" data-f="' + t + '" aria-pressed="' + (t === 'all') + '">' + N[t] + ' ' + c + '</button>'; }).join('\n'),
      'dischi-home': list(w.filter(function (x) { return x.home; })),
      'giochi': list(games, 6),
      'numero-giochi': '<dt>released games</dt><dd data-n="' + games.length + '">' + games.length + '</dd>',
      'numero-lavori': '<dt>works in the portfolio</dt><dd data-n="' + n + '">' + n + '</dd>',
      'vedi-tutti': '<a class="btn" href="works.html">See all ' + n + ' works</a>',
      'ultimo-disco': '<img src="' + e(f.copertina) + '" alt="" width="640" height="640"><span>Latest record<strong>' + e(f.artista) + ', ' + e(f.titolo) + '</strong></span>',
      'in-evidenza': '<img class="feature-bg" src="' + e(f.copertina) + '" alt="" loading="lazy">\n<a class="cover" href="' + e(f.link) + '" target="_blank" rel="noopener" aria-label="Listen to ' + e(f.artista) + '"><img src="' + e(f.copertina) + '" alt="Cover of ' + e(f.titolo) + ' by ' + e(f.artista) + '" width="640" height="640" loading="lazy"></a>\n<div><h2>' + e(f.artista) + ', ' + e(f.titolo) + '</h2><p>' + e(f.testo) + '</p><a class="btn btn-main" href="' + e(f.link) + '" target="_blank" rel="noopener">' + (/youtu/.test(f.link) ? 'Listen on YouTube' : 'Listen now') + '</a></div>',
      'recensioni': r.map(function (x) { var i = x.nome.split(/\s+/).map(function (p) { return p.charAt(0); }).join('').slice(0, 2).toUpperCase(); return '<figure class="spot"><p class="pull" aria-hidden="true">' + e(big(x.frase)) + '</p><blockquote>“' + e(x.testo) + '”</blockquote><button type="button" class="more" aria-expanded="false" hidden>Read it all</button><figcaption><i aria-hidden="true">' + e(i) + '</i><span><strong>' + e(x.nome) + '</strong>' + e(x.chi) + '</span></figcaption></figure>'; }).join('\n')
    };
  }
  /* impronta: dice se i file sono cambiati rispetto a quanto e' gia' scritto nella pagina */
  function impronta(s) { var h = 5381; s = s.replace(/\s+/g, ' '); for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }

  /* Nel browser: se hai modificato i file, aggiorna la pagina prima di avviarla. Se qualcosa non va, resta il contenuto gia' scritto. */
  function sincronizza() {
    var tag = document.documentElement.getAttribute('data-contenuti');
    if (!tag || !root.fetch || !root.Promise) return Promise.resolve();
    var get = function (f) { return fetch('contenuti/' + f, { cache: 'no-cache' }).then(function (x) { if (!x.ok) throw new Error(f); return x.text(); }); };
    var late = false;
    var job = Promise.all([get('lavori.json'), get('recensioni.json')]).then(function (t) {
      if (late || impronta(t[0] + t[1]) === tag) return;
      var b = blocchi(JSON.parse(t[0]), JSON.parse(t[1]));
      Object.keys(b).forEach(function (k) { var el = document.querySelector('[data-blocco="' + k + '"]'); if (el) el.innerHTML = b[k]; });
    }).catch(function (x) { if (root.console) console.warn('Contenuti non aggiornati: controlla i file nella cartella contenuti.', x); });
    return Promise.race([job, new Promise(function (ok) { setTimeout(function () { late = true; ok(); }, 1500); })]);
  }
  var api = { blocchi: blocchi, impronta: impronta, sincronizza: sincronizza };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.Contenuti = api;
})(typeof window === 'undefined' ? this : window);
