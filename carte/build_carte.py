# -*- coding: utf-8 -*-
import json, html, sys, collections
import os; HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from carte_data import CHAPTERS, SKILLS, FINALS, PARTIALS, HOLDOUT

ids = {s["id"] for s in SKILLS}
# sanity: deps and tags reference known skills, no cycles
for s in SKILLS:
    for d in s["deps"]:
        assert d in ids, (s["id"], d)
for src in (FINALS, PARTIALS):
    for k, qs in src.items():
        for q in qs:
            for t in q:
                assert t in ids, (k, t)
state = {}
def visit(i, stack=()):
    assert i not in stack, ("cycle", stack + (i,))
    for d in next(s for s in SKILLS if s["id"] == i)["deps"]:
        visit(d, stack + (i,))
for s in SKILLS: visit(s["id"])

def count(src):
    c = collections.Counter(); refs = collections.defaultdict(list)
    for k, qs in src.items():
        for q in qs:
            for t in q:
                c[t] += 1
                if k.split(" (")[0] not in refs[t]: refs[t].append(k.split(" (")[0])
    return c, refs
cf, rf = count(FINALS); cp, rp = count(PARTIALS)

def stars(s):
    sc = 2 * cf[s["id"]] + 0.5 * cp[s["id"]]
    if s["ch"] == "T": return 5
    for thr, st in ((12, 5), (7, 4), (4, 3), (1.5, 2), (0.1, 1)):
        if sc >= thr: return st
    return 0
for s in SKILLS:
    s["stars"] = stars(s); s["nf"] = cf[s["id"]]; s["np"] = cp[s["id"]]
    s["refs"] = rf[s["id"]] + rp[s["id"]]

# chapter shares (finals, by tag)
chf = collections.Counter(); chp = collections.Counter()
by = {s["id"]: s["ch"] for s in SKILLS}
for t, n in cf.items(): chf[by[t]] += n
for t, n in cp.items(): chp[by[t]] += n
tf, tp = sum(chf.values()), sum(chp.values())

json.dump(SKILLS, open(os.path.join(HERE, "skills_map.json"), "w"), ensure_ascii=False, indent=1)

E = html.escape
def md(t):  # minimal **bold**
    import re
    return re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", html.escape(t, quote=False))

FMT = {"Calcul":"calcul paramétré","Hyp":"hypothèse manquante","CEx":"contre-exemple","Err":"erreur dans une preuve",
       "Ordre":"remettre en ordre","Trou":"compléter une étape","Outil":"reconnaître l'outil","Papier":"rédaction papier"}

parts = []
for code, name in CHAPTERS:
    cards = []
    for s in [x for x in SKILLS if x["ch"] == code]:
        st = "★" * s["stars"] + "☆" * (5 - s["stars"])
        deps = " ".join(f'<a class="chip" href="#{d}">{d}</a>' for d in s["deps"]) or "<i>aucun</i>"
        errs = "".join(f"<li>{md(e)}</li>" for e in s["errors"])
        fm = " ".join(f'<span class="fmt">{FMT[f]}</span>' for f in s["formats"])
        refs = ", ".join(s["refs"]) if s["refs"] else "aucune occurrence"
        cards.append(f'''<article id="{s['id']}" class="card">
<header><span class="sid">{s['id']}</span><h3>{md(s['title'])}</h3></header>
<div class="meta"><span class="stars" title="poids annales">{st}</span>
<span class="cnt">examens : {s['nf']} · partiels : {s['np']}</span><span class="kind">{s['kind']}</span></div>
<p class="stmt">{md(s['statement'])} <span class="ref">Poly : {E(s['ref'])}</span></p>
<p><b>Prérequis</b> {deps}</p>
<details><summary>Erreurs classiques ({len(s['errors'])})</summary><ul>{errs}</ul></details>
<p class="small"><b>Annales</b> : {E(refs)}</p>
<p class="small"><b>Formats</b> {fm}<br><b>Génération automatique</b> : {md(s['gen'])}</p>
</article>''')
    pf = 100 * chf[code] / tf if tf else 0; pp = 100 * chp[code] / tp if tp else 0
    parts.append(f'<details class="chap" open><summary><h2>{name}</h2><span class="share">examens {pf:.0f} % · partiels {pp:.0f} %</span></summary>{"".join(cards)}</details>')

rows = "".join(f"<tr><td>{n}</td><td>{100*chf[c]/tf:.0f} %</td><td>{100*chp[c]/tp:.0f} %</td></tr>" for c, n in CHAPTERS if c != "T")
hold = "".join(f"<li><b>{E(a)}</b> — {E(b)} <span class='small'>({c})</span></li>" for a, b, c in HOLDOUT)

page = f'''<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Carte des compétences — Processus stochastiques</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"
 onload="renderMathInElement(document.body,{{delimiters:[{{left:'$',right:'$',display:false}}],throwOnError:false}})"></script>
<style>
:root{{--ink:#1d2433;--mute:#5b6475;--line:#e3e6ec;--acc:#2f5bd3;--bg:#fafaf7;--warn:#b4521b}}
*{{box-sizing:border-box}} body{{margin:0;font:16px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;color:var(--ink);background:var(--bg)}}
main{{max-width:760px;margin:auto;padding:18px 14px 60px}}
h1{{font-size:1.45rem;margin:.2em 0}} h2{{font-size:1.1rem;margin:0;display:inline}} h3{{font-size:1rem;margin:0}}
.lead{{color:var(--mute)}} .box{{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:14px 0}}
.box h4{{margin:.1em 0 .4em}} table{{border-collapse:collapse;width:100%;font-size:.92rem}} td,th{{border-bottom:1px solid var(--line);padding:4px 6px;text-align:left}}
.chap{{margin:18px 0}} .chap>summary{{cursor:pointer;list-style:none;padding:8px 0;border-bottom:2px solid var(--ink)}}
.share{{float:right;color:var(--mute);font-size:.85rem;margin-top:3px}}
.card{{background:#fff;border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:10px 0}}
.card header{{display:flex;gap:8px;align-items:baseline}} .sid{{font-weight:700;color:var(--acc);min-width:2.4em}}
.meta{{display:flex;flex-wrap:wrap;gap:10px;font-size:.85rem;color:var(--mute);margin:4px 0}} .stars{{color:#c58a00;letter-spacing:1px}}
.kind{{border:1px solid var(--line);border-radius:8px;padding:0 6px}}
.stmt{{margin:.5em 0}} .ref{{display:block;font-size:.8rem;color:var(--mute)}}
.chip{{display:inline-block;border:1px solid var(--acc);color:var(--acc);border-radius:10px;padding:0 7px;font-size:.82rem;text-decoration:none;margin:1px}}
.fmt{{display:inline-block;background:#eef2fb;border-radius:8px;padding:0 6px;margin:1px;font-size:.8rem}}
details>summary{{cursor:pointer}} .small{{font-size:.86rem;color:#384050}} li{{margin:.25em 0}}
.flag{{border-left:4px solid var(--warn)}}
</style></head><body><main>
<h1>Carte des compétences — Processus stochastiques</h1>
<p class="lead">Brouillon à corriger. Sources : poly (version du 2 octobre 2026), TD 1 à 13 et corrigés, examens 2024-2025 et 2025-2026, partiels 2024 à 2026. Les références « Th. » renvoient au poly. Poids : ★ calculés à partir du nombre de sous-questions d'annales qui mobilisent la compétence (examens finaux comptés ×4 par rapport aux partiels).</p>

<div class="box flag"><h4>Ce que disent les annales</h4><ul>
<li><b>L'examen final est fait de problèmes de preuve sur des modèles « déguisés »</b> (urne de Pólya, cascades, ruine de l'assureur, temps forts de stationnarité). Les calculs explicites ne représentent qu'environ une sous-question sur dix. Les exercices de calcul paramétré serviront d'échauffement ; l'essentiel de l'entraînement doit porter sur les formats de preuve et sur la rédaction papier.</li>
<li><b>Jamais tombés</b> dans les annales : arrêt optimal et enveloppe de Snell, générateur des chaînes à temps continu, Metropolis, critère de Foster, paradoxe de l'autobus. Je propose de les garder avec un poids faible.</li>
<li><b>Calendrier</b> : Poisson commence le 16/12, le brownien le 13/01 et le TD 13 tombe le 22/01, trois jours avant l'examen. Ces chapitres s'ouvriraient au fil du cours.</li>
<li>Petit échantillon : deux examens finaux seulement. Les pourcentages ci-dessous sont indicatifs.</li>
<li>Manques : pas de corrigé du TD 12. Le TD 8 Ex. 4 reprend mot pour mot l'examen 2024-2025 Ex. 2 (questions 1 à 3).</li>
</ul>
<table><tr><th>Chapitre</th><th>Examens finaux</th><th>Partiels</th></tr>{rows}</table>
<p class="small">Part des sous-questions (comptées par compétence mobilisée) ; les partiels ne couvrent que les chapitres 1 à 4.</p></div>

{"".join(parts)}

<div class="box"><h4>Ordre de travail proposé (dépendances)</h4>
<p class="small">F1 → M1 → M2 → M3 → (M4, M5) → M6 → (M7, M10, M9) · K1 → K2 → K3 → (K5 → K6, K7 → K8, K9, K10) → K4, K11, K12 · P1 → P2 → (P3, P4, P5, P6) → P7, P8 · F4 → B1 → B2 → B3 → B4. Entrelacement des chapitres après maîtrise de M3, K3 et K7.</p></div>

<div class="box"><h4>Exercices d'annales réservés pour le test avant/après (proposition)</h4>
<p class="small">Jamais utilisés dans l'appli, tous corrigés, choisis pour couvrir les quatre blocs et éviter les doublons avec les TD. Le partiel 2026-2027 est écarté : il a été passé il y a trois semaines, donc trop frais pour servir de test.</p><ol>{hold}</ol></div>
</main></body></html>'''
open(os.path.join(HERE, "carte-competences.html"), "w").write(page)
print("skills", len(SKILLS), "finals tags", tf, "partial tags", tp)
for c, n in CHAPTERS: print(c, chf[c], round(100*chf[c]/tf), chp[c], round(100*chp[c]/tp if tp else 0))
print(sorted(((s["id"], s["stars"], s["nf"], s["np"]) for s in SKILLS), key=lambda x: -x[1]))
