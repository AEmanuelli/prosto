import pathlib
SITE_URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
from playwright.sync_api import sync_playwright
JS = """(pAcc)=>{
  let day='2026-12-11'; TODAY_OVERRIDE=day; S=blank(); S.cfg.toutOuvert=false;
  const log=[]; let rnd=1; const R=()=>{rnd=(rnd*16807)%2147483647; return rnd/2147483647;};
  for(let d=0; d<45; d++){
    const q=buildSession(); let n=0;
    for(const it of q){ if(it.type==='fiche'){cs(it.comp).fiche=true; continue;}
      const fmt=it.gen?(it.type):it.type; const ok=R()<pAcc; record(it.comp,ok,fmt,it.niveau||it.niv||1,it.id); n++; }
    // un exercice long tous les 3 jours si prérequis
    if(d%3===2){ const p=C.problemes.find(p=>p.comps.every(id=>base(id)) && !(S.papier[p.id]&&S.papier[p.id].score>=0.6)); if(p){ const sc=R()<pAcc?0.7:0.4; S.papier[p.id]={score:sc,d:day}; p.comps.forEach(c=>record(c,sc>=0.6,'papier',3)); } }
    if(d%5===0||d===44) log.push(day+' items '+n+' maitrisées '+ORDER.filter(id=>cs(id).maitrise).length+' dues '+dueReviews().length+' frontière '+frontier().slice(0,2).join(','));
    day=addDays(day,1); TODAY_OVERRIDE=day;
  }
  const notm=ORDER.filter(id=>!cs(id).maitrise).map(id=>id+':'+(masteryCheck(id)[0]||locked(id)||'')); return log.concat(['non maîtrisées: '+notm.join(' | ')]);
}"""
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); pg.goto(SITE_URL); pg.wait_for_timeout(400)
    for acc in (0.6,0.85):
        print("=== taux de réussite",acc)
        for l in pg.evaluate(JS, acc): print(l)
    b.close()
