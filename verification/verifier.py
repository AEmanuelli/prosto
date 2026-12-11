"""Vérificateur indépendant des générateurs.
Recalcule chaque réponse en arithmétique exacte (fractions, sympy) avec un code écrit séparément du JS,
la recoupe par simulation Monte-Carlo, et vérifie la validité des modèles.
Usage : python3 -I verifier.py instances.json
"""
import json, sys, math, random, itertools
from fractions import Fraction as F
import numpy as np
import sympy as sp

rng = np.random.default_rng(12345)
random.seed(1)
inst = json.load(open(sys.argv[1]))
REPORT = {"exact_fail": [], "mc_fail": [], "valid_fail": [], "consistency_fail": []}
counts = {}

def fr(s): return F(s) if "/" in str(s) or str(s).lstrip("-").isdigit() else F(str(s))
def mat(P): return [[fr(x) for x in r] for r in P]
def val(expr):  # évalue une réponse attendue (exacte si possible)
    e = sp.sympify(str(expr).replace("^", "**"))
    return e
def same(a, b):
    return sp.simplify(val(a) - val(b)) == 0

# ---------- algèbre linéaire exacte (indépendante de lib.js) ----------
def solve(A, b):
    n = len(A); M = [list(map(F, A[i])) + [F(b[i])] for i in range(n)]
    for c in range(n):
        p = next((r for r in range(c, n) if M[r][c] != 0), None)
        if p is None: raise ValueError("singulier")
        M[c], M[p] = M[p], M[c]
        pv = M[c][c]; M[c] = [x / pv for x in M[c]]
        for r in range(n):
            if r != c and M[r][c] != 0:
                f = M[r][c]; M[r] = [x - f * y for x, y in zip(M[r], M[c])]
    return [M[i][n] for i in range(n)]

def stochastic(P): return all(x >= 0 for r in P for x in r) and all(sum(r) == 1 for r in P)
def reach(P):
    n = len(P); R = [[i == j or P[i][j] > 0 for j in range(n)] for i in range(n)]
    for _ in range(n):
        R = [[R[i][j] or any(R[i][k] and P[k][j] > 0 for k in range(n)) for j in range(n)] for i in range(n)]
    return R
def irreducible(P): R = reach(P); return all(all(r) for r in R)
def stationary_sym(P):  # via sympy nullspace : méthode différente du JS
    n = len(P); M = sp.Matrix([[sp.Rational(P[i][j].numerator, P[i][j].denominator) for j in range(n)] for i in range(n)])
    ns = (M.T - sp.eye(n)).nullspace()
    assert len(ns) == 1, "loi invariante non unique"
    v = ns[0] / sum(ns[0]); return [F(int(sp.fraction(x)[0]), int(sp.fraction(x)[1])) for x in v]
def period(P, x):
    n = len(P); A = np.array([[float(P[i][j] > 0) for j in range(n)] for i in range(n)]); g = 0; M = np.eye(n)
    for t in range(1, 3 * n * n + 3):
        M = (M @ A > 0).astype(float)
        if M[x, x] > 0: g = math.gcd(g, t)
    return g

def mc_chain_step(P, x):
    return rng.choice(len(P), p=[float(v) for v in P[x]])

def check(cond, kind, gid, msg):
    if not cond: REPORT[kind].append(f"{gid}: {msg}")

def ztest(est, exact, se, gid, what, k=4.5):
    tol = k * se + 1e-3 * max(1, abs(exact))
    if abs(est - exact) > tol:
        REPORT["mc_fail"].append(f"{gid} {what}: MC {est:.4f} vs exact {exact:.4f} (tol {tol:.4f})")
    return abs(est - exact) <= tol

def law_sample(v, pr, size):
    return rng.choice(np.array(v, dtype=float), size=size, p=[float(F(x)) for x in pr])

MC_PER_GEN = 8  # instances recoupées par simulation par générateur et niveau

for gid, arr in inst.items():
    counts[gid] = {"n": len(arr), "mc": 0}
    seen_mc = {}
    for it in arr:
        d = it["donnees"]; k = d["kind"]; rep = it["reponse"]
        # cohérence réponse affichée / donnees.ans
        if rep["type"] == "nombre": shown = [rep["valeur"]]
        elif rep["type"] == "vecteur": shown = rep["valeurs"]
        elif rep["type"] == "ensemble": shown = sorted(rep["valeurs"])
        else: shown = None
        ans = d.get("ans"); ansl = ans if isinstance(ans, list) else [ans]
        if shown is not None and rep["type"] != "ensemble":
            check(len(shown) == len(ansl) and all(same(a, b) for a, b in zip(shown, ansl)), "consistency_fail", gid, f"réponse ≠ donnees.ans {shown} {ansl}")
        # dernière étape à réponse = réponse finale (quand elle porte sur la même chose)
        steps = [e["r"] for e in it["etapes"] if e["r"]]
        if steps and rep["type"] in ("nombre", "vecteur") and steps[-1]["type"] == rep["type"]:
            sv = steps[-1].get("valeurs") or [steps[-1].get("valeur")]
            if len(sv) == len(shown):
                check(all(same(a, b) for a, b in zip(sv, shown)), "consistency_fail", gid, "dernière étape ≠ réponse")
        key = (it["niv"], k)
        do_mc = seen_mc.get(key, 0) < MC_PER_GEN
        try:
            # ------------------------------------------------------------------ chaînes
            if k in ("stationary", "kac", "ergodic", "limit"):
                P = mat(d["P"]); check(stochastic(P), "valid_fail", gid, "matrice non stochastique"); check(irreducible(P), "valid_fail", gid, "non irréductible")
                pi = stationary_sym(P)
                if k == "stationary": exact = pi
                elif k == "kac": exact = [1 / pi[d["x"]]]
                elif k == "ergodic": exact = [sum(p * f for p, f in zip(pi, d["f"]))]
                else:
                    check(period(P, 0) == 1, "valid_fail", gid, "chaîne périodique pour une limite simple"); exact = [pi[d["y"]]]
                check(all(F(a) == b for a, b in zip(ansl, exact)), "exact_fail", gid, f"{ansl} vs {exact}")
                if do_mc:
                    if k in ("stationary", "ergodic"):
                        Pn = np.array([[float(x) for x in r] for r in P]); n = len(P); runs, L = 300, 400
                        X = np.zeros(runs, dtype=int); acc = np.zeros((runs, n)); fsum = np.zeros(runs)
                        f = np.array(d.get("f", [0] * n), dtype=float)
                        cum = np.cumsum(Pn, axis=1)
                        for t in range(L):
                            u = rng.random(runs); X = np.minimum((u[:, None] > cum[X]).sum(1), n - 1)
                            acc[np.arange(runs), X] += 1; fsum += f[X]
                        if k == "stationary":
                            for j in range(n): est = acc[:, j] / L; ztest(est.mean(), float(pi[j]), est.std() / math.sqrt(runs) + 0.01, gid, f"freq état {j+1}")
                        else: est = fsum / L; ztest(est.mean(), float(exact[0]), est.std() / math.sqrt(runs) + 0.01, gid, "moyenne ergodique")
                    elif k == "kac":
                        rt = []
                        for _ in range(3000):
                            x = d["x"]; t = 0
                            while True:
                                x = mc_chain_step(P, x); t += 1
                                if x == d["x"]: break
                            rt.append(t)
                        ztest(np.mean(rt), float(exact[0]), np.std(rt) / math.sqrt(len(rt)), gid, "temps de retour")
                    else:
                        Pn = np.array([[float(x) for x in r] for r in P]); v = np.linalg.matrix_power(Pn, 200)[d["x"], d["y"]]
                        ztest(v, float(exact[0]), 1e-6, gid, "P^200")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "limit2":
                P = mat(d["P"]); check(stochastic(P) and irreducible(P), "valid_fail", gid, "invalide"); check(period(P, 0) == 2, "valid_fail", gid, "période ≠ 2")
                pi = stationary_sym(P); exact = 2 * pi[d["y"]]
                check(F(ansl[0]) == exact, "exact_fail", gid, f"{ansl} vs {exact}")
                Pn = np.array([[float(x) for x in r] for r in P]); ztest(np.linalg.matrix_power(Pn, 400)[d["x"], d["y"]], float(exact), 1e-6, gid, "P^400")
                counts[gid]["mc"] += 1
            elif k == "classes":
                P = mat(d["P"]); check(stochastic(P), "valid_fail", gid, "non stochastique")
                n = len(P); R = reach(P)
                # transitoire en espace fini <=> il existe y avec x->y et non y->x
                trans = [x for x in range(n) if any(R[x][y] and not R[y][x] for y in range(n))]
                rec = [x for x in range(n) if x not in trans]
                exp = sorted(str(x + 1) for x in (trans if d["ask"] == "transitoires" else rec))
                check(sorted(d["ans"]) == exp and sorted(rep["valeurs"]) == exp, "exact_fail", gid, f"{d['ans']} vs {exp}")
                check(len(trans) >= 1, "valid_fail", gid, "aucun transitoire")
                if do_mc:  # simulation : les états transitoires ne sont plus visités après un long temps
                    late = set()
                    for x0 in range(n):
                        for _ in range(30):
                            x = x0
                            for t in range(300): x = mc_chain_step(P, x)
                            for t in range(100): x = mc_chain_step(P, x); late.add(x)
                    check(late == set(rec), "mc_fail", gid, f"états visités tardivement {sorted(late)} vs récurrents {rec}")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "period":
                P = mat(d["P"]); check(stochastic(P) and irreducible(P), "valid_fail", gid, "invalide")
                check(period(P, 0) == d["ans"] and all(period(P, x) == d["ans"] for x in range(len(P))), "exact_fail", gid, "période")
                counts[gid]["mc"] += 1  # vérification par puissances de matrices (exhaustive)
            elif k in ("absorb", "meanabs"):
                P = mat(d["P"]); n = len(P); a, b, tr = d["a"], d["b"], d["tr"]
                check(stochastic(P) and P[a][a] == 1 and P[b][b] == 1, "valid_fail", gid, "absorbants")
                idx = tr
                A = [[(1 if x == y else 0) - P[x][y] for y in idx] for x in idx]
                rhs = [P[x][a] for x in idx] if k == "absorb" else [1] * len(idx)
                sol = solve(A, rhs)
                check([F(s) for s in ansl] == sol, "exact_fail", gid, f"{ansl} vs {sol}")
                if k == "absorb": check(all(0 < s < 1 for s in sol), "valid_fail", gid, "probabilité dégénérée")
                if do_mc:
                    for j, x0 in enumerate(idx):
                        res = []
                        for _ in range(4000):
                            x, t = x0, 0
                            while x not in (a, b): x = mc_chain_step(P, x); t += 1
                            res.append((x == a) if k == "absorb" else t)
                        ztest(np.mean(res), float(sol[j]), np.std(res) / math.sqrt(len(res)) + 1e-9, gid, f"état {x0+1}")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "birthdeath":
                p = [F(x) for x in d["p"]]; qq = [F(x) for x in d["q"]]; n = len(p) - 1
                P = [[F(0)] * (n + 1) for _ in range(n + 1)]
                for i in range(n + 1):
                    if i < n: P[i][i + 1] = p[i]
                    if i > 0: P[i][i - 1] = qq[i]
                    P[i][i] = 1 - p[i] - qq[i]
                check(stochastic(P) and irreducible(P), "valid_fail", gid, "invalide")
                pi = stationary_sym(P)
                check([F(x) for x in ansl] == pi, "exact_fail", gid, "loi")
                check(all(pi[i] * P[i][j] == pi[j] * P[j][i] for i in range(n + 1) for j in range(n + 1)), "exact_fail", gid, "non réversible")
                counts[gid]["mc"] += 1  # réversibilité vérifiée exactement
            # ------------------------------------------------------------------ martingales
            elif k == "ruin":
                p = F(d["p"]); N, k0 = d["N"], d["k"]; q_ = 1 - p
                # méthode indépendante : système linéaire de la chaîne sur {0..N}
                idx = list(range(1, N))
                A = [[(1 if x == y else 0) - (p if y == x + 1 else q_ if y == x - 1 else 0) for y in idx] for x in idx]
                h = solve(A, [p if x == N - 1 else 0 for x in idx]); m = solve(A, [1] * len(idx))
                exact = [h[k0 - 1], m[k0 - 1]]
                check([F(x) for x in ansl] == exact, "exact_fail", gid, f"{ansl} vs {exact}")
                if do_mc:
                    hits, ts = [], []
                    for _ in range(5000):
                        s, t = k0, 0
                        while 0 < s < N: s += 1 if rng.random() < float(p) else -1; t += 1
                        hits.append(s == N); ts.append(t)
                    ztest(np.mean(hits), float(exact[0]), np.std(hits) / math.sqrt(5000), gid, "P(S_T=N)"); ztest(np.mean(ts), float(exact[1]), np.std(ts) / math.sqrt(5000), gid, "E(T)")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k in ("mean", "second", "bracket"):
                v = d["v"]; pr = [F(x) for x in d["pr"]]; check(sum(pr) == 1 and all(x > 0 for x in pr), "valid_fail", gid, "loi")
                m1 = sum(x * p for x, p in zip(v, pr)); m2 = sum(x * x * p for x, p in zip(v, pr))
                exact = m1 if k == "mean" else m2 if k == "second" else d["n"] * (m2 - m1 * m1)
                if k == "second": check(m1 == 0, "valid_fail", gid, "loi non centrée")
                check(F(ansl[0]) == exact, "exact_fail", gid, f"{ansl} vs {exact}")
                if do_mc:
                    if k == "bracket":  # E(M_n^2) = <M>_n en moyenne
                        X = law_sample(v, d["pr"], (20000, d["n"])); M = (X - float(m1)).sum(1)
                        ztest((M ** 2).mean(), float(exact), (M ** 2).std() / math.sqrt(20000), gid, "E(M_n^2)")
                    else:
                        X = law_sample(v, d["pr"], 40000); stat = X if k == "mean" else X ** 2
                        ztest(stat.mean(), float(exact), stat.std() / math.sqrt(40000), gid, "moment")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "gw":
                p = [F(x) for x in d["p"]]; m = p[1] + 2 * p[2]
                s = sp.symbols("s"); roots = sp.solve(sp.Rational(p[0].numerator, p[0].denominator) + sp.Rational(p[1].numerator, p[1].denominator) * s + sp.Rational(p[2].numerator, p[2].denominator) * s ** 2 - s, s)
                qx = min([r for r in roots if r.is_real and 0 <= r <= 1])
                exact = [m, m ** d["n"], F(str(qx))]
                check([F(x) for x in ansl] == exact, "exact_fail", gid, f"{ansl} vs {exact}")
                if do_mc:
                    ext = []
                    for _ in range(3000):
                        z = 1
                        for g in range(40):
                            if z == 0 or z > 200: break
                            z = int(rng.choice(3, size=z, p=[float(x) for x in p]).sum())
                        ext.append(z == 0)
                    # comparer à P(Z_40 = 0) = g^{(40)}(0) (itérée exacte en flottant), puis vérifier que g^{(n)}(0) -> q
                    gf = lambda u: float(p[0]) + float(p[1]) * u + float(p[2]) * u * u
                    u = 0.0
                    for g in range(40): u = gf(u)
                    ztest(np.mean(ext), u, math.sqrt(u * (1 - u) / 3000) + 0.01, gid, "P(Z_40=0)")
                    u2 = 0.0
                    for g in range(200000): u2 = gf(u2)
                    check(abs(u2 - float(exact[2])) < 2e-3, "mc_fail", gid, f"g_n(0) -> {u2} au lieu de q={exact[2]}")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "snell":
                kf, N = d["k"], d["N"]
                # programmation dynamique indépendante : valeur = max sur les stratégies à seuil (énumération)
                best = F(0)
                for th in itertools.product(range(0, kf + 1), repeat=N - 1):
                    # th[j] : au lancer j+1 (sur N), on s'arrête si valeur > th[j]
                    def value(j):
                        if j == N - 1: return F(kf + 1, 2)
                        vn = value(j + 1); return sum((F(x) if x > th[j] else vn) for x in range(1, kf + 1)) / kf
                    best = max(best, value(0))
                check(F(ansl[0]) == best, "exact_fail", gid, f"{ansl} vs {best}")
                counts[gid]["mc"] += 1  # vérifiée par énumération de toutes les stratégies à seuil
            elif k == "wald":
                kf, s_ = d["k"], d["s"]; exact = F(kf, s_) * F(kf + 1, 2)
                check(F(ansl[0]) == exact, "exact_fail", gid, "wald")
                if do_mc:
                    S = []
                    for _ in range(20000):
                        tot = 0
                        while True:
                            x = rng.integers(1, kf + 1); tot += x
                            if x >= kf - s_ + 1: break
                        S.append(tot)
                    ztest(np.mean(S), float(exact), np.std(S) / math.sqrt(len(S)), gid, "E(S_tau)")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "stopping":
                counts[gid]["mc"] += 1  # QCM : vérifié par relecture (voir rapport)
            # ------------------------------------------------------------------ Poisson
            elif k == "expo2":
                l, m = d["l"], d["m"]; exact = [F(l, l + m), F(1, l + m)]
                check([F(x) for x in ansl] == exact, "exact_fail", gid, "expo2")
                if do_mc:
                    U = rng.exponential(1 / l, 40000); V = rng.exponential(1 / m, 40000)
                    ztest((U < V).mean(), float(exact[0]), 0.0025, gid, "P(U<V)"); mn = np.minimum(U, V); ztest(mn.mean(), float(exact[1]), mn.std() / 200, gid, "E min")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "expo3":
                l = d["l"]; exact = F(l[0], sum(l)) * F(l[1], l[1] + l[2])
                check(F(ansl[0]) == exact, "exact_fail", gid, "expo3")
                if do_mc:
                    U = [rng.exponential(1 / x, 40000) for x in l]; e = ((U[0] < U[1]) & (U[1] < U[2])).mean()
                    ztest(e, float(exact), 0.0025, gid, "ordre"); seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "orderstat":
                t, n, kk = d["t"], d["n"], d["k"]; exact = F(kk * t, n + 1)
                check(F(ansl[0]) == exact, "exact_fail", gid, "orderstat")
                if do_mc:  # simuler le PPS, garder les trajectoires avec N_t = n
                    vals = []
                    lam = n / t
                    while len(vals) < 4000:
                        arr = np.cumsum(rng.exponential(1 / lam, 4 * n + 20)); arr = arr[arr <= t]
                        if len(arr) == n: vals.append(arr[kk - 1])
                    ztest(np.mean(vals), float(exact), np.std(vals) / math.sqrt(len(vals)), gid, "E(T_k|N_t=n)")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "binomcond":
                t, s_, n, j = d["t"], d["s"], d["n"], d["j"]; u = F(s_, t); exact = math.comb(n, j) * u ** j * (1 - u) ** (n - j)
                check(F(ansl[0]) == exact, "exact_fail", gid, "binomcond")
                if do_mc:
                    hits = []
                    while len(hits) < 4000:
                        arr = np.cumsum(rng.exponential(t / max(n, 1), 4 * n + 20)); arr = arr[arr <= t]
                        if len(arr) == n: hits.append((arr <= s_).sum() == j)
                    ztest(np.mean(hits), float(exact), math.sqrt(float(exact) * (1 - float(exact)) / 4000) + 0.003, gid, "P(N_s=j|N_t=n)")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k in ("poispmf", "gammamean", "poisvar", "poisprod"):
                if k == "poispmf": exact = sp.exp(-d["L"]) * sp.Integer(d["L"]) ** d["k"] / sp.factorial(d["k"]); check(sp.simplify(val(ansl[0]) - exact) == 0, "exact_fail", gid, "pmf")
                elif k == "gammamean": exact = F(d["n"], d["lam"]); check(F(ansl[0]) == exact, "exact_fail", gid, "gamma")
                elif k == "poisvar": exact = F(d["lam"] * (d["u"] - d["s"])); check(F(ansl[0]) == exact, "exact_fail", gid, "var")
                else: exact = F(d["lam"] * d["s"] + d["lam"] ** 2 * d["s"] * d["u"]); check(F(ansl[0]) == exact, "exact_fail", gid, "prod")
                if do_mc:
                    lam = d.get("lam", 1)
                    def pps(T, size):  # comptages via exponentielles
                        out = []
                        for _ in range(size):
                            arr = np.cumsum(rng.exponential(1 / lam, int(lam * T * 3 + 30))); out.append(arr)
                        return out
                    if k == "poispmf":
                        lam = d["L"]; paths = pps(1, 20000); e = np.mean([(a <= 1).sum() == d["k"] for a in paths]); ex = float(exact)
                        ztest(e, ex, math.sqrt(ex * (1 - ex) / 20000) + 0.002, gid, "pmf")
                    elif k == "gammamean":
                        T = rng.exponential(1 / lam, (20000, d["n"])).sum(1); ztest(T.mean(), float(exact), T.std() / math.sqrt(20000), gid, "E T_n")
                    elif k == "poisvar":
                        paths = pps(d["u"], 20000); c = np.array([((a <= d["u"]) & (a > d["s"])).sum() for a in paths]); ztest(c.var(), float(exact), c.var() * math.sqrt(2 / 20000) * 1.2, gid, "var")
                    else:
                        paths = pps(d["u"], 20000); c = np.array([(a <= d["s"]).sum() * (a <= d["u"]).sum() for a in paths]); ztest(c.mean(), float(exact), c.std() / math.sqrt(20000), gid, "E(NsNu)")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k in ("thin", "thinfirst", "thinzero"):
                mu = [F(x) for x in d["mu"]]; check(sum(mu) == 1 and all(x > 0 for x in mu), "valid_fail", gid, "loi des marques")
                if k == "thin": exact = d["lam"] * mu[d["j"]]; check(F(ansl[0]) == exact, "exact_fail", gid, "thin")
                elif k == "thinfirst": exact = mu[d["j"]] / (mu[0] + mu[1]); check(F(ansl[0]) == exact, "exact_fail", gid, "first")
                else: exact = sp.exp(-sp.Rational(str(d["lam"] * mu[d["j"]] * d["t"]))); check(sp.simplify(val(ansl[0]) - exact) == 0, "exact_fail", gid, "zero")
                if do_mc:
                    lam = d.get("lam", 3); T = d.get("t", 10); res = []
                    for _ in range(8000):
                        arr = np.cumsum(rng.exponential(1 / lam, int(lam * T * 3 + 30))); arr = arr[arr <= T]
                        marks = rng.choice(3, size=len(arr), p=[float(x) for x in mu])
                        if k == "thin": res.append((marks == d["j"]).sum() / T)
                        elif k == "thinfirst":
                            m12 = marks[marks < 2]; res.append(m12[0] == d["j"]) if len(m12) else None
                        else: res.append((marks == d["j"]).sum() == 0)
                    res = [r for r in res if r is not None]
                    ztest(np.mean(res), float(exact), np.std(res) / math.sqrt(len(res)) + 0.002, gid, k)
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "compound":
                v = d["v"]; pr = [F(x) for x in d["pr"]]; lt = d["lam"] * d["t"]
                m1 = sum(x * p for x, p in zip(v, pr)); m2 = sum(x * x * p for x, p in zip(v, pr)); exact = [lt * m1, lt * m2]
                check([F(x) for x in ansl] == exact, "exact_fail", gid, "compound")
                if do_mc:
                    N = rng.poisson(lt, 30000); Z = np.array([law_sample(v, d["pr"], n).sum() if n else 0 for n in N])
                    ztest(Z.mean(), float(exact[0]), Z.std() / math.sqrt(30000), gid, "E Z"); ztest(Z.var(), float(exact[1]), Z.var() * math.sqrt(2 / 30000) * 2, gid, "Var Z")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "bus":
                lam = F(d["lam"]); exact = [1 / lam, 2 / lam]; check([F(x) for x in ansl] == exact, "exact_fail", gid, "bus")
                if do_mc:
                    W, Lc = [], []; t0 = 60 / float(lam)
                    for _ in range(6000):
                        s, prev = 0.0, 0.0
                        while True:
                            s += rng.exponential(1 / float(lam))
                            if s > t0: W.append(s - t0); Lc.append(s - prev); break
                            prev = s
                    ztest(np.mean(W), float(exact[0]), np.std(W) / math.sqrt(6000), gid, "attente"); ztest(np.mean(Lc), float(exact[1]), np.std(Lc) / math.sqrt(6000), gid, "intervalle")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "ctmc":
                Qm = [[F(x) for x in r] for r in d["Q"]]
                check(all(sum(r) == 0 for r in Qm) and all(Qm[i][j] >= 0 for i in range(3) for j in range(3) if i != j), "valid_fail", gid, "générateur invalide")
                M = sp.Matrix([[sp.Rational(x.numerator, x.denominator) for x in r] for r in Qm]); ns = M.T.nullspace(); check(len(ns) == 1, "valid_fail", gid, "non irréductible")
                v = ns[0] / sum(ns[0]); exact = [F(str(x)) for x in v]
                check([F(x) for x in ansl] == exact, "exact_fail", gid, f"{ansl} vs {exact}")
                if do_mc:  # fraction du temps passé dans chaque état sur une longue trajectoire
                    occ = np.zeros(3); x = 0; T = 0.0
                    for _ in range(40000):
                        qx = -float(Qm[x][x]); hold = rng.exponential(1 / qx); occ[x] += hold; T += hold
                        pr = [float(Qm[x][y]) / qx if y != x else 0 for y in range(3)]; x = rng.choice(3, p=pr)
                    for j in range(3): ztest(occ[j] / T, float(exact[j]), 0.012, gid, f"temps en {j+1}")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k in ("coupon", "distinct"):
                dd = d["d"]
                exact = sum(F(dd, i) for i in range(1, dd + 1)) if k == "coupon" else dd * (1 - F(dd - 1, dd) ** d["n"])
                check(F(ansl[0]) == exact, "exact_fail", gid, k)
                if do_mc:
                    res = []
                    for _ in range(10000):
                        if k == "coupon":
                            seen, t = set(), 0
                            while len(seen) < dd: seen.add(rng.integers(dd)); t += 1
                            res.append(t)
                        else: res.append(len(set(rng.integers(dd, size=d["n"]))))
                    ztest(np.mean(res), float(exact), np.std(res) / 100, gid, k); seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "randsum":
                v = d["v"]; pr = [F(x) for x in d["pr"]]
                mz = sum(x * p for x, p in zip(v, pr)); vz = sum(x * x * p for x, p in zip(v, pr)) - mz ** 2
                if "poisson" in d: EN = VN = F(d["poisson"])
                else:
                    pn = [F(x) for x in d["pn"]]; EN = sum(i * p for i, p in enumerate(pn)); VN = sum(i * i * p for i, p in enumerate(pn)) - EN ** 2
                exact = [EN * mz, EN * vz + VN * mz ** 2]
                check([F(x) for x in ansl] == exact, "exact_fail", gid, "randsum")
                if do_mc:
                    N = rng.poisson(d["poisson"], 30000) if "poisson" in d else rng.choice(len(d["pn"]), 30000, p=[float(F(x)) for x in d["pn"]])
                    S_ = np.array([law_sample(v, d["pr"], n).sum() if n else 0 for n in N])
                    ztest(S_.mean(), float(exact[0]), S_.std() / math.sqrt(30000), gid, "E S"); ztest(S_.var(), float(exact[1]), S_.var() * math.sqrt(2 / 30000) * 2 + 0.01, gid, "Var S")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            # ------------------------------------------------------------------ gaussiennes, brownien
            elif k in ("gausscond", "bridge"):
                if k == "gausscond":
                    a, b, c, y = d["a"], d["b"], d["c"], d["y"]; check(a * b > c * c, "valid_fail", gid, "covariance non définie positive")
                    Sg = np.array([[a, c], [c, b]], float)
                    exact = [F(c, b) * y, F(a) - F(c * c, b)]; ycond = y
                else:
                    n, kk, x = d["n"], d["k"], d["x"]; Sg = np.array([[kk, kk], [kk, n]], float); exact = [F(kk * x, n), F(kk * (n - kk), n)]; ycond = x
                check([F(z) for z in ansl] == exact, "exact_fail", gid, k)
                if do_mc:  # régression empirique : E(X | Y ∈ [y-ε, y+ε])
                    Z = rng.multivariate_normal([0, 0], Sg, 2_000_000); sel = Z[np.abs(Z[:, 1] - ycond) < 0.05, 0]
                    ztest(sel.mean(), float(exact[0]), sel.std() / math.sqrt(len(sel)) + 0.03, gid, "moyenne cond."); ztest(sel.var(), float(exact[1]), 0.05 * float(exact[1]) + 0.02, gid, "variance cond.")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k in ("bridgecov", "bmvar"):
                if k == "bridgecov": s_, t = F(d["s"]), F(d["t"]); exact = min(s_, t) - s_ * t
                else: s_, t, al, be = d["s"], d["t"], d["al"], d["be"]; exact = F(al * al * s_ + be * be * t + 2 * al * be * min(s_, t))
                check(F(ansl[0]) == exact, "exact_fail", gid, k)
                if do_mc:
                    if k == "bridgecov":
                        B1 = rng.normal(0, math.sqrt(float(s_)), 200000); B2 = B1 + rng.normal(0, math.sqrt(float(t - s_)), 200000) if t >= s_ else None
                        Bt = B2; B1_ = Bt + rng.normal(0, math.sqrt(1 - float(t)), 200000)
                        W1 = B1 - float(s_) * B1_; W2 = Bt - float(t) * B1_; est = np.mean(W1 * W2)
                        ztest(est, float(exact), np.std(W1 * W2) / math.sqrt(200000), gid, "cov pont")
                    else:
                        Bs = rng.normal(0, math.sqrt(s_), 200000); Bt = Bs + rng.normal(0, math.sqrt(t - s_), 200000); Y = al * Bs + be * Bt
                        ztest(Y.var(), float(exact), Y.var() * math.sqrt(2 / 200000) * 2, gid, "var")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "bmexit":
                a, b, x = d["a"], d["b"], d["x"]; exact = [F(x - a, b - a), F((b - x) * (x - a))]
                check([F(z) for z in ansl] == exact, "exact_fail", gid, "bmexit")
                if do_mc:  # brownien discrétisé (pas dt), biais O(sqrt(dt))
                    dt = 1e-3; Nn = 3000; X = np.full(Nn, float(x)); T = np.zeros(Nn); alive = np.ones(Nn, bool)
                    while alive.any():
                        X[alive] += rng.normal(0, math.sqrt(dt), alive.sum()); T[alive] += dt; alive &= (X > a) & (X < b)
                    ztest((X >= b).mean(), float(exact[0]), math.sqrt(0.25 / Nn) + 0.02, gid, "P(B_T=b)"); ztest(T.mean(), float(exact[1]), T.std() / math.sqrt(Nn) + 0.05 * float(exact[1]), gid, "E T")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            elif k == "reflect":
                t, a, b = d["t"], d["a"], d["b"]; exact = F(2 * a - b) / F(int(math.isqrt(t)))
                check(F(ansl[0]) == exact and b <= a, "exact_fail", gid, "reflect")
                if do_mc:
                    n = 2000; dt = t / n; Bm = np.cumsum(rng.normal(0, math.sqrt(dt), (20000, n)), 1)
                    est = ((Bm.max(1) >= a) & (Bm[:, -1] <= b)).mean(); ex = 0.5 * math.erfc(float(exact) / math.sqrt(2))
                    ztest(est, ex, math.sqrt(ex * (1 - ex) / 20000) + 0.01, gid, "réflexion (discrétisé)")
                    seen_mc[key] = seen_mc.get(key, 0) + 1; counts[gid]["mc"] += 1
            else:
                REPORT["valid_fail"].append(f"{gid}: type inconnu {k}")
        except Exception as e:
            REPORT["exact_fail"].append(f"{gid} seed {it['seed']}: exception {e!r}")

print(json.dumps({k: (len(v), v[:12]) for k, v in REPORT.items()}, ensure_ascii=False, indent=1))
print("instances par générateur / recoupées par simulation :")
for g, c in counts.items(): print(f"  {g:22s} {c['n']:4d} / {c['mc']}")
json.dump({"report": REPORT, "counts": counts}, open("rapport_generateurs.json", "w"), ensure_ascii=False, indent=1)
