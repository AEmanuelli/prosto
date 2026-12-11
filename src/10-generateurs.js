/* ======================================================================================
   GÉNÉRATEURS PARAMÉTRÉS
   Chaque générateur : { comp, niveaux, titre, gen(rng, niv) } ; gen renvoie
   { enonce, reponse, correction, etapes:[{t, r?, sol?}], donnees } où
   - reponse : {type:"nombre", valeur} | {type:"vecteur", noms, valeurs} | {type:"ensemble", options, valeurs} | {type:"choix", choix}
   - les valeurs sont des chaînes dans la syntaxe du parseur (fractions exactes « 3/8 », exp(-2), …)
   - donnees : paramètres bruts, relus par le vérificateur indépendant (verif/verifier.py).
   ====================================================================================== */
(function (C) {
  const G = C.generateurs;
  const PS = () => (typeof window !== "undefined" && window.PS) || globalThis.PS;
  const q = (a, b) => PS().q(a, b);
  const T = (x) => q(x).tex();
  const S = (x) => q(x).toString();
  const sum = (a) => a.reduce((s, x) => s.add(x), q(0));
  const lbl = (n) => Array.from({ length: n }, (_, i) => String(i + 1));
  const mat = (P) => "$$P=" + PS().texMat(P) + "$$";
  const vecTex = (v) => "\\left(" + v.map(T).join(",\\ ") + "\\right)";
  const nb = (v) => ({ type: "nombre", valeur: S(v) });
  const vec = (noms, vals) => ({ type: "vecteur", noms, valeurs: vals.map((v) => (typeof v === "string" ? v : S(v))) });
  const Pstr = (P) => P.map((r) => r.map(S));

  // ligne aléatoire : denom unités réparties sur le support (toutes > 0)
  function randRow(rng, n, support, denom) {
    const k = support.length, cuts = new Set();
    while (cuts.size < k - 1) cuts.add(rng.int(1, denom - 1));
    const c = [0, ...[...cuts].sort((a, b) => a - b), denom];
    const row = Array.from({ length: n }, () => q(0));
    support.forEach((j, i) => (row[j] = q(c[i + 1] - c[i], denom)));
    return row;
  }
  function randSupport(rng, n, size, must) {
    const s = new Set(must == null ? [] : [must]);
    while (s.size < size) s.add(rng.int(0, n - 1));
    return [...s];
  }
  function denomOK(v, D) { return v.every((x) => x.d <= BigInt(D)); }

  // ------------------------------------------------------------------ chaîne irréductible aléatoire
  function irredChain(rng, n, opts = {}) {
    for (let essai = 0; essai < 500; essai++) {
      const P = [];
      for (let i = 0; i < n; i++) {
        const denom = rng.pick([2, 3, 4, 5, 6]);
        const size = Math.min(n, rng.pick([2, 2, 3]), denom);
        P.push(randRow(rng, n, randSupport(rng, n, size, (i + 1) % n), denom));
      }
      if (!PS().irreducible(P)) continue;
      if (opts.aperiodique && PS().period(P, 0) !== 1) continue;
      if (P.every((r) => r.every((x, j) => x.eq(P[0][j])))) continue;
      const pi = PS().stationary(P);
      if (!pi || !denomOK(pi, opts.D || 60)) continue;
      return { P, pi };
    }
    throw new Error("irredChain: échec");
  }

  // ================================================================== K7 : loi invariante
  G["K7-invariante"] = { comp: "K7", niveaux: 2, titre: "Loi invariante d'une chaîne finie",
    gen(rng, niv) {
      const n = niv >= 2 ? 3 : 2;
      let P, pi;
      if (n === 2) {
        const a = q(rng.int(1, 4), rng.pick([5, 6, 8])), b = q(rng.int(1, 4), rng.pick([5, 6, 8]));
        P = [[q(1).sub(a), a], [b, q(1).sub(b)]]; pi = [b.div(a.add(b)), a.div(a.add(b))];
      } else ({ P, pi } = irredChain(rng, 3, { D: 40 }));
      const un = pi.map((x) => x.div(pi[0]));
      const noms = lbl(n).map((i) => `$\\mu(${i})$`);
      const etapes = [
        { t: "On cherche une **loi** $\\mu$ (vecteur **ligne**, coefficients $\\ge 0$, somme 1) telle que $\\mu P=\\mu$, c'est-à-dire $\\mu(y)=\\sum_x\\mu(x)P(x,y)$ pour tout $y$. La chaîne est irréductible et finie : cette loi existe et est unique." },
        { t: "On résout d'abord en fixant $\\mu(1)=1$ (mesure invariante non normalisée). Donne les autres coordonnées.", r: vec(noms.slice(1).map((s) => s + " (avec $\\mu(1)=1$)"), un.slice(1)), sol: vecTex(un) },
        { t: `On normalise : la somme vaut $${T(sum(un))}$, on divise par elle. Donne la loi invariante.`, r: vec(noms, pi), sol: "$\\mu=" + vecTex(pi) + "$" },
      ];
      return { enonce: `Soit la chaîne de Markov sur $\\{${lbl(n).join(",")}\\}$ de matrice de transition ${mat(P)}Déterminer sa loi invariante $\\mu$.`,
        reponse: vec(noms, pi), etapes,
        correction: `Équations $\\mu P=\\mu$ et $\\sum\\mu=1$ : $\\mu=${vecTex(pi)}$. Vérification : chaque coordonnée de $\\mu P$ redonne $\\mu$. Erreur classique : résoudre $Pv=v$ (vecteur colonne), qui donne le vecteur constant.`,
        donnees: { kind: "stationary", P: Pstr(P), ans: pi.map(S) } };
    } };

  // ================================================================== K6 : temps de retour (Kac)
  G["K6-kac"] = { comp: "K6", niveaux: 1, titre: "Temps moyen de retour",
    gen(rng) {
      const { P, pi } = irredChain(rng, 3, { D: 30 });
      const x = rng.int(0, 2), r = pi[x].inv();
      return { enonce: `Chaîne de Markov irréductible sur $\\{1,2,3\\}$ de matrice ${mat(P)}Calculer $E_{${x + 1}}(T^+_{${x + 1}})$, où $T^+_{${x + 1}}=\\inf\\{n\\ge1: X_n=${x + 1}\\}$ est le temps de **retour** en ${x + 1}.`,
        reponse: nb(r),
        etapes: [
          { t: "Une chaîne irréductible sur un espace fini est récurrente positive ; elle a une unique loi invariante $\\mu$, et (formule de Kac) $E_x(T_x^+)=1/\\mu(x)$." },
          { t: "Loi invariante :", r: vec(lbl(3).map((i) => `$\\mu(${i})$`), pi), sol: "$\\mu=" + vecTex(pi) + "$" },
          { t: `D'où $E_{${x + 1}}(T^+_{${x + 1}})=1/\\mu(${x + 1})$ :`, r: nb(r), sol: "$" + T(r) + "$" },
        ],
        correction: `$\\mu=${vecTex(pi)}$ donc $E_{${x + 1}}(T^+_{${x + 1}})=1/\\mu(${x + 1})=${T(r)}$. Attention : c'est un temps de **retour** (depuis $n\\ge1$) ; partant de ${x + 1}, le temps d'**atteinte** $T_{${x + 1}}$ vaut 0.`,
        donnees: { kind: "kac", P: Pstr(P), x, ans: S(r) } };
    } };

  // ================================================================== K9 : théorème ergodique
  G["K9-ergodique"] = { comp: "K9", niveaux: 1, titre: "Moyenne temporelle d'une fonction",
    gen(rng) {
      const { P, pi } = irredChain(rng, 3, { D: 30 });
      const f = [rng.int(-2, 5), rng.int(-2, 5), rng.int(-2, 5)];
      if (f[0] === f[1] && f[1] === f[2]) f[2] += 3;
      const m = sum(pi.map((p, i) => p.mul(f[i])));
      return { enonce: `Chaîne irréductible sur $\\{1,2,3\\}$ de matrice ${mat(P)}et $f(1)=${f[0]},\\ f(2)=${f[1]},\\ f(3)=${f[2]}$. Vers quoi converge presque sûrement $\\frac1n\\sum_{k=0}^{n-1}f(X_k)$, quelle que soit la loi initiale ?`,
        reponse: nb(m),
        etapes: [
          { t: "Théorème ergodique : chaîne irréductible récurrente (ici finie donc récurrente positive), $\\frac1n\\sum f(X_k)\\to\\mu f=\\sum_x\\mu(x)f(x)$ p.s. L'apériodicité n'est **pas** nécessaire." },
          { t: "Loi invariante :", r: vec(lbl(3).map((i) => `$\\mu(${i})$`), pi), sol: "$\\mu=" + vecTex(pi) + "$" },
          { t: "Limite $\\mu f$ :", r: nb(m), sol: "$" + T(m) + "$" },
        ],
        correction: `$\\mu=${vecTex(pi)}$, limite $\\mu f=${T(m)}$.`,
        donnees: { kind: "ergodic", P: Pstr(P), f, ans: S(m) } };
    } };

  // ================================================================== K3 : classification
  G["K3-classes"] = { comp: "K3", niveaux: 2, titre: "Classification des états", etapes: true,
    gen(rng, niv) {
      for (let essai = 0; essai < 300; essai++) {
        const n = niv >= 2 ? 6 : 5;
        // blocs : classe close A (taille 1-3), classe close B (0-2), transitoires
        const sA = rng.int(1, 3), sB = rng.int(niv >= 2 ? 1 : 0, 2), sT = n - sA - sB;
        if (sT < 1 || sT > 3) continue;
        const perm = rng.shuffle([...Array(n).keys()]);
        const A = perm.slice(0, sA), B = perm.slice(sA, sA + sB), Tr = perm.slice(sA + sB);
        const P = Array.from({ length: n }, () => Array.from({ length: n }, () => q(0)));
        const fill = (x, support, denom) => { const r = randRow(rng, n, support, denom); P[x] = r; };
        const cyc = (cls) => cls.forEach((x, i) => { const sup = new Set([cls[(i + 1) % cls.length]]); if (rng.bool(0.5)) sup.add(rng.pick(cls)); const s = [...sup]; fill(x, s, s.length === 1 ? 1 : rng.pick([2, 3, 4])); });
        cyc(A); if (sB) cyc(B);
        Tr.forEach((x, i) => { const out = [...A, ...B]; const sup = new Set([rng.pick(out)]); if (Tr.length > 1) sup.add(Tr[(i + 1) % Tr.length]); if (rng.bool(0.4)) sup.add(x); const s = [...sup]; fill(x, s, rng.pick([2, 3, 4, 5].filter((d) => d >= s.length))); });
        if (!PS().isStochastic(P)) continue;
        const cl = PS().classes(P);
        const trans = cl.filter((c) => !c.close).flatMap((c) => c.etats).sort((a, b) => a - b);
        if (!trans.length) continue;
        const ask = rng.bool(0.5) ? "transitoires" : "récurrents";
        const rec = cl.filter((c) => c.close).flatMap((c) => c.etats).sort((a, b) => a - b);
        const ans = (ask === "transitoires" ? trans : rec).map((x) => String(x + 1));
        const clTxt = cl.map((c) => "$\\{" + c.etats.map((x) => x + 1).sort((a, b) => a - b).join(",") + "\\}$ " + (c.close ? "(close)" : "(non close)")).join(", ");
        return { enonce: `Chaîne de Markov sur $\\{${lbl(n).join(",")}\\}$ de matrice ${mat(P)}Cocher tous les états **${ask}**.`,
          reponse: { type: "ensemble", options: lbl(n), valeurs: ans },
          etapes: [
            { t: "Dessiner le graphe : une flèche $x\\to y$ quand $P(x,y)>0$. Deux états communiquent si chacun mène à l'autre." },
            { t: "Classes de communication : " + clTxt + "." },
            { t: "Espace d'états **fini** : une classe close est récurrente, une classe non close est transitoire (on en sort avec probabilité positive et on n'y revient jamais).", r: { type: "ensemble", options: lbl(n), valeurs: ans }, sol: "états " + ask + " : $\\{" + ans.join(",") + "\\}$" },
          ],
          correction: `Classes : ${clTxt}. États ${ask} : $\\{${ans.join(",")}\\}$. La règle « close ⇔ récurrente » ne vaut qu'en espace **fini**.`,
          donnees: { kind: "classes", P: Pstr(P), ask, ans } };
      }
      throw new Error("K3-classes");
    } };

  // ================================================================== K3 : période
  G["K3-periode"] = { comp: "K3", niveaux: 2, titre: "Période d'une chaîne irréductible",
    gen(rng, niv) {
      const L1 = rng.int(2, 4), L2 = rng.int(niv >= 2 ? 3 : 2, niv >= 2 ? 6 : 4), loop = !niv || rng.bool(0.25);
      const n = L1 + L2 - 1;
      const P = Array.from({ length: n }, () => Array.from({ length: n }, () => q(0)));
      // cycle 1 : 0 -> 1 -> ... -> L1-1 -> 0 ; cycle 2 : 0 -> L1 -> ... -> n-1 -> 0
      const c1 = [0, ...Array.from({ length: L1 - 1 }, (_, i) => i + 1)], c2 = [0, ...Array.from({ length: L2 - 1 }, (_, i) => L1 + i)];
      const a = q(rng.int(1, 3), 4);
      P[0][c1[1]] = a; P[0][c2[1]] = q(1).sub(a);
      for (let i = 1; i < c1.length; i++) P[c1[i]][c1[(i + 1) % c1.length]] = q(1);
      for (let i = 1; i < c2.length; i++) P[c2[i]][c2[(i + 1) % c2.length]] = q(1);
      let withLoop = false;
      if (loop && niv >= 2 && rng.bool(0.5)) { const x = rng.int(1, n - 1); const nx = P[x].findIndex((v) => !v.isZero()); P[x][nx] = q(1, 2); P[x][x] = q(1, 2); withLoop = true; }
      const gcd = (u, v) => (v ? gcd(v, u % v) : u);
      const d = withLoop ? 1 : gcd(L1, L2);
      if (PS().period(P, 0) !== d) throw new Error("période incohérente");
      return { enonce: `Chaîne de Markov sur $\\{${lbl(n).join(",")}\\}$ de matrice ${mat(P)}Elle est irréductible. Quelle est sa période ?`,
        reponse: nb(q(d)),
        etapes: [
          { t: `Partant de 1, on revient en 1 en suivant l'un des deux circuits, de longueurs ${L1} et ${L2}${withLoop ? ", et une boucle $P(x,x)>0$ donne aussi un circuit de longueur 1" : ""}.` },
          { t: "La période est le pgcd des longueurs des chemins de retour (pas la longueur du plus court).", r: nb(q(d)), sol: "$" + d + "$" },
        ],
        correction: `Pgcd des longueurs de retour : $\\mathrm{pgcd}(${withLoop ? "1," : ""}${L1},${L2})=${d}$. ${d === 1 ? "La chaîne est apériodique." : "La chaîne est périodique : $P^n(1,1)=0$ pour $n$ non multiple de " + d + "."}`,
        donnees: { kind: "period", P: Pstr(P), ans: d } };
    } };

  // ================================================================== K10 : limite de P^n
  G["K10-limite"] = { comp: "K10", niveaux: 2, titre: "Limite de $P^n(x,y)$",
    gen(rng, niv) {
      if (niv >= 2 && rng.bool(0.5)) { // marche bipartite de période 2 sur {1,2,3,4} : 1-2-3-4 en ligne
        const p = [q(rng.int(1, 3), 4), q(rng.int(1, 2), 3)];
        const P = [[q(0), q(1), q(0), q(0)], [q(1).sub(p[0]), q(0), p[0], q(0)], [q(0), q(1).sub(p[1]), q(0), p[1]], [q(0), q(0), q(1), q(0)]];
        const pi = PS().stationary(P);
        const x = rng.int(0, 3), y = [0, 1, 2, 3].filter((z) => (z - x) % 2 === 0)[rng.int(0, 1)];
        const lim = pi[y].mul(2);
        return { enonce: `Chaîne sur $\\{1,2,3,4\\}$ de matrice ${mat(P)}Elle est irréductible de période 2. Calculer $\\lim_{n\\to\\infty}P^{2n}(${x + 1},${y + 1})$.`,
          reponse: nb(lim),
          etapes: [
            { t: "Les états se répartissent en deux sous-classes $\\{1,3\\}$ et $\\{2,4\\}$ ; en un nombre pair de pas, on reste dans sa sous-classe. $P^2$ restreinte à une sous-classe est irréductible et apériodique, de loi invariante $2\\mu$ restreinte (chaque sous-classe porte la masse $\\frac12$ sous $\\mu$)." },
            { t: "Loi invariante $\\mu$ de $P$ :", r: vec(lbl(4).map((i) => `$\\mu(${i})$`), pi), sol: "$\\mu=" + vecTex(pi) + "$" },
            { t: `Limite $2\\mu(${y + 1})$ :`, r: nb(lim), sol: "$" + T(lim) + "$" },
          ],
          correction: `$\\mu=${vecTex(pi)}$, et $P^{2n}(${x + 1},${y + 1})\\to2\\mu(${y + 1})=${T(lim)}$, alors que $P^{2n+1}(${x + 1},${y + 1})=0$ : la suite $P^n(${x + 1},${y + 1})$ ne converge pas (Doblin exige l'apériodicité).`,
          donnees: { kind: "limit2", P: Pstr(P), x, y, ans: S(lim) } };
      }
      const { P, pi } = irredChain(rng, 3, { aperiodique: true, D: 30 });
      const x = rng.int(0, 2), y = rng.int(0, 2);
      return { enonce: `Chaîne sur $\\{1,2,3\\}$ de matrice ${mat(P)}Calculer $\\lim_{n\\to\\infty}P^n(${x + 1},${y + 1})$.`,
        reponse: nb(pi[y]),
        etapes: [
          { t: "Irréductible et finie donc récurrente positive ; elle a une boucle ou des circuits de longueurs premières entre elles, donc elle est apériodique. Théorème de Doblin : $P^n(x,y)\\to\\mu(y)$ quel que soit $x$." },
          { t: "Loi invariante :", r: vec(lbl(3).map((i) => `$\\mu(${i})$`), pi), sol: "$\\mu=" + vecTex(pi) + "$" },
          { t: `Limite :`, r: nb(pi[y]), sol: "$" + T(pi[y]) + "$" },
        ],
        correction: `Irréductible, récurrente positive, apériodique : $P^n(${x + 1},${y + 1})\\to\\mu(${y + 1})=${T(pi[y])}$ (indépendant du point de départ).`,
        donnees: { kind: "limit", P: Pstr(P), x, y, ans: S(pi[y]) } };
    } };

  // ================================================================== K5 / K6 : absorption
  function absorbChain(rng) {
    for (let essai = 0; essai < 400; essai++) {
      const n = rng.int(4, 5);
      const perm = rng.shuffle([...Array(n).keys()]);
      const a = perm[0], b = perm[1], tr = perm.slice(2);
      const P = Array.from({ length: n }, () => Array.from({ length: n }, () => q(0)));
      P[a][a] = q(1); P[b][b] = q(1);
      tr.forEach((x) => { const size = rng.pick([2, 2, 3]); const sup = randSupport(rng, n, size); const den = rng.pick([2, 3, 4].filter((d) => d >= size)); P[x] = randRow(rng, n, sup, den); });
      if (!PS().isStochastic(P)) continue;
      const h = PS().hitProb(P, [a], [b]), m = PS().meanHit(P, [a, b]);
      if (!h || !m) continue;
      if (tr.some((x) => h[x].isZero() || h[x].eq(1))) continue; // éviter les cas dégénérés
      if (!denomOK(h, 60) || !denomOK(m, 60)) continue;
      return { P, a, b, tr: tr.sort((u, v) => u - v), h, m };
    }
    throw new Error("absorbChain");
  }
  G["K5-absorption"] = { comp: "K5", niveaux: 1, titre: "Probabilité d'absorption",
    gen(rng) {
      const { P, a, b, tr, h } = absorbChain(rng), n = P.length;
      const noms = tr.map((x) => `$h(${x + 1})$`);
      return { enonce: `Chaîne de Markov sur $\\{${lbl(n).join(",")}\\}$ de matrice ${mat(P)}Les états ${a + 1} et ${b + 1} sont absorbants. Pour chaque état $x$ non absorbant, calculer $h(x)=P_x(T_{${a + 1}}<T_{${b + 1}})$.`,
        reponse: vec(noms, tr.map((x) => h[x])),
        etapes: [
          { t: `Analyse au premier pas (propriété de Markov) : $h(x)=\\sum_y P(x,y)h(y)$ pour $x$ non absorbant, avec les conditions au bord.` },
          { t: `Conditions au bord : $h(${a + 1})$ et $h(${b + 1})$ valent :`, r: vec([`$h(${a + 1})$`, `$h(${b + 1})$`], [q(1), q(0)]), sol: `$h(${a + 1})=1,\\ h(${b + 1})=0$` },
          { t: "Résoudre le système linéaire (espace fini, l'absorption est certaine : la solution est unique).", r: vec(noms, tr.map((x) => h[x])), sol: tr.map((x) => `$h(${x + 1})=${T(h[x])}$`).join(", ") },
        ],
        correction: tr.map((x) => `$h(${x + 1})=${T(h[x])}$`).join(", ") + ". En espace infini, il faut prendre la solution positive **minimale** (Th. 5.6.1).",
        donnees: { kind: "absorb", P: Pstr(P), a, b, tr, ans: tr.map((x) => S(h[x])) } };
    } };
  G["K6-temps"] = { comp: "K6", niveaux: 1, titre: "Temps moyen d'absorption",
    gen(rng) {
      const { P, a, b, tr, m } = absorbChain(rng), n = P.length;
      const noms = tr.map((x) => `$m(${x + 1})$`);
      return { enonce: `Chaîne de Markov sur $\\{${lbl(n).join(",")}\\}$ de matrice ${mat(P)}Les états ${a + 1} et ${b + 1} sont absorbants. Pour chaque état $x$ non absorbant, calculer $m(x)=E_x(T)$ où $T=\\inf\\{n\\ge0: X_n\\in\\{${a + 1},${b + 1}\\}\\}$.`,
        reponse: vec(noms, tr.map((x) => m[x])),
        etapes: [
          { t: "Au premier pas, on dépense une unité de temps : $m(x)=1+\\sum_y P(x,y)m(y)$ hors de la cible, et $m=0$ sur la cible. Ne pas oublier le « $1+$ »." },
          { t: "Résoudre :", r: vec(noms, tr.map((x) => m[x])), sol: tr.map((x) => `$m(${x + 1})=${T(m[x])}$`).join(", ") },
        ],
        correction: tr.map((x) => `$m(${x + 1})=${T(m[x])}$`).join(", ") + ".",
        donnees: { kind: "meanabs", P: Pstr(P), a, b, tr, ans: tr.map((x) => S(m[x])) } };
    } };

  // ================================================================== K8 : naissance-mort réversible
  G["K8-naissance-mort"] = { comp: "K8", niveaux: 2, titre: "Loi réversible d'une chaîne de naissance et de mort",
    gen(rng, niv) {
      const n = niv >= 2 ? 4 : 3; // états 0..n
      for (let e = 0; e < 200; e++) {
        const p = [], qq = [];
        const P = Array.from({ length: n + 1 }, () => Array.from({ length: n + 1 }, () => q(0)));
        for (let i = 0; i <= n; i++) {
          const den = rng.pick([3, 4, 5]);
          const up = i < n ? rng.int(1, den - 1) : 0;
          const down = i > 0 ? rng.int(1, den - up) : 0;
          p[i] = q(up, den); qq[i] = q(down, den);
          if (i < n) P[i][i + 1] = p[i];
          if (i > 0) P[i][i - 1] = qq[i];
          P[i][i] = q(1).sub(p[i]).sub(qq[i]);
        }
        if (!PS().isStochastic(P) || p.length !== n + 1) continue;
        const w = [q(1)]; for (let k = 1; k <= n; k++) w.push(w[k - 1].mul(p[k - 1]).div(qq[k]));
        const Z = sum(w), pi = w.map((x) => x.div(Z));
        if (!denomOK(pi, 200)) continue;
        const noms = Array.from({ length: n + 1 }, (_, k) => `$\\mu(${k})$`);
        return { enonce: `Chaîne de naissance et de mort sur $\\{0,\\dots,${n}\\}$ : $P(k,k+1)=p_k$, $P(k,k-1)=q_k$, $P(k,k)=1-p_k-q_k$, avec ` + Array.from({ length: n + 1 }, (_, k) => `$p_{${k}}=${T(p[k])},\\ q_{${k}}=${T(qq[k])}$`).join(" ; ") + `. Déterminer sa loi invariante (elle est réversible).`,
          reponse: vec(noms, pi),
          etapes: [
            { t: "Bilan détaillé entre $k$ et $k+1$ : $\\mu(k)p_k=\\mu(k+1)q_{k+1}$, donc $\\mu(k+1)=\\mu(k)\\,p_k/q_{k+1}$." },
            { t: "Avec $\\mu(0)=1$, donne les poids non normalisés :", r: vec(noms.slice(1).map((s) => s + " (avec $\\mu(0)=1$)"), w.slice(1)), sol: vecTex(w) },
            { t: `Somme des poids : $${T(Z)}$. Loi réversible (donc invariante) :`, r: vec(noms, pi), sol: "$\\mu=" + vecTex(pi) + "$" },
          ],
          correction: `Poids $${vecTex(w)}$, somme $${T(Z)}$, loi $\\mu=${vecTex(pi)}$. Réversible ⇒ invariante ; la réciproque est fausse en général, mais une chaîne de naissance et de mort irréductible a toujours sa loi invariante réversible.`,
          donnees: { kind: "birthdeath", p: p.map(S), q: qq.map(S), ans: pi.map(S) } };
      }
      throw new Error("K8");
    } };

  // ================================================================== M3 : ruine du joueur
  G["M3-ruine"] = { comp: "M3", niveaux: 2, titre: "Ruine du joueur par le théorème d'arrêt",
    gen(rng, niv) {
      const N = rng.int(4, 7), k = rng.int(1, N - 1);
      if (niv < 2) {
        const P = q(k, N), ET = q(k * (N - k));
        return { enonce: `Marche aléatoire simple symétrique $(S_n)$ issue de $S_0=${k}$, et $T=\\inf\\{n: S_n\\in\\{0,${N}\\}\\}$. Calculer $P(S_T=${N})$ et $E(T)$.`,
          reponse: vec(["$P(S_T=" + N + ")$", "$E(T)$"], [P, ET]),
          etapes: [
            { t: "$(S_n)$ est une martingale à accroissements bornés, et $T$ est intégrable (sortie d'un intervalle borné) : le théorème d'arrêt (condition (c)) donne $E(S_T)=E(S_0)$." },
            { t: `$E(S_T)=${N}\\,P(S_T=${N})=${k}$, donc :`, r: nb(P), sol: "$" + T(P) + "$" },
            { t: "$(S_n^2-n)$ est une martingale ; arrêt en $T\\wedge n$ puis convergence monotone et dominée : $E(S_T^2)=E(T)+" + k + "^2$.", r: nb(ET), sol: `$E(T)=${N}^2\\cdot${T(P)}-${k * k}=${T(ET)}$` },
          ],
          correction: `$P(S_T=${N})=${T(P)}$, $E(T)=k(N-k)=${T(ET)}$. On ne peut pas appliquer le théorème d'arrêt directement en $T_{${N}}$ seul (sans borne en bas) : $E(S_{T_{${N}}})=${N}\\ne${k}$.`,
          donnees: { kind: "ruin", p: "1/2", N, k, ans: [S(P), S(ET)] } };
      }
      const p = rng.pick([q(1, 3), q(2, 5), q(3, 5), q(2, 3), q(1, 4), q(3, 4)]), qq = q(1).sub(p), r = qq.div(p);
      const P = q(1).sub(r.pow(k)).div(q(1).sub(r.pow(N)));
      const ET = P.mul(N).sub(k).div(p.sub(qq));
      return { enonce: `Marche aléatoire sur $\\mathbb Z$ issue de $${k}$, de pas $+1$ avec probabilité $p=${T(p)}$ et $-1$ avec probabilité $1-p$. Soit $T=\\inf\\{n: S_n\\in\\{0,${N}\\}\\}$. Calculer $P(S_T=${N})$ et $E(T)$.`,
        reponse: vec(["$P(S_T=" + N + ")$", "$E(T)$"], [P, ET]),
        etapes: [
          { t: "Avec $r=(1-p)/p$, le processus $r^{S_n}$ est une martingale (vérifie : $E(r^{S_{n+1}}\\mid\\mathcal F_n)=r^{S_n}(pr+(1-p)r^{-1})$). Donne $r$ :", r: nb(r), sol: "$r=" + T(r) + "$" },
          { t: `Arrêt en $T$ (martingale bornée sur $[0,T]$) : $r^{${k}}=P(S_T=${N})r^{${N}}+(1-P(S_T=${N}))$.`, r: nb(P), sol: "$" + T(P) + "$" },
          { t: `$S_n-n(2p-1)$ est une martingale ; arrêt : $E(S_T)-(2p-1)E(T)=${k}$.`, r: nb(ET), sol: "$E(T)=" + T(ET) + "$" },
        ],
        correction: `$P(S_T=${N})=\\frac{1-r^{${k}}}{1-r^{${N}}}=${T(P)}$ avec $r=${T(r)}$, et $E(T)=\\frac{${N}P(S_T=${N})-${k}}{2p-1}=${T(ET)}$.`,
        donnees: { kind: "ruin", p: S(p), N, k, ans: [S(P), S(ET)] } };
    } };

  // ================================================================== M1 / M4 : compensateur, crochet
  function stepLaw(rng, centred) {
    for (;;) {
      const k = rng.int(2, 4), vals = new Set(); while (vals.size < k) vals.add(rng.int(-3, 4));
      let v = [...vals].sort((a, b) => a - b);
      const den = rng.pick([2, 3, 4, 5, 6]); if (den < k) continue;
      const pr = randRow(rng, k, [...Array(k).keys()], den);
      const m = sum(v.map((x, i) => pr[i].mul(x)));
      if (centred && !m.isZero()) continue;
      if (!centred && m.isZero()) continue;
      const m2 = sum(v.map((x, i) => pr[i].mul(x * x)));
      const tex = v.map((x, i) => `P(X=${x})=${T(pr[i])}`).join(",\\ ");
      return { v, pr, m, m2, var: m2.sub(m.mul(m)), tex };
    }
  }
  G["M1-compensateur"] = { comp: "M1", niveaux: 2, titre: "Rendre un processus martingale",
    gen(rng, niv) {
      if (niv < 2 || rng.bool(0.4)) {
        const L = stepLaw(rng, false);
        return { enonce: `$S_n=X_1+\\dots+X_n$ où les $X_k$ sont i.i.d. de loi $${L.tex}$. Pour quelle constante $m$ le processus $(S_n-nm)_n$ est-il une martingale pour la filtration naturelle ?`,
          reponse: nb(L.m),
          etapes: [{ t: "$E(S_{n+1}-(n+1)m\\mid\\mathcal F_n)=S_n+E(X_{n+1})-(n+1)m$ car $X_{n+1}$ est indépendante de $\\mathcal F_n$. Il faut $m=E(X_1)$.", r: nb(L.m), sol: "$m=" + T(L.m) + "$" }],
          correction: `$m=E(X_1)=${T(L.m)}$.`, donnees: { kind: "mean", v: L.v, pr: L.pr.map(S), ans: S(L.m) } };
      }
      const L = stepLaw(rng, true);
      return { enonce: `$S_n=X_1+\\dots+X_n$ où les $X_k$ sont i.i.d. de loi $${L.tex}$ (centrée). Pour quelle constante $c$ le processus $(S_n^2-cn)_n$ est-il une martingale ?`,
        reponse: nb(L.m2),
        etapes: [
          { t: "$E(S_{n+1}^2\\mid\\mathcal F_n)=S_n^2+2S_nE(X_{n+1})+E(X_{n+1}^2)$, et $E(X_{n+1})=0$." },
          { t: "Il faut donc $c=E(X_1^2)$ :", r: nb(L.m2), sol: "$c=" + T(L.m2) + "$" },
        ],
        correction: `$c=E(X_1^2)=\\mathrm{Var}(X_1)=${T(L.m2)}$.`, donnees: { kind: "second", v: L.v, pr: L.pr.map(S), ans: S(L.m2) } };
    } };
  G["M4-crochet"] = { comp: "M4", niveaux: 1, titre: "Crochet d'une marche recentrée",
    gen(rng) {
      const L = stepLaw(rng, false), n = rng.int(3, 12), br = L.var.mul(n);
      return { enonce: `$X_k$ i.i.d. de loi $${L.tex}$, $M_n=\\sum_{k\\le n}(X_k-E X_k)$. Calculer $\\langle M\\rangle_{${n}}$.`,
        reponse: nb(br),
        etapes: [
          { t: "$\\langle M\\rangle_n=\\sum_{k\\le n}E((\\Delta M_k)^2\\mid\\mathcal F_{k-1})$ ; ici $\\Delta M_k=X_k-E X_k$ est indépendant de $\\mathcal F_{k-1}$, donc chaque terme vaut $\\mathrm{Var}(X_1)$ (déterministe)." },
          { t: "$\\mathrm{Var}(X_1)=E(X_1^2)-E(X_1)^2$ :", r: nb(L.var), sol: `$${T(L.m2)}-(${T(L.m)})^2=${T(L.var)}$` },
          { t: `$\\langle M\\rangle_{${n}}$ :`, r: nb(br), sol: "$" + T(br) + "$" },
        ],
        correction: `$\\langle M\\rangle_{${n}}=${n}\\,\\mathrm{Var}(X_1)=${T(br)}$. Ne pas confondre avec $\\sum(\\Delta M_k)^2$, qui est aléatoire.`,
        donnees: { kind: "bracket", v: L.v, pr: L.pr.map(S), n, ans: S(br) } };
    } };

  // ================================================================== M10 : Galton-Watson
  G["M10-gw"] = { comp: "M10", niveaux: 2, titre: "Galton-Watson : moyenne et extinction",
    gen(rng, niv) {
      for (;;) {
        const den = rng.pick([4, 5, 6, 8]); const p = randRow(rng, 3, [0, 1, 2], den);
        if (p[1].eq(1)) continue;
        const m = p[1].add(p[2].mul(2)); if (m.eq(1) && niv >= 2) continue;
        const qx = m.cmp(1) <= 0 ? q(1) : p[0].div(p[2]);
        const n = rng.int(2, 5), Em = m.pow(n);
        return { enonce: `Processus de Galton-Watson issu de $Z_0=1$, loi de reproduction $P(\\xi=0)=${T(p[0])},\\ P(\\xi=1)=${T(p[1])},\\ P(\\xi=2)=${T(p[2])}$. Calculer la moyenne $m$, $E(Z_{${n}})$ et la probabilité d'extinction $q$.`,
          reponse: vec(["$m$", `$E(Z_{${n}})$`, "$q$"], [m, Em, qx]),
          etapes: [
            { t: "$m=E(\\xi)$ et, en conditionnant par $Z_{n-1}$, $E(Z_n)=mE(Z_{n-1})=m^n$.", r: vec(["$m$", `$E(Z_{${n}})$`], [m, Em]), sol: `$m=${T(m)}$, $E(Z_{${n}})=${T(Em)}$` },
            { t: `$q$ est la plus petite racine dans $[0,1]$ de $g(s)=s$, avec $g(s)=${T(p[0])}+${T(p[1])}s+${T(p[2])}s^2$. Les racines sont $1$ et $p_0/p_2$ ; si $m\\le1$, $q=1$.`, r: nb(qx), sol: "$q=" + T(qx) + "$" },
          ],
          correction: `$m=${T(m)}$, $E(Z_{${n}})=${T(Em)}$, $q=${T(qx)}$. ${m.cmp(1) > 0 ? "Surcritique : on ne prend pas la racine 1." : "Sous-critique ou critique : extinction certaine, même si $E(Z_n)$ ne tend pas vers 0 dans le cas critique."}`,
          donnees: { kind: "gw", p: p.map(S), n, ans: [S(m), S(Em), S(qx)] } };
      }
    } };

  // ================================================================== M8 : Snell (dé)
  G["M8-snell"] = { comp: "M8", niveaux: 1, titre: "Arrêt optimal : garder le dernier lancer",
    gen(rng) {
      const k = rng.pick([4, 6, 8, 10]), N = rng.int(2, 4);
      const V = [q(k + 1, 2)];
      for (let j = 1; j < N; j++) { const v = V[j - 1]; V.push(sum(Array.from({ length: k }, (_, i) => (q(i + 1).cmp(v) > 0 ? q(i + 1) : v))).div(k)); }
      return { enonce: `On lance au plus ${N} fois un dé équilibré à ${k} faces. Après chaque lancer, on peut s'arrêter et gagner la valeur obtenue, ou relancer (le dernier lancer est imposé). Quel est le gain moyen de la stratégie optimale ?`,
        reponse: nb(V[N - 1]),
        etapes: [
          { t: "Récurrence rétrograde (enveloppe de Snell) : s'il reste 1 lancer, on garde ce qu'on obtient, $V_1=E(X)$." },
          { t: "S'il reste $j+1$ lancers, on garde $x$ si $x>V_j$, sinon on relance : $V_{j+1}=E(\\max(X,V_j))$. Donne $V_1,\\dots,V_{" + N + "}$ :", r: vec(V.map((_, i) => `$V_{${i + 1}}$`), V), sol: V.map((v, i) => `$V_{${i + 1}}=${T(v)}$`).join(", ") },
        ],
        correction: V.map((v, i) => `$V_{${i + 1}}=${T(v)}$`).join(", ") + `. Gain optimal $${T(V[N - 1])}$ : au premier lancer, s'arrêter si la valeur dépasse $${T(V[N - 2] || V[0])}$.`,
        donnees: { kind: "snell", k, N, ans: S(V[N - 1]) } };
    } };

  // ================================================================== K12 : Wald
  G["K12-wald"] = { comp: "K12", niveaux: 1, titre: "Identité de Wald",
    gen(rng) {
      const k = rng.pick([4, 5, 6, 8, 10]), s = rng.int(1, Math.min(3, k - 1));
      const Et = q(k, s), EX = q(k + 1, 2), ES = Et.mul(EX);
      return { enonce: `On lance un dé équilibré à ${k} faces jusqu'à obtenir pour la première fois une valeur $\\ge ${k - s + 1}$ (ce lancer compris). Soit $\\tau$ le nombre de lancers et $S_\\tau$ la somme de **tous** les lancers. Calculer $E(S_\\tau)$.`,
        reponse: nb(ES),
        etapes: [
          { t: "$\\tau$ est un temps d'arrêt pour la filtration des lancers, de loi géométrique de paramètre $" + T(q(s, k)) + "$, donc intégrable :", r: nb(Et), sol: "$E(\\tau)=" + T(Et) + "$" },
          { t: "Wald ($X_i$ i.i.d. intégrables, $\\tau$ temps d'arrêt intégrable) : $E(S_\\tau)=E(\\tau)E(X_1)$. Attention : ce n'est pas $E(\\tau)\\times$ (moyenne des lancers « non finaux »).", r: nb(ES), sol: "$E(S_\\tau)=" + T(Et) + "\\times" + T(EX) + "=" + T(ES) + "$" },
        ],
        correction: `$E(\\tau)=${T(Et)}$, $E(X_1)=${T(EX)}$, $E(S_\\tau)=${T(ES)}$.`,
        donnees: { kind: "wald", k, s, ans: S(ES) } };
    } };

  // ================================================================== P1 : horloges exponentielles
  G["P1-competition"] = { comp: "P1", niveaux: 2, titre: "Horloges exponentielles en compétition",
    gen(rng, niv) {
      if (niv < 2) {
        const l = rng.int(1, 6), m = rng.int(1, 6);
        const p = q(l, l + m), Em = q(1, l + m);
        return { enonce: `$U\\sim\\mathrm{Exp}(${l})$ et $V\\sim\\mathrm{Exp}(${m})$ indépendantes (paramètre = intensité, $E(U)=1/${l}$). Calculer $P(U<V)$ et $E(\\min(U,V))$.`,
          reponse: vec(["$P(U<V)$", "$E(\\min(U,V))$"], [p, Em]),
          etapes: [
            { t: "$P(U<V)=\\int_0^\\infty \\lambda e^{-\\lambda u}e^{-\\mu u}du=\\frac{\\lambda}{\\lambda+\\mu}$.", r: nb(p), sol: "$" + T(p) + "$" },
            { t: "$P(\\min>t)=P(U>t)P(V>t)=e^{-(\\lambda+\\mu)t}$ : $\\min\\sim\\mathrm{Exp}(\\lambda+\\mu)$.", r: nb(Em), sol: "$" + T(Em) + "$" },
          ],
          correction: `$P(U<V)=\\frac{${l}}{${l}+${m}}=${T(p)}$ (l'horloge la plus **rapide**, d'intensité la plus grande, a le plus de chances de sonner d'abord), $E(\\min)=\\frac1{${l + m}}$.`,
          donnees: { kind: "expo2", l, m, ans: [S(p), S(Em)] } };
      }
      const l = [rng.int(1, 5), rng.int(1, 5), rng.int(1, 5)], s = l[0] + l[1] + l[2];
      const p = q(l[0], s).mul(q(l[1], l[1] + l[2]));
      return { enonce: `Trois horloges indépendantes $U_i\\sim\\mathrm{Exp}(\\lambda_i)$, $\\lambda=(${l.join(",")})$. Calculer $P(U_1<U_2<U_3)$.`,
        reponse: nb(p),
        etapes: [
          { t: "La première à sonner est $U_1$ avec probabilité $\\lambda_1/(\\lambda_1+\\lambda_2+\\lambda_3)$.", r: nb(q(l[0], s)), sol: "$" + T(q(l[0], s)) + "$" },
          { t: "Absence de mémoire : après la sonnerie de $U_1$, les horloges restantes repartent à neuf, indépendantes. Il reste $P(U_2<U_3)$, d'où le produit :", r: nb(p), sol: "$" + T(p) + "$" },
        ],
        correction: `$\\frac{${l[0]}}{${s}}\\cdot\\frac{${l[1]}}{${l[1] + l[2]}}=${T(p)}$.`,
        donnees: { kind: "expo3", l, ans: S(p) } };
    } };

  // ================================================================== P2 : Poisson
  G["P2-conditionnement"] = { comp: "P2", niveaux: 2, titre: "Processus de Poisson conditionné",
    gen(rng, niv) {
      const t = rng.int(2, 10), n = rng.int(2, 6);
      if (niv < 2 || rng.bool(0.4)) {
        const k = rng.int(1, n), v = q(k * t, n + 1);
        return { enonce: `$(N_s)$ processus de Poisson d'intensité $\\lambda$, de temps de sauts $T_1<T_2<\\cdots$. Calculer $E(T_{${k}}\\mid N_{${t}}=${n})$.`,
          reponse: nb(v),
          etapes: [
            { t: `Sachant $N_{${t}}=${n}$, $(T_1,\\dots,T_{${n}})$ a la loi des statistiques d'ordre de ${n} uniformes indépendantes sur $[0,${t}]$ (Lemme 6.5.1). Elle ne dépend pas de $\\lambda$.` },
            { t: `La $k$-ième plus petite de $n$ uniformes sur $[0,t]$ a pour moyenne $kt/(n+1)$ : les $n$ points découpent $[0,t]$ en $n+1$ morceaux de même loi.`, r: nb(v), sol: `$${k}\\cdot${t}/${n + 1}=${T(v)}$` },
          ],
          correction: `$E(T_{${k}}\\mid N_{${t}}=${n})=\\frac{${k}\\cdot${t}}{${n}+1}=${T(v)}$. Erreur fréquente : $kt/n$.`,
          donnees: { kind: "orderstat", t, n, k, ans: S(v) } };
      }
      const s = rng.int(1, t - 1), j = rng.int(0, n), u = q(s, t);
      const binom = (a, b) => { let r = 1; for (let i = 0; i < b; i++) r = (r * (a - i)) / (i + 1); return Math.round(r); };
      const v = u.pow(j).mul(q(1).sub(u).pow(n - j)).mul(binom(n, j));
      return { enonce: `$(N_r)$ processus de Poisson d'intensité $\\lambda$. Calculer $P(N_{${s}}=${j}\\mid N_{${t}}=${n})$.`,
        reponse: nb(v),
        etapes: [
          { t: `Sachant $N_{${t}}=${n}$, les ${n} sauts sont ${n} points uniformes indépendants sur $[0,${t}]$ (non ordonnés) ; chacun tombe dans $[0,${s}]$ avec probabilité $${s}/${t}$.` },
          { t: `Donc $N_{${s}}$ sachant $N_{${t}}=${n}$ suit la loi $\\mathrm{Bin}(${n},${T(u)})$ :`, r: nb(v), sol: `$\\binom{${n}}{${j}}(${T(u)})^{${j}}(${T(q(1).sub(u))})^{${n - j}}=${T(v)}$` },
        ],
        correction: `Loi binomiale $\\mathrm{Bin}(${n},${T(u)})$ : $${T(v)}$. Le résultat ne dépend pas de $\\lambda$.`,
        donnees: { kind: "binomcond", t, s, n, j, ans: S(v) } };
    } };
  G["P2-lois"] = { comp: "P2", niveaux: 2, titre: "Lois du processus de Poisson",
    gen(rng, niv) {
      const lam = rng.int(1, 4), t = rng.int(1, 3), L = lam * t;
      const typ = niv >= 2 ? rng.pick(["prod", "pk", "var"]) : rng.pick(["pk", "tn", "var"]);
      if (typ === "pk") {
        const k = rng.int(0, 4); let fact = 1; for (let i = 2; i <= k; i++) fact *= i;
        const val = `exp(-${L})*${L}^${k}/${fact}`;
        return { enonce: `$(N_s)$ processus de Poisson d'intensité $\\lambda=${lam}$. Calculer $P(N_{${t}}=${k})$ (valeur exacte, avec $e$).`,
          reponse: { type: "nombre", valeur: val },
          etapes: [{ t: `$N_t\\sim\\mathrm{Poi}(\\lambda t)$ avec $\\lambda t=${L}$.`, r: { type: "nombre", valeur: val }, sol: `$e^{-${L}}\\frac{${L}^{${k}}}{${k}!}$` }],
          correction: `$P(N_{${t}}=${k})=e^{-${L}}\\frac{${L}^{${k}}}{${k}!}$.`, donnees: { kind: "poispmf", L, k, ans: val } };
      }
      if (typ === "tn") {
        const n = rng.int(1, 6), v = q(n, lam);
        return { enonce: `$(N_s)$ processus de Poisson d'intensité $\\lambda=${lam}$, $T_{${n}}$ son ${n}${n === 1 ? "er" : "e"} temps de saut. Calculer $E(T_{${n}})$.`,
          reponse: nb(v), etapes: [{ t: "$T_n$ est la somme de $n$ durées i.i.d. $\\mathrm{Exp}(\\lambda)$ : loi $\\mathrm{Gamma}(n,\\lambda)$, de moyenne $n/\\lambda$.", r: nb(v), sol: "$" + T(v) + "$" }],
          correction: `$E(T_{${n}})=${n}/${lam}=${T(v)}$.`, donnees: { kind: "gammamean", lam, n, ans: S(v) } };
      }
      if (typ === "var") {
        const s = rng.int(1, 4), u = s + rng.int(1, 4), v = q(lam * (u - s));
        return { enonce: `$(N_r)$ processus de Poisson d'intensité $\\lambda=${lam}$. Calculer $\\mathrm{Var}(N_{${u}}-N_{${s}})$.`,
          reponse: nb(v), etapes: [{ t: "Accroissement stationnaire : $N_u-N_s\\sim\\mathrm{Poi}(\\lambda(u-s))$, de variance $\\lambda(u-s)$.", r: nb(v), sol: "$" + T(v) + "$" }],
          correction: `$\\mathrm{Var}(N_{${u}}-N_{${s}})=${lam}\\times${u - s}=${T(v)}$.`, donnees: { kind: "poisvar", lam, s, u, ans: S(v) } };
      }
      const s = rng.int(1, 3), u = s + rng.int(1, 3), v = q(lam * s + lam * lam * s * u);
      return { enonce: `$(N_r)$ processus de Poisson d'intensité $\\lambda=${lam}$. Calculer $E(N_{${s}}N_{${u}})$.`,
        reponse: nb(v),
        etapes: [
          { t: `Écrire $N_{${u}}=N_{${s}}+(N_{${u}}-N_{${s}})$, l'accroissement étant **indépendant** de $N_{${s}}$ (mais $N_{${s}}$ et $N_{${u}}$ ne sont pas indépendants).` },
          { t: "$E(N_s^2)=\\lambda s+(\\lambda s)^2$ et $E(N_s)E(N_u-N_s)=\\lambda s\\cdot\\lambda(u-s)$. Somme :", r: nb(v), sol: "$" + T(v) + "$" },
        ],
        correction: `$E(N_sN_u)=\\lambda s+\\lambda^2su=${T(v)}$.`, donnees: { kind: "poisprod", lam, s, u, ans: S(v) } };
    } };

  // ================================================================== P4 : amincissement
  G["P4-amincissement"] = { comp: "P4", niveaux: 1, titre: "Amincissement et superposition",
    gen(rng) {
      const lam = rng.int(2, 6), den = rng.pick([3, 4, 5, 6]), mu = randRow(rng, 3, [0, 1, 2], den), j = rng.int(0, 2), t = rng.int(1, 4);
      const typ = rng.pick(["int", "first", "count"]);
      if (typ === "int") { const v = mu[j].mul(lam); return { enonce: `Les tops d'un processus de Poisson d'intensité $${lam}$ reçoivent des marques i.i.d. indépendantes du processus, de loi $\\mu(1)=${T(mu[0])},\\ \\mu(2)=${T(mu[1])},\\ \\mu(3)=${T(mu[2])}$. Quelle est l'intensité du processus des tops de marque ${j + 1} ?`, reponse: nb(v), etapes: [{ t: "Amincissement : les tops de marque $j$ forment un processus de Poisson d'intensité $\\lambda\\mu(j)$, et les sous-processus sont indépendants.", r: nb(v), sol: "$" + T(v) + "$" }], correction: `$\\lambda\\mu(${j + 1})=${T(v)}$.`, donnees: { kind: "thin", lam, mu: mu.map(S), j, ans: S(v) } }; }
      if (typ === "first") return { enonce: `Les tops d'un processus de Poisson d'intensité $${lam}$ reçoivent des marques i.i.d. de loi $\\mu(1)=${T(mu[0])},\\ \\mu(2)=${T(mu[1])},\\ \\mu(3)=${T(mu[2])}$. Probabilité que le premier top de marque 1 ou 2 soit de marque ${j === 2 ? 1 : j + 1} ?`, reponse: nb(mu[j === 2 ? 0 : j].div(mu[0].add(mu[1]))), etapes: [{ t: "Deux processus de Poisson indépendants d'intensités $\\lambda\\mu(1)$ et $\\lambda\\mu(2)$ : leurs premiers tops sont des exponentielles indépendantes en compétition.", r: nb(mu[j === 2 ? 0 : j].div(mu[0].add(mu[1]))), sol: "$" + T(mu[j === 2 ? 0 : j].div(mu[0].add(mu[1]))) + "$" }], correction: `$\\frac{\\lambda\\mu(${j === 2 ? 1 : j + 1})}{\\lambda\\mu(1)+\\lambda\\mu(2)}=${T(mu[j === 2 ? 0 : j].div(mu[0].add(mu[1])))}$.`, donnees: { kind: "thinfirst", mu: mu.map(S), j: j === 2 ? 0 : j, ans: S(mu[j === 2 ? 0 : j].div(mu[0].add(mu[1]))) } };
      const v = `exp(-${S(mu[j].mul(lam * t))})`;
      return { enonce: `Tops d'un processus de Poisson d'intensité $${lam}$, marques i.i.d. de loi $\\mu(1)=${T(mu[0])},\\ \\mu(2)=${T(mu[1])},\\ \\mu(3)=${T(mu[2])}$. Probabilité qu'il n'y ait **aucun** top de marque ${j + 1} dans $[0,${t}]$ ?`, reponse: { type: "nombre", valeur: v }, etapes: [{ t: `Le processus des tops de marque ${j + 1} est de Poisson d'intensité $${T(mu[j].mul(lam))}$ ; nombre de tops sur $[0,${t}]$ de loi de Poisson.`, r: { type: "nombre", valeur: v }, sol: `$e^{-${T(mu[j].mul(lam * t))}}$` }], correction: `$e^{-\\lambda\\mu(${j + 1})t}=e^{-${T(mu[j].mul(lam * t))}}$.`, donnees: { kind: "thinzero", lam, mu: mu.map(S), j, t, ans: v } };
    } };

  // ================================================================== P5 : Poisson composé
  G["P5-compose"] = { comp: "P5", niveaux: 1, titre: "Processus de Poisson composé",
    gen(rng) {
      const lam = rng.int(1, 4), t = rng.int(1, 5), L = stepLaw(rng, false);
      const E = L.m.mul(lam * t), V = L.m2.mul(lam * t);
      return { enonce: `$Z_t=\\sum_{k=1}^{N_t}X_k$ où $(N_t)$ est un processus de Poisson d'intensité $${lam}$ indépendant des $X_k$, i.i.d. de loi $${L.tex}$. Calculer $E(Z_{${t}})$ et $\\mathrm{Var}(Z_{${t}})$.`,
        reponse: vec([`$E(Z_{${t}})$`, `$\\mathrm{Var}(Z_{${t}})$`], [E, V]),
        etapes: [
          { t: "Moments des sauts :", r: vec(["$E(X)$", "$E(X^2)$"], [L.m, L.m2]), sol: `$E(X)=${T(L.m)}$, $E(X^2)=${T(L.m2)}$` },
          { t: "En conditionnant par $N_t$ (indépendant des $X_k$) : $E(Z_t)=E(N_t)E(X)$ et $\\mathrm{Var}(Z_t)=E(N_t)\\mathrm{Var}(X)+\\mathrm{Var}(N_t)E(X)^2=\\lambda t\\,E(X^2)$.", r: vec([`$E(Z_{${t}})$`, `$\\mathrm{Var}(Z_{${t}})$`], [E, V]), sol: `$${T(E)}$ et $${T(V)}$` },
        ],
        correction: `$E(Z_{${t}})=\\lambda t E(X)=${T(E)}$, $\\mathrm{Var}(Z_{${t}})=\\lambda t\\,E(X^2)=${T(V)}$. Erreur classique : $\\lambda t\\,\\mathrm{Var}(X)=${T(L.var.mul(lam * t))}$, qui oublie la variabilité de $N_t$.`,
        donnees: { kind: "compound", lam, t, v: L.v, pr: L.pr.map(S), ans: [S(E), S(V)] } };
    } };

  // ================================================================== P6 : autobus
  G["P6-autobus"] = { comp: "P6", niveaux: 1, titre: "Paradoxe de l'autobus",
    gen(rng) {
      const lam = q(rng.int(1, 6), rng.pick([1, 2, 3, 10, 12])), w = lam.inv(), L = lam.inv().mul(2);
      return { enonce: `Des bus passent selon un processus de Poisson d'intensité $${T(lam)}$ par minute. Tu arrives à l'arrêt à un instant $t$ très grand, indépendant des bus. Calculer le temps d'attente moyen, et la durée moyenne de l'intervalle entre les deux bus qui encadrent ton arrivée (limite $t\\to\\infty$).`,
        reponse: vec(["attente moyenne", "intervalle encadrant"], [w, L]),
        etapes: [
          { t: "Propriété de Markov au temps $t$ : l'attente suit $\\mathrm{Exp}(\\lambda)$.", r: nb(w), sol: "$1/\\lambda=" + T(w) + "$" },
          { t: "Le temps écoulé depuis le dernier bus a aussi (à la limite) la loi $\\mathrm{Exp}(\\lambda)$, d'où un intervalle encadrant de moyenne $2/\\lambda$, le double de l'intervalle moyen.", r: nb(L), sol: "$2/\\lambda=" + T(L) + "$" },
        ],
        correction: `Attente $1/\\lambda=${T(w)}$, intervalle encadrant $2/\\lambda=${T(L)}$  : fixer l'instant d'arrivée sélectionne un intervalle dont l'indice dépend des longueurs.`,
        donnees: { kind: "bus", lam: S(lam), ans: [S(w), S(L)] } };
    } };

  // ================================================================== P7 : chaîne à temps continu
  G["P7-cmtc"] = { comp: "P7", niveaux: 1, titre: "Loi invariante d'une chaîne à temps continu",
    gen(rng) {
      for (let e = 0; e < 300; e++) {
        const Qm = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => q(0)));
        for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) if (i !== j && rng.bool(0.75)) Qm[i][j] = q(rng.int(1, 4)); Qm[i][i] = sum(Qm[i]).neg(); }
        const Pj = Qm.map((r, i) => r.map((x, j) => (i === j ? q(1) : q(0)).add(x)));
        if (Qm.some((r, i) => r[i].isZero())) continue;
        // pi Q = 0 : même système que pi (I+Q/c) = pi
        const c = Qm.reduce((m, r, i) => (r[i].neg().cmp(m) > 0 ? r[i].neg() : m), q(1));
        const Pu = Qm.map((r, i) => r.map((x, j) => (i === j ? q(1) : q(0)).add(x.div(c))));
        if (!PS().irreducible(Pu)) continue;
        const pi = PS().stationary(Pu);
        if (!denomOK(pi, 80)) continue;
        const rows = Qm.map((r) => r.map((x) => T(x)).join(" & ")).join(" \\\\ ");
        const qx = [0, 1, 2].map((i) => Qm[i][i].neg());
        return { enonce: `Chaîne de Markov à temps continu sur $\\{1,2,3\\}$ de générateur $$Q=\\begin{pmatrix}${rows}\\end{pmatrix}$$Déterminer sa loi invariante.`,
          reponse: vec(lbl(3).map((i) => `$\\pi(${i})$`), pi),
          etapes: [
            { t: "Le temps de séjour en $x$ suit $\\mathrm{Exp}(q(x))$ avec $q(x)=-Q(x,x)$. Donne les $q(x)$ :", r: vec(lbl(3).map((i) => `$q(${i})$`), qx), sol: vecTex(qx) },
            { t: "La loi invariante résout $\\pi Q=0$, $\\sum\\pi=1$ (ce n'est pas la loi invariante de la chaîne sautée, qu'il faudrait pondérer par $1/q(x)$).", r: vec(lbl(3).map((i) => `$\\pi(${i})$`), pi), sol: "$\\pi=" + vecTex(pi) + "$" },
          ],
          correction: `$\\pi=${vecTex(pi)}$ (vérifier $\\pi Q=0$ colonne par colonne).`,
          donnees: { kind: "ctmc", Q: Qm.map((r) => r.map(S)), ans: pi.map(S) } };
      }
      throw new Error("P7");
    } };

  // ================================================================== P8 : coupons
  G["P8-coupons"] = { comp: "P8", niveaux: 1, titre: "Collectionneur de coupons",
    gen(rng) {
      const d = rng.int(3, 8);
      if (rng.bool(0.5)) {
        const v = sum(Array.from({ length: d }, (_, i) => q(d, i + 1)));
        return { enonce: `Chaque boîte contient une image uniforme parmi ${d}, indépendamment. Nombre moyen de boîtes pour avoir toutes les images ?`, reponse: nb(v),
          etapes: [{ t: `Quand on a déjà $i-1$ images, le temps pour une nouvelle est géométrique de paramètre $(d-i+1)/d$, de moyenne $d/(d-i+1)$. On somme pour $i=1,\\dots,${d}$.`, r: nb(v), sol: `$${d}\\left(1+\\frac12+\\dots+\\frac1{${d}}\\right)=${T(v)}$` }],
          correction: `$E(T)=d\\sum_{i=1}^d\\frac1i=${T(v)}$.`, donnees: { kind: "coupon", d, ans: S(v) } };
      }
      const n = rng.int(2, 6), v = q(d).mul(q(1).sub(q(d - 1, d).pow(n)));
      return { enonce: `Chaque boîte contient une image uniforme parmi ${d}, indépendamment. Nombre moyen d'images **distinctes** après ${n} boîtes ?`, reponse: nb(v),
        etapes: [{ t: `Somme d'indicatrices : chaque image est absente avec probabilité $(1-1/${d})^{${n}}$.`, r: nb(v), sol: `$${d}(1-(${T(q(d - 1, d))})^{${n}})=${T(v)}$` }],
        correction: `$d(1-(1-1/d)^n)=${T(v)}$.`, donnees: { kind: "distinct", d, n, ans: S(v) } };
    } };

  // ================================================================== F1 : somme aléatoire
  G["F1-somme"] = { comp: "F1", niveaux: 2, titre: "Somme d'un nombre aléatoire de termes",
    gen(rng, niv) {
      const Z = stepLaw(rng, false);
      let EN, VN, Ntex, Nd;
      if (niv >= 2 && rng.bool(0.5)) { const lam = rng.int(1, 5); EN = q(lam); VN = q(lam); Ntex = `N\\sim\\mathrm{Poi}(${lam})`; Nd = { poisson: lam }; }
      else { const sz = rng.int(2, 4), den = rng.pick([3, 4, 5, 6].filter((d) => d >= sz)); const pn = randRow(rng, 4, [0, 1, 2, 3].slice(0, sz), den); EN = sum(pn.map((p, i) => p.mul(i))); VN = sum(pn.map((p, i) => p.mul(i * i))).sub(EN.mul(EN)); Ntex = pn.map((p, i) => (p.isZero() ? null : `P(N=${i})=${T(p)}`)).filter(Boolean).join(",\\ "); Nd = { pn: pn.map(S) }; }
      const E = EN.mul(Z.m), V = EN.mul(Z.var).add(VN.mul(Z.m.mul(Z.m)));
      return { enonce: `$S=\\sum_{k=1}^{N}Z_k$ avec $${Ntex}$, indépendante des $Z_k$ i.i.d. de loi $${Z.tex}$. Calculer $E(S)$ et $\\mathrm{Var}(S)$.`,
        reponse: vec(["$E(S)$", "$\\mathrm{Var}(S)$"], [E, V]),
        etapes: [
          { t: "Moments utiles :", r: vec(["$E(N)$", "$\\mathrm{Var}(N)$", "$E(Z)$", "$\\mathrm{Var}(Z)$"], [EN, VN, Z.m, Z.var]), sol: `$${T(EN)},\\ ${T(VN)},\\ ${T(Z.m)},\\ ${T(Z.var)}$` },
          { t: "Par indépendance de $N$ et des $Z_k$ : $E(S\\mid N)=NE(Z)$ et $\\mathrm{Var}(S\\mid N)=N\\mathrm{Var}(Z)$. Puis tour et variance totale : $E(S)=E(N)E(Z)$, $\\mathrm{Var}(S)=E(N)\\mathrm{Var}(Z)+\\mathrm{Var}(N)E(Z)^2$.", r: vec(["$E(S)$", "$\\mathrm{Var}(S)$"], [E, V]), sol: `$${T(E)}$ et $${T(V)}$` },
        ],
        correction: `$E(S)=${T(E)}$, $\\mathrm{Var}(S)=${T(V)}$. Le « gel » $E(S\\mid N)=NE(Z)$ exige l'indépendance de $N$ et des $Z_k$.`,
        donnees: Object.assign({ kind: "randsum", v: Z.v, pr: Z.pr.map(S), ans: [S(E), S(V)] }, Nd) };
    } };

  // ================================================================== F4 : gaussiennes
  G["F4-conditionnelle"] = { comp: "F4", niveaux: 2, titre: "Loi conditionnelle gaussienne",
    gen(rng, niv) {
      if (niv >= 2 && rng.bool(0.5)) {
        const n = rng.int(3, 9), k = rng.int(1, n - 1), x = rng.int(-6, 6);
        const m = q(k * x, n), v = q(k * (n - k), n);
        return { enonce: `$S_k=\\xi_1+\\dots+\\xi_k$, $\\xi_i$ i.i.d. $\\mathcal N(0,1)$. Donner la moyenne et la variance de la loi conditionnelle de $S_{${k}}$ sachant $S_{${n}}=${x}$.`,
          reponse: vec(["moyenne", "variance"], [m, v]),
          etapes: [
            { t: `$(S_{${k}},S_{${n}})$ est un vecteur gaussien centré, $\\mathrm{Var}(S_{${k}})=${k}$, $\\mathrm{Var}(S_{${n}})=${n}$, $\\mathrm{Cov}(S_{${k}},S_{${n}})=\\min(${k},${n})=${k}$.` },
            { t: "Régression : $E(X\\mid Y=y)=\\frac{\\mathrm{Cov}(X,Y)}{\\mathrm{Var}Y}y$, variance $\\mathrm{Var}X-\\frac{\\mathrm{Cov}(X,Y)^2}{\\mathrm{Var}Y}$, qui **ne dépend pas** de $y$.", r: vec(["moyenne", "variance"], [m, v]), sol: `$${T(m)}$ et $${T(v)}$` },
          ],
          correction: `Moyenne $\\frac{${k}}{${n}}\\cdot${x}=${T(m)}$, variance $\\frac{${k}(${n}-${k})}{${n}}=${T(v)}$ (pont gaussien).`,
          donnees: { kind: "bridge", n, k, x, ans: [S(m), S(v)] } };
      }
      let a, b, c; do { a = rng.int(1, 6); b = rng.int(1, 6); c = rng.int(-4, 4); } while (a * b <= c * c || c === 0);
      const y = rng.int(-4, 4), m = q(c, b).mul(y), v = q(a).sub(q(c * c, b));
      return { enonce: `$(X,Y)$ vecteur gaussien centré, $\\mathrm{Var}(X)=${a}$, $\\mathrm{Var}(Y)=${b}$, $\\mathrm{Cov}(X,Y)=${c}$. Donner la moyenne et la variance de la loi de $X$ sachant $Y=${y}$.`,
        reponse: vec(["moyenne", "variance"], [m, v]),
        etapes: [
          { t: "On écrit $X=\\alpha Y+W$ avec $W$ indépendant de $Y$ : $\\mathrm{Cov}(X-\\alpha Y,Y)=0$ donne $\\alpha$. C'est possible parce que $(X-\\alpha Y,Y)$ est un vecteur **gaussien** : décorrélé ⇒ indépendant.", r: nb(q(c, b)), sol: `$\\alpha=${T(q(c, b))}$` },
          { t: "Sachant $Y=y$ : $X\\sim\\mathcal N(\\alpha y,\\mathrm{Var}(W))$ avec $\\mathrm{Var}(W)=\\mathrm{Var}X-\\alpha^2\\mathrm{Var}Y$.", r: vec(["moyenne", "variance"], [m, v]), sol: `$${T(m)}$ et $${T(v)}$` },
        ],
        correction: `$\\alpha=${T(q(c, b))}$, moyenne $${T(m)}$, variance $${a}-\\frac{${c * c}}{${b}}=${T(v)}$.`,
        donnees: { kind: "gausscond", a, b, c, y, ans: [S(m), S(v)] } };
    } };

  // ================================================================== B1 / B2 / B3 : brownien
  G["B1-covariance"] = { comp: "B1", niveaux: 2, titre: "Covariances browniennes",
    gen(rng, niv) {
      if (niv >= 2 && rng.bool(0.5)) {
        const s = q(rng.int(1, 4), 5), t = q(rng.int(1, 4), 5).add(q(0)); const [u, w] = s.cmp(t) <= 0 ? [s, t] : [t, s];
        const v = u.sub(u.mul(w));
        return { enonce: `Pont brownien $W_t=B_t-tB_1$, $t\\in[0,1]$. Calculer $\\mathrm{Cov}(W_{${T(u)}},W_{${T(w)}})$.`, reponse: nb(v),
          etapes: [{ t: "Développer par bilinéarité avec $\\mathrm{Cov}(B_s,B_t)=s\\wedge t$ : $\\mathrm{Cov}(W_s,W_t)=s\\wedge t-st-st+st=s\\wedge t-st$.", r: nb(v), sol: "$" + T(v) + "$" }],
          correction: `$s\\wedge t-st=${T(v)}$.`, donnees: { kind: "bridgecov", s: S(u), t: S(w), ans: S(v) } };
      }
      const s = rng.int(1, 4), t = s + rng.int(1, 4), al = rng.int(-3, 3) || 1, be = rng.int(-3, 3) || 2;
      const v = q(al * al * s + be * be * t + 2 * al * be * s);
      return { enonce: `$(B_t)$ mouvement brownien standard. Calculer $\\mathrm{Var}(${al}B_{${s}}+${be}B_{${t}})$.`.replace(/\+-/g, "-"), reponse: nb(v),
        etapes: [{ t: "$\\mathrm{Var}(\\alpha B_s+\\beta B_t)=\\alpha^2s+\\beta^2t+2\\alpha\\beta(s\\wedge t)$.", r: nb(v), sol: "$" + T(v) + "$" }],
        correction: `$${al * al}\\cdot${s}+${be * be}\\cdot${t}+2\\cdot(${al * be})\\cdot${s}=${T(v)}$. Erreur classique : oublier le terme croisé ($B_s$ et $B_t$ ne sont pas indépendants).`,
        donnees: { kind: "bmvar", s, t, al, be, ans: S(v) } };
    } };
  G["B2-sortie"] = { comp: "B2", niveaux: 1, titre: "Sortie d'un intervalle par le brownien",
    gen(rng) {
      const a = -rng.int(1, 5), b = rng.int(1, 5), x = rng.int(a + 1, b - 1);
      const p = q(x - a, b - a), E = q((b - x) * (x - a));
      return { enonce: `Mouvement brownien issu de $x=${x}$, $T=\\inf\\{t: B_t\\notin\\,]${a},${b}[\\}$. Calculer $P(B_T=${b})$ et $E(T)$.`,
        reponse: vec([`$P(B_T=${b})$`, "$E(T)$"], [p, E]),
        etapes: [
          { t: "$B_{t\\wedge T}$ est une martingale bornée et $T<\\infty$ p.s. : $E(B_T)=x$.", r: nb(p), sol: `$\\frac{x-a}{b-a}=${T(p)}$` },
          { t: "$B_t^2-t$ est une martingale ; arrêt en $t\\wedge T$ puis limite (convergences monotone et dominée) : $E(B_T^2)-E(T)=x^2$.", r: nb(E), sol: `$(b-x)(x-a)=${T(E)}$` },
        ],
        correction: `$P(B_T=${b})=${T(p)}$, $E(T)=(b-x)(x-a)=${T(E)}$.`, donnees: { kind: "bmexit", a, b, x, ans: [S(p), S(E)] } };
    } };
  G["B3-reflexion"] = { comp: "B3", niveaux: 1, titre: "Principe de réflexion",
    gen(rng) {
      const r = rng.int(1, 4), t = r * r, a = rng.int(1, 5), bb = a - rng.int(0, 6);
      const x = q(2 * a - bb, r);
      return { enonce: `$B$ mouvement brownien issu de 0, $S_t=\\sup_{s\\le t}B_s$. Trouver $x$ tel que $P(S_{${t}}\\ge${a},\\ B_{${t}}\\le${bb})=P(B_1\\ge x)$.`, reponse: nb(x),
        etapes: [
          { t: "Réflexion à partir de $T_a$ : $P(S_t\\ge a,B_t\\le b)=P(B_t\\ge2a-b)$ pour $b\\le a$." },
          { t: "Scaling : $B_t\\overset{d}{=}\\sqrt t\\,B_1$.", r: nb(x), sol: `$x=\\frac{2\\cdot${a}-(${bb})}{\\sqrt{${t}}}=${T(x)}$` },
        ],
        correction: `$x=(2a-b)/\\sqrt t=${T(x)}$. Pour $b=a$ on retrouve $P(S_t\\ge a)=2P(B_t\\ge a)$.`, donnees: { kind: "reflect", t, a, b: bb, ans: S(x) } };
    } };

  // ================================================================== M2 : temps d'arrêt (QCM généré)
  G["M2-temps"] = { comp: "M2", niveaux: 1, titre: "Est-ce un temps d'arrêt ?", etapes: false,
    gen(rng) {
      const c = rng.int(2, 9), N = rng.int(10, 30);
      const T8 = [
        [`\\inf\\{n\\ge0: S_n=${c}\\}`, true, `$\\{T\\le n\\}=\\bigcup_{k\\le n}\\{S_k=${c}\\}\\in\\mathcal F_n$.`],
        [`\\inf\\{n\\ge0: S_{n+1}=${c}\\}`, false, `Pour savoir si $T=n$, il faut connaître $S_{n+1}$ : on regarde le futur.`],
        [`\\max\\{n\\le ${N}: S_n=0\\}`, false, `Dernier passage : savoir si $T=n$ demande de connaître toute la trajectoire jusqu'à ${N}.`],
        [`\\inf\\{n\\ge T_{${c}}: S_n=0\\}`, true, `Premier retour en 0 après un temps d'arrêt : $\\{T\\le n\\}=\\bigcup_{i<j\\le n}\\{S_i=${c},S_j=0\\}\\in\\mathcal F_n$.`],
        [`T_{${c}}\\wedge ${N}`, true, "Le minimum de deux temps d'arrêt (une constante en est un) est un temps d'arrêt."],
        [`T_{${c}}+1`, true, "$\\{T_c+1\\le n\\}=\\{T_c\\le n-1\\}\\in\\mathcal F_{n-1}\\subset\\mathcal F_n$."],
        [`T_{${c}}-1`, false, "$\\{T_c-1=n\\}=\\{T_c=n+1\\}$ dépend de $S_{n+1}$."],
        [`\\inf\\{n\\le ${N}: S_n=\\max_{k\\le ${N}}S_k\\}`, false, "L'instant du maximum sur $[0," + N + "]$ dépend des valeurs futures."],
        [`\\inf\\{n\\ge1: |S_n-S_{n-1}|+S_n\\ge ${c}\\}`, true, "La condition à l'instant $n$ ne fait intervenir que $S_0,\\dots,S_n$."],
      ];
      const [tex, ok, why] = rng.pick(T8);
      return { enonce: `$(S_n)$ marche aléatoire simple sur $\\mathbb Z$, $\\mathcal F_n=\\sigma(S_0,\\dots,S_n)$, $T_a=\\inf\\{n: S_n=a\\}$. La variable $T=${tex}$ est-elle un temps d'arrêt ?`,
        reponse: { type: "choix", choix: [{ t: "Oui", ok, fb: ok ? why : "Non : " + why }, { t: "Non", ok: !ok, fb: !ok ? why : "Si : " + why }] },
        correction: why, donnees: { kind: "stopping", tex, ok } };
    } };
})(window.CONTENU);
