import pathlib
SITE_URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=2)
    errs=[]; pg.on("pageerror",lambda e: errs.append(str(e))); pg.on("console",lambda m: errs.append(m.text) if m.type=="error" else None)
    pg.goto(SITE_URL); pg.wait_for_timeout(500)
    # forcer stage 1 sur K7 et ouvrir une séance ciblée via l'API interne
    pg.evaluate("""()=>{S.comp['K3']={tent:[],niv:1,box:0,due:null,maitrise:false,stage:0,fiche:true,ok:3,n:3}; S.comp['K7']={tent:[],niv:2,box:0,due:null,maitrise:false,stage:1,fiche:true,ok:0,n:1}; save(); vSkill('K7');}""")
    pg.click("text=S'entraîner sur cette compétence"); pg.wait_for_timeout(300)
    for k in range(8):
        t=pg.locator(".tag.k").first.inner_text()
        if t in ("exemple résolu","calcul"):
            pg.screenshot(path=f"captures/ex{k}.png",full_page=True)
            # répondre juste en lisant la solution depuis le générateur
            sol=pg.evaluate("()=>{const it=SESSION.queue[SESSION.i]; return it.gen? (function(){const g=C.generateurs[it.gen]; const r=g.gen(PS.makeRng(it.seed),it.niv||1); return r;})():null}")
            ins=pg.locator("input.ans:not([disabled])")
            # remplir avec les valeurs attendues des étapes à faire (dans l'ordre)
            vals=[]
            for st in sol["etapes"]:
                r=st.get("r")
                if r: vals.append(r)
            flat=[]
            for r in vals: flat+= [r["valeur"]] if r["type"]=="nombre" else (r.get("valeurs") or [])
            if t=="calcul": flat=[sol["reponse"]["valeur"]] if sol["reponse"]["type"]=="nombre" else sol["reponse"].get("valeurs",[])
            n=ins.count(); flat=flat[-n:] if n else []
            for i in range(n): ins.nth(i).fill(flat[i])
            if pg.locator("button:has-text('Valider')").count(): pg.click("button:has-text('Valider')")
            pg.wait_for_timeout(150); pg.screenshot(path=f"captures/ex{k}b.png",full_page=True)
            print(k,t,"ok" if pg.locator(".fb.ok").count() else ("graded-no" if pg.locator(".fb.ko").count() else "non noté"))
        else:
            if pg.locator("text=Voir les choix").count(): pg.click("text=Voir les choix")
            if pg.locator("button.choice").count(): pg.locator("button.choice").first.click()
            print(k,t)
        nx=pg.locator("button:has-text('Continuer'), button:has-text('Terminer')")
        if not nx.count(): print("bloqué"); break
        nx.first.click(); pg.wait_for_timeout(150)
        if pg.locator("h1:has-text('Séance terminée')").count(): break
    print("stage K7:",pg.evaluate("S.comp['K7'].stage"), "erreurs:",errs)
    b.close()
