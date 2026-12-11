// Charge lib.js + contenu (générateurs) sous Node et produit des instances pour vérification
global.window = globalThis;
globalThis.CONTENU = { generateurs: {}, items: [], competences: [], chapitres: [], problemes: [], simulations: [], test: [] };
require('../lib.js');
const fs = require('fs');
const files = process.argv.slice(2);
for (const f of files) { eval(fs.readFileSync(f, 'utf8')); }
const out = {}; let errors = 0;
for (const [id, g] of Object.entries(CONTENU.generateurs)) {
  out[id] = [];
  for (let niv = 1; niv <= (g.niveaux || 1); niv++) for (let seed = 1; seed <= 40; seed++) {
    try { const r = g.gen(PS.makeRng(seed * 7919 + niv), niv); out[id].push({ niv, seed, enonce: r.enonce, reponse: r.reponse, donnees: r.donnees, etapes: (r.etapes || []).map(e => ({ r: e.r || null })) }); }
    catch (e) { errors++; console.error(id, niv, seed, e.message); }
  }
}
fs.writeFileSync('./instances.json', JSON.stringify(out));
console.log('generators', Object.keys(out).length, 'errors', errors);
for (const [id, arr] of Object.entries(out)) { const distinct = new Set(arr.map(a => a.enonce)).size; console.log(id.padEnd(22), 'instances', arr.length, 'distinct', distinct); }
