import pathlib
SITE_URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
# Test des nouveautés : date d'examen facultative, migration, carnet d'erreurs, récitation des théorèmes
import json, random
from playwright.sync_api import sync_playwright
URL=SITE_URL; KEY="prosto-revisions-v1"; R={"console":[]}
def play(pg, wrong=False, maxk=25):
    seen=[]
    for k in range(maxk):
        if pg.locator("h1:has-text('Séance terminée')").count(): break
        tag=pg.locator(".tag.k").first.inner_text() if pg.locator(".tag.k").count() else "?"; seen.append(tag)
        if pg.locator("text=Voir les choix").count(): pg.click("text=Voir les choix")
        if pg.locator("button:has-text('Retourner la carte')").count():
            pg.click("button:has-text('Retourner la carte')"); cbs=pg.locator("input[type=checkbox]:not([disabled])")
            for i in range(cbs.count()-(1 if wrong else 0)): cbs.nth(i).check()
            pg.click("button:has-text('Valider')")
        elif pg.locator("button.choice:not([disabled])").count():
            ch=pg.locator("button.choice:not([disabled])")
            # mauvais choix si possible : on lit la solution dans l'état n'est pas possible, on prend le hasard
            ch.nth(random.randrange(ch.count())).click()
        elif pg.locator("text=Touche la ligne").count():
            pl=pg.locator("button.pl:not([disabled])"); pl.nth(random.randrange(pl.count())).click()
        elif pg.locator("text=Touche les étapes").count():
            while pg.locator("button.pl:not(.used)").count(): pg.locator("button.pl:not(.used)").first.click()
            pg.click("button:has-text('Valider')")
        elif pg.locator("input.ans:not([disabled])").count() or pg.locator("input[type=checkbox]:not([disabled])").count():
            for i in range(pg.locator("input.ans:not([disabled])").count()): pg.locator("input.ans:not([disabled])").nth(i).fill("12345/7")
            if pg.locator("input[type=checkbox]:not([disabled])").count(): pg.locator("input[type=checkbox]:not([disabled])").first.check()
            pg.click("button:has-text('Valider')")
        nxt=pg.locator("button:has-text('Continuer'), button:has-text('Terminer')")
        if nxt.count(): nxt.first.click()
        else: R["console"].append("BLOQUÉ sur "+tag); break
        pg.wait_for_timeout(80)
    return seen
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2); pg=ctx.new_page()
    pg.on("console",lambda m: R["console"].append(f"{m.type}: {m.text}") if m.type in("error","warning") else None)
    pg.on("pageerror",lambda e: R["console"].append("PAGEERROR "+str(e)))
    # 1. migration d'un ancien état
    pg.goto(URL); pg.evaluate(f"localStorage.setItem('{KEY}',JSON.stringify({{v:1,cfg:{{examen:'2027-01-25',toutOuvert:false}},comp:{{}},items:{{}},papier:{{}},test:{{avant:null,apres:null}},journal:[]}}))")
    pg.reload(); pg.wait_for_timeout(500)
    st=pg.evaluate(f"JSON.parse(localStorage.getItem('{KEY}')||'null')"); cfg=pg.evaluate("S.cfg")
    R["migration"]=cfg; R["accueil_sans_date"]=pg.locator("text=À revoir aujourd'hui").count()>0 and pg.locator("text=J−").count()==0
    pg.screenshot(path="/tmp/n-home.png",full_page=True)
    # 2. réglages : activer une date, vérifier l'accueil, la retirer
    pg.click("nav button:has-text('Réglages')"); pg.wait_for_timeout(200)
    R["date_cachee"]=not pg.locator("input[type=date]").is_visible()
    pg.locator("label:has-text(\"J'ai un examen\") input").check(); pg.locator("input[type=date]").fill("2027-02-15"); pg.locator("input[type=date]").dispatch_event("change")
    R["date_mise"]=pg.evaluate("S.cfg.examen")
    pg.screenshot(path="/tmp/n-reglages.png",full_page=True)
    pg.click("nav button:has-text(\"Aujourd'hui\")"); pg.wait_for_timeout(200); R["accueil_avec_date"]=pg.locator("text=J−").count()>0 and pg.locator("text=Ce qui reste avant l'examen").count()>0
    pg.click("nav button:has-text('Réglages')"); pg.locator("label:has-text(\"J'ai un examen\") input").uncheck(); R["date_retiree"]=pg.evaluate("S.cfg.examen")
    # 3. séances avec des erreurs : le carnet se remplit
    pg.evaluate("TODAY_OVERRIDE='2026-12-23'")
    pg.click("nav button:has-text(\"Aujourd'hui\")"); pg.click("button:has-text('Commencer')"); s1=play(pg,wrong=True)
    pg.click("text=Retour à l'accueil"); pg.click("button:has-text('Commencer')"); s1+=play(pg,wrong=True); pg.click("text=Retour à l'accueil")
    R["seance1_types"]=sorted(set(s1)); R["carnet"]=pg.evaluate("openErrors().length"); R["thm"]=pg.evaluate("Object.keys(S.thm).length")
    R["thm_incomplets"]=pg.evaluate("Object.values(S.thm).filter(s=>s.box===-1).length")
    # 4. lendemain : la séance contient des erreurs à refaire et des théorèmes
    pg.evaluate("TODAY_OVERRIDE='2026-12-24'"); pg.evaluate("render()")
    q=pg.evaluate("buildSession().map(x=>(x.carnet?'carnet:':'')+x.type)")
    R["seance_lendemain"]=q; R["n_carnet_dans_seance"]=sum(1 for x in q if x.startswith("carnet:")); R["n_reciter"]=sum(1 for x in q if x=="reciter")
    pg.screenshot(path="/tmp/n-home2.png",full_page=True)
    # 5. vue carnet : déplier toutes les entrées, refaire une erreur
    pg.locator(".skill:has-text(\"Carnet d'erreurs\")").click(); pg.wait_for_timeout(200)
    for i in range(pg.locator("details > summary").count()): pg.locator("details > summary").nth(i).click()
    pg.wait_for_timeout(200); pg.screenshot(path="/tmp/n-carnet.png",full_page=True)
    R["carnet_katex"]=pg.locator(".katex").count(); R["carnet_boutons_refaire"]=pg.locator("button:has-text('Refaire maintenant')").count()
    before=pg.evaluate("openErrors().length")
    pg.locator("button:has-text('Refaire')").first.click(); play(pg)
    R["carnet_apres_refaire"]=(before,pg.evaluate("openErrors().length"))
    # 6. vue théorèmes
    pg.click("text=Retour à l'accueil"); pg.locator(".skill:has-text('Réciter les théorèmes')").click(); pg.wait_for_timeout(200)
    pg.screenshot(path="/tmp/n-thm.png",full_page=True)
    R["thm_lignes"]=pg.locator(".skill").count()
    if pg.locator("button:has-text('Réciter')").count():
        pg.locator("button.wide:has-text('Réciter')").click(); pg.wait_for_timeout(200)
        pg.click("button:has-text('Retourner la carte')"); pg.wait_for_timeout(200); pg.screenshot(path="/tmp/n-reciter.png",full_page=True)
        cbs=pg.locator("input[type=checkbox]:not([disabled])")
        for i in range(cbs.count()): cbs.nth(i).check()
        pg.click("button:has-text('Valider')"); R["reciter_fb"]=pg.locator(".fb.ok").last.inner_text()
        pg.screenshot(path="/tmp/n-reciter2.png",full_page=True)
    # 7. une ligne du tableau des théorèmes ouvre la fenêtre de l'énoncé
    pg.click("button:has-text('Quitter')") if pg.locator("button:has-text('Quitter')").count() and False else None
    # 8. persistance
    st=pg.evaluate(f"localStorage.getItem('{KEY}')"); R["taille_etat_ko"]=round(len(st)/1024,1)
    b.close()
print(json.dumps(R,ensure_ascii=False,indent=1))
