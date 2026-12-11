global.window = globalThis;
require('../lib.js'); require('../contenu.js');
const katex = require('katex');
const C = globalThis.CONTENU; const errs = []; const warn = [];
const comp = Object.fromEntries(C.competences.map(c => [c.id, c]));
const ids = new Set();
let nMath = 0;
function texCheck(where, s) {
  if (typeof s !== 'string') return;
  // $$...$$ puis $...$
  const re = /\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g; let m; let rest = s;
  while ((m = re.exec(s))) { nMath++; const t = m[1] || m[2]; try { katex.renderToString(t, { throwOnError: true, displayMode: !!m[1] }); } catch (e) { errs.push(`KaTeX ${where}: ${t.slice(0, 60)} -> ${e.message.slice(0, 80)}`); } }
  const stripped = s.replace(re, '');
  if (stripped.includes('$')) errs.push(`$ non apparié dans ${where}: ${s.slice(0, 80)}`);
}
function walk(where, o) { if (typeof o === 'string') texCheck(where, o); else if (Array.isArray(o)) o.forEach((x, i) => walk(where + '[' + i + ']', x)); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (typeof v !== 'function') walk(where + '.' + k, v); }
for (const c of C.competences) {
  if (ids.has(c.id)) errs.push('id dupliqué ' + c.id); ids.add(c.id);
  if (!C.chapitres.find(ch => ch.id === c.ch)) errs.push('chapitre inconnu ' + c.id);
  c.deps.forEach(d => { if (!comp[d]) errs.push(`dep inconnue ${c.id}->${d}`); });
  if (!c.fiche || c.fiche.length < 80) errs.push('fiche courte ' + c.id);
  if (!(c.poids >= 1 && c.poids <= 5)) errs.push('poids ' + c.id);
  walk('comp ' + c.id, c);
}
const seen = new Set();
const visit = (id, st = []) => { if (st.includes(id)) { errs.push('cycle ' + st.concat(id).join('>')); return; } comp[id].deps.forEach(d => visit(d, st.concat(id))); };
C.competences.forEach(c => visit(c.id));
const TYPES = ['qcm', 'hyp', 'cex', 'outil', 'trou', 'err', 'ordre', 'simu'];
const perComp = {};
for (const it of C.items) {
  if (seen.has(it.id)) errs.push('item dupliqué ' + it.id); seen.add(it.id);
  if (!comp[it.comp]) errs.push('item comp inconnue ' + it.id);
  if (!TYPES.includes(it.type)) errs.push('type ' + it.id);
  (perComp[it.comp] = perComp[it.comp] || new Set()).add(it.type);
  if (it.choix) { const ok = it.choix.filter(c => c.ok).length; if (ok !== 1) errs.push(`${it.id}: ${ok} bonnes réponses`); it.choix.forEach((c, k) => { if (!c.fb) errs.push(`${it.id}: choix ${k} sans retour`); }); if (it.choix.length < 3) warn.push(it.id + ' <3 choix'); }
  if (['qcm', 'hyp', 'cex', 'outil', 'trou'].includes(it.type) && !it.choix) errs.push(it.id + ' sans choix');
  if (it.type === 'err') { if (!(it.fausse >= 0 && it.fausse < it.lignes.length)) errs.push(it.id + ' fausse'); if (!it.explication) errs.push(it.id + ' explication'); }
  if (it.type === 'ordre' && !(it.etapes.length >= 3)) errs.push(it.id + ' ordre court');
  if (it.type === 'simu' && !['markov', 'poisson', 'doob'].includes(it.simu)) errs.push(it.id + ' simu');
  walk('item ' + it.id, it);
}
for (const p of C.problemes) { p.comps.forEach(c => { if (!comp[c]) errs.push(`pb ${p.id} comp ${c}`); }); p.questions.forEach((q, k) => { if (!q.corrige || !(q.criteres || []).length) errs.push(`pb ${p.id} q${k + 1}`); }); walk('pb ' + p.id, p); }
for (const t of C.test) { t.questions.forEach((q, k) => { if (!q.corrige || !(q.criteres || []).length) errs.push(`test ${t.id} q${k + 1}`); }); walk('test ' + t.id, t); }
C.simulations.forEach(s => walk('sim ' + s.id, s));
(C.theoremes||[]).forEach(t => { walk('thm ' + t.id, {n:t.nom,e:t.enonce,h:t.hyp,no:t.note}); if(t.comp && !comp[t.comp]) errs.push('thm comp ' + t.id); (t.motifs||[]).forEach(m => { try { new RegExp(m,'gi'); } catch(e) { errs.push('regex ' + t.id + ' ' + m); } }); });
// instances de générateurs : KaTeX
for (const [gid, g] of Object.entries(C.generateurs)) { if (!comp[g.comp]) errs.push('gen comp ' + gid); for (let niv = 1; niv <= (g.niveaux || 1); niv++) for (let s = 1; s <= 15; s++) { const r = g.gen(PS.makeRng(s * 101 + niv), niv); walk('gen ' + gid, { e: r.enonce, c: r.correction, st: (r.etapes || []).map(x => [x.t, x.sol, x.r && x.r.noms]), ch: r.reponse.choix }); } }
// couverture : formats par compétence, problèmes pour les poids forts
const gens = {}; Object.values(C.generateurs).forEach(g => gens[g.comp] = (gens[g.comp] || 0) + 1);
const probs = {}; C.problemes.forEach(p => p.comps.forEach(c => probs[c] = (probs[c] || 0) + 1));
const rows = C.competences.map(c => `${c.id.padEnd(4)} poids ${c.poids} items ${C.items.filter(i => i.comp === c.id).length} formats [${[...(perComp[c.id] || [])].join(',')}] gen ${gens[c.id] || 0} pb ${probs[c.id] || 0}`);
console.log(rows.join('\n'));
C.competences.forEach(c => { const n = C.items.filter(i => i.comp === c.id).length + (gens[c.id] || 0); if (n < 2) warn.push('peu d\'exercices ' + c.id); if (c.poids >= 4 && !probs[c.id] && c.ch !== 'T') warn.push('poids fort sans exercice long ' + c.id); });
console.log('\nformules KaTeX vérifiées :', nMath, '| compétences', C.competences.length, '| items', C.items.length, '| générateurs', Object.keys(C.generateurs).length, '| problèmes', C.problemes.length, '| test', C.test.length);
console.log('ERREURS', errs.length); errs.slice(0, 40).forEach(e => console.log('  ' + e));
console.log('AVERTISSEMENTS', warn.length); warn.forEach(e => console.log('  ' + e));
