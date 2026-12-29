/* Uso:  node aggiorna.js
   Controlla i file in "contenuti" e riscrive i blocchi segnati con data-blocco nelle pagine.
   Tutto il resto dell'HTML non viene toccato, quindi puoi modificarlo a mano. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
process.chdir(__dirname);
const C = require('./assets/js/contenuti.js');
const read = f => fs.readFileSync(f, 'utf8');
const errori = [];
let lav, rec;
const a = read('contenuti/lavori.json'), b = read('contenuti/recensioni.json');
try { lav = JSON.parse(a); } catch (e) { errori.push('contenuti/lavori.json: ' + e.message); }
try { rec = JSON.parse(b); } catch (e) { errori.push('contenuti/recensioni.json: ' + e.message); }
if (!errori.length) {
  const tipi = ['records', 'composition', 'games', 'podcasts'];
  const img = (p, chi) => { if (!/^https?:/.test(p || '') && !fs.existsSync(p || '-')) errori.push(chi + ': copertina non trovata, ' + p); };
  lav.lavori.forEach(w => {
    const chi = [w.artista, w.titolo].filter(Boolean).join(' - ') || 'lavoro senza nome';
    ['artista', 'anno', 'ruolo', 'link'].forEach(k => { if (!w[k]) errori.push(chi + ': manca "' + k + '"'); });
    if (!Array.isArray(w.tipo) || !w.tipo.length || w.tipo.some(t => !tipi.includes(t))) errori.push(chi + ': "tipo" deve contenere ' + tipi.join(', '));
    img(w.copertina, chi);
  });
  img(lav.in_evidenza.copertina, 'in_evidenza');
  rec.forEach(r => { if (!r.testo.toLowerCase().includes(r.frase.toLowerCase())) errori.push('Recensione di ' + r.nome + ': "frase" deve essere copiata parola per parola da "testo"'); });
}
if (errori.length) { console.error('Niente e\' stato modificato. Da sistemare:\n- ' + errori.join('\n- ')); process.exit(1); }

const blocchi = C.blocchi(lav, rec), sigla = C.impronta(a + b);
const v = f => crypto.createHash('md5').update(read(f)).digest('hex').slice(0, 8);
for (const f of ['index.html', 'works.html', 'about.html', '404.html']) {
  let h = read(f);
  for (const k in blocchi) h = h.replace(new RegExp('(<(\\w+)[^>]*data-blocco="' + k + '"[^>]*>)[\\s\\S]*?(</\\2><!--/' + k + '-->)'), (m, x, t, y) => x + '\n' + blocchi[k] + '\n' + y);
  h = h.replace(/data-contenuti="[^"]*"/, 'data-contenuti="' + sigla + '"')
       .replace(/(assets\/(?:css|js)\/[\w-]+\.(?:css|js))(\?v=\w+)?"/g, (m, p) => p + '?v=' + v(p) + '"');
  fs.writeFileSync(f, h);
}
console.log('Fatto: ' + lav.lavori.length + ' lavori, ' + rec.length + ' recensioni.');
