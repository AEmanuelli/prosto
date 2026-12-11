global.window=globalThis; require('../lib.js'); require('../contenu.js');
const {compare,parseExpr,Q}=PS; let n=0,fail=[];
function forms(v){ // formes équivalentes
  const e=parseExpr(v); const out=[v, v.replace(/\*/g,' * ')];
  if(e.x){ const a=e.x.n,b=e.x.d; out.push(`${2n*a}/${2n*b}`, `(${a})/(${b})`, `\\frac{${a}}{${b}}`, (Number(a)/Number(b)).toFixed(7).replace('.',','));
           if(b!==1n) out.push(`${a/b}+${a%b}/${b}`.replace('+-','-')); }
  else out.push(e.f.toPrecision(8));
  return out; }
for(const [gid,g] of Object.entries(CONTENU.generateurs)) for(let niv=1;niv<=(g.niveaux||1);niv++) for(let s=1;s<=30;s++){
  const r=g.gen(PS.makeRng(s*13+niv),niv); const rep=r.reponse; const vals=rep.type==='nombre'?[rep.valeur]:rep.type==='vecteur'?rep.valeurs:[];
  for(const v of vals){ for(const f of forms(v)){ n++; const c=compare(f,v); if(!c.ok) fail.push(`${gid}: « ${f} » refusé pour ${v}`); }
    const e=parseExpr(v); const wrong=e.x? e.x.add(new Q(1n,97n)).toString() : String(e.f*1.01); n++; if(compare(wrong,v).ok) fail.push(`${gid}: faux accepté ${wrong} pour ${v}`);
    const wrong2=e.x? e.x.add(new Q(1n,97n)).num().toFixed(5) : null; if(wrong2){n++; if(compare(wrong2,v).ok && Math.abs(1/97)>5e-3*Math.max(1,Math.abs(e.f))) fail.push(`${gid}: décimal faux accepté ${wrong2} pour ${v}`);} }
}
console.log('comparaisons',n,'échecs',fail.length); fail.slice(0,15).forEach(x=>console.log(' ',x));
