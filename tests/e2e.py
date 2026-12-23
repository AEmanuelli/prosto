import pathlib
SITE_URL = (pathlib.Path(__file__).resolve().parent.parent / "index.html").as_uri()
import json, random, sys
from playwright.sync_api import sync_playwright
URL = SITE_URL
out = {"console": [], "steps": []}
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg = ctx.new_page()
    pg.on("console", lambda m: out["console"].append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    pg.on("pageerror", lambda e: out["console"].append("PAGEERROR " + str(e)))
    pg.goto(URL); pg.wait_for_timeout(800)
    pg.screenshot(path="/tmp/shot/home.png")
    # jouer 3 séances complètes en répondant au hasard
    for sess in range(3):
        pg.click("button:has-text('Commencer')"); pg.wait_for_timeout(300)
        for k in range(20):
            card = pg.locator(".card").first
            if pg.locator("h1:has-text('Séance terminée')").count(): break
            if pg.locator("text=Voir les choix").count(): pg.click("text=Voir les choix")
            if pg.locator("button:has-text('Retourner la carte')").count():
                pg.click("button:has-text('Retourner la carte')"); cbs = pg.locator("input[type=checkbox]:not([disabled])")
                for i in range(cbs.count()):
                    if random.random() < 0.6: cbs.nth(i).check()
                pg.click("button:has-text('Valider')")
            if pg.locator("text=Prochaine récitation, text=Ce théorème revient demain").count(): pass
            elif pg.locator("button.choice:not([disabled])").count():
                ch = pg.locator("button.choice:not([disabled])"); ch.nth(random.randrange(ch.count())).click()
            elif pg.locator("button.pl:not([disabled]):not(.used)").count() and pg.locator("text=Touche la ligne").count():
                pl = pg.locator("button.pl:not([disabled])"); pl.nth(random.randrange(pl.count())).click()
            elif pg.locator("text=Touche les étapes").count():
                while pg.locator("button.pl:not(.used)").count(): pg.locator("button.pl:not(.used)").first.click()
                pg.click("button:has-text('Valider')")
            elif pg.locator("input.ans:not([disabled])").count() or pg.locator("input[type=checkbox]:not([disabled])").count():
                for i in range(pg.locator("input.ans:not([disabled])").count()): pg.locator("input.ans:not([disabled])").nth(i).fill(random.choice(["1/2", "3", "0,25", "2e^{-1}"]))
                if pg.locator("input[type=checkbox]:not([disabled])").count(): pg.locator("input[type=checkbox]:not([disabled])").first.check()
                pg.click("button:has-text('Valider')")
            tag = pg.locator(".tag.k").first.inner_text() if pg.locator(".tag.k").count() else "?"
            out["steps"].append(tag)
            if k == 2 and sess == 0: pg.screenshot(path="/tmp/shot/item.png", full_page=True)
            nxt = pg.locator("button:has-text('Continuer'), button:has-text('Terminer')")
            if nxt.count(): nxt.first.click()
            else: out["console"].append("BLOQUÉ sur " + tag); break
            pg.wait_for_timeout(120)
        pg.screenshot(path=f"/tmp/shot/fin{sess}.png")
        if pg.locator("text=Retour à l'accueil").count(): pg.click("text=Retour à l'accueil")
    # onglets
    for t in ["Carte", "Exos longs", "Simulations", "Test", "Réglages", "Aujourd'hui"]:
        pg.click(f"nav button:has-text(\"{t}\")"); pg.wait_for_timeout(400); pg.screenshot(path=f"/tmp/shot/tab-{t[:4]}.png", full_page=False)
    pg.click("nav button:has-text('Exos longs')"); pg.locator(".card").nth(1).click(); pg.wait_for_timeout(300)
    pg.click("text=J'ai rédigé ma copie"); pg.locator("input[type=checkbox]").nth(0).check(); pg.click("text=Enregistrer mon auto-correction"); pg.wait_for_timeout(200)
    pg.screenshot(path="/tmp/shot/papier.png", full_page=True)
    pg.click("nav button:has-text('Carte')"); pg.locator(".skill").nth(5).click(); pg.wait_for_timeout(300); pg.screenshot(path="/tmp/shot/skill.png", full_page=True)
    st = pg.evaluate("JSON.parse(localStorage.getItem('prosto-revisions-v1'))")
    pg.reload(); pg.wait_for_timeout(500)
    st2 = pg.evaluate("JSON.parse(localStorage.getItem('prosto-revisions-v1'))")
    out["persist"] = (len(st["comp"]), sum(c["n"] for c in st["comp"].values()), st2 == st)
    out["katex"] = pg.locator(".katex").count()
    b.close()
print(json.dumps({"console": out["console"][:20], "n_steps": len(out["steps"]), "types": sorted(set(out["steps"])), "persist": out["persist"]}, ensure_ascii=False, indent=1))
