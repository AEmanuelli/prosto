/* ======================================================================================
   contenu.js — CONTENU DU SITE DE RÉVISION « Processus stochastiques » (ENS M1, 2026-2027)
   Fichier de données séparé du moteur (index.html). Pour ajouter un chapitre : ajouter à la
   fin de ce fichier un bloc
       (function (C) { const R = String.raw;
         C.chapitres.push({ id: "X", titre: "...", ouverture: "AAAA-MM-JJ" });
         C.competences.push({ id: "X1", ch: "X", titre, poids (1-5), deps: [...], ref, preuve, fiche, enonce, erreurs: [...] });
         C.items.push({ id, comp, type, niveau, ... });   // types : qcm, hyp, cex, outil, trou, err, ordre, simu
         C.generateurs["X1-nom"] = { comp: "X1", niveaux, titre, gen(rng, niv) { ... } };
         C.problemes.push({ id, titre, source, duree, comps, enonce, questions: [{ q, corrige, criteres }] });
       })(window.CONTENU);
   Formats des exercices :
   - qcm/hyp/cex/outil : { enonce, choix: [{ t, ok, fb }], explication } — chaque mauvais choix
     correspond à une erreur réelle, et fb explique cette erreur précise.
   - trou : { enonce, avant: [lignes], apres: [lignes], choix: [...] } — l'étape manquante.
   - err : { enonce, lignes: [...], fausse: indice, explication, pourquoiPas: { indice: texte } }.
   - ordre : { enonce, etapes: [dans le bon ordre], explication }.
   - simu : { simu: "markov"|"poisson"|"doob", params, enonce, question, choix }.
   Les mathématiques s'écrivent en LaTeX entre $...$ (KaTeX).
   ====================================================================================== */
window.CONTENU = {
  meta: { version: "2026-12-23", examen: null, titre: "Processus stochastiques — révisions",
    limites: String.raw`**Ce que le site ne fait pas.**
- **Il ne corrige pas ta rédaction.** Sur les exercices longs, c'est toi qui coches la grille : tu peux être trop indulgent. Les exercices courts entraînent surtout à reconnaître (la bonne hypothèse, l'erreur, l'outil), pas à écrire une preuve complète. Seuls les exercices longs, rédigés sur papier, entraînent vraiment au format de l'examen.
- **Les poids viennent de peu d'annales** : deux examens finaux et trois partiels. Ils sont indicatifs ; l'examen peut porter sur un point peu représenté.
- **Les critères de maîtrise sont un choix** (5 réussites sur les 6 derniers essais, deux formats, un exercice de niveau 2, une question de preuve, un exercice long pour les compétences importantes). Une compétence « maîtrisée » ici ne garantit pas la réussite le jour de l'examen.
- **Certaines compétences ont peu d'exercices** : temps de retour, théorème ergodique, chaînes à temps continu, amincissement, mouvement brownien, martingales u.i., LGN et TLC des martingales.
- **Parties du cours absentes ou seulement effleurées** (pas d'exercices fiables) : propriétés fines des trajectoires du brownien, sa construction (Kolmogorov), intégrale de Wiener ; preuves sur l'uniforme intégrabilité et l'inégalité maximale de Doob ; TLC des martingales (quelques questions de cours seulement) ; processus ponctuels du TD 12 (pas de corrigé disponible) ; Metropolis, Cochran, Wick ; construction de l'espérance conditionnelle ; chapitre 1 au-delà des outils (Skorokhod, Prokhorov) ; arrêt optimal (un seul exemple simple) ; chaînes à temps continu au-delà de la loi invariante.
- **Le test avant/après** mesure une progression sur cinq exercices seulement, auto-corrigés : c'est un indicateur, pas une note.
- **Les théorèmes cliquables** (soulignés en pointillés) ouvrent l'énoncé du poly et ses hypothèses. Certains énoncés sont condensés, et la détection se fait par le nom ou le numéro : un nom ambigu peut, rarement, ouvrir le mauvais théorème. Ils restent masqués dans les questions qui portent justement sur une hypothèse ou sur le choix de l'outil, jusqu'à ta réponse.
- **Réciter les théorèmes est auto-évalué** : tu coches toi-même les hypothèses que tu avais. Ces cartes ne comptent donc pas pour la maîtrise des compétences. Certaines listes d'hypothèses du dictionnaire sont des rappels pratiques plutôt que des hypothèses au sens strict.
- **Le carnet d'erreurs** garde le dernier exercice raté de chaque sorte, avec l'explication. Une erreur n'en sort que quand l'exercice est réussi. Pour un calcul généré, c'est un nouveau calcul du même type qui revient, avec d'autres nombres.
- **La progression est gardée dans ce navigateur** : changer d'appareil ou effacer les données du navigateur la perd. Sauvegarde-la dans Réglages.
**Ce qui a été vérifié.** Chaque calcul généré est recalculé en arithmétique exacte par un programme indépendant et recoupé par simulation ; les énoncés de théorèmes et les exercices ont été relus contre le poly et les annales par des relecteurs indépendants. Il peut malgré tout rester des erreurs : en cas de doute, le poly fait foi.`,
  },
  chapitres: [
    { id: "F", titre: "Outils transverses : conditionnement, théorèmes limites, gaussiennes", ouverture: null },
    { id: "M", titre: "Martingales à temps discret", ouverture: null },
    { id: "K", titre: "Chaînes de Markov à temps discret", ouverture: null },
    { id: "P", titre: "Processus de Poisson, temps continu", ouverture: "2026-12-16" },
    { id: "B", titre: "Mouvement brownien", ouverture: "2027-01-13" },
    { id: "T", titre: "Compétences d'examen", ouverture: null },
  ],
  competences: [], items: [], generateurs: {}, problemes: [], simulations: [], test: [],
};
/* ========================= Dictionnaire des théorèmes =========================
   Chaque mention d'un théorème dans le texte du site (nom ou numéro du poly) devient cliquable
   et ouvre son énoncé avec ses hypothèses.
   Champs : id, nom, ref (référence dans le poly), nums (numéros reconnus, ex. "4.4.1"),
   motifs (expressions régulières, insensibles à la casse, testées dans l'ordre du tableau :
   mettre les plus précises d'abord), enonce, hyp (liste des hypothèses), comp (compétence liée).
   Les énoncés reprennent le poly (version du 2 octobre 2026). */
(function (C) {
  const R = String.raw;
  C.theoremes = [
    // ------------------------------------------------------------------ chapitre 1
    { id: "cv-monotone", nom: "Théorème de convergence monotone", ref: "§1.4", nums: [], motifs: ["convergences? monotones?", "Beppo[ -]Levi"], comp: "F3",
      enonce: R`Si $(X_n)_{n\ge1}$ prend ses valeurs dans $[0,\infty]$ et est croissante, alors $E(\lim_nX_n)=\lim_nE(X_n)\in[0,\infty]$.`,
      hyp: [R`$X_n\ge0$ (valeurs dans $[0,\infty]$)`, R`$(X_n)$ croissante`] },
    { id: "fatou", nom: "Lemme de Fatou", ref: "§1.4", nums: [], motifs: ["lemme de Fatou", "Fatou"], comp: "F3",
      enonce: R`Si $(X_n)_{n\ge1}$ prend ses valeurs dans $[0,\infty]$, alors $E(\liminf_nX_n)\le\liminf_nE(X_n)\in[0,\infty]$. En particulier, si $0\le X_n\to X$ p.s. et $(X_n)$ est bornée dans $L^1$, alors $E(X)\le\liminf E(X_n)$, d'où $X\in L^1$.`,
      hyp: [R`$X_n\ge0$`], note: R`Ne donne qu'une **inégalité**.` },
    { id: "cv-dominee-ui", prio: true, nom: "Convergence dominée améliorée", ref: "Th. 1.9.4", nums: ["1.9.4"], motifs: ["convergence dominée améliorée", "convergence dominée u\\.i\\."], comp: "F3",
      enonce: R`Pour toute suite $(X_n)_{n\ge1}$ dans $L^1$ et toute variable aléatoire $X$ : $X\in L^1$ et $X_n\to X$ dans $L^1$ ssi $X_n\to X$ en probabilité et $(X_n)_{n\ge1}$ est u.i.`,
      hyp: [R`$X_n\in L^1$`, R`$X_n\to X$ en probabilité`, R`$(X_n)$ uniformément intégrable`] },
    { id: "cv-dominee", nom: "Théorème de convergence dominée", ref: "§1.4", nums: [], motifs: ["convergences? dominées?"], comp: "F3",
      enonce: R`Si $X_n\to X$ p.s. et $\sup_n|X_n|\le Y$ avec $E(Y)<\infty$, alors $X\in L^1$ et $X_n\to X$ dans $L^1$ ; en particulier $\lim_nE(X_n)=E(X)$.`,
      hyp: [R`$X_n\to X$ p.s.`, R`domination : $\sup_n|X_n|\le Y$ avec $E(Y)<\infty$ (il faut **exhiber** $Y$)`] },
    { id: "ui", nom: "Uniforme intégrabilité (critères)", ref: "Théodéf 1.9.1", nums: ["1.9.1"], motifs: ["uniforme intégrabilité", "uniformément intégrables?", "de la Vallée[ -]Poussin"], comp: "F3",
      enonce: R`Pour $(X_i)_{i\in I}\subset L^1$, sont équivalentes : (i) (définition) $\lim_{R\to\infty}\sup_iE(|X_i|\mathbf 1_{|X_i|\ge R})=0$ ; (ii) $\sup_iE|X_i|<\infty$ et $\forall\varepsilon>0,\exists\delta>0$, $P(A)\le\delta\Rightarrow\sup_iE(|X_i|\mathbf 1_A)\le\varepsilon$ ; (iii) (de la Vallée Poussin) il existe $\varphi:\mathbb R_+\to\mathbb R_+$ mesurable avec $\varphi(x)/x\to+\infty$ et $\sup_iE(\varphi(|X_i|))<\infty$.`,
      hyp: [R`Cas pratiques : domination par une v.a. intégrable ; bornitude dans $L^p$, $p>1$`, R`**Bornée dans $L^1$ ne suffit pas**`] },
    { id: "borel-cantelli", nom: "Lemme de Borel-Cantelli", ref: "§1.6", nums: [], motifs: ["Borel[ -–]+Cantelli"], comp: "F2",
      enonce: R`1. (Cantelli) Si $\sum_nP(A_n)<\infty$ alors $P(\limsup_nA_n)=0$. 2. (Loi du zéro-un de Borel) Si $\sum_nP(A_n)=\infty$ **et les $(A_n)_n$ sont indépendants** alors $P(\limsup_nA_n)=1$.`,
      hyp: [R`Lemme 1 : $\sum P(A_n)<\infty$, rien d'autre`, R`Lemme 2 : $\sum P(A_n)=\infty$ **et indépendance**`] },
    { id: "lgn-mb", prio: true, nom: "Loi des grands nombres pour le mouvement brownien", ref: "Th. 7.4.1", nums: ["7.4.1"], motifs: ["LGN pour le MB", "loi (forte )?des grands nombres pour le (MB|mouvement brownien)"], comp: "B4",
      enonce: R`Si $(B_t)$ est un MB sur $\mathbb R$ issu de 0 alors $\lim_{t\to\infty}\frac{B_t}t=0$ p.s. et dans $L^p$ pour tout $p\in[1,\infty)$.`,
      hyp: [R`$B$ mouvement brownien issu de 0`] },
    { id: "lgn", nom: "Loi forte des grands nombres", ref: "§1.7", nums: [], motifs: ["\\bLGN forte\\b", "\\bLGN\\b", "lois? (forte )?des grands nombres"], comp: "F2",
      enonce: R`Si $X\in L^1$ et $X_1,X_2,\dots$ sont des copies i.i.d. de $X$ alors, avec $m=E(X)$, $\frac{X_1+\dots+X_n}n\to m$ presque sûrement et dans $L^1$.`,
      hyp: [R`$X_k$ i.i.d.`, R`$X_1\in L^1$ (intégrabilité, nécessaire)`] },
    { id: "tlc-mart", nom: "Théorème limite central pour les martingales", ref: "Th. 4.12.1", nums: ["4.12.1"], motifs: ["théorème limite central pour les martingales", "TLC (pour les|des) martingales", "TLC martingale", "condition de Lindeberg"], prio: true, comp: "M9",
      enonce: R`Soit $(M_n)$ une martingale de carré intégrable et $0<\sigma_n\to+\infty$ une suite déterministe telle que : (i) $\langle M\rangle_n/\sigma_n^2\to1$ en probabilité ; (ii) condition de Lindeberg : $\frac1{\sigma_n^2}\sum_{k\le n}E(|\Delta_k|^2\mathbf 1_{\{|\Delta_k|>\varepsilon\sigma_n\}}\mid\mathcal F_{k-1})\to0$ en probabilité pour tout $\varepsilon>0$, où $\Delta_k=M_k-M_{k-1}$. Alors $M_n/\sigma_n\to\mathcal N(0,1)$ en loi.`,
      hyp: [R`$M$ de carré intégrable`, R`$\langle M\rangle_n/\sigma_n^2\to1$ **en probabilité**, $\sigma_n$ déterministe`, R`condition de Lindeberg`] },
    { id: "tlc", nom: "Théorème limite central", ref: "§1.7", nums: [], motifs: ["\\bTLC\\b", "théorème (de la )?limite centrale?"], comp: "F2",
      enonce: R`Si $X_1,X_2,\dots$ sont des copies i.i.d. de $X\in L^2$, avec $m=E(X)$ et $\sigma^2=\mathrm{Var}(X)>0$ : $\frac{\sqrt n}\sigma\left(\frac{X_1+\dots+X_n}n-m\right)\to\mathcal N(0,1)$ **en loi**.`,
      hyp: [R`$X_k$ i.i.d.`, R`$X_1\in L^2$, $\sigma^2>0$`], note: R`Convergence **en loi** seulement, jamais p.s.` },
    { id: "lli-mb", prio: true, nom: "Loi du logarithme itéré pour le mouvement brownien", ref: "Th. 7.6.6", nums: ["7.6.6"], motifs: ["LLI (pour le|du) (MB|mouvement brownien)", "logarithme itéré pour le (MB|mouvement brownien)"], comp: "B4",
      enonce: R`Si $(B_t)$ est un MB sur $\mathbb R$, presque sûrement $\limsup_{t\to\infty}\frac{B_t}{\sqrt{2t\log\log t}}=1$ et $\liminf_{t\to\infty}\frac{B_t}{\sqrt{2t\log\log t}}=-1$, et de même en $0^+$ pour $\frac{B_t-B_0}{\sqrt{2t\log\log(1/t)}}$.`,
      hyp: [R`$B$ mouvement brownien`] },
    { id: "lli", nom: "Loi du logarithme itéré", ref: "§1.7", nums: [], motifs: ["\\bLLI\\b", "lois? du logarithme itéré"], comp: "F2",
      enonce: R`Sous les hypothèses et avec les notations du TLC, presque sûrement $\limsup_nZ_n=1$ et $\liminf_nZ_n=-1$, où $Z_n=\frac{X_1+\dots+X_n-nm}{\sigma\sqrt{2n\log\log n}}$.`,
      hyp: [R`$X_k$ i.i.d.`, R`$X_1\in L^2$, $\sigma^2>0$`] },
    { id: "jensen", nom: "Inégalité de Jensen", ref: "§1.3 ; version conditionnelle §2.6", nums: [], motifs: ["Jensen( conditionnel(le)?)?"], comp: "F2",
      enonce: R`Si $U:\mathbb R^d\to\mathbb R$ est convexe et $X\in L^1$ avec $U(X)\in L^1$, alors $U(E(X))\le E(U(X))$. Égalité, quand $U$ est strictement convexe, ssi $X$ est déterministe. Version conditionnelle : $U(E(X\mid\mathcal G))\le E(U(X)\mid\mathcal G)$.`,
      hyp: [R`$U$ convexe`, R`$X\in L^1$ et $U(X)\in L^1$`, R`Inégalité stricte : $U$ strictement convexe **et $X$ non constante**`] },
    { id: "markov-ineg", nom: "Inégalité de Markov", ref: "§1.3", nums: [], motifs: ["inégalité de Markov"], comp: "F2",
      enonce: R`Si $X\ge0$, $U$ croissante avec $U(X)\ge0$, alors pour tout $r>0$ tel que $U(r)>0$ : $P(X\ge r)\le\frac{E(U(X))}{U(r)}$.`,
      hyp: [R`$X\ge0$`, R`$U$ croissante positive, $U(r)>0$`] },
    { id: "slutsky", nom: "Lemme de Slutsky", ref: "Th. 1.8.1", nums: ["1.8.1"], motifs: ["Slutsky"], comp: "F2",
      enonce: R`Si $X_n\to X$ en loi et $Y_n\to Y$ en loi avec $Y$ **constante**, alors $(X_n,Y_n)\to(X,Y)$ en loi. En particulier $X_nY_n\to XY$, $X_n+Y_n\to X+Y$, $X_n/Y_n\to X/Y$ si $Y_n,Y\ne0$.`,
      hyp: [R`$Y_n\to Y$ en loi avec $Y$ **constante**`] },
    { id: "levy", nom: "Fonction caractéristique et convergence en loi (Cramér-Lévy)", ref: "§1.5", nums: [], motifs: ["Cramér[ -–]+Lévy", "théorème de (continuité de )?Lévy"], comp: "F2",
      enonce: R`La fonction caractéristique caractérise la loi, et la convergence en loi : $X_n\to X$ en loi ssi $\varphi_{X_n}(t)\to\varphi_X(t)$ pour tout $t$. De plus, si $\varphi_{X_n}(t)\to\varphi(t)$ pour tout $t$, avec $\varphi$ **continue en 0**, alors il existe $X$ avec $\varphi_X=\varphi$ et $X_n\to X$ en loi.`,
      hyp: [R`Convergence simple des fonctions caractéristiques`, R`Pour la réciproque : limite continue en 0`] },
    { id: "kronecker", nom: "Lemme de Kronecker", ref: "partiel 2024-2025 (rappel de l'énoncé)", nums: [], motifs: ["lemme de Kronecker", "Kronecker(?= avec)"], comp: "M9",
      enonce: R`Si $\sum_{n\ge1}u_n$ converge et $0<w_n\nearrow\infty$, alors $\lim_n\frac1{w_n}\sum_{k=1}^nw_ku_k=0$.`,
      hyp: [R`$\sum u_n$ convergente`, R`$w_n>0$ croissante vers $+\infty$`] },
    // ------------------------------------------------------------------ chapitres 2 et 3
    { id: "gel", nom: "Propriétés de l'espérance conditionnelle (extraction, indépendance, gel)", ref: "§2.6", nums: [], motifs: ["lemme de gel", "par gel", "\\bgel(er|ant)?\\b", "règle de la tour", "par la tour"], comp: "F1",
      enonce: R`Tour : si $X$ est positive ou intégrable et $\mathcal B\subset\mathcal G$, $E(E(X\mid\mathcal G)\mid\mathcal B)=E(X\mid\mathcal B)$. Indépendance : si $X$ est intégrable et indépendante de $\mathcal B$, $E(X\mid\mathcal B)=E(X)$. Extraction du mesurable : si $Z$ est $\mathcal B$-mesurable et $X$, $XZ$ intégrables (ou $X,Z\ge0$), $E(XZ\mid\mathcal B)=ZE(X\mid\mathcal B)$. « Gel » (dans le poly : aléa résiduel après moyennisation de l'aléa indépendant) : si $X$ est indépendante de $\mathcal B$, $Y$ est $\mathcal B$-mesurable et $f$ est mesurable positive (ou $f(X,Y)$ intégrable), $E(f(X,Y)\mid\mathcal B)=g(Y)$ avec $g(y)=E(f(X,y))$.`,
      hyp: [R`Gel : **indépendance** de $X$ et de $\mathcal B$`, R`$f\ge0$ ou $f(X,Y)\in L^1$`] },
    { id: "gauss", nom: "Vecteurs gaussiens : transformation affine et indépendance", ref: "Th. 3.2.1", nums: ["3.2.1"], motifs: ["vecteurs? gaussiens?"], comp: "F4",
      enonce: R`(i) Si $X\sim\mathcal N(m,K)$ alors $m'+AX\sim\mathcal N(m'+Am,AKA^\top)$. (ii) Si $X\sim\mathcal N(m,K)$, sont équivalentes : les composantes sont indépendantes ; indépendantes deux à deux ; décorrélées ($K$ diagonale). Plus généralement, des sous-vecteurs $X_{I_1},\dots,X_{I_r}$ (blocs disjoints) sont indépendants ssi $K$ est diagonale par blocs.`,
      hyp: [R`$X$ est un **vecteur** gaussien (gaussianité jointe), pas seulement des composantes gaussiennes`] },
    // ------------------------------------------------------------------ chapitre 4
    { id: "conv-def", nom: "Déformations convexes", ref: "Lemme 4.2.1", nums: ["4.2.1"], motifs: ["déformations? convexes?"], comp: "M1",
      enonce: R`Soit $(X_n)$ adapté, $\varphi$ convexe avec $\varphi(X_n)\in L^1$ pour tout $n$. (i) Si $X$ est une martingale, $(\varphi(X_n))$ est une sous-martingale. (ii) Si $X$ est une sous-martingale et $\varphi$ croissante, $(\varphi(X_n))$ est une sous-martingale. Ex. : $|M_n|$ est une sous-martingale.`,
      hyp: [R`$\varphi$ convexe`, R`$\varphi(X_n)\in L^1$`, R`(ii) : $\varphi$ croissante`] },
    { id: "transfo", nom: "Transformation de martingale (intégrale stochastique discrète)", ref: "Lemme 4.2.2", nums: ["4.2.2"], motifs: ["transform(ée|ation) de martingale", "intégrale stochastique discrète"], comp: "M1",
      enonce: R`(ii) Si $H$ est prévisible borné et $X$ une martingale, alors $H\cdot X$, $(H\cdot X)_n=\sum_{k\le n}H_k(X_k-X_{k-1})$, est une martingale. (iii)-(iv) Si $H$ est prévisible borné positif et $X$ une sur-(resp. sous-)martingale, $H\cdot X$ en est une.`,
      hyp: [R`$H$ **prévisible**`, R`$H$ borné (et positif pour sur/sous-martingales)`] },
    { id: "arret", nom: "Théorème d'arrêt de Doob", ref: "Th. 4.4.1", nums: ["4.4.1"], motifs: ["théorèmes? d'arrêt( de Doob)?", "arrêt de Doob"], comp: "M3",
      enonce: R`Soit $(M_n)$ une martingale et $T$ un temps d'arrêt. (i) Le processus arrêté $M^T=(M_{n\wedge T})_n$ est une martingale : $M_{n\wedge T}\in L^1$ et $E(M_{n\wedge T})=E(M_0)$ pour tout $n$. (ii) Si $T$ vérifie l'une des trois conditions : (a) $T$ est borné (p.s. par une constante) ; (b) $T$ est fini p.s. et $(M_{n\wedge T})_n$ est u.i. (par exemple dominée par une v.a. intégrable) ; (c) $T$ est intégrable et $M$ est à oscillations bornées : $\sup_{n\ge1}E(|M_n-M_{n-1}|\mid\mathcal F_{n-1})\le C$ p.s. ; alors $M_T\in L^1$ et $E(M_T)=E(M_0)$. De même pour les sur/sous-martingales avec $\le$/$\ge$.`,
      hyp: [R`$T$ temps d'arrêt (même filtration)`, R`(a) $T$ borné, **ou** (b) $T<\infty$ p.s. et $(M_{n\wedge T})$ u.i., **ou** (c) $E(T)<\infty$ et accroissements conditionnels bornés`], note: R`Méthode sûre : arrêter en $T\wedge n$ (borné), puis passer à la limite avec un théorème de convergence justifié.` },
    { id: "arret-caract", nom: "Caractérisation des martingales par l'arrêt", ref: "Th. 4.4.7", nums: ["4.4.7"], motifs: [], comp: "M3",
      enonce: R`Pour tout processus $X$, sont équivalentes : (i) $X$ est adapté, intégrable, et $E(X_T)=E(X_0)$ pour tout temps d'arrêt $T$ **borné** ; (ii) $X$ est une martingale.`, hyp: [R`Temps d'arrêt bornés`] },
    { id: "temps-arret", nom: "Propriétés des temps d'arrêt et tribu d'arrêt", ref: "Lemme 4.6.1", nums: ["4.6.1"], motifs: ["tribu d'arrêt"], comp: "M2",
      enonce: R`(i) $S\wedge T$ et $S\vee T$ sont des temps d'arrêt. (ii) $\inf_kT_k$, $\sup_kT_k$, $\liminf_kT_k$, $\limsup_kT_k$ aussi. (iii) $\mathcal F_T=\{A\in\mathcal F_\infty:\forall n,\ A\cap\{T=n\}\in\mathcal F_n\}$ est une tribu et $T$ est $\mathcal F_T$-mesurable. (iv) $S\le T\Rightarrow\mathcal F_S\subset\mathcal F_T$. (v) $\mathcal F_{S\wedge T}=\mathcal F_S\cap\mathcal F_T$.`, hyp: [R`$S$, $T$, $T_k$ temps d'arrêt`] },
    { id: "arret-alea", nom: "Propriété de martingale à des temps aléatoires", ref: "Th. 4.6.2", nums: ["4.6.2"], motifs: [], comp: "M3",
      enonce: R`Soit $M$ une martingale et $S\le T$ deux temps d'arrêt vérifiant l'une des hypothèses du (ii) du Th. 4.4.1. Alors $E(M_T\mid\mathcal F_S)=M_S$.`, hyp: [R`$S\le T$ temps d'arrêt`, R`une des conditions (a), (b), (c) du théorème d'arrêt`] },
    { id: "snell-env", nom: "Enveloppe de Snell", ref: "Théodéf 4.5.1", nums: ["4.5.1"], motifs: ["enveloppe de Snell", "arrêt optimal"], comp: "M8",
      enonce: R`Soit $(X_n)_{0\le n\le N}$ adapté et intégrable, à horizon fini $N$. (i) $Y_N=X_N$, $Y_n=\max(X_n,E(Y_{n+1}\mid\mathcal F_n))$ définit une surmartingale majorant $X$. (ii) $Y$ est la plus petite surmartingale majorant $X$. (iii) $T^*=\min\{n:Y_n=X_n\}$ est un temps d'arrêt et $Y^{T^*}$ est une martingale. (iv) $T^*$ est optimal : $E(Y_0)=\sup_{T}E(X_T)=E(X_{T^*})$, le sup portant sur les temps d'arrêt à valeurs dans $\{0,\dots,N\}$.`,
      hyp: [R`Horizon fini $N$`, R`$X$ adapté et intégrable`] },
    { id: "snell", nom: "Problème du recrutement", ref: "Th. 4.5.3", nums: ["4.5.3"], motifs: ["recrutement"], comp: "M8",
      enonce: R`Pour $N\ge3$, il existe un entier déterministe $m\in\{2,\dots,N\}$ tel que $T^*=N\wedge\inf\{m\le n\le N:R_n=1\}$ soit optimal ; sa probabilité de succès vaut $g_N(m)=\frac{m-1}N\sum_{n=m}^N\frac1{n-1}$. Et $g_N(\lfloor xN\rfloor)\to-x\log x$ : succès maximal $\approx1/e$ pour $m\approx N/e$. (Enveloppe de Snell : $U_N=X_N$, $U_n=\max(X_n,E(U_{n+1}\mid\mathcal F_n))$.)`, hyp: [R`$N\ge3$ candidats de valeurs i.i.d. de loi continue (pas d'ex aequo)`, R`On n'observe que les rangs relatifs $R_n$ (« meilleur jusqu'ici » ssi $R_n=1$)`] },
    { id: "decomp-doob", nom: "Décomposition de Doob, crochet", ref: "Théodéf 4.7.1", nums: ["4.7.1"], motifs: ["décomposition de Doob", "processus croissant", "crochet"], comp: "M4",
      enonce: R`(i) Si $X$ est adapté et intégrable, $A_n=\sum_{k=1}^nE(X_k-X_{k-1}\mid\mathcal F_{k-1})$ et $M_n=X_n-X_0-A_n$ ($M_0=A_0=0$) sont une martingale et un processus prévisible intégrable ; cette décomposition $X-X_0=M+A$ est unique. (ii) Si $X$ est une sous-martingale, $A$ est croissant positif. (iii) Si $M$ est une martingale de carré intégrable, le compensateur de $M^2$ est le crochet $\langle M\rangle_n=\sum_{k=1}^nE((M_k-M_{k-1})^2\mid\mathcal F_{k-1})$.`,
      hyp: [R`$X$ adapté et intégrable`, R`(iii) : $M$ de carré intégrable`] },
    { id: "doob-max", nom: "Inégalité maximale de Doob", ref: "Th. 4.7.2", nums: ["4.7.2"], motifs: ["inégalités? maximales?( de Doob)?", "Doob max"], comp: "M5",
      enonce: R`Soit $(X_n)$ une **sous-martingale positive**. (i) Pour tout $n$ et $r>0$ : $P(\max_{0\le k\le n}X_k\ge r)\le\frac{E(X_n\mathbf 1_{\{\max X_k\ge r\}})}r\le\frac{E(X_n)}r$. (ii) Pour tout $n$ et $p>1$ : $E(\max_{0\le k\le n}X_k^p)\le(\frac p{p-1})^pE(X_n^p)$.`,
      hyp: [R`Sous-martingale **positive** (pour une martingale : appliquer à $|M_n|$)`, R`(ii) : $p>1$`] },
    { id: "cv-l2", nom: "Martingales bornées dans L²", ref: "Th. 4.8.1", nums: ["4.8.1"], motifs: ["martingales? bornées? dans \\$L\\^2\\$"], comp: "M6",
      enonce: R`Si $(M_n)$ est une martingale bornée dans $L^2$, $\sup_nE(M_n^2)<\infty$, alors il existe $M_\infty\in L^2$ tel que $M_n\to M_\infty$ p.s. et dans $L^2$. En particulier dans $L^1$ et $E(M_0)=E(M_\infty)$.`,
      hyp: [R`Martingale`, R`$\sup_nE(M_n^2)<\infty$`] },
    { id: "wald", nom: "Formules de Wald", ref: "Th. 4.8.2", nums: ["4.8.2"], motifs: ["(formules?|identités?) de Wald", "Wald"], comp: "M4",
      enonce: R`Si $M$ est une martingale de carré intégrable et $T$ un temps d'arrêt fini p.s. tel que $\langle M\rangle_T\in L^1$, alors $M_T\in L^2$, $E(M_T)=E(M_0)$, $E(M_T^2)=E(M_0^2)+E(\langle M\rangle_T)$. Version classique (TD 8) : si $E|X_1|<\infty$ et $\tau$ est un temps d'arrêt **intégrable**, $E(S_\tau)=E(\tau)E(X_1)$.`,
      hyp: [R`$T<\infty$ p.s. et $\langle M\rangle_T\in L^1$`, R`Version classique : $\tau$ intégrable, $X_i$ i.i.d. intégrables`] },
    { id: "surmart-pos", nom: "Convergence des surmartingales positives", ref: "Th. 4.8.3", nums: ["4.8.3"], motifs: ["surmartingales? positives?", "(?<!sous-)martingales? positives?"], comp: "M6",
      enonce: R`Soit $(X_n)$ une surmartingale positive (par exemple une martingale positive). (i) Il existe $X_\infty\ge0$, $X_\infty\in L^1$, avec $X_n\to X_\infty$ p.s. (ii) $X_n\ge E(X_\infty\mid\mathcal F_n)$, donc $E(X_n)\ge E(X_\infty)$. (iii) Il y a convergence dans $L^1$ ssi $(X_n)$ est u.i.`,
      hyp: [R`Surmartingale (ou martingale) **positive**`], note: R`Pas de convergence $L^1$ sans u.i. (Galton-Watson critique).` },
    { id: "sousmart-l1", nom: "Convergence des sous-martingales bornées dans L¹", ref: "Th. 4.8.4", nums: ["4.8.4"], motifs: ["sous-martingales? bornées? dans \\$L\\^1\\$"], comp: "M6",
      enonce: R`Soit $(X_n)$ une sous-martingale bornée dans $L^1$. (i) Il existe $X_\infty\in L^1$ avec $X_n\to X_\infty$ p.s. (ii) Il y a de plus convergence dans $L^1$ ssi $(X_n)$ est u.i. (iii) La bornitude dans $L^1$ équivaut à $\sup_nE(X_n^+)<\infty$.`,
      hyp: [R`Sous-martingale`, R`$\sup_nE|X_n|<\infty$`] },
    { id: "cv-lp", nom: "Martingales bornées dans Lᵖ, p > 1", ref: "Th. 4.8.8", nums: ["4.8.8"], motifs: ["martingales? bornées? dans \\$L\\^p\\$"], comp: "M6",
      enonce: R`Soit $(M_n)$ une martingale ou une sous-martingale positive, bornée dans $L^p$ pour un réel $p>1$. (i) Il existe $M_\infty\in L^p$ avec $M_n\to M_\infty$ p.s. et dans $L^p$. (ii) $\sup_n|M_n|\in L^p$ et $E(\sup_n|M_n|^p)\le(\frac p{p-1})^pE(|M_\infty|^p)$.`,
      hyp: [R`Martingale **ou sous-martingale positive**`, R`$p>1$ (faux pour $p=1$)`, R`$\sup_nE|M_n|^p<\infty$`] },
    { id: "fermees", nom: "Martingales fermées (u.i.)", ref: "Th. 4.10.1", nums: ["4.10.1"], motifs: ["martingales? fermées?", "martingales? u\\.i\\."], comp: "M7",
      enonce: R`Pour une martingale $(M_n)$, sont équivalentes : (i) $M_n\to M_\infty$ p.s. et dans $L^1$ ; (ii) $M$ est fermée : il existe $X\in L^1$ avec $M_n=E(X\mid\mathcal F_n)$ ; (iii) $(M_n)$ est u.i. Alors $M_\infty=E(X\mid\mathcal F_\infty)$ et $M_n=E(M_\infty\mid\mathcal F_n)$.`, hyp: [R`Martingale`] },
    { id: "arret-ui", prio: true, nom: "Théorème d'arrêt pour les martingales u.i.", ref: "Th. 4.10.2", nums: ["4.10.2"], motifs: ["(théorème d')?arrêt pour les martingales u\\.i\\."], comp: "M7",
      enonce: R`Si $M$ est une martingale u.i., alors pour tout temps d'arrêt $T$ quelconque, fini ou pas, $M_T=E(M_\infty\mid\mathcal F_T)$ ; en particulier $E(M_T)=E(M_n)$ pour tout $n\in\mathbb N\cup\{\infty\}$. Si $S\le T$, $M_S=E(M_T\mid\mathcal F_S)$.`, hyp: [R`$M$ uniformément intégrable`] },
    { id: "renversees", nom: "Convergence des martingales renversées", ref: "Th. 4.11.2", nums: ["4.11.2"], motifs: ["martingales? (renversées|rétrogrades)"], comp: "M9",
      enonce: R`Si $(X_n)$ est une martingale renversée, il existe $X_\infty\in L^1$ avec $X_n\to X_\infty$ p.s. et dans $L^1$.`, hyp: [R`Martingale renversée (filtration décroissante)`] },
    // ------------------------------------------------------------------ chapitre 5
    { id: "srra", nom: "Suites récurrentes aléatoires", ref: "Ex. 5.1.2 (et Th. 5.5.1)", nums: ["5.1.2", "5.5.1"], motifs: ["suites? récurrentes? aléatoires?"], comp: "K1",
      enonce: R`(Ex. 5.1.2) Si $X_0$ est à valeurs dans $E$ au plus dénombrable, $(\varepsilon_{n+1})$ une suite de v.a. indépendantes, **indépendante de $X_0$**, et $g_n$ mesurables, alors $X_{n+1}=g_n(X_n,\varepsilon_{n+1})$ définit une chaîne de Markov (homogène si $g_n=g$ et les $\varepsilon$ de même loi). (Th. 5.5.1) Réciproquement, toute chaîne de Markov s'écrit ainsi.`,
      hyp: [R`Innovations indépendantes, **indépendantes de $X_0$**`] },
    { id: "markov-forte", nom: "Propriété de Markov (faible et forte)", ref: "Th. 5.3.1", nums: ["5.3.1"], motifs: ["propriété de Markov forte", "Markov forte", "propriété de Markov( faible)?", "Markov faible", "Markov au temps 1", "analyse au premier pas", "premier pas\\b"], comp: "K2",
      enonce: R`Soit $(X_n)$ une CM$(E)$ et $T$ un **temps d'arrêt** pour la filtration naturelle. Pour tout $x\in E$, sachant $\{T<\infty$ et $X_T=x\}$, $(X_{T+n})_n$ est une CM$(E,\delta_x,P)$, **indépendante de $\mathcal F_T$**. La propriété de Markov faible est le cas $T=m$ constant (c'est elle qu'utilise l'analyse au premier pas, avec $m=1$).`,
      hyp: [R`$T$ temps d'arrêt`, R`On conditionne par $\{T<\infty,\ X_T=x\}$`] },
    { id: "atteinte", nom: "Atteinte et absorption", ref: "Th. 5.6.1", nums: ["5.6.1"], motifs: ["solution (positive )?minimale"], comp: "K5",
      enonce: R`(i) $a_F(x)=P_x(T_F<\infty)$ est la solution positive ou nulle **minimale** de : $a_F(x)=1$ si $x\in F$, $a_F(x)=\sum_yP(x,y)a_F(y)$ si $x\notin F$. (ii) $m_F(x)=E_x(T_F)$ est la solution positive ou nulle minimale (dans $[0,\infty]$) de : $m_F(x)=0$ si $x\in F$, $m_F(x)=1+\sum_yP(x,y)m_F(y)$ si $x\notin F$.`,
      hyp: [R`Espace infini : prendre la solution **minimale**`, R`Temps moyens : ne pas oublier le « $1+$ »`] },
    { id: "kakutani", nom: "Problème de Dirichlet (Kakutani)", ref: "Th. 5.6.5", nums: ["5.6.5"], motifs: ["Kakutani", "problème de Dirichlet"], comp: "K11",
      enonce: R`Soit $L=P-I$, $D\subset E$, $\partial D=\{x\notin D:\exists y\in D,P(y,x)>0\}$. Si $D$ et $\partial D$ sont finis et non vides et $P_x(T_{\partial D}<\infty)=1$ pour tout $x\in D$, alors pour tout $g:\partial D\to\mathbb R$, $f(x)=E_x(g(X_{T_{\partial D}}))$ est l'**unique** solution de $Lf=0$ sur $D$, $f=g$ sur $\partial D$.`,
      hyp: [R`$D$ et $\partial D$ finis non vides`, R`sortie p.s. : $P_x(T_{\partial D}<\infty)=1$`] },
    { id: "mes-inv", nom: "Mesures invariantes des noyaux irréductibles", ref: "Th. 5.7.5", nums: ["5.7.5"], motifs: [], comp: "K7",
      enonce: R`Soit $P$ irréductible. Toute mesure invariante charge tous les états. (i) Si $P$ est transitoire : $\mu(E)=\infty$ pour toute mesure invariante (pas de loi invariante) ; l'ensemble des mesures invariantes peut être vide, de dimension 1 ou plus. (ii) Si $P$ est récurrent : les mesures invariantes sont toutes proportionnelles.`, hyp: [R`$P$ irréductible`, R`unicité à constante près : $P$ **récurrent**`] },
    { id: "kac", nom: "Récurrence positive, formule de Kac", ref: "Th. 5.7.7", nums: ["5.7.7"], motifs: ["formule de Kac", "(?<!Feynman[ -])\\bKac\\b"], comp: "K6",
      enonce: R`Pour $P$ irréductible récurrent : (i) si $P$ est récurrent positif, $\mu(E)<\infty$ pour toute mesure invariante et l'unique loi invariante est $\mu(x)=\frac1{E_x(T_x^*)}$ (toujours le cas si $E$ est fini) ; (ii) si $P$ est récurrent nul, $\mu(E)=\infty$ et il n'y a pas de loi invariante. Si un noyau irréductible admet une loi invariante, il est récurrent positif.`, hyp: [R`$P$ irréductible récurrent positif`, R`$T_x^*$ : temps de **retour** ($n\ge1$)`] },
    { id: "foster", nom: "Critère de Foster", ref: "Th. 5.8.2", nums: ["5.8.2"], motifs: ["Foster", "fonction de Liapounov"], comp: "K4",
      enonce: R`Soit $P$ irréductible. $P$ est récurrent positif s'il existe $V:E\to\mathbb R$, $F\subset E$ fini non vide et $\varepsilon>0$ tels que : (i) $\inf_EV>-\infty$ ; (ii) $PV<\infty$ sur $F$ ; (iii) $PV\le V-\varepsilon$ sur $F^c$.`, hyp: [R`$P$ irréductible`, R`$V$ minorée`, R`$PV<\infty$ sur $F$ fini non vide`, R`$PV\le V-\varepsilon$ hors de $F$`] },
    { id: "ergodique", nom: "Théorème ergodique", ref: "Th. 5.9.2", nums: ["5.9.2"], motifs: ["théorème ergodique"], comp: "K9",
      enonce: R`Soit $(X_n)$ une chaîne de Markov **récurrente irréductible**, de loi initiale quelconque. (i) Pour toute mesure invariante $\mu$ et $f,g$ $\mu$-intégrables avec $\mu g\ne0$ : $\frac{f(X_0)+\dots+f(X_{n-1})}{g(X_0)+\dots+g(X_{n-1})}\to\frac{\mu f}{\mu g}$ p.s. (ii) Si la chaîne est récurrente nulle, $\frac{f(X_0)+\dots+f(X_{n-1})}n\to0$ p.s. (iii) Si la chaîne est récurrente positive, de loi invariante $\mu$, alors pour toute $f$ $\mu$-intégrable, $\frac{f(X_0)+\dots+f(X_{n-1})}n\to\mu f=\sum_zf(z)\mu(z)$ p.s.`, hyp: [R`Irréductible récurrente`, R`$f$ $\mu$-intégrable`, R`**Pas besoin d'apériodicité**`] },
    { id: "doblin", nom: "Convergence vers l'équilibre (Doblin)", ref: "Th. 5.10.6", nums: ["5.10.6"], motifs: ["(?<!condition de )Doblin"], comp: "K10",
      enonce: R`Soit $P$ irréductible, récurrent positif, **apériodique**, de loi invariante $\mu$. Alors $d_{VT}(\nu P^n,\mu)\to0$ pour toute loi $\nu$ : $X_n\to\mu$ en loi quelle que soit la loi initiale, et $P^n(x,y)\to\mu(y)$ pour tous $x,y$.`, hyp: [R`Irréductible`, R`Récurrent positif`, R`**Apériodique**`] },
    { id: "rev-matrice", nom: "Caractérisations de la réversibilité", ref: "Th. 5.12.4", nums: ["5.12.4"], motifs: ["bilan détaillé"], comp: "K8",
      enonce: R`Sont équivalentes : (i) $\mu$ est réversible pour $P$, c'est-à-dire $\mu(x)P(x,y)=\mu(y)P(y,x)$ pour tous $x,y$ (bilan détaillé) ; (ii) $DP=P^\top D$ avec $D=\mathrm{diag}(\mu)$ ; (iii) $P$ est autoadjoint dans $\ell^2_{\mathbb C}(\mu)$. (Théodéf 5.12.2) Une mesure réversible est invariante ; la réciproque est fausse.`, hyp: [R`Bilan détaillé pour **tous** les couples $(x,y)$`] },
    { id: "kolmogorov", nom: "Critère de Kolmogorov (réversibilité)", ref: "Th. 5.12.5", nums: ["5.12.5"], motifs: ["(critère|condition) de Kolmogorov(?! de continuité)"], comp: "K8",
      enonce: R`Soit $P$ **irréductible** vérifiant $P(x,y)>0$ ssi $P(y,x)>0$. Alors $P$ admet une mesure réversible ssi pour toute boucle $x_0,x_1,\dots,x_n=x_0$, $\prod_iP(x_{i-1},x_i)=\prod_iP(x_i,x_{i-1})$.`, hyp: [R`$P$ irréductible`, R`support symétrique`] },
    { id: "fini", nom: "Récurrence et invariance en espace fini", ref: "Th. 5.13.1", nums: ["5.13.1"], motifs: [], comp: "K3",
      enonce: R`Sur $E$ fini : (i) l'ensemble des états récurrents est non vide, tous les états récurrents sont récurrents positifs, et la chaîne est p.s. capturée par une classe de récurrence ; (ii) chaque classe de récurrence $R_i$ porte une unique loi invariante $\mu_i$, et les mesures invariantes sont les $\alpha_1\mu_1+\dots+\alpha_r\mu_r$, $\alpha_i\ge0$ non tous nuls.`, hyp: [R`$E$ **fini**`] },
    // ------------------------------------------------------------------ chapitre 6
    { id: "amnesie", nom: "Caractérisation des lois exponentielles par l'amnésie", ref: "Lemme 6.2.1", nums: ["6.2.1"], motifs: ["amnésie", "absence de mémoire", "sans mémoire"], comp: "P1",
      enonce: R`Pour toute v.a. $X$ sur $\mathbb R_+$ de loi $\ne\delta_0$, sont équivalentes : (i) la loi de $X$ est exponentielle ; (ii) $\mathrm{Loi}(X-t\mid X>t)=\mathrm{Loi}(X)$ pour tout $t\in\mathbb R_+$.`, hyp: [R`Loi sur $\mathbb R_+$ différente de $\delta_0$`] },
    { id: "explosion", nom: "Horloges exponentielles cumulées (non-explosion)", ref: "Lemme 6.3.1", nums: ["6.3.1"], motifs: ["non-explosion"], comp: "P7",
      enonce: R`Soit $E_n\sim\mathrm{Exp}(\lambda_n)$, $0<\lambda_n<\infty$. Si $\sum1/\lambda_n<\infty$ alors $P(\sum E_n=\infty)=0$. Si $\sum1/\lambda_n=\infty$ **et les $E_n$ sont indépendantes** alors $P(\sum E_n=\infty)=1$.`, hyp: [R`$0<\lambda_n<\infty$`, R`Non-explosion : $\sum1/\lambda_n=\infty$ et indépendance`] },
    { id: "pps-markov", prio: true, nom: "Propriété de Markov forte du processus de Poisson", ref: "Th. 6.4.2", nums: ["6.4.2"], motifs: ["(propriété de )?Markov forte (du|pour le) (PPS|processus de Poisson)", "Markov forte(?=, LGN et TLC pour le processus de Poisson)"], comp: "P3",
      enonce: R`Soit $N$ un PPS$(0,\lambda)$, $T$ un temps d'arrêt. Sachant $\{T<\infty\}$, $(N_{T+t}-N_T)_t$ est un PPS$(0,\lambda)$ indépendant de $\mathcal F_T$.`, hyp: [R`$T$ temps d'arrêt`, R`Sachant $\{T<\infty\}$`] },
    { id: "pps-lois", nom: "Structure des temps de saut du processus de Poisson", ref: "Lemme 6.5.1", nums: ["6.5.1"], motifs: ["statistiques d'ordre"], comp: "P2",
      enonce: R`Pour un PPS$(0,\lambda)$ de temps de saut $(T_n)$ : (i) $(T_1,\dots,T_n)$ a pour densité $\lambda^ne^{-\lambda t_n}\mathbf 1_{0<t_1<\dots<t_n}$ ; (ii) $T_n\sim\mathrm{Gamma}(n,\lambda)$ ; (iii) sachant $T_{n+1}=t$, $(T_1,\dots,T_n)$ suit la loi des statistiques d'ordre de $n$ uniformes sur $[0,t]$ ; (iv) $N_t\sim\mathrm{Poi}(\lambda t)$ ; (v) sachant $N_t=n$, $(T_1,\dots,T_n)$ suit la loi des statistiques d'ordre de $n$ uniformes sur $[0,t]$.`, hyp: [R`$N$ PPS issu de 0`] },
    { id: "pps-caract", nom: "Caractérisation du processus de Poisson simple", ref: "Th. 6.5.2", nums: ["6.5.2"], motifs: ["caractérisations? du (PPS|processus de Poisson)"], comp: "P2",
      enonce: R`Soit $N$ à valeurs dans $\mathbb N$, issu de 0, à trajectoires p.s. croissantes et continues à droite, et $\lambda>0$. Sont équivalents : (i) $N$ compte des tops espacés par des durées i.i.d. $\mathrm{Exp}(\lambda)$ ; (ii) pour $0\le t_0\le\dots\le t_n$, les accroissements $N_{t_i}-N_{t_{i-1}}$ sont indépendants de lois $\mathrm{Poi}(\lambda(t_i-t_{i-1}))$ ; (iii) accroissements indépendants, et uniformément en $t$ : $P(N_{t+\varepsilon}-N_t=0)=1-\lambda\varepsilon+o(\varepsilon)$, $P(N_{t+\varepsilon}-N_t=1)=\lambda\varepsilon+o(\varepsilon)$.`, hyp: [R`Valeurs dans $\mathbb N$, croissant, continu à droite, issu de 0`] },
    { id: "pps-temps-long", prio: true, nom: "Processus de Poisson en temps long", ref: "Th. 6.5.5", nums: ["6.5.5"], motifs: ["(LGN|TLC)( et (LGN|TLC))? pour le (PPS|processus de Poisson)", "TLC pour le PPS"], comp: "P3",
      enonce: R`Si $N$ est un PPS$(0,\lambda)$ : $\frac{N_t}t\to\lambda$ p.s. et $\sqrt t\left(\frac{N_t}t-\lambda\right)\to\mathcal N(0,\lambda)$ en loi.`, hyp: [R`$N$ PPS issu de 0`] },
    { id: "competition", nom: "Horloges exponentielles en compétition", ref: "Lemme 6.11.7", nums: ["6.11.7"], motifs: ["horloges? (exponentielles? )?en compétition", "compétition"], comp: "P1",
      enonce: R`Si $U\sim\mathrm{Exp}(\lambda)$ et $V\sim\mathrm{Exp}(\mu)$ sont **indépendantes**, alors $\min(U,V)\sim\mathrm{Exp}(\lambda+\mu)$ et $P(\min(U,V)=U)=\frac\lambda{\lambda+\mu}$.`, hyp: [R`Indépendance des horloges`] },
    { id: "amincissement", nom: "Amincissement d'un processus de Poisson", ref: "TD 11, Ex. 1", nums: [], motifs: ["amincissement"], comp: "P4",
      enonce: R`Si les tops d'un PPS$(\lambda)$ reçoivent des marques i.i.d. de loi $\mu$, **indépendantes du processus**, les processus des tops de marque $j$ sont des PPS d'intensités $\lambda\mu(j)$, **indépendants** entre eux.`, hyp: [R`Marques i.i.d., indépendantes du processus`] },
    // ------------------------------------------------------------------ chapitre 7
    { id: "mb-caract", nom: "Caractérisation du mouvement brownien", ref: "Th. 7.1.1", nums: ["7.1.1"], motifs: [], comp: "B1",
      enonce: R`Soit $X$ un processus sur $\mathbb R$, issu de 0, **continu**. Alors $X$ est un MB ssi $X$ est gaussien, centré, de covariance $E(X_sX_t)=s\wedge t$.`, hyp: [R`Trajectoires continues`, R`Issu de 0`] },
    { id: "mb-mart", nom: "Martingales browniennes", ref: "Th. 7.1.5", nums: ["7.1.5"], motifs: ["martingales? browniennes?"], comp: "B2",
      enonce: R`(Th. 7.1.5) Pour un MB $B$ sur $\mathbb R^d$ pour la filtration $(\mathcal F_t)$ : (i) chaque coordonnée $B^j$ est une martingale lorsque $B_0\in L^1$ ; (ii) $B^jB^k-\mathbf 1_{j=k}t$ est une martingale lorsque $B_0\in L^2$. En dimension 1 : $B_t$ et $B_t^2-t$. (Th. 7.1.3 (v)) Pour $B$ **issu de 0** : $e^{\lambda B_t-\lambda^2t/2}$ est une martingale pour tout $\lambda$.`, hyp: [R`$B$ MB pour la filtration $(\mathcal F_t)$`, R`$B_0\in L^1$ (resp. $L^2$) ; issu de 0 pour la martingale exponentielle`] },
    { id: "mb-traj", nom: "Propriétés des trajectoires du MB (Blumenthal)", ref: "Th. 7.3.1", nums: ["7.3.1"], motifs: ["Blumenthal"], comp: "B4",
      enonce: R`Pour un MB $B$ issu de 0 : (i) $P(A)\in\{0,1\}$ pour tout $A\in\mathcal F_{0^+}$ ; (ii) p.s. $\inf_{[0,\varepsilon]}B<0<\sup_{[0,\varepsilon]}B$ pour tout $\varepsilon>0$ ; (iii) p.s. $\liminf_{t\to\infty}B_t=-\infty$ et $\limsup_{t\to\infty}B_t=+\infty$ (ce qui n'implique pas $|B_t|\to\infty$) ; (iv) p.s. $\{t:B_t=a\}$ est non borné, donc $T_a<\infty$ pour tout $a$ ; (v) p.s. $B$ n'est monotone sur aucun intervalle non réduit à un point.`, hyp: [R`MB issu de 0`] },
    { id: "laplace-ta", nom: "Loi du temps d'atteinte du MB", ref: "Cor. 7.3.2", nums: ["7.3.2"], motifs: [], comp: "B2",
      enonce: R`Pour $a>0$, $T_a=\inf\{t:B_t=a\}$ a pour transformée de Laplace $E(e^{-\lambda T_a})=e^{-a\sqrt{2\lambda}}$ et pour densité $\frac a{\sqrt{2\pi t^3}}e^{-a^2/(2t)}$. En particulier $E(T_a)=\infty$.`, hyp: [R`$a>0$, MB issu de 0`] },
    { id: "mb-markov", prio: true, nom: "Propriété de Markov forte du MB", ref: "Th. 7.5.1", nums: ["7.5.1"], motifs: ["(propriété de )?Markov forte (du|pour le) (MB|mouvement brownien)"], comp: "B3",
      enonce: R`Soit $B$ un MB sur $\mathbb R^d$ issu de 0 pour la filtration $(\mathcal F_t)$, et $T$ un temps d'arrêt avec $P(T<\infty)>0$. Sachant $\{T<\infty\}$, $(B_{T+t}-B_T)_t$ est un MB issu de 0, indépendant de $\mathcal F_T$.`, hyp: [R`$B$ MB issu de 0 pour $(\mathcal F_t)$`, R`$T$ temps d'arrêt, $P(T<\infty)>0$`] },
    { id: "reflexion", nom: "Principe de réflexion", ref: "Cor. 7.5.2", nums: ["7.5.2"], motifs: ["principe de réflexion", "^Réflexion\\b", "par réflexion"], comp: "B3",
      enonce: R`Pour un MB issu de 0 et $S_t=\sup_{s\le t}B_s$ : $P(S_t\ge a,B_t\le b)=P(B_t\ge2a-b)$ pour $a\ge0$ et $b\le a$ ; en particulier $S_t$ et $|B_t|$ ont même loi.`, hyp: [R`$a\ge0$, $b\le a$`] },
  ];
})(window.CONTENU);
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
/* ========================= Chapitre F : outils transverses ========================= */
(function (C) {
  const R = String.raw;
  C.competences.push(
    { id: "F1", ch: "F", titre: "Espérance conditionnelle : règles de calcul", poids: 5, deps: [], ref: "§2.6-2.8", preuve: false,
      fiche: R`**L'idée.** $E(X\mid\mathcal G)$ est la meilleure prédiction de $X$ quand on connaît l'information $\mathcal G$. C'est une **variable aléatoire** ($\mathcal G$-mesurable), pas un nombre.
**Les quatre règles qui servent partout.**
- Tour : $E(E(X\mid\mathcal G))=E(X)$.
- Ce qui est connu sort : si $Y$ est $\mathcal G$-mesurable (avec $X$ et $XY$ intégrables, ou $X,Y\ge0$), $E(YX\mid\mathcal G)=YE(X\mid\mathcal G)$.
- Ce qui est indépendant se moyenne : si $X$ est indépendante de $\mathcal G$, $E(X\mid\mathcal G)=E(X)$.
- Gel : si $Y$ est $\mathcal G$-mesurable, $Z$ indépendante de $\mathcal G$, et $f\ge0$ ou $f(Y,Z)$ intégrable, $E(f(Y,Z)\mid\mathcal G)=\varphi(Y)$ où $\varphi(y)=E(f(y,Z))$.
**Exemple type d'examen.** $S=\sum_{k=1}^{N}Z_k$ avec $N$ indépendante des $Z_k$, i.i.d. intégrables : en gelant $N$, $E(S\mid N)=NE(Z_1)$, puis $E(S)=E(N)E(Z_1)$.`,
      enonce: R`Propriétés de l'espérance conditionnelle (§2.6) et espérance conditionnelle par rapport à une variable (§2.7).`,
      erreurs: [R`Geler une variable sans vérifier l'indépendance de l'autre.`, R`Déduire $E(X\mid Y)=E(X)$ de $\mathrm{Cov}(X,Y)=0$.`, R`Écrire $E(X\mid\mathcal G)$ comme un nombre.`] },
    { id: "F2", ch: "F", titre: "Théorèmes limites et inégalités comme outils", poids: 5, deps: [], ref: "§1.3, 1.6-1.8", preuve: false,
      fiche: R`**L'idée.** Dans les problèmes d'examen, la LGN, le TLC, la LLI, Borel-Cantelli et Jensen servent d'outils au milieu d'une preuve. Il faut connaître leurs hypothèses **exactes** et ce qu'ils donnent.
- LGN forte : $X_k$ i.i.d. **intégrables** ⇒ $\frac{S_n}{n}\to E(X_1)$ **p.s.**
- TLC : i.i.d. de **variance finie** ⇒ $\frac{S_n-nm}{\sqrt n}\to\mathcal N(0,\sigma^2)$ **en loi** (jamais p.s.).
- LLI : i.i.d. centrées de variance $\sigma^2$ ⇒ $\limsup\frac{S_n}{\sqrt{2n\log\log n}}=\sigma$ p.s. (et $\liminf=-\sigma$).
- Borel-Cantelli : $\sum P(A_n)<\infty$ ⇒ $P(A_n$ i.s.$)=0$ ; si les $A_n$ sont **indépendants** et $\sum P(A_n)=\infty$, alors $P(A_n$ i.s.$)=1$.
- Jensen : $\varphi(E X)\le E\varphi(X)$ pour $\varphi$ convexe ; **strict** si $\varphi$ strictement convexe et $X$ non constante.`,
      enonce: R`LGN, TLC, LLI (§1.7), Borel-Cantelli (§1.6), Markov, Cauchy-Schwarz, Hölder, Jensen (§1.3).`,
      erreurs: [R`LGN sans intégrabilité ; TLC pour conclure une convergence p.s.`, R`Borel-Cantelli 2 sans indépendance.`, R`Jensen strict sans non-constance.`] },
    { id: "F3", ch: "F", titre: "Uniforme intégrabilité", poids: 2, deps: ["F2"], ref: "§1.9", preuve: false,
      fiche: R`**L'idée.** L'uniforme intégrabilité (u.i.) est exactement ce qui manque à une convergence p.s. pour devenir une convergence $L^1$ : $X_n\to X$ en probabilité **et** $(X_n)$ u.i. $\iff$ $X_n\to X$ dans $L^1$.
**Comment la prouver** (critères du poly) :
- domination : $|X_n|\le Y$ avec $Y\in L^1$ ;
- bornitude dans $L^p$ pour un $p>1$ : $\sup_nE(|X_n|^p)<\infty$ ;
- de la Vallée Poussin : $\sup_nE(\phi(|X_n|))<\infty$ avec $\phi(x)/x\to\infty$.
**Piège.** Bornée dans $L^1$ ne suffit pas : $X_n=n\mathbf 1_{[0,1/n]}$ sur $[0,1]$ a $E(X_n)=1$, tend vers 0 p.s., mais pas dans $L^1$.`,
      enonce: R`Définition, critères et convergence dominée u.i. (§1.9).`, erreurs: [R`« Bornée dans $L^1$ donc u.i. »`, R`« Converge p.s. donc converge dans $L^1$ ».`] },
    { id: "F4", ch: "F", titre: "Vecteurs gaussiens : covariance, indépendance, lois conditionnelles", poids: 4, deps: ["F1"], ref: "Th. 3.2.1, 3.2.2, §3.5", preuve: false,
      fiche: R`**Définition.** $X\in\mathbb R^d$ est un vecteur gaussien si **toute** combinaison linéaire $\langle u,X\rangle$ est gaussienne. Une image affine d'un vecteur gaussien est un vecteur gaussien.
**Le fait central.** Dans un vecteur gaussien, des sous-vecteurs **décorrélés** sont **indépendants** (Th. 3.2.1). C'est faux sans gaussianité jointe.
**Loi conditionnelle.** Pour $(X,Y)$ gaussien centré avec $\mathrm{Var}(Y)>0$ : on cherche $\alpha$ tel que $X-\alpha Y$ soit décorrélé de $Y$, soit $\alpha=\mathrm{Cov}(X,Y)/\mathrm{Var}(Y)$. Alors $X-\alpha Y$ est indépendant de $Y$, donc
$$\mathrm{Loi}(X\mid Y=y)=\mathcal N\big(\alpha y,\ \mathrm{Var}X-\alpha^2\mathrm{Var}Y\big).$$
La variance conditionnelle **ne dépend pas** de $y$.
**Exemple.** Marche gaussienne : $\mathrm{Cov}(S_k,S_\ell)=\min(k,\ell)$ ; sachant $S_n=x$, $S_k\sim\mathcal N(\frac knx,\frac{k(n-k)}n)$ (pont).`,
      enonce: R`(Th. 3.2.1) Stabilité par transformation affine ; les composantes d'un vecteur gaussien sont indépendantes ssi sa matrice de covariance est diagonale.`,
      erreurs: [R`Composantes gaussiennes ⇒ vecteur gaussien.`, R`Covariance nulle ⇒ indépendance sans gaussianité jointe.`, R`Égalité en loi des coordonnées ⇒ égalité en loi des vecteurs.`] },
  );

  C.items.push(
    // ---------------------------------------------------------------- F1
    { id: "F1-q1", comp: "F1", type: "qcm", niveau: 1,
      enonce: R`$X$ et $Y$ sont indépendantes et intégrables. Que vaut $E(X+Y\mid X)$ ?`,
      choix: [
        { t: R`$X+E(Y)$`, ok: true, fb: R`$X$ est $\sigma(X)$-mesurable donc sort telle quelle ; $Y$ est indépendante de $\sigma(X)$ donc est remplacée par sa moyenne.` },
        { t: R`$E(X)+E(Y)$`, fb: R`Tu as moyenné $X$ alors qu'on la **connaît** : ce qui est mesurable par rapport à la tribu de conditionnement sort de l'espérance conditionnelle sans changer.` },
        { t: R`$X+Y$`, fb: R`$Y$ n'est pas connue quand on connaît $X$ : étant indépendante de $X$, elle est remplacée par $E(Y)$.` },
        { t: R`$XE(Y)$`, fb: R`Confusion avec la règle du produit : pour une **somme**, la linéarité donne $E(X\mid X)+E(Y\mid X)$.` },
      ] },
    { id: "F1-q2", comp: "F1", type: "qcm", niveau: 2,
      enonce: R`Laquelle de ces affirmations est **toujours** vraie, pour $X\in L^1$ et une sous-tribu $\mathcal G$ ?`,
      choix: [
        { t: R`$E\big(E(X\mid\mathcal G)\big)=E(X)$`, ok: true, fb: R`C'est la règle de la tour, toujours vraie pour $X$ intégrable.` },
        { t: R`$E(X\mid\mathcal G)$ est un nombre réel`, fb: R`C'est une **variable aléatoire** $\mathcal G$-mesurable. Ce n'est un nombre que si $\mathcal G$ est triviale.` },
        { t: R`$E(XY\mid\mathcal G)=E(X\mid\mathcal G)E(Y\mid\mathcal G)$`, fb: R`Faux en général : prends $\mathcal G$ triviale et $X=Y$ non constante, on obtiendrait $E(X^2)=E(X)^2$.` },
        { t: R`$E(X\mid\mathcal G)=X$`, fb: R`Seulement si $X$ est $\mathcal G$-mesurable.` },
      ] },
    { id: "F1-c1", comp: "F1", type: "cex", niveau: 2,
      enonce: R`Quelqu'un affirme : « $\mathrm{Cov}(X,Y)=0$, donc $E(X\mid Y)=E(X)$. » Quel exemple montre que c'est faux ?`,
      choix: [
        { t: R`$Y\sim\mathcal N(0,1)$ et $X=Y^2-1$`, ok: true, fb: R`$\mathrm{Cov}(X,Y)=E(Y^3-Y)-E(Y)E(Y^2-1)=0$, mais $E(X\mid Y)=Y^2-1$ n'est pas constant : $X$ est même une fonction de $Y$.` },
        { t: R`$X$ et $Y$ indépendantes`, fb: R`Là, la conclusion est vraie : ce n'est pas un contre-exemple.` },
        { t: R`$X=2Y$ avec $Y\sim\mathcal N(0,1)$`, fb: R`Ici $\mathrm{Cov}(X,Y)=2\ne0$ : l'hypothèse n'est pas satisfaite.` },
        { t: R`$X=Y=$ constante`, fb: R`Alors $E(X\mid Y)=E(X)$ est vrai : pas un contre-exemple.` },
      ] },
    { id: "F1-t1", comp: "F1", type: "trou", niveau: 1,
      enonce: R`$S=\sum_{k=1}^{N}Z_k$, où $N$ est à valeurs dans $\mathbb N$, intégrable, indépendante de la suite i.i.d. intégrable $(Z_k)$. Preuve de $E(S)=E(N)E(Z_1)$ :`,
      avant: [R`Par la tour, $E(S)=E\big(E(S\mid N)\big)$.`],
      apres: [R`Donc $E(S)=E\big(NE(Z_1)\big)=E(N)E(Z_1)$.`],
      choix: [
        { t: R`Comme $N$ est indépendante des $Z_k$, on gèle $N$ : $E(S\mid N)=\varphi(N)$ avec $\varphi(n)=E(Z_1+\dots+Z_n)=nE(Z_1)$.`, ok: true, fb: R`C'est le lemme de gel ; l'indépendance de $N$ et des $Z_k$ est **indispensable** et doit être citée.` },
        { t: R`$E(S\mid N)=E(N)E(Z_1)$.`, fb: R`$E(S\mid N)$ est une fonction de $N$, pas un nombre. Le résultat final est juste, mais cette ligne est fausse.` },
        { t: R`$E(S\mid N)=NZ_1$.`, fb: R`On ne connaît pas les $Z_k$ quand on conditionne par $N$ seul : ils sont moyennés.` },
        { t: R`$E(S\mid N)=\sum_{k=1}^{\infty}E(Z_k)$.`, fb: R`La somme s'arrête à $N$ ; cette série diverge en général.` },
      ] },
    { id: "F1-e1", comp: "F1", type: "err", niveau: 2,
      enonce: R`Même cadre : $S=\sum_{k\le N}Z_k$, $N$ indépendante des $Z_k$, tous de carré intégrable. Une copie calcule $\mathrm{Var}(S)$ :`,
      lignes: [
        R`Par indépendance de $N$ et des $Z_k$, $E(S\mid N)=NE(Z_1)$.`,
        R`De même, $\mathrm{Var}(S\mid N)=N\,\mathrm{Var}(Z_1)$.`,
        R`Donc $\mathrm{Var}(S)=E\big(\mathrm{Var}(S\mid N)\big)=E(N)\mathrm{Var}(Z_1)$.`,
      ], fausse: 2,
      explication: R`La variance totale est $\mathrm{Var}(S)=E(\mathrm{Var}(S\mid N))+\mathrm{Var}(E(S\mid N))$. Le second terme, $\mathrm{Var}(N)E(Z_1)^2$, a été oublié. Pour un processus de Poisson composé, la formule correcte donne $\lambda t\,E(X_1^2)$, et non $\lambda t\,\mathrm{Var}(X_1)$.` },
    // ---------------------------------------------------------------- F2
    { id: "F2-h1", comp: "F2", type: "hyp", niveau: 1,
      enonce: R`On veut appliquer la loi forte des grands nombres à des $X_k$ i.i.d. Quelle hypothèse est **nécessaire et suffisante** ?`,
      choix: [
        { t: R`$E(|X_1|)<\infty$`, ok: true, fb: R`C'est l'hypothèse exacte (et la réciproque est vraie : sans intégrabilité, $S_n/n$ ne converge pas p.s.).` },
        { t: R`$E(X_1^2)<\infty$`, fb: R`Suffisant mais trop fort : c'est l'hypothèse du TLC, pas celle de la LGN.` },
        { t: R`Les $X_k$ sont bornées`, fb: R`Beaucoup trop fort.` },
        { t: R`$E(X_1)=0$`, fb: R`Le centrage est inutile : sans lui, la limite est simplement $E(X_1)$.` },
      ] },
    { id: "F2-h2", comp: "F2", type: "hyp", niveau: 1,
      enonce: R`On sait que $\sum_nP(A_n)=\infty$. Pour conclure que $P(A_n\text{ infiniment souvent})=1$, il manque :`,
      choix: [
        { t: R`l'indépendance des $A_n$`, ok: true, fb: R`C'est le second lemme de Borel-Cantelli.` },
        { t: R`$P(A_n)\to0$`, fb: R`Sans rapport : cette condition ne donne rien sur $\limsup A_n$.` },
        { t: R`que les $A_n$ soient croissants`, fb: R`Pour une suite croissante, $\limsup A_n=\bigcup A_n$ et $P=\lim P(A_n)$, ce qui ne se déduit pas de la divergence de la série.` },
        { t: R`rien : le premier lemme donne déjà la conclusion`, fb: R`Le premier lemme dit l'inverse : si la série **converge**, alors la probabilité est nulle.` },
      ] },
    { id: "F2-c1", comp: "F2", type: "cex", niveau: 2,
      enonce: R`Quel exemple montre que le second lemme de Borel-Cantelli est faux sans indépendance ?`,
      choix: [
        { t: R`$A_n=A$ pour tout $n$, avec $P(A)=\frac12$`, ok: true, fb: R`$\sum P(A_n)=\infty$ mais $P(A_n\text{ i.s.})=P(A)=\frac12\ne1$.` },
        { t: R`$A_n$ indépendants avec $P(A_n)=\frac1n$`, fb: R`Indépendants et série divergente : le lemme s'applique et donne 1. Pas un contre-exemple.` },
        { t: R`$A_n$ indépendants avec $P(A_n)=\frac1{n^2}$`, fb: R`La série converge : on est dans le premier lemme.` },
        { t: R`$A_n=\emptyset$`, fb: R`La série vaut 0, l'hypothèse n'est pas satisfaite.` },
      ] },
    { id: "F2-q1", comp: "F2", type: "qcm", niveau: 1,
      enonce: R`$X_k$ i.i.d. centrées de variance $\sigma^2\in(0,\infty)$, $S_n=X_1+\dots+X_n$. Que vaut p.s. $\limsup_n S_n/\sqrt{2n\log\log n}$ ?`,
      choix: [
        { t: R`$\sigma$`, ok: true, fb: R`Loi du logarithme itéré ; et $\liminf=-\sigma$. Elle sert à montrer que $S_n$ oscille (examen 2026, ruine avec $p=\lambda\mu$).` },
        { t: R`$\sigma^2$`, fb: R`La normalisation $\sqrt{\cdot}$ fait apparaître l'écart-type, pas la variance.` },
        { t: R`$0$`, fb: R`C'est la limite de $S_n/n$ (LGN), pas celle-ci.` },
        { t: R`$+\infty$`, fb: R`C'est le cas de $S_n/\sqrt n$ (limsup infini), pas avec le facteur $\sqrt{2\log\log n}$.` },
      ] },
    { id: "F2-e1", comp: "F2", type: "err", niveau: 2,
      enonce: R`$X_k$ i.i.d. de moyenne $m$ et variance $\sigma^2$ finie. Une copie montre que $S_n/n\to m$ p.s. :`,
      lignes: [
        R`Par le TLC, $\frac{S_n-nm}{\sqrt n}\to\mathcal N(0,\sigma^2)$ en loi.`,
        R`Donc $\frac{S_n-nm}{n}=\frac1{\sqrt n}\cdot\frac{S_n-nm}{\sqrt n}$.`,
        R`Le premier facteur tend vers 0 et le second converge en loi, donc le produit tend vers 0 presque sûrement.`,
        R`D'où $S_n/n\to m$ p.s.`,
      ], fausse: 2,
      explication: R`Slutsky donne une convergence **en loi** vers 0, donc en probabilité, jamais une convergence p.s. Pour la convergence p.s., il faut la LGN forte (qui demande seulement $X_1\in L^1$).` },
    { id: "F2-o1", comp: "F2", type: "outil", niveau: 2,
      enonce: R`$(X_n)$ i.i.d. de loi $\mathrm{Exp}(1)$. Montrer que $\limsup_n\frac{X_n}{\log n}=1$ p.s. Quels outils ?`,
      choix: [
        { t: R`Les deux lemmes de Borel-Cantelli : $P(X_n>c\log n)=n^{-c}$ est sommable si $c>1$ (premier lemme) et non sommable si $c\le1$, avec des événements indépendants (second lemme).`, ok: true, fb: R`Pour $c>1$, presque sûrement $X_n\le c\log n$ à partir d'un rang ; pour $c=1$, $X_n>\log n$ infiniment souvent. On conclut avec une suite $c_k\downarrow1$.` },
        { t: R`La loi forte des grands nombres.`, fb: R`Elle porte sur la moyenne $\frac1n\sum X_k$, pas sur les valeurs individuelles $X_n$.` },
        { t: R`Le TLC.`, fb: R`Convergence en loi d'une somme renormalisée : sans rapport avec un $\limsup$ presque sûr de termes individuels.` },
        { t: R`L'inégalité de Jensen.`, fb: R`Elle compare $\varphi(E X)$ et $E\varphi(X)$ ; elle ne dit rien d'un comportement presque sûr.` },
      ] },
    // ---------------------------------------------------------------- F3
    { id: "F3-c1", comp: "F3", type: "cex", niveau: 1,
      enonce: R`Quelle suite est bornée dans $L^1$ mais **pas** uniformément intégrable ?`,
      choix: [
        { t: R`$X_n=n\mathbf 1_{[0,1/n]}(U)$ avec $U$ uniforme sur $[0,1]$`, ok: true, fb: R`$E(X_n)=1$, mais toute la masse se concentre sur un événement de probabilité $1/n$ : $E(X_n\mathbf 1_{X_n>K})=1$ pour $n>K$.` },
        { t: R`$X_n=Z$ pour tout $n$, avec $Z\in L^1$`, fb: R`Une famille finie (ici un singleton) de variables intégrables est u.i.` },
        { t: R`$X_n=Z/n$ avec $Z\in L^1$`, fb: R`Dominée par $|Z|$ : u.i.` },
        { t: R`$X_n$ i.i.d. de loi $\mathcal N(0,1)$`, fb: R`Bornée dans $L^2$, donc u.i.` },
      ] },
    { id: "F3-h1", comp: "F3", type: "hyp", niveau: 1,
      enonce: R`$X_n\to X$ presque sûrement. Pour conclure que $E(X_n)\to E(X)$, il suffit d'ajouter :`,
      choix: [
        { t: R`$(X_n)$ uniformément intégrable`, ok: true, fb: R`P.s. (donc en probabilité) + u.i. ⇔ convergence $L^1$, qui entraîne la convergence des espérances.` },
        { t: R`$(X_n)$ bornée dans $L^1$`, fb: R`Insuffisant : $n\mathbf 1_{[0,1/n]}$ tend vers 0 p.s. avec $E(X_n)=1$.` },
        { t: R`$X_n\ge0$`, fb: R`Fatou donne seulement $E(X)\le\liminf E(X_n)$.` },
        { t: R`$(E(X_n))$ converge`, fb: R`Elle peut converger vers autre chose que $E(X)$ (même exemple : 1 au lieu de 0).` },
      ] },
    { id: "F3-q1", comp: "F3", type: "qcm", niveau: 1,
      enonce: R`Lequel de ces faits garantit que $(X_n)$ est uniformément intégrable ?`,
      choix: [
        { t: R`$\sup_nE(X_n^2)<\infty$`, ok: true, fb: R`Bornitude dans $L^p$ avec $p=2>1$ : critère de de la Vallée Poussin avec $\phi(x)=x^2$.` },
        { t: R`$\sup_nE(|X_n|)<\infty$`, fb: R`$L^1$ ne suffit pas, il faut $p>1$ (ou une domination).` },
        { t: R`$X_n\to X$ en probabilité`, fb: R`La convergence ne contrôle pas les queues de distribution.` },
        { t: R`$E(X_n)=0$ pour tout $n$`, fb: R`La moyenne ne dit rien des queues.` },
      ] },
    // ---------------------------------------------------------------- F4
    { id: "F4-c1", comp: "F4", type: "cex", niveau: 2,
      enonce: R`Quel couple a deux composantes gaussiennes **sans** être un vecteur gaussien ?`,
      choix: [
        { t: R`$X\sim\mathcal N(0,1)$, $Y=\varepsilon X$ avec $\varepsilon=\pm1$ équiprobable indépendant de $X$`, ok: true, fb: R`$Y\sim\mathcal N(0,1)$ par symétrie, mais $X+Y=(1+\varepsilon)X$ vaut 0 avec probabilité $\frac12$ : ce n'est pas une gaussienne. De plus $\mathrm{Cov}(X,Y)=0$ sans indépendance.` },
        { t: R`$(X,2X)$ avec $X\sim\mathcal N(0,1)$`, fb: R`C'est un vecteur gaussien (dégénéré) : toute combinaison $aX+2bX$ est gaussienne.` },
        { t: R`$(X,Y)$ indépendantes de loi $\mathcal N(0,1)$`, fb: R`Des gaussiennes **indépendantes** forment toujours un vecteur gaussien.` },
        { t: R`$(X,X^2)$ avec $X\sim\mathcal N(0,1)$`, fb: R`$X^2$ n'est pas gaussienne : l'hypothèse « composantes gaussiennes » n'est pas satisfaite.` },
      ] },
    { id: "F4-h1", comp: "F4", type: "hyp", niveau: 1,
      enonce: R`$X$ et $Y$ sont gaussiennes et $\mathrm{Cov}(X,Y)=0$. Pour conclure qu'elles sont indépendantes, il faut :`,
      choix: [
        { t: R`que $(X,Y)$ soit un **vecteur** gaussien`, ok: true, fb: R`Gaussianité jointe : c'est l'hypothèse du Th. 3.2.1.` },
        { t: R`qu'elles aient la même variance`, fb: R`Sans rapport.` },
        { t: R`qu'elles soient centrées`, fb: R`Le centrage ne joue aucun rôle.` },
        { t: R`rien de plus`, fb: R`Faux : voir $Y=\varepsilon X$, décorrélée de $X$ mais pas indépendante.` },
      ] },
    { id: "F4-c2", comp: "F4", type: "cex", niveau: 2,
      enonce: R`On sait que $X_i\overset{d}{=}Y_i$ pour chaque coordonnée $i$. Quel exemple montre que les vecteurs $(X_1,X_2)$ et $(Y_1,Y_2)$ n'ont pas forcément la même loi ?`,
      choix: [
        { t: R`$(X,X)$ et $(X,-X)$ avec $X\sim\mathcal N(0,1)$`, ok: true, fb: R`Toutes les marginales sont $\mathcal N(0,1)$, mais la somme des coordonnées vaut $2X$ dans un cas et $0$ dans l'autre : les lois jointes diffèrent (covariances $+1$ et $-1$). Les lois marginales ne caractérisent pas la loi jointe.` },
        { t: R`$X=Y$`, fb: R`Alors les lois sont égales.` },
        { t: R`$X$ et $Y$ indépendants de même loi`, fb: R`Alors les vecteurs ont la même loi.` },
        { t: R`$(X_1,X_2)=(\varepsilon_1,\varepsilon_2)$ et $(Y_1,Y_2)=(\varepsilon_2,\varepsilon_1)$, $\varepsilon_i$ i.i.d.`, fb: R`Pour des $\varepsilon_i$ i.i.d., échanger les coordonnées ne change pas la loi du vecteur.` },
      ] },
    { id: "F4-q1", comp: "F4", type: "qcm", niveau: 1,
      enonce: R`$(X,Y)$ vecteur gaussien centré, $\mathrm{Var}(Y)>0$. La variance de la loi conditionnelle de $X$ sachant $Y=y$ :`,
      choix: [
        { t: R`ne dépend pas de $y$ et vaut $\mathrm{Var}X-\frac{\mathrm{Cov}(X,Y)^2}{\mathrm{Var}Y}$`, ok: true, fb: R`Car $X=\alpha Y+W$ avec $W$ indépendant de $Y$ : sachant $Y=y$, seule la moyenne $\alpha y$ bouge.` },
        { t: R`vaut $\mathrm{Var}X$`, fb: R`Seulement si $X$ et $Y$ sont décorrélées ; sinon connaître $Y$ réduit l'incertitude.` },
        { t: R`est proportionnelle à $y^2$`, fb: R`C'est la **moyenne** conditionnelle qui dépend de $y$ (linéairement).` },
        { t: R`vaut 0`, fb: R`Seulement si $X$ est une fonction affine de $Y$.` },
      ] },
    { id: "F4-t1", comp: "F4", type: "trou", niveau: 2,
      enonce: R`(Partiel 2026, pont gaussien) $S_k=\xi_1+\dots+\xi_k$, $\xi_i$ i.i.d. $\mathcal N(0,1)$, et $B_k=S_k-\frac knS_n$. Montrer que $(B_0,\dots,B_n)$ est indépendant de $S_n$.`,
      avant: [R`$(B_0,\dots,B_n,S_n)$ est une image linéaire de $(\xi_1,\dots,\xi_n)$, donc un vecteur gaussien centré.`, R`$\mathrm{Cov}(B_k,S_n)=\mathrm{Cov}(S_k,S_n)-\frac kn\mathrm{Var}(S_n)=k-k=0$ pour tout $k$.`],
      apres: [R`Donc $(B_0,\dots,B_n)$ est indépendant de $S_n$.`],
      choix: [
        { t: R`Dans un vecteur gaussien, deux sous-vecteurs décorrélés sont indépendants.`, ok: true, fb: R`C'est le Th. 3.2.1 appliqué au vecteur gaussien de la première ligne. Sans elle, la décorrélation ne suffirait pas.` },
        { t: R`Des variables de covariance nulle sont indépendantes.`, fb: R`Faux en général : il faut la gaussianité **jointe**, établie à la première ligne. Une copie qui écrit cela perd le point.` },
        { t: R`Les $B_k$ sont gaussiennes et $S_n$ aussi.`, fb: R`Des marginales gaussiennes ne suffisent pas.` },
        { t: R`$S_n$ est indépendant de $(\xi_1,\dots,\xi_n)$.`, fb: R`Faux : $S_n$ en est la somme.` },
      ] },
  );
})(window.CONTENU);
/* ========================= Chapitre M : martingales ========================= */
(function (C) {
  const R = String.raw;
  C.competences.push(
    { id: "M1", ch: "M", titre: "Reconnaître et vérifier une (sur/sous-)martingale", poids: 4, deps: ["F1"], ref: "§4.1-4.2, Lemmes 4.2.1 et 4.2.2", preuve: false,
      fiche: R`**Définition.** $(M_n)$ est une martingale pour $(\mathcal F_n)$ si, pour tout $n$ : (1) $M_n$ est $\mathcal F_n$-mesurable (**adaptée**) ; (2) $E|M_n|<\infty$ (**intégrable**) ; (3) $E(M_{n+1}\mid\mathcal F_n)=M_n$. Sous-martingale : $\ge$ ; surmartingale : $\le$.
**Rédaction attendue.** Vérifier les trois points, dans cet ordre. Le point (3) se calcule avec les règles de F1 : sortir ce qui est connu au temps $n$, moyenner ce qui est indépendant de $\mathcal F_n$.
**Catalogue à connaître.** Marche simple $S_n$ ; $S_n^2-n$ ; $e^{\alpha S_n}/(\cosh\alpha)^n$ ; Galton-Watson $Z_n/m^n$ ; proportion $\frac{A_n}{n+2}$ dans l'urne de Pólya ($A_n$ boules d'une couleur parmi $n+2$) ; $h(X_n)$ pour $h$ harmonique ; $E(X\mid\mathcal F_n)$ ; produit de variables indépendantes de moyenne 1.
**Réflexe.** Une fonction **convexe** d'une martingale (si elle est intégrable) est une sous-martingale (Jensen conditionnel).`,
      enonce: R`Définition des martingales (§4.1), exemples §4.2, Lemme 4.2.1 (déformations convexes), Lemme 4.2.2 (transformée de martingale).`,
      erreurs: [R`Vérifier seulement $E(M_{n+1})=E(M_n)$.`, R`Oublier l'intégrabilité ou l'adaptation.`, R`Changer de filtration en cours de preuve.`] },
    { id: "M2", ch: "M", titre: "Temps d'arrêt et tribu $\\mathcal F_T$", poids: 2, deps: ["M1"], ref: "§4.4, Lemme 4.6.1", preuve: false,
      fiche: R`**Définition.** $T$ à valeurs dans $\mathbb N\cup\{\infty\}$ est un temps d'arrêt si $\{T\le n\}\in\mathcal F_n$ (ou $\{T=n\}\in\mathcal F_n$) pour tout $n$ : on sait **au temps $n$** si on s'est arrêté.
**Oui :** premier temps d'atteinte $T_A=\inf\{n:X_n\in A\}$, minimum, maximum et somme de temps d'arrêt, constantes, $T+1$.
**Non, en général :** dernier passage, temps du maximum sur un horizon, $T-1$, tout ce qui regarde le futur.
**Tribu d'arrêt.** $\mathcal F_T=\{A\in\mathcal F_\infty:\ A\cap\{T\le n\}\in\mathcal F_n\ \forall n\}$, avec $\mathcal F_\infty=\sigma(\cup_n\mathcal F_n)$ : l'information disponible au temps $T$.`,
      enonce: R`Définition §4.4 ; propriétés des temps d'arrêt et tribu d'arrêt (Lemme 4.6.1).`,
      erreurs: [R`Dernier passage pris pour un temps d'arrêt.`, R`Temps qui regarde le futur.`] },
    { id: "M3", ch: "M", titre: "Théorème d'arrêt de Doob et ruine du joueur", poids: 4, deps: ["M1", "M2", "F3"], ref: "Th. 4.4.1, 4.4.7, 4.6.2", preuve: true,
      fiche: R`**L'idée.** Une martingale arrêtée à un temps d'arrêt reste une martingale. On aimerait écrire $E(M_T)=E(M_0)$, mais c'est **faux en général** : il faut l'une de trois hypothèses.
**Méthode sûre en trois temps** (c'est ce que les correcteurs attendent) :
1. $T\wedge n$ est borné, donc $E(M_{T\wedge n})=E(M_0)$ ;
2. $M_{T\wedge n}\to M_T$ p.s. (si $T<\infty$ p.s.) ;
3. passer à la limite dans l'espérance par convergence **dominée** (souvent $|M_{T\wedge n}|\le C$) ou monotone.
**Application type.** Marche simple issue de 0, $a<0<b$, $T=T_a\wedge T_b$ : $(S_{T\wedge n})$ est bornée par $\max(|a|,b)$, donc $E(S_T)=0$, soit $P(S_T=b)=\frac{-a}{b-a}$. Avec $S_n^2-n$ : $E(T)=-ab$.
**Le contre-exemple à connaître.** $T_1=\inf\{n:S_n=1\}$ est fini p.s. mais $E(S_{T_1})=1\ne0$.`,
      enonce: R`(Th. 4.4.1) Soit $(M_n)$ une martingale et $T$ un temps d'arrêt. Alors : (i) le processus arrêté $M^T=(M_{n\wedge T})$ est une martingale, en particulier $M_{n\wedge T}\in L^1$ et $E(M_{n\wedge T})=E(M_0)$ pour tout $n$. (ii) Si $T$ vérifie l'une des trois conditions suivantes : (a) $T$ est borné (p.s. par une constante) ; (b) $T$ est fini (p.s.) et $(M_{n\wedge T})$ est u.i. (par exemple dominée par une v.a. intégrable) ; (c) $T$ est intégrable et $M$ est à oscillations bornées : $\sup_{n\ge1}E(|M_n-M_{n-1}|\mid\mathcal F_{n-1})\le C$ p.s. ; alors $M_T\in L^1$ et $E(M_T)=E(M_0)$. De même pour sur/sous-martingales avec $\le$ et $\ge$.`,
      erreurs: [R`Appliquer le théorème à $T_b$ pour la marche simple (pas u.i.).`, R`Utiliser (c) avec $T$ non intégrable.`, R`Sauter le passage par $n\wedge T$ et la limite.`] },
    { id: "M4", ch: "M", titre: "Crochet, décomposition de Doob, formules de Wald", poids: 3, deps: ["M3"], ref: "§4.7, Th. 4.8.2", preuve: true,
      fiche: R`**Décomposition de Doob.** Tout processus adapté intégrable s'écrit $X_n=X_0+M_n+A_n$ avec $M$ martingale nulle en 0 et $A$ **prévisible** ($A_n$ est $\mathcal F_{n-1}$-mesurable), $A_n=\sum_{k\le n}E(X_k-X_{k-1}\mid\mathcal F_{k-1})$.
**Crochet.** Pour $M$ de carré intégrable, $\langle M\rangle_n=\sum_{k\le n}E((\Delta M_k)^2\mid\mathcal F_{k-1})$ est le processus croissant prévisible tel que $M^2-\langle M\rangle$ soit une martingale. Exemple : marche recentrée, $\langle M\rangle_n=n\sigma^2$.
**Wald (Th. 4.8.2).** Si $T$ est fini p.s. et $\langle M\rangle_T\in L^1$, alors $E(M_T)=E(M_0)$ et $E(M_T^2)=E(M_0^2)+E(\langle M\rangle_T)$.`,
      enonce: R`(Th. 4.8.2) Si $M$ est une martingale de carré intégrable et $T$ un temps d'arrêt fini p.s. tel que $\langle M\rangle_T\in L^1$, alors $M_T\in L^2$, $E(M_T)=E(M_0)$, $E(M_T^2)=E(M_0^2)+E(\langle M\rangle_T)$, d'où $\mathrm{Var}(M_T)=\mathrm{Var}(M_0)+E(\langle M\rangle_T)$.`,
      erreurs: [R`Confondre $\langle M\rangle$ (prévisible) et $\sum(\Delta M_k)^2$.`, R`Croire que $M_T\in L^2$ entraîne $\langle M\rangle_T\in L^1$.`] },
    { id: "M5", ch: "M", titre: "Inégalités maximales de Doob", poids: 3, deps: ["M1"], ref: "Th. 4.7.2", preuve: true,
      fiche: R`**L'idée.** Le maximum d'une sous-martingale positive jusqu'au temps $n$ se contrôle par sa **valeur finale**.
- $P(\max_{k\le n}X_k\ge r)\le\frac{E(X_n\mathbf 1_{\{\max_{k\le n}X_k\ge r\}})}{r}\le\frac{E(X_n)}r$ ;
- pour $p>1$ : $E(\max_{k\le n}X_k^p)\le(\frac p{p-1})^pE(X_n^p)$.
**Pour une martingale quelconque**, on applique à $|M_n|$ (sous-martingale positive par Jensen).
**Pas de version $p=1$** : il faut une condition $L\log L$ (partiels 2025 et 2026).`,
      enonce: R`(Th. 4.7.2) Soit $(X_n)$ une sous-martingale positive. (i) Pour tout $n$ et $r>0$, $P(\max_{0\le k\le n}X_k\ge r)\le E(X_n\mathbf 1_{\{\max X_k\ge r\}})/r\le E(X_n)/r$. (ii) Pour tout $n$ et $p>1$, $E(\max_{0\le k\le n}X_k^p)\le(\frac p{p-1})^pE(X_n^p)$.`,
      erreurs: [R`Appliquer à une martingale de signe quelconque sans passer à $|M_n|$.`, R`Chercher une version $L^1$.`] },
    { id: "M6", ch: "M", titre: "Convergence des martingales", poids: 5, deps: ["M1", "F3", "M5"], ref: "Th. 4.8.1, 4.8.3, 4.8.4, 4.8.8, 4.10.1", preuve: true,
      fiche: R`**Les cinq théorèmes** (savoir lequel appliquer, c'est la moitié des points) :
- surmartingale **positive** ⇒ converge p.s. vers $X_\infty\in L^1$ ;
- sous-martingale **bornée dans $L^1$** ⇒ converge p.s. ;
- martingale **bornée dans $L^2$** ⇒ converge p.s. **et dans $L^2$** ;
- bornée dans $L^p$, $p>1$ ⇒ p.s. et dans $L^p$ ;
- **u.i.** ⇔ fermée ($M_n=E(X\mid\mathcal F_n)$) ⇔ converge p.s. et dans $L^1$.
**Piège n°1.** Une martingale positive converge p.s., mais **pas forcément dans $L^1$** : Galton-Watson critique de loi de reproduction $\ne\delta_1$ ($Z_n\to0$ p.s. alors que $E(Z_n)=1$). On ne peut alors **pas** écrire $E(M_\infty)=E(M_0)$.
**Astuce d'examen.** Une suite d'entiers qui converge est stationnaire à partir d'un certain rang.`,
      enonce: R`(Th. 4.8.3) Surmartingale positive : il existe $X_\infty\ge0$, $X_\infty\in L^1$, avec $X_n\to X_\infty$ p.s. ; il y a de plus convergence dans $L^1$ ssi $(X_n)$ est u.i. (Th. 4.8.4) Sous-martingale bornée dans $L^1$ : il existe $X_\infty\in L^1$ avec $X_n\to X_\infty$ p.s. ; convergence $L^1$ ssi u.i. (Th. 4.8.1) Martingale bornée dans $L^2$ : convergence p.s. et dans $L^2$.`,
      erreurs: [R`« Martingale positive donc convergence $L^1$ ».`, R`Identifier la limite par $E(M_\infty)=E(M_0)$ sans u.i.`] },
    { id: "M7", ch: "M", titre: "Martingales u.i. et arrêt à un temps quelconque", poids: 2, deps: ["M6", "M2"], ref: "Th. 4.10.1, 4.10.2", preuve: true,
      fiche: R`Si $M$ est **u.i.**, elle converge p.s. et dans $L^1$ vers $M_\infty$, et $M_n=E(M_\infty\mid\mathcal F_n)$. Alors, pour **tout** temps d'arrêt $T$, même infini avec probabilité positive (on pose $M_T=M_\infty$ sur $\{T=\infty\}$) : $M_T=E(M_\infty\mid\mathcal F_T)$, et donc $E(M_T)=E(M_0)$.`,
      enonce: R`(Th. 4.10.2) Si $(M_n)$ est une martingale u.i. alors pour tout temps d'arrêt $T$ quelconque, fini ou pas, $M_T=E(M_\infty\mid\mathcal F_T)$, en particulier $E(M_T)=E(M_n)$ pour tout $n\in\mathbb N\cup\{\infty\}$.`,
      erreurs: [R`Utiliser $E(M_T)=E(M_0)$ pour $T$ non borné sans u.i.`] },
    { id: "M8", ch: "M", titre: "Arrêt optimal et enveloppe de Snell", poids: 1, deps: ["M3"], ref: "§4.5, Th. 4.5.3", preuve: false,
      fiche: R`Horizon fini $N$, gain $X_n$ si on s'arrête au temps $n$. L'enveloppe de Snell se calcule **à rebours** : $U_N=X_N$, puis $U_n=\max\big(X_n,E(U_{n+1}\mid\mathcal F_n)\big)$. On s'arrête au premier $n$ où $U_n=X_n$ (gain immédiat au moins égal à la valeur de continuation). $U$ est une surmartingale ; arrêtée en $T^*$, c'est une martingale. Exemple : problème du recrutement, succès optimal $\approx1/e$ en rejetant les $N/e$ premiers candidats. **Jamais tombé aux annales.**`,
      enonce: R`(Th. 4.5.3) Problème du recrutement, $N\ge3$ : il existe un entier déterministe $m\in\{2,\dots,N\}$ tel que $T^*=N\wedge\inf\{m\le n\le N:R_n=1\}$ soit optimal ; sa probabilité de succès vaut $g_N(m)=\frac{m-1}N\sum_{n=m}^N\frac1{n-1}$. De plus $g_N(\lfloor xN\rfloor)\to-x\log x$ : la probabilité de succès maximale tend vers $1/e$, atteinte pour $m\approx N/e$.`,
      erreurs: [R`Récurrence faite dans le mauvais sens (vers l'avant).`] },
    { id: "M9", ch: "M", titre: "LGN et TLC pour les martingales", poids: 2, deps: ["M4", "M6"], ref: "§4.11-4.12", preuve: true,
      fiche: R`**LGN** (partiel 2024) : si $M$ est de carré intégrable, $\frac{M_n}{\langle M\rangle_n}\to0$ p.s. sur $\{\langle M\rangle_\infty=\infty\}$. Preuve : $U_n=\sum_k\frac{\Delta M_k}{1+\langle M\rangle_k}$ est bornée dans $L^2$, donc converge, puis lemme de Kronecker.
**TLC** (Th. 4.12.1) : si $0<\sigma_n\to\infty$ est déterministe, $\langle M\rangle_n/\sigma_n^2\to1$ **en probabilité** et la condition de Lindeberg est vérifiée, alors $M_n/\sigma_n\to\mathcal N(0,1)$ en loi. La bonne normalisation est donnée par le **crochet**, pas par $n$.
**Variante du partiel 2026 (Ex. 5)** : si $\langle M\rangle_n/a_n^2\to V$ en probabilité, avec $V$ positive, finie et **$\mathcal F_0$-mesurable**, et si la condition de Lindeberg est vérifiée, alors $M_n/a_n\to\sqrt VZ$ en loi, avec $Z\sim\mathcal N(0,1)$ indépendante de $V$.`,
      enonce: R`(Th. 4.12.1) Soit $(M_n)$ une martingale de carré intégrable et $0<\sigma_n\to+\infty$ une suite déterministe telle que : (i) $\langle M\rangle_n/\sigma_n^2\to1$ en probabilité ; (ii) condition de Lindeberg. Alors $M_n/\sigma_n\to\mathcal N(0,1)$ en loi.`, erreurs: [R`Normaliser par $n$ au lieu de $\langle M\rangle_n$.`, R`Oublier la condition de Lindeberg.`] },
    { id: "M10", ch: "M", titre: "Modèles-types : Galton-Watson et urne de Pólya", poids: 3, deps: ["M1", "M6"], ref: "§2.11, §5.14.5, TD 5-7", preuve: false,
      fiche: R`**Galton-Watson.** $Z_{n+1}=\sum_{k=1}^{Z_n}\xi_{n+1,k}$, $\xi$ i.i.d. de moyenne $m$. Alors $E(Z_n)=m^n$, $Z_n/m^n$ est une martingale positive (donc converge p.s.). Probabilité d'extinction $q$ = plus petite racine dans $[0,1]$ de $g(s)=s$ ($g$ fonction génératrice) : $q=1$ si $m\le1$ (sauf cas trivial $\xi\equiv1$), $q<1$ si $m>1$. Cas critique $m=1$ : extinction p.s. alors que $E(Z_n)=1$.
**Urne de Pólya.** Une boule de chaque couleur ; on tire, on remet avec une boule de même couleur. La proportion $M_n=\frac{1+S_n}{n+2}$ est une martingale à valeurs dans $[0,1]$ : elle converge p.s. et dans $L^p$ ; $M_n$ est uniforme sur $\{\frac{1+k}{n+2}\}$, donc la limite est uniforme sur $[0,1]$. Le hasard du début se fige !`,
      enonce: R`Processus de Galton-Watson (§2.11, §5.14.5) ; urne de Pólya (TD 7, examen 2025).`, erreurs: [R`Prendre $q=1$ quand $m>1$.`, R`Croire que la limite de Pólya vaut $\frac12$.`] },
  );

  C.items.push(
    // ---------------------------------------------------------------- M1
    { id: "M1-c1", comp: "M1", type: "cex", niveau: 1,
      enonce: R`Un processus adapté, intégrable, vérifie $E(X_{n+1})=E(X_n)$ pour tout $n$. Quel exemple montre que ce n'est pas forcément une martingale ?`,
      choix: [
        { t: R`$X_n=\varepsilon_n$ avec $(\varepsilon_n)$ i.i.d. centrées non nulles`, ok: true, fb: R`Moyenne constante (nulle), mais $E(X_{n+1}\mid\mathcal F_n)=E(\varepsilon_{n+1})=0\ne\varepsilon_n$.` },
        { t: R`$X_n=\varepsilon_1+\dots+\varepsilon_n$`, fb: R`C'est une martingale (marche aléatoire centrée).` },
        { t: R`$X_n=c$ constante`, fb: R`Une constante est une martingale.` },
        { t: R`$X_n=E(Y\mid\mathcal F_n)$`, fb: R`C'est une martingale (fermée).` },
      ] },
    { id: "M1-q1", comp: "M1", type: "qcm", niveau: 1,
      enonce: R`$(S_n)$ marche aléatoire simple symétrique. Lequel de ces processus n'est **pas** une martingale ?`,
      choix: [
        { t: R`$S_n^2$`, ok: true, fb: R`$E(S_{n+1}^2\mid\mathcal F_n)=S_n^2+1$ : c'est une sous-martingale. Il faut retirer $n$.` },
        { t: R`$S_n^2-n$`, fb: R`C'est une martingale : $E(S_{n+1}^2-(n+1)\mid\mathcal F_n)=S_n^2+1-n-1$.` },
        { t: R`$S_n^3-3nS_n$`, fb: R`C'est une martingale (TD 4) : le calcul donne $S_n^3+3S_n-3(n+1)S_n$.` },
        { t: R`$\exp(\alpha S_n-n\log\cosh\alpha)$`, fb: R`Martingale exponentielle : $E(e^{\alpha X_{n+1}})=\cosh\alpha$.` },
      ] },
    { id: "M1-q2", comp: "M1", type: "qcm", niveau: 1,
      enonce: R`$M$ est une martingale et $\varphi$ est convexe avec $\varphi(M_n)\in L^1$ pour tout $n$. Alors $\varphi(M_n)$ est :`,
      choix: [
        { t: R`une sous-martingale`, ok: true, fb: R`Jensen conditionnel : $E(\varphi(M_{n+1})\mid\mathcal F_n)\ge\varphi(E(M_{n+1}\mid\mathcal F_n))=\varphi(M_n)$.` },
        { t: R`une martingale`, fb: R`Seulement si $\varphi$ est affine.` },
        { t: R`une surmartingale`, fb: R`C'est le cas pour $\varphi$ concave.` },
        { t: R`rien de particulier`, fb: R`Jensen conditionnel donne toujours l'inégalité.` },
      ] },
    { id: "M1-e1", comp: "M1", type: "err", niveau: 2,
      enonce: R`Galton-Watson : $Z_{n+1}=\sum_{k=1}^{Z_n}\xi_{n+1,k}$, $\xi$ i.i.d. de moyenne $m>0$, indépendantes du passé. Une copie montre que $Z_n/m^n$ est une martingale :`,
      lignes: [
        R`$Z_n$ est $\mathcal F_n$-mesurable et $E(Z_n)=m^n<\infty$.`,
        R`$E(Z_{n+1}\mid\mathcal F_n)=E\big(\sum_{k=1}^{Z_n}\xi_{n+1,k}\mid\mathcal F_n\big)$.`,
        R`$=E(Z_n)\,m$, car chaque $\xi_{n+1,k}$ a pour moyenne $m$.`,
        R`Donc $E(Z_{n+1}/m^{n+1}\mid\mathcal F_n)=Z_n/m^n$.`,
      ], fausse: 2,
      explication: R`On a remplacé $Z_n$ par son espérance. $Z_n$ est **connu** au temps $n$ et les $\xi_{n+1,k}$ sont indépendants de $\mathcal F_n$ : par le lemme de gel, $E(Z_{n+1}\mid\mathcal F_n)=Z_n\,m$ (une variable aléatoire). Avec la ligne fautive, la conclusion de la dernière ligne ne suit même pas.` },
    { id: "M1-t1", comp: "M1", type: "trou", niveau: 2,
      enonce: R`(Examen 2025, urne de Pólya) $A_n=1+S_n(\alpha)$ boules $\alpha$ parmi $n+2$ ; au temps $n+1$, on tire $\alpha$ si $U_{n+1}\le\frac{A_n}{n+2}$, avec $U_{n+1}$ uniforme indépendante de $\mathcal F_n$. Montrer que $M_n=\frac{A_n}{n+2}$ est une martingale.`,
      avant: [R`$E(A_{n+1}\mid\mathcal F_n)=A_n+E(\mathbf 1_{\{X_{n+1}=\alpha\}}\mid\mathcal F_n)$.`],
      apres: [R`Donc $E(A_{n+1}\mid\mathcal F_n)=A_n\frac{n+3}{n+2}$, et $E(M_{n+1}\mid\mathcal F_n)=\frac{A_n}{n+2}=M_n$.`],
      choix: [
        { t: R`$E(\mathbf 1_{\{U_{n+1}\le A_n/(n+2)\}}\mid\mathcal F_n)=\frac{A_n}{n+2}$, par gel : $A_n$ est $\mathcal F_n$-mesurable et $U_{n+1}$ indépendante.`, ok: true, fb: R`Exactement le corrigé.` },
        { t: R`$P(X_{n+1}=\alpha)=\frac12$ par symétrie.`, fb: R`Ce serait le cas sans renforcement ; ici la probabilité dépend de l'urne au temps $n$.` },
        { t: R`$E(\mathbf 1_{\{X_{n+1}=\alpha\}}\mid\mathcal F_n)=\frac{A_n}{n+1}$.`, fb: R`L'urne contient $n+2$ boules au temps $n$ (on part de 2).` },
        { t: R`$E(\mathbf 1_{\{X_{n+1}=\alpha\}}\mid\mathcal F_n)=E\big(\frac{A_n}{n+2}\big)$.`, fb: R`Il faut une variable aléatoire $\mathcal F_n$-mesurable, pas son espérance.` },
      ] },
    // ---------------------------------------------------------------- M2
    { id: "M2-q1", comp: "M2", type: "qcm", niveau: 1,
      enonce: R`$S$ et $T$ sont des temps d'arrêt. Lequel n'est **pas** forcément un temps d'arrêt ?`,
      choix: [
        { t: R`$T-1$`, ok: true, fb: R`$\{T-1=n\}=\{T=n+1\}$ dépend de l'information au temps $n+1$.` },
        { t: R`$S\wedge T$`, fb: R`$\{S\wedge T\le n\}=\{S\le n\}\cup\{T\le n\}\in\mathcal F_n$.` },
        { t: R`$S+T$`, fb: R`$\{S+T=n\}=\bigcup_{k\le n}\{S=k\}\cap\{T=n-k\}\in\mathcal F_n$.` },
        { t: R`$T+1$`, fb: R`$\{T+1\le n\}=\{T\le n-1\}\in\mathcal F_{n-1}\subset\mathcal F_n$.` },
      ] },
    { id: "M2-q2", comp: "M2", type: "qcm", niveau: 2,
      enonce: R`$T$ est un temps d'arrêt. Un événement $A$ appartient à $\mathcal F_T$ si et seulement si :`,
      choix: [
        { t: R`$A\in\mathcal F_\infty$ et $A\cap\{T\le n\}\in\mathcal F_n$ pour tout $n$`, ok: true, fb: R`Définition du Lemme 4.6.1 (avec $\{T\le n\}$ ou, de façon équivalente, $\{T=n\}$), où $\mathcal F_\infty=\sigma(\cup_n\mathcal F_n)$.` },
        { t: R`$A\in\mathcal F_n$ pour tout $n$`, fb: R`Ce serait $A\in\mathcal F_0$ : beaucoup trop restrictif.` },
        { t: R`$A\in\mathcal F_T$ si $A\subset\{T<\infty\}$`, fb: R`Sans rapport.` },
        { t: R`$A\cap\{T=n\}\in\mathcal F_{n+1}$ pour tout $n$`, fb: R`Il faut $\mathcal F_n$, pas $\mathcal F_{n+1}$.` },
      ] },
    // ---------------------------------------------------------------- M3
    { id: "M3-h1", comp: "M3", type: "hyp", niveau: 1,
      enonce: R`Marche simple $(S_n)$ issue de 0 et $T=\inf\{n:S_n=1\}$. On sait que $T<\infty$ p.s., et pourtant $E(S_T)=1\ne0=E(S_0)$. Pourquoi le théorème d'arrêt ne s'applique-t-il pas ?`,
      choix: [
        { t: R`Aucune des conditions (a), (b), (c) : $T$ n'est pas borné, $(S_{n\wedge T})$ n'est pas u.i., $E(T)=\infty$.`, ok: true, fb: R`C'est la leçon du partiel 2024-2025, Ex. 1 Q3 : si $(S_{n\wedge T})$ était u.i. ou $T$ intégrable, le théorème donnerait $1=0$. Donc ni l'un ni l'autre.` },
        { t: R`$(S_n)$ n'est pas une martingale.`, fb: R`Si, c'en est une.` },
        { t: R`$T$ n'est pas un temps d'arrêt.`, fb: R`Un premier temps d'atteinte est un temps d'arrêt.` },
        { t: R`$T$ n'est pas fini presque sûrement.`, fb: R`La marche simple sur $\mathbb Z$ est récurrente : $T<\infty$ p.s. « Fini p.s. » ne suffit pas.` },
      ] },
    { id: "M3-h2", comp: "M3", type: "hyp", niveau: 2,
      enonce: R`$M$ martingale, $T$ temps d'arrêt fini p.s. Que suffit-il d'ajouter pour avoir $E(M_T)=E(M_0)$ ?`,
      choix: [
        { t: R`$(M_{n\wedge T})_n$ uniformément intégrable`, ok: true, fb: R`Condition (b) du Th. 4.4.1 : on passe à la limite dans $E(M_{n\wedge T})=E(M_0)$ grâce à la convergence $L^1$.` },
        { t: R`$(M_{n\wedge T})_n$ bornée dans $L^1$`, fb: R`Insuffisant : la marche arrêtée en $T_1$ vérifie $S_{n\wedge T}\le1$ et $E(S_{n\wedge T})=0$, donc $E|S_{n\wedge T}|\le2$, et pourtant $E(S_{T})=1$.` },
        { t: R`$T$ intégrable, sans autre condition`, fb: R`La condition (c) demande **aussi** des oscillations bornées.` },
        { t: R`$M$ positive`, fb: R`Contre-exemple : la martingale $2^n\mathbf 1_{\{\text{n premiers piles}\}}$ arrêtée au premier face vaut 0 en $T$, alors que $E(M_0)=1$.` },
      ] },
    { id: "M3-o1", comp: "M3", type: "ordre", niveau: 1,
      enonce: R`Marche simple symétrique issue de 0, $a<0<b$ entiers, $T=T_a\wedge T_b$. Remettre dans l'ordre la preuve de $P(S_T=b)=\frac{-a}{b-a}$.`,
      etapes: [
        R`$(S_n)$ est une martingale, $T$ un temps d'arrêt (premier temps de sortie), et $T<\infty$ p.s. : $b-a$ pas $+1$ consécutifs font sortir, donc $P(T>k(b-a))\le(1-2^{-(b-a)})^k$.`,
        R`$T\wedge n$ est borné, donc $E(S_{T\wedge n})=E(S_0)=0$ pour tout $n$.`,
        R`$|S_{T\wedge n}|\le\max(-a,b)$ et $S_{T\wedge n}\to S_T$ p.s. : convergence dominée, $E(S_T)=0$.`,
        R`$S_T\in\{a,b\}$, donc $aP(S_T=a)+bP(S_T=b)=0$ avec $P(S_T=a)+P(S_T=b)=1$.`,
        R`D'où $P(S_T=b)=\frac{-a}{b-a}$.`,
      ],
      explication: R`Le point décisif est la domination de la 3e étape : c'est elle qui manque quand il n'y a pas de borne en $a$.` },
    { id: "M3-e1", comp: "M3", type: "err", niveau: 2,
      enonce: R`Une copie « démontre » que $E(S_{T_b})=0$ pour la marche simple issue de 0 et $b>0$ :`,
      lignes: [
        R`$(S_n)$ est une martingale et $T_b$ est un temps d'arrêt, fini p.s. par récurrence de la marche.`,
        R`Pour tout $n$, $T_b\wedge n$ est borné, donc $E(S_{T_b\wedge n})=0$.`,
        R`$S_{T_b\wedge n}\to S_{T_b}$ p.s. quand $n\to\infty$.`,
        R`Par convergence dominée, $E(S_{T_b})=\lim_nE(S_{T_b\wedge n})=0$.`,
      ], fausse: 3,
      explication: R`Il n'y a **aucune** domination : $S_{T_b\wedge n}\le b$ mais rien ne la minore. En fait $S_{T_b}=b$, donc $E(S_{T_b})=b\ne0$ : la suite $(S_{T_b\wedge n})$ n'est pas u.i. Écrire « par convergence dominée » sans exhiber le dominant est l'erreur la plus fréquente sur ce théorème.` },
    { id: "M3-t1", comp: "M3", type: "trou", niveau: 2,
      enonce: R`Même cadre, $a<0<b$, $T=T_a\wedge T_b$. Calcul de $E(T)$ avec la martingale $S_n^2-n$.`,
      avant: [R`Arrêt au temps borné $T\wedge n$ : $E(S_{T\wedge n}^2)=E(T\wedge n)$.`],
      apres: [R`Donc $E(T)=E(S_T^2)=a^2P(S_T=a)+b^2P(S_T=b)=-ab$.`],
      choix: [
        { t: R`Quand $n\to\infty$ : convergence monotone pour $T\wedge n\uparrow T$, convergence dominée pour $S_{T\wedge n}^2\le\max(a^2,b^2)$.`, ok: true, fb: R`Deux théorèmes de convergence, un pour chaque membre : c'est ce que les correcteurs attendent.` },
        { t: R`Comme $T<\infty$ p.s., on peut remplacer $n$ par $T$ directement.`, fb: R`C'est précisément ce qu'il faut justifier ; « $T$ fini » ne suffit pas (voir $T_b$).` },
        { t: R`Par le lemme de Fatou, on obtient l'égalité à la limite.`, fb: R`Fatou ne donne qu'une inégalité.` },
        { t: R`Par l'inégalité maximale de Doob.`, fb: R`Elle contrôle un maximum, elle ne permet pas ce passage à la limite.` },
      ] },
    { id: "M3-o2", comp: "M3", type: "outil", niveau: 2,
      enonce: R`(Partiel 2026, Ex. 2) $(Z_n)$ Galton-Watson critique issu de 1, martingale positive ; $T_a=\inf\{n:Z_n\ge a\}$. Montrer que $P(\sup_nZ_n\ge a)\le1/a$. Quel argument ?`,
      choix: [
        { t: R`Arrêt au temps borné $T_a\wedge n$ : $1=E(Z_{T_a\wedge n})\ge aP(T_a\le n)$, puis $n\to\infty$.`, ok: true, fb: R`Le corrigé exactement : $Z_{T_a\wedge n}\ge a\mathbf 1_{\{T_a\le n\}}$ car $Z\ge0$, puis continuité croissante. (L'inégalité maximale de Doob donne aussi le résultat.)` },
        { t: R`Arrêt directement en $T_a$ : $E(Z_{T_a})=1$.`, fb: R`$T_a$ est infini avec probabilité au moins $1-1/a>0$ : on ne peut pas arrêter en $T_a$ sans précaution ; il faut passer par $T_a\wedge n$.` },
        { t: R`La martingale converge dans $L^1$, donc $E(\sup Z_n)<\infty$.`, fb: R`Faux : elle tend vers 0 p.s. avec $E(Z_n)=1$, elle ne converge pas dans $L^1$.` },
        { t: R`Le TLC pour $Z_n$.`, fb: R`Hors sujet : $Z_n$ n'est pas une somme de variables i.i.d.` },
      ] },
    // ---------------------------------------------------------------- M4
    { id: "M4-q1", comp: "M4", type: "qcm", niveau: 1,
      enonce: R`$M$ martingale de carré intégrable, $\langle M\rangle$ son crochet. Lequel est une martingale ?`,
      choix: [
        { t: R`$M_n^2-\langle M\rangle_n$`, ok: true, fb: R`C'est la propriété qui définit le crochet.` },
        { t: R`$\langle M\rangle_n$`, fb: R`Croissant et prévisible : c'est une sous-martingale (constante seulement si $M$ l'est).` },
        { t: R`$M_n^2$`, fb: R`Sous-martingale (carré d'une martingale), on retire justement $\langle M\rangle$.` },
        { t: R`$M_n-\langle M\rangle_n$`, fb: R`Aucune raison : $\langle M\rangle$ est homogène à $M^2$.` },
      ] },
    { id: "M4-c1", comp: "M4", type: "cex", niveau: 2,
      enonce: R`(Partiel 2025, Ex. 3.5) Exemple où $M_T\in L^2$ mais $\langle M\rangle_T\notin L^1$ :`,
      choix: [
        { t: R`Marche simple, $T$ = premier retour en 0 (ou $T_1$)`, ok: true, fb: R`$M_T$ est constant ($0$ ou $1$), donc dans $L^2$ ; $\langle M\rangle_T=T$ et $E(T)=\infty$.` },
        { t: R`Marche simple, $T=10$`, fb: R`$\langle M\rangle_T=10$ est intégrable.` },
        { t: R`Marche simple, $T$ = sortie de $]-3,3[$`, fb: R`$E(T)=9<\infty$.` },
        { t: R`$M$ constante`, fb: R`Alors $\langle M\rangle=0$.` },
      ] },
    { id: "M4-h1", comp: "M4", type: "hyp", niveau: 2,
      enonce: R`Formule de Wald $E(M_T^2)=E(M_0^2)+E(\langle M\rangle_T)$ pour $M$ de carré intégrable. Hypothèses du poly (Th. 4.8.2) sur $T$ ?`,
      choix: [
        { t: R`$T$ fini p.s. et $\langle M\rangle_T\in L^1$`, ok: true, fb: R`C'est exactement l'énoncé : alors $M^T$ est de Cauchy dans $L^2$.` },
        { t: R`$T$ fini p.s. et $M_T\in L^2$`, fb: R`Insuffisant : voir la marche arrêtée au premier retour en 0.` },
        { t: R`$T$ intégrable`, fb: R`Ce n'est pas l'hypothèse ; pour la marche simple elle y équivaut ($\langle M\rangle_T=T$), mais pas en général.` },
        { t: R`$M$ bornée dans $L^2$`, fb: R`Ce n'est pas l'hypothèse du théorème.` },
      ] },
    // ---------------------------------------------------------------- M5
    { id: "M5-h1", comp: "M5", type: "hyp", niveau: 1,
      enonce: R`L'inégalité $P(\max_{k\le n}X_k\ge r)\le E(X_n)/r$ (Doob) s'applique à :`,
      choix: [
        { t: R`une sous-martingale positive`, ok: true, fb: R`Hypothèse du Th. 4.7.2. Pour une martingale $M$, on l'applique à $|M|$ ou à $M^2$.` },
        { t: R`toute martingale`, fb: R`Pas directement : $E(M_n)$ peut être nul ou négatif. Passer par $|M_n|$.` },
        { t: R`une surmartingale positive`, fb: R`L'inégalité porte sur une sous-martingale (qui « croît en moyenne » jusqu'à $X_n$).` },
        { t: R`tout processus adapté positif`, fb: R`Il faut la propriété de sous-martingale pour comparer $X_k$ et $X_n$.` },
      ] },
    { id: "M5-q1", comp: "M5", type: "qcm", niveau: 1,
      enonce: R`Sous-martingale positive, $p>1$ : $E(\max_{k\le n}X_k^p)\le C\,E(X_n^p)$ avec $C=$`,
      choix: [
        { t: R`$\left(\frac p{p-1}\right)^p$`, ok: true, fb: R`Forme du Th. 4.7.2 (sur les moments).` },
        { t: R`$\frac p{p-1}$`, fb: R`C'est la constante pour les **normes** $\|\cdot\|_p$ ; pour les moments il faut l'élever à la puissance $p$.` },
        { t: R`$p^p$`, fb: R`Ce n'est pas la constante de Doob, qui est $(\frac p{p-1})^p$ et optimale : $p^p$ est plus grand si $p>2$ (inégalité vraie mais non optimale) et plus petit si $1<p<2$ (l'inégalité serait alors fausse).` },
        { t: R`$1$`, fb: R`Le maximum peut être bien plus grand que la valeur finale : une constante 1 dirait $E(\max X_k^p)\le E(X_n^p)$, faux dès que la trajectoire redescend.` },
      ] },
    { id: "M5-c1", comp: "M5", type: "cex", niveau: 2,
      enonce: R`Pourquoi n'y a-t-il pas d'inégalité $E(\max_{k\le n}M_k)\le C\,E(M_n)$ uniforme en $n$ pour les martingales positives ? Quel exemple ?`,
      choix: [
        { t: R`$M_n=2^n\mathbf 1_{\{\varepsilon_1=\dots=\varepsilon_n=1\}}$ (pile ou face) : $E(M_n)=1$ mais $E(\sup_nM_n)=\infty$`, ok: true, fb: R`$\sup M_n=2^{G-1}$ où $G$ est le premier face, et $E(2^{G-1})=\sum_k2^{k-1}2^{-k}=\infty$. Il faut une condition $L\log L$.` },
        { t: R`la marche simple`, fb: R`Elle n'est pas positive.` },
        { t: R`une martingale bornée`, fb: R`Là, le maximum est borné aussi.` },
        { t: R`l'urne de Pólya`, fb: R`Bornée par 1 : aucun problème.` },
      ] },
    // ---------------------------------------------------------------- M6
    { id: "M6-c1", comp: "M6", type: "cex", niveau: 1,
      enonce: R`Quelle martingale positive converge p.s. mais **pas** dans $L^1$ ?`,
      choix: [
        { t: R`$M_n=2^n\mathbf 1_{\{\text{les }n\text{ premiers lancers sont pile}\}}$`, ok: true, fb: R`$M_n\to0$ p.s. (un face finit par sortir) mais $E(M_n)=1$ : pas de convergence $L^1$, la suite n'est pas u.i. Même phénomène pour Galton-Watson critique.` },
        { t: R`la proportion de l'urne de Pólya`, fb: R`Bornée, donc u.i. : convergence $L^1$.` },
        { t: R`une martingale constante`, fb: R`Converge dans $L^1$.` },
        { t: R`$E(X\mid\mathcal F_n)$ avec $X\in L^1$`, fb: R`Martingale fermée, donc u.i. : convergence $L^1$.` },
      ] },
    { id: "M6-h1", comp: "M6", type: "hyp", niveau: 1,
      enonce: R`$M$ martingale avec $\sup_nE(M_n^2)<\infty$. Que dit le cours ?`,
      choix: [
        { t: R`$M_n$ converge p.s. et dans $L^2$`, ok: true, fb: R`Th. 4.8.1 ; et donc aussi dans $L^1$, d'où $E(M_\infty)=E(M_0)$.` },
        { t: R`$M_n$ converge p.s. seulement`, fb: R`Le cours donne mieux : la convergence $L^2$.` },
        { t: R`$M_n$ converge en loi seulement`, fb: R`Beaucoup plus faible que ce qui est vrai.` },
        { t: R`rien sans positivité`, fb: R`La bornitude $L^2$ suffit, sans signe.` },
      ] },
    { id: "M6-h2", comp: "M6", type: "hyp", niveau: 2,
      enonce: R`$X$ sous-martingale bornée dans $L^1$, donc $X_n\to X_\infty$ p.s. Pour avoir aussi la convergence dans $L^1$, il faut et il suffit que :`,
      choix: [
        { t: R`$(X_n)$ soit uniformément intégrable`, ok: true, fb: R`Th. 4.8.4 (ii).` },
        { t: R`$(X_n)$ soit bornée dans $L^1$`, fb: R`Déjà supposé, et insuffisant.` },
        { t: R`$X_n\ge0$`, fb: R`Contre-exemple : martingale positive $2^n\mathbf 1_{\{\text{piles}\}}$.` },
        { t: R`$X_\infty\in L^1$`, fb: R`Toujours vrai ici (Fatou), et insuffisant.` },
      ] },
    { id: "M6-o1", comp: "M6", type: "outil", niveau: 1,
      enonce: R`(Examen 2025, renforcement linéaire) $M_n=\frac{1+S_n(\alpha)}{n+2}$ est une martingale à valeurs dans $[0,1]$. Pourquoi converge-t-elle p.s. ?`,
      choix: [
        { t: R`Bornée, donc bornée dans $L^2$ : convergence p.s. et dans $L^2$ (Th. 4.8.1).`, ok: true, fb: R`Corrigé. (Martingale positive ou sous-martingale bornée dans $L^1$ conviennent aussi pour le p.s.)` },
        { t: R`Par la loi des grands nombres.`, fb: R`Les tirages ne sont pas indépendants (renforcement) : la LGN ne s'applique pas.` },
        { t: R`Par le théorème d'arrêt de Doob.`, fb: R`Il donne des égalités d'espérances, pas de convergence.` },
        { t: R`Par Borel-Cantelli.`, fb: R`Sans rapport.` },
      ] },
    { id: "M6-o2", comp: "M6", type: "outil", niveau: 2,
      enonce: R`(TD 6, Ex. 4) Galton-Watson surcritique, $m>1$, loi de reproduction de variance $\sigma^2<\infty$. Comment montrer que $W_n=Z_n/m^n$ converge p.s. **et dans $L^2$** ?`,
      choix: [
        { t: R`$W$ est une martingale ; par variance totale $E(W_{n+1}^2)=E(W_n^2)+\frac{\sigma^2}{m^{n+2}}$, donc $\sup_nE(W_n^2)<\infty$ : Th. 4.8.1.`, ok: true, fb: R`La série $\sum\sigma^2m^{-n-2}$ converge car $m>1$. On en déduit aussi $E(W_\infty)=1$.` },
        { t: R`Martingale positive : convergence p.s. et dans $L^2$.`, fb: R`La positivité donne la convergence p.s., pas la convergence $L^2$ (ni même $L^1$).` },
        { t: R`Loi des grands nombres pour $Z_n$.`, fb: R`$Z_n$ n'est pas une somme de variables i.i.d. en nombre déterministe.` },
        { t: R`Inégalité maximale de Doob seule.`, fb: R`Elle sert dans la preuve du théorème $L^2$, mais il faut d'abord la bornitude $L^2$.` },
      ] },
    { id: "M6-e1", comp: "M6", type: "err", niveau: 1,
      enonce: R`Une copie identifie l'espérance de la limite d'une martingale positive :`,
      lignes: [
        R`$(M_n)$ est une martingale positive, donc une surmartingale positive.`,
        R`Elle converge donc p.s. vers $M_\infty\in L^1$.`,
        R`Par conséquent $E(M_\infty)=\lim_nE(M_n)=E(M_0)$.`,
      ], fausse: 2,
      explication: R`Passer l'espérance à la limite exige l'**uniforme intégrabilité**. Fatou donne seulement $E(M_\infty)\le E(M_0)$. Contre-exemple : Galton-Watson critique, $Z_\infty=0$ alors que $E(Z_0)=1$.` },
    { id: "M6-t1", comp: "M6", type: "trou", niveau: 2,
      enonce: R`(Partiel 2024, Ex. 2.2b) Galton-Watson avec immigration, $m>1$, variances finies. On veut montrer que $Y_n=Z_n/m^n$ est bornée dans $L^2$.`,
      avant: [R`Par variance totale, $\mathrm{Var}(Z_{n+1})=m^2\mathrm{Var}(Z_n)+\sigma^2E(Z_n)+\sigma_+^2$, et $E(Z_n)\sim m^n(1+\frac{m_+}{m-1})$.`],
      apres: [R`Donc $E(Y_n^2)=\frac{\mathrm{Var}(Z_n)}{m^{2n}}+\frac{E(Z_n)^2}{m^{2n}}$ est bornée.`],
      choix: [
        { t: R`En divisant par $m^{2n+2}$ : $v_{n+1}=v_n+O(m^{-n})$ avec $v_n=\mathrm{Var}(Z_n)/m^{2n}$, série convergente, donc $(v_n)$ converge : $\mathrm{Var}(Z_n)=O(m^{2n})$.`, ok: true, fb: R`C'est l'étape clé : les termes $\sigma^2E(Z_n)/m^{2n+2}$ et $\sigma_+^2/m^{2n+2}$ sont sommables car $m>1$.` },
        { t: R`$\mathrm{Var}(Z_n)\le\mathrm{Var}(Z_0)=0$.`, fb: R`La variance augmente avec $n$.` },
        { t: R`$\mathrm{Var}(Z_n)=m^{2n}\mathrm{Var}(Z_0)$.`, fb: R`Oublie les termes $\sigma^2E(Z_n)+\sigma_+^2$ ajoutés à chaque génération.` },
        { t: R`$\mathrm{Var}(Z_n)=O(m^n)$ par Jensen.`, fb: R`Pas de raison : la bonne échelle est $m^{2n}$.` },
      ] },
    { id: "M6-o3", comp: "M6", type: "ordre", niveau: 2,
      enonce: R`(Partiel 2026, Ex. 2.2) Galton-Watson critique issu de 1, chaque individu a 0 ou 2 enfants avec probabilité $\frac12$. Remettre dans l'ordre la preuve de l'extinction presque sûre.`,
      etapes: [
        R`$(Z_n)$ est une martingale positive : elle converge p.s. vers une limite finie $Z_\infty$.`,
        R`Les $Z_n$ sont entiers : la suite est p.s. stationnaire à partir d'un certain rang $N$, égale à $Z_\infty$.`,
        R`Il suffit donc de montrer que, pour tous $N\ge0$ et $k\ge1$, $P(Z_n=k\ \forall n\ge N)=0$.`,
        R`À $N,k$ fixés : à chaque génération où la population vaut $k$, l'extinction immédiate a probabilité $2^{-k}$, donc $P(Z_N=\dots=Z_{N+r}=k)\le(1-2^{-k})^r\to0$.`,
        R`Réunion dénombrable sur $N$ et $k\ge1$ : $Z_\infty=0$ p.s., extinction presque sûre (0 est absorbant).`,
      ],
      explication: R`Le corrigé officiel. Remarque : $E(Z_n)=1$ pour tout $n$ alors que $Z_n\to0$ p.s.` },
    // ---------------------------------------------------------------- M7
    { id: "M7-q1", comp: "M7", type: "qcm", niveau: 2,
      enonce: R`$M$ martingale **u.i.** et $T$ temps d'arrêt quelconque (éventuellement infini). Que peut-on écrire ?`,
      choix: [
        { t: R`$M_T=E(M_\infty\mid\mathcal F_T)$, donc $E(M_T)=E(M_0)$`, ok: true, fb: R`Th. 4.10.2, avec la convention $M_T=M_\infty$ sur $\{T=\infty\}$.` },
        { t: R`$E(M_T)=E(M_0)$ seulement si $T$ est borné`, fb: R`L'u.i. permet justement de lever cette restriction.` },
        { t: R`$M_T$ n'a pas de sens si $T=\infty$`, fb: R`Si : la martingale u.i. converge, on pose $M_T=M_\infty$ sur $\{T=\infty\}$.` },
        { t: R`$M_T=M_0$ p.s.`, fb: R`C'est l'égalité des espérances, pas des variables.` },
      ] },
    { id: "M7-q2", comp: "M7", type: "qcm", niveau: 1,
      enonce: R`Pour une martingale $M$, lesquelles de ces propriétés sont équivalentes (Th. 4.10.1) ?`,
      choix: [
        { t: R`u.i. ; fermée ($M_n=E(X\mid\mathcal F_n)$, $X\in L^1$) ; converge p.s. et dans $L^1$`, ok: true, fb: R`Les trois sont équivalentes.` },
        { t: R`bornée dans $L^1$ ; u.i. ; fermée`, fb: R`Bornée dans $L^1$ est strictement plus faible (exemple $2^n\mathbf 1_{\{\text{piles}\}}$).` },
        { t: R`positive ; u.i. ; fermée`, fb: R`Positive n'entraîne pas u.i.` },
        { t: R`converge p.s. ; fermée`, fb: R`La convergence p.s. seule ne suffit pas.` },
      ] },
    // ---------------------------------------------------------------- M8, M9, M10
    { id: "M8-q1", comp: "M8", type: "qcm", niveau: 1,
      enonce: R`Problème du recrutement avec $N$ grand candidats vus un par un, on doit choisir le meilleur sans retour en arrière. Stratégie asymptotiquement optimale ?`,
      choix: [
        { t: R`Rejeter les $\lfloor N/e\rfloor$ premiers, puis prendre le premier meilleur que tous les précédents ; succès $\approx1/e$`, ok: true, fb: R`Th. 4.5.3.` },
        { t: R`Prendre le premier candidat ; succès $1/N$`, fb: R`Bien pire.` },
        { t: R`Rejeter la moitié puis prendre le meilleur suivant ; succès $1/2$`, fb: R`Le succès de cette stratégie est $\approx\frac12\log2\approx0{,}35<1/e$.` },
        { t: R`Attendre le dernier ; succès $1/N$`, fb: R`Le dernier candidat est le meilleur avec probabilité $1/N$ seulement ; la stratégie à seuil fait bien mieux.` },
      ] },
    { id: "M9-q1", comp: "M9", type: "qcm", niveau: 2,
      enonce: R`(Partiel 2024, Ex. 3) Pour une martingale $M$ de carré intégrable, la loi des grands nombres s'écrit :`,
      choix: [
        { t: R`$\frac{M_n}{\langle M\rangle_n}\to0$ p.s. sur $\{\langle M\rangle_\infty=\infty\}$`, ok: true, fb: R`La normalisation naturelle est le crochet.` },
        { t: R`$\frac{M_n}{n}\to0$ p.s.`, fb: R`Pas sans hypothèse sur le crochet ; c'est le cas i.i.d. de variance finie.` },
        { t: R`$\frac{M_n}{\sqrt{\langle M\rangle_n}}\to0$ p.s.`, fb: R`Cette normalisation est celle du TLC : la limite est en loi, gaussienne.` },
        { t: R`$M_n\to0$ p.s.`, fb: R`Faux en général : la marche simple ($\langle M\rangle_n=n$) ne tend pas vers 0, seul $M_n/n$ tend vers 0.` },
      ] },
    { id: "M9-o1", comp: "M9", type: "ordre", niveau: 3,
      enonce: R`(Partiel 2024, Ex. 3) Remettre dans l'ordre la preuve de $\frac{M_n}{1+\langle M\rangle_n}\to0$ p.s. sur $\{\langle M\rangle_\infty=\infty\}$.`,
      etapes: [
        R`$U_n=\sum_{k\le n}\frac{\Delta M_k}{1+\langle M\rangle_k}$ est une martingale de carré intégrable (transformée par un processus prévisible borné).`,
        R`$\langle U\rangle_\infty=\sum_k\frac{a_k-a_{k-1}}{a_k^2}\le\sum_k\big(\frac1{a_{k-1}}-\frac1{a_k}\big)\le1$ avec $a_k=1+\langle M\rangle_k$.`,
        R`Donc $U$ est bornée dans $L^2$ et converge p.s.`,
        R`Lemme de Kronecker avec $w_n=1+\langle M\rangle_n\uparrow\infty$ : $\frac{M_n}{1+\langle M\rangle_n}\to0$ p.s. sur $\{\langle M\rangle_\infty=\infty\}$.`,
      ], explication: R`Schéma classique : construire une martingale bornée dans $L^2$, puis Kronecker.` },
    { id: "M10-q1", comp: "M10", type: "qcm", niveau: 1,
      enonce: R`Galton-Watson de moyenne $m>1$, $W_n=Z_n/m^n$. Que sait-on **sans** hypothèse supplémentaire ?`,
      choix: [
        { t: R`$W_n$ converge p.s. vers $W_\infty\ge0$`, ok: true, fb: R`Martingale positive. L'égalité $E(W_\infty)=1$ demande plus (variance finie : bornitude $L^2$).` },
        { t: R`$E(W_\infty)=1$`, fb: R`Pas sans u.i. ; vrai sous une hypothèse de moment (variance finie : TD 6, Ex. 4 ; $L\log L$ en général).` },
        { t: R`$W_\infty>0$ p.s.`, fb: R`Faux en général : si $P(\xi=0)>0$, l'extinction a une probabilité $q>0$ et $W_\infty=0$ sur cet événement.` },
        { t: R`$Z_n\to\infty$ p.s.`, fb: R`Faux en général : si $P(\xi=0)>0$, la population s'éteint avec probabilité $q>0$. ($Z_n\to\infty$ seulement sur l'événement de survie.)` },
      ] },
    { id: "M10-c1", comp: "M10", type: "cex", niveau: 1,
      enonce: R`Quel exemple montre qu'on peut avoir $E(Z_n)=1$ pour tout $n$ et $Z_n\to0$ p.s. ?`,
      choix: [
        { t: R`Galton-Watson critique non trivial ($m=1$, $\xi\not\equiv1$)`, ok: true, fb: R`Extinction p.s. (partiel 2026), mais $E(Z_n)=m^n=1$.` },
        { t: R`Galton-Watson avec $\xi\equiv1$`, fb: R`Alors $Z_n=1$ pour tout $n$.` },
        { t: R`Galton-Watson surcritique`, fb: R`$E(Z_n)=m^n\to\infty$.` },
        { t: R`Urne de Pólya`, fb: R`La proportion reste dans $[0,1]$ et ne tend pas vers 0.` },
      ] },
  );
})(window.CONTENU);
/* ========================= Chapitre K : chaînes de Markov ========================= */
(function (C) {
  const R = String.raw;
  C.competences.push(
    { id: "K1", ch: "K", titre: "Reconnaître une chaîne de Markov ; suite récurrente aléatoire", poids: 4, deps: ["F1"], ref: "Déf. 5.1.1, Ex. 5.1.2, Th. 5.5.1", preuve: false,
      fiche: R`**Définition.** $(X_n)$ à valeurs dans $E$ au plus dénombrable est une chaîne de Markov si la loi de $X_{n+1}$ sachant tout le passé ne dépend que de $X_n$ : $P(X_{n+1}=y\mid X_n=x,X_{n-1},\dots,X_0)=P(x,y)$ (homogène si $P$ ne dépend pas de $n$). $P$ est une matrice **stochastique** : coefficients $\ge0$, lignes de somme 1.
**La façon la plus rapide de le prouver à l'examen** (Ex. 5.1.2) : écrire $X_{n+1}=f(X_n,\varepsilon_{n+1})$ où la suite $(\varepsilon_n)$ est i.i.d. **et indépendante de $X_0$**. (Le Th. 5.5.1 dit la réciproque : toute chaîne s'écrit ainsi.) Exemples : marches sur des graphes, mélange de cartes (examen 2026), files d'attente.
**Piège.** Une fonction d'une chaîne n'est en général pas une chaîne : $\max_{k\le n}S_k$ ne l'est pas, $|S_n|$ l'est (TD 8).`,
      enonce: R`(Déf. 5.1.1) $(X_n)$ est une chaîne de Markov d'espace d'état $E$ lorsque $P(X_{n+1}=x_{n+1}\mid X_n=x_n,\dots,X_0=x_0)=P(X_{n+1}=x_{n+1}\mid X_n=x_n)$. (Ex. 5.1.2) Soit $X_0$ à valeurs dans $E$ au plus dénombrable, $(\varepsilon_{n+1})$ une suite de v.a. indépendantes, indépendante de $X_0$, et des $g_n$ mesurables. La suite récurrente aléatoire $X_{n+1}=g_n(X_n,\varepsilon_{n+1})$ est une chaîne de Markov.`,
      erreurs: [R`Supposer qu'une fonction d'une chaîne est une chaîne.`, R`Oublier l'indépendance des innovations et de $X_0$.`] },
    { id: "K2", ch: "K", titre: "Propriété de Markov forte ; analyse au premier pas", poids: 4, deps: ["K1", "M2"], ref: "Th. 5.3.1", preuve: true,
      fiche: R`**Markov faible.** Sachant $X_m=x$, le futur $(X_{m+n})_n$ est une chaîne issue de $x$, indépendante du passé. Utilisation n°1 : **l'analyse au premier pas**, $h(x)=\sum_yP(x,y)h(y)$.
**Markov forte (Th. 5.3.1).** Même chose en un **temps d'arrêt** $T$, sur l'événement $\{T<\infty,X_T=x\}$. Sert à découper une trajectoire en morceaux indépendants : excursions entre deux retours, « recommencer à zéro » après un temps d'atteinte (examen 2026, ruine, Q6).
**Identité utile.** $E_x(N_y)=P_x(T_y<\infty)E_y(N_y)$ (nombre de passages).
**Interdit.** L'appliquer en un temps qui n'est pas d'arrêt (dernier passage).`,
      enonce: R`(Th. 5.3.1) Soit $(X_n)$ une CM$(E)$ et $T$ un temps d'arrêt pour la filtration naturelle. Alors pour tout $x\in E$, sachant $\{T<\infty$ et $X_T=x\}$, $(X_{T+n})_n$ est une CM$(E,\delta_x,P)$, indépendante de $\mathcal F_T$.`,
      erreurs: [R`Appliquer Markov forte en un temps qui n'est pas d'arrêt.`, R`Oublier de conditionner par $\{T<\infty\}$.`] },
    { id: "K3", ch: "K", titre: "Classification des états (espace fini), période", poids: 4, deps: ["K1", "K2"], ref: "Déf. 5.4.1, Th. 5.13.1, 5.13.3", preuve: false,
      fiche: R`**Méthode.** 1) Dessiner le graphe ($x\to y$ si $P(x,y)>0$). 2) Classes de communication = groupes d'états qui se mènent mutuellement. 3) Une classe est **close** si on ne peut pas en sortir.
**En espace fini :** classe close ⇔ récurrente (et même récurrente positive) ; classe non close ⇔ transitoire. **En espace infini, c'est faux** (marche biaisée sur $\mathbb Z$ : une seule classe, close, transitoire).
**Définition générale.** $x$ récurrent ⇔ $P_x(T_x^+<\infty)=1$ ⇔ $\sum_nP^n(x,x)=\infty$.
**Période** d'un état = pgcd des $n\ge1$ avec $P^n(x,x)>0$ ; identique dans une classe. Si $P(x,x)>0$ pour un état d'une classe, la classe est apériodique. Attention : ce n'est pas la longueur du plus petit cycle.`,
      enonce: R`(Déf. 5.4.1) $x$ est récurrent lorsque $\rho(x,x)=1$, ou de manière équivalente lorsque $G(x,x)=\infty$ ; transitoire lorsque $\rho(x,x)<1$ ou $G(x,x)<\infty$. (Th. 5.13.1) Sur $E$ fini, l'ensemble des états récurrents est non vide et tous les états récurrents sont récurrents positifs.`,
      erreurs: [R`« Close ⇒ récurrente » en espace infini.`, R`Période = plus court cycle.`, R`Lire $P(x,y)$ en colonne.`] },
    { id: "K4", ch: "K", titre: "Récurrence et transience en espace infini", poids: 4, deps: ["K3", "M3"], ref: "§5.4, §5.8, §5.14", preuve: true,
      fiche: R`**À connaître par cœur.**
- Marche simple sur $\mathbb Z^d$ : récurrente (nulle) si $d\le2$, transitoire si $d\ge3$.
- Marche biaisée sur $\mathbb Z$ : transitoire (LGN : elle part à l'infini).
- Naissance et mort sur $\mathbb N$ : récurrente ssi $\sum_i\frac{q_1\cdots q_i}{p_1\cdots p_i}=\infty$ (martingale $f(X_{n\wedge\tau})$, TD 9).
- Récurrente nulle (marche simple sur $\mathbb Z$) : mesure invariante (comptage) mais **pas de loi** invariante.
**Outils de preuve.** $\sum_nP^n(x,x)$ ; martingale arrêtée + théorème d'arrêt ; critère de Foster (Th. 5.8.2) pour la récurrence **positive** : $V$ minorée, $F$ fini non vide, $PV<\infty$ sur $F$ et $PV\le V-\varepsilon$ hors de $F$.`,
      enonce: R`(Th. 5.8.2) Soit $P$ irréductible sur $E$. Alors $P$ est récurrent positif s'il admet une fonction de Liapounov : $V:E\to\mathbb R$, $F\subset E$ fini non vide et $\varepsilon>0$ tels que (i) $\inf_EV>-\infty$ ; (ii) $PV<\infty$ sur $F$ ; (iii) $PV\le V-\varepsilon$ sur $F^c$.`,
      erreurs: [R`« Irréductible donc récurrente » en espace infini.`, R`« Récurrente donc récurrente positive ».`] },
    { id: "K5", ch: "K", titre: "Probabilités d'atteinte et d'absorption", poids: 3, deps: ["K2"], ref: "Th. 5.6.1", preuve: false,
      fiche: R`**Méthode (analyse au premier pas).** $h(x)=P_x(T_A<T_B)$ vérifie $h=1$ sur $A$, $h=0$ sur $B$ et, ailleurs, $h(x)=\sum_yP(x,y)h(y)$ (moyenne sur le premier pas). On résout le système linéaire.
**Subtilité (Th. 5.6.1).** Le vecteur des probabilités d'atteinte est la solution positive **minimale** du système. En espace fini avec absorption certaine, la solution est unique ; en espace infini (marche biaisée sur $\mathbb N$...) il peut y avoir plusieurs solutions, dont $h\equiv1$, et il faut prendre la plus petite.
**Lien avec les martingales.** $h(X_{n\wedge T})$ est une martingale : c'est le même calcul que la ruine du joueur.`,
      enonce: R`(Th. 5.6.1 (i)) Le vecteur $(a_F(x))_{x\in E}$, $a_F(x)=P_x(T_F<\infty)$, est solution positive ou nulle minimale du système $a_F(x)=1$ si $x\in F$, $a_F(x)=\sum_yP(x,y)a_F(y)$ si $x\notin F$.`,
      erreurs: [R`Prendre la solution $\equiv1$ en espace infini.`, R`Confondre $T_x$ (depuis $n=0$) et $T_x^+$ (depuis $n=1$).`] },
    { id: "K6", ch: "K", titre: "Temps moyens d'atteinte et de retour", poids: 2, deps: ["K5", "K7"], ref: "Th. 5.6.1 (ii), Th. 5.7.7", preuve: false,
      fiche: R`**Temps moyen d'atteinte.** $m(x)=E_x(T_F)$ vérifie $m=0$ sur $F$ et $m(x)=1+\sum_yP(x,y)m(y)$ hors de $F$ (le « $1+$ » compte le pas effectué). Solution positive minimale dans $[0,\infty]$.
**Temps moyen de retour (Kac, Th. 5.7.7).** Avec $T_x^+=\inf\{n\ge1:X_n=x\}$ (noté $T_x^*$ dans le poly). Chaîne irréductible récurrente positive de loi invariante $\mu$ : $E_x(T_x^+)=\frac1{\mu(x)}$. Plus un état est chargé par $\mu$, plus on y revient vite.
**Nombre moyen de passages.** $G_D(x,y)$ (fonction de Green, examen 2025) se calcule de la même façon.`,
      enonce: R`(Th. 5.6.1 (ii)) Le vecteur $(m_F(x))$ est solution positive ou nulle minimale (dans $[0,\infty]$) du système $m_F(x)=0$ si $x\in F$, $m_F(x)=1+\sum_yP(x,y)m_F(y)$ si $x\notin F$.`,
      erreurs: [R`Oublier le « $1+$ ».`, R`Kac hors du cas irréductible récurrent positif.`] },
    { id: "K7", ch: "K", titre: "Mesures et lois invariantes : calcul et structure", poids: 5, deps: ["K3"], ref: "Déf. 5.7.1, Th. 5.7.5, 5.13.1", preuve: false,
      fiche: R`**Définition.** $\mu$ (vecteur **ligne**) est invariante si $\mu P=\mu$, c'est-à-dire $\mu(y)=\sum_x\mu(x)P(x,y)$ (« ce qui arrive en $y$ = ce qui y est »). Une loi invariante est une mesure invariante de masse 1.
**Structure (à savoir citer, examen 2026, Pb Q1).**
- Irréductible récurrente : mesures invariantes toutes proportionnelles, elles chargent tous les états.
- Irréductible : il existe une **loi** invariante ⇔ récurrente positive ; elle est alors unique et $\mu(x)=1/E_x(T_x^+)>0$.
- Espace fini : chaque classe de récurrence porte une unique loi invariante ; les lois invariantes sont les mélanges de celles-ci (unicité ⇔ une seule classe close).
- Irréductible transitoire : pas de loi invariante.
**Raccourcis.** Matrice bistochastique ⇒ mesure de comptage invariante (loi uniforme si $E$ est fini). Bilan détaillé ⇒ invariante (K8).`,
      enonce: R`(Déf. 5.7.1) Une mesure $\mu\not\equiv0$ est invariante pour $P$ lorsque $\mu(y)=\sum_x\mu(x)P(x,y)$ pour tout $y$. (Th. 5.7.5) Si $P$ est irréductible : toute mesure invariante charge tous les états ; si $P$ est récurrent, $\mu_x$ est invariante et les mesures invariantes sont toutes proportionnelles ; si $P$ est transitoire, $\mu(E)=\infty$ pour toute mesure invariante (pas de loi invariante).`,
      erreurs: [R`Résoudre $Pv=v$ au lieu de $\mu P=\mu$.`, R`Annoncer l'unicité pour une chaîne réductible.`, R`Loi invariante ⇒ convergence en loi (oublie l'apériodicité).`] },
    { id: "K8", ch: "K", titre: "Réversibilité, bilan détaillé, critère de Kolmogorov", poids: 4, deps: ["K7"], ref: "Déf. 5.12.1, Th. 5.12.4, 5.12.5", preuve: false,
      fiche: R`**Bilan détaillé.** $\mu(x)P(x,y)=\mu(y)P(y,x)$ pour tous $x,y$ : le flux de $x$ vers $y$ égale le flux de $y$ vers $x$. En sommant sur $x$ : réversible ⇒ invariante. **La réciproque est fausse** (marche tournante sur un cycle).
**Quand l'utiliser.** Chaînes de naissance et de mort, marches sur des graphes ($\mu(x)\propto\deg(x)$), Metropolis : le bilan détaillé se résout de proche en proche, sans système linéaire.
**Kolmogorov (Th. 5.12.5).** Pour $P$ **irréductible** avec $P(x,y)>0\iff P(y,x)>0$ : $P$ admet une mesure réversible ⇔ pour toute boucle, le produit des probabilités dans un sens égale le produit dans l'autre.
**Matriciellement.** $D_\mu P=P^\top D_\mu$ ; $P$ est autoadjoint dans $\ell^2(\mu)$, son spectre est réel.`,
      enonce: R`(Déf. 5.12.1) $\mu$ est réversible pour $P$ lorsque $\mu(x)P(x,y)=\mu(y)P(y,x)$ pour tous $x,y\in E$.`,
      erreurs: [R`Invariante ⇒ réversible.`, R`Vérifier le bilan sur une seule paire.`] },
    { id: "K9", ch: "K", titre: "Théorème ergodique (LGN pour les chaînes)", poids: 3, deps: ["K7", "F2"], ref: "Th. 5.9.2", preuve: false,
      fiche: R`**Énoncé utile.** Chaîne **irréductible récurrente positive** de loi invariante $\mu$, loi initiale quelconque, $f$ $\mu$-intégrable :
$$\frac1n\sum_{k=0}^{n-1}f(X_k)\xrightarrow[n\to\infty]{\text{p.s.}}\sum_x\mu(x)f(x).$$
En particulier la fraction du temps passé en $x$ tend vers $\mu(x)$.
**Pas besoin d'apériodicité** : c'est une moyenne dans le temps. La chaîne $1\to2\to1\to\dots$ passe la moitié du temps en 1.
**Récurrente nulle** : les fréquences tendent vers 0.`,
      enonce: R`(Th. 5.9.2) Soit $(X_n)$ une chaîne de Markov récurrente irréductible, de loi initiale quelconque. (i) Pour toute mesure invariante $\mu$ et toutes fonctions $f,g$ $\mu$-intégrables avec $\mu g\ne0$ : $\frac{f(X_0)+\dots+f(X_{n-1})}{g(X_0)+\dots+g(X_{n-1})}\to\frac{\mu f}{\mu g}$ p.s. (ii) Si la chaîne est récurrente nulle, $\frac{f(X_0)+\dots+f(X_{n-1})}n\to0$ p.s.`,
      erreurs: [R`Exiger l'apériodicité.`, R`Appliquer sans récurrence.`] },
    { id: "K10", ch: "K", titre: "Convergence vers l'équilibre : apériodicité, variation totale", poids: 5, deps: ["K7", "K3"], ref: "Th. 5.10.6, annexe A", preuve: true,
      fiche: R`**Théorème de Doblin.** Irréductible + récurrente positive + **apériodique** ⇒ pour toute loi initiale, $X_n\to\mu$ en loi ; $P^n(x,y)\to\mu(y)$ pour tous $x,y$ ; mieux, $d_{VT}(\nu P^n,\mu)\to0$.
**Sans apériodicité.** Chaîne de période 2 : $P^n(x,x)=0$ pour $n$ impair, pas de limite. Seule la moyenne de Cesàro converge (théorème ergodique).
**Variation totale.** $d_{VT}(\nu_1,\nu_2)=\sup_A|\nu_1(A)-\nu_2(A)|=\frac12\sum_x|\nu_1(x)-\nu_2(x)|$ (annexe A, Lemme A.1.1).
**Outil de preuve du cours.** Couplage de deux chaînes indépendantes (preuve du Th. 5.10.6).`,
      enonce: R`(Th. 5.10.6) Soit $P$ un noyau de transition irréductible, récurrent positif, apériodique, de loi invariante $\mu$. Alors $\lim_nd_{VT}(\nu P^n,\mu)=0$ pour toute loi $\nu$. Ainsi $X_n\to\mu$ en loi quelle que soit la loi initiale, et $P^n(x,y)\to\mu(y)$ pour tous $x,y$.`,
      erreurs: [R`Oublier l'apériodicité.`, R`Confondre convergence de Cesàro et convergence usuelle.`, R`Oublier le facteur $\frac12$.`] },
    { id: "K11", ch: "K", titre: "Problème de Dirichlet, fonctions harmoniques, Green", poids: 3, deps: ["K2", "M3"], ref: "Th. 5.6.5", preuve: true,
      fiche: R`**Cadre.** $D$ un domaine, $\partial D$ son bord extérieur, $L=P-I$ le générateur. Le problème de Dirichlet $Lf=0$ sur $D$, $f=g$ sur $\partial D$ a pour solution (Kakutani) $f(x)=E_x(g(X_{T_{\partial D}}))$ : la valeur au point de sortie, moyennée.
**Deux preuves d'unicité à connaître (examen 2025) :**
- martingale : si $Lf=0$ sur $D$, $f(X_{n\wedge T})$ est une martingale bornée, et le théorème d'arrêt donne $f(x)=E_x(f(X_T))$ ;
- principe du maximum : une fonction harmonique sur $D$ fini atteint son maximum au bord.
**Version inhomogène.** $Lf=g$ sur $D$ et $f=h$ sur $\partial D$ : $f(x)=E_x\big(h(X_\tau)-\sum_{k<\tau}g(X_k)\big)$. Avec $g=-\mathbf 1_y$, on obtient la fonction de Green $G_D=-L^{-1}$.`,
      enonce: R`(Th. 5.6.5) Supposons $D$ et $\partial D$ finis et non vides et $P_x(T_{\partial D}<\infty)=1$ pour tout $x\in D$. Alors pour tout $g:\partial D\to\mathbb R$, $f(x)=E_x(g(X_{T_{\partial D}}))$ est solution de $Lf=0$ sur $D$, $f=g$ sur $\partial D$, et c'est l'unique solution.`,
      erreurs: [R`Unicité sans sortie p.s. ou sans finitude.`, R`Théorème d'arrêt sans vérifier la bornitude.`] },
    { id: "K12", ch: "K", titre: "Marches aléatoires sur $\\mathbb Z$ : ruine, Wald, oscillations", poids: 3, deps: ["M3", "K4"], ref: "§5.14.2, TD 4 et 8", preuve: false,
      fiche: R`**Faits à connaître.**
- Marche simple symétrique : récurrente, $T_b<\infty$ p.s. mais $E(T_b)=\infty$ ; $P(T_a<T_b)=\frac{b}{b-a}$ pour $a<0<b$.
- Marche de pas i.i.d. intégrables de moyenne $m$ : si $m>0$, $S_n\to+\infty$ ; si $m<0$, $S_n\to-\infty$ (LGN) ; si $m=0$ et variance finie non nulle, elle oscille ($\limsup=+\infty$, $\liminf=-\infty$ par la LLI).
- **Wald :** $\tau$ temps d'arrêt **intégrable**, $X_i$ i.i.d. intégrables ⇒ $E(S_\tau)=E(\tau)E(X_1)$.
**Réduction (examen 2026, ruine).** Un processus continu par morceaux peut se ramener à une marche aléatoire en le regardant aux instants de saut.`,
      enonce: R`Identité de Wald : si $E|X_1|<\infty$ et $\tau$ est un temps d'arrêt intégrable, $E(S_\tau)=E(\tau)E(X_1)$ (TD 8 Ex. 6 ; cas de carré intégrable : Th. 4.8.2).`,
      erreurs: [R`$T_b<\infty$ p.s. donc $E(T_b)<\infty$.`, R`Wald avec $\tau$ non intégrable.`] },
  );

  C.items.push(
    // ---------------------------------------------------------------- K1
    { id: "K1-q1", comp: "K1", type: "qcm", niveau: 1,
      enonce: R`(TD 8) $(S_n)$ marche simple symétrique sur $\mathbb Z$. Lequel de ces processus est une chaîne de Markov **homogène** ?`,
      choix: [
        { t: R`$|S_n|$`, ok: true, fb: R`Par symétrie, sachant le passé de $|S|$, le signe de $S_n$ est équiprobable et indépendant des pas futurs : de 0 on va en 1, sinon $\pm1$ avec probabilité $\frac12$.` },
        { t: R`$S_n+n^2$`, fb: R`L'incrément $X_{n+1}+2n+1$ dépend de $n$ : chaîne de Markov **inhomogène**.` },
        { t: R`$\max_{k\le n}S_k$`, fb: R`L'évolution du maximum dépend de la position actuelle $S_n$, que le maximum seul ne donne pas : pas une chaîne de Markov.` },
        { t: R`$S_n+(-1)^n$`, fb: R`L'incrément dépend de la parité de $n$ : inhomogène.` },
      ] },
    { id: "K1-q2", comp: "K1", type: "hyp", niveau: 1,
      enonce: R`$X_{n+1}=f(X_n,\varepsilon_{n+1})$ avec $f$ mesurable. Quelle hypothèse garantit que $(X_n)$ est une chaîne de Markov homogène ?`,
      choix: [
        { t: R`$(\varepsilon_n)$ i.i.d. et indépendante de $X_0$`, ok: true, fb: R`Th. 5.5.1. L'indépendance avec $X_0$ est souvent oubliée dans les copies.` },
        { t: R`les $\varepsilon_n$ ont même loi`, fb: R`Il faut aussi l'indépendance (entre elles et avec $X_0$).` },
        { t: R`$f$ bijective`, fb: R`Sans rapport.` },
        { t: R`les $\varepsilon_n$ sont indépendantes entre elles`, fb: R`Il manque l'indépendance avec $X_0$ (et l'identité des lois pour l'homogénéité).` },
      ] },
    { id: "K1-o1", comp: "K1", type: "outil", niveau: 1,
      enonce: R`(Examen 2026, Pb Q4) Mélange « top to random » : $X_{n+1}=\sigma_nX_n$ où $\sigma_n=(U_n,\dots,1)$ et $(U_n)$ i.i.d. uniformes sur $\{1,\dots,d\}$, indépendante de $X_0$. Comment montrer que $(X_n)$ est une chaîne de Markov ?`,
      choix: [
        { t: R`Suite récurrente aléatoire : $X_{n+1}=f(X_n,U_n)$ avec $(U_n)$ i.i.d. indépendante de $X_0$.`, ok: true, fb: R`Exemple 5.1.2 ; le noyau vaut $\frac1d$ pour chaque cycle possible.` },
        { t: R`Calculer $P(X_{n+1}=y\mid X_n=x)$ et vérifier qu'il ne dépend pas de $n$.`, fb: R`Insuffisant : il faut conditionner par **tout** le passé, pas seulement par $X_n$.` },
        { t: R`Montrer que la loi uniforme est invariante.`, fb: R`C'est une autre question ; l'invariance ne dit pas si c'est une chaîne de Markov.` },
        { t: R`Utiliser le théorème ergodique.`, fb: R`Il suppose déjà qu'on a une chaîne de Markov.` },
      ] },
    // ---------------------------------------------------------------- K2
    { id: "K2-h1", comp: "K2", type: "hyp", niveau: 1,
      enonce: R`On veut dire : « après $T$, la chaîne repart de $X_T$ comme une chaîne neuve, indépendante du passé ». Quelle hypothèse sur $T$ ?`,
      choix: [
        { t: R`$T$ temps d'arrêt, et on se place sur $\{T<\infty\}$`, ok: true, fb: R`Propriété de Markov forte (Th. 5.3.1).` },
        { t: R`$T$ fini p.s.`, fb: R`Ni nécessaire (on conditionne par $\{T<\infty\}$) ni suffisant (il faut un temps d'arrêt).` },
        { t: R`$T$ borné`, fb: R`Trop fort, et ne suffit pas sans la propriété de temps d'arrêt.` },
        { t: R`$T$ indépendant de la chaîne`, fb: R`Les temps d'atteinte dépendent de la chaîne : c'est justement le cas intéressant.` },
      ] },
    { id: "K2-c1", comp: "K2", type: "cex", niveau: 2,
      enonce: R`Quel temps $T$ donne un exemple où, après $T$, la chaîne **ne** repart **pas** comme une chaîne neuve issue de $X_T$ ?`,
      choix: [
        { t: R`Marche simple issue de 0, $T$ = dernier passage en 0 avant le temps 100`, ok: true, fb: R`Après $T$, la marche ne repasse plus par 0 avant 100 : ce n'est pas une marche neuve issue de 0. $T$ regarde le futur, ce n'est pas un temps d'arrêt.` },
        { t: R`$T$ = premier passage en 5`, fb: R`Temps d'arrêt : Markov forte s'applique.` },
        { t: R`$T=7$`, fb: R`Temps constant : Markov faible.` },
        { t: R`$T$ = second passage en 0`, fb: R`Temps d'arrêt.` },
      ] },
    { id: "K2-t1", comp: "K2", type: "trou", niveau: 1,
      enonce: R`$h(x)=P_x(T_A<T_B)$ pour $A,B$ disjoints. Établir l'équation vérifiée par $h$ hors de $A\cup B$.`,
      avant: [R`Soit $x\notin A\cup B$ ; alors $T_A\ge1$ et $T_B\ge1$ sous $P_x$. On conditionne par le premier pas $X_1$.`],
      apres: [R`C'est le système de l'analyse au premier pas, avec $h=1$ sur $A$ et $h=0$ sur $B$.`],
      choix: [
        { t: R`Markov faible au temps 1 : $h(x)=\sum_yP(x,y)P_y(T_A<T_B)=\sum_yP(x,y)h(y)$.`, ok: true, fb: R`C'est l'analyse au premier pas.` },
        { t: R`$h(x)=\sum_yP(y,x)h(y)$.`, fb: R`Indices inversés : on part de $x$, donc $P(x,y)$.` },
        { t: R`$h(x)=1+\sum_yP(x,y)h(y)$.`, fb: R`Le « $1+$ » compte un pas de temps : c'est l'équation des temps moyens, pas des probabilités.` },
        { t: R`$h(x)=\max_yP(x,y)h(y)$.`, fb: R`On moyenne sur le premier pas, on ne maximise pas (ça, c'est l'arrêt optimal).` },
      ] },
    { id: "K2-o1", comp: "K2", type: "ordre", niveau: 2,
      enonce: R`(Examen 2026, ruine, Q6) $S_n$ marche à pas i.i.d. de moyenne $<0$, donc $S_n\to-\infty$ p.s. Montrer que, pour $c>0$, $\tau_1=\inf\{n:S_n>c\}$ n'est pas fini p.s. Ordre de la preuve par l'absurde ?`,
      etapes: [
        R`Supposons $\tau_1<\infty$ p.s.`,
        R`Markov forte en $\tau_1$ : $(S_{\tau_1+n}-S_{\tau_1})_n$ a la loi de $(S_n)$ et est indépendant de $\mathcal F_{\tau_1}$.`,
        R`Donc $\tau_2=\inf\{n:S_{\tau_1+n}-S_{\tau_1}>c\}$ est fini p.s. aussi, et $S$ dépasse $2c$.`,
        R`En itérant, $S$ dépasse $kc$ pour tout $k$ : $\limsup S_n=+\infty$ p.s.`,
        R`Contradiction avec $S_n\to-\infty$ p.s. (LGN) ; donc $P(\tau_1<\infty)<1$.`,
      ], explication: R`Markov forte « recommence » la marche à chaque dépassement.` },
    { id: "K2-q1", comp: "K2", type: "qcm", niveau: 2,
      enonce: R`(TD 8, Ex. 2) $N_y$ = nombre de passages en $y$. Quelle identité découle de Markov forte au temps $T_y$ ?`,
      choix: [
        { t: R`$E_x(N_y)=P_x(T_y<\infty)\,E_y(N_y)$`, ok: true, fb: R`Sans visite, $N_y=0$ ; sinon, après $T_y$ la chaîne repart de $y$. Conséquence : si $E_x(N_y)=\infty$, alors $y$ est récurrent.` },
        { t: R`$E_x(N_y)=E_y(N_x)$`, fb: R`Pas de symétrie en général.` },
        { t: R`$E_x(N_y)=P_x(T_y<\infty)$`, fb: R`Compte seulement la première visite.` },
        { t: R`$E_x(N_y)=1/\mu(y)$`, fb: R`Confusion avec la formule de Kac (temps de retour).` },
      ] },
    // ---------------------------------------------------------------- K3
    { id: "K3-c1", comp: "K3", type: "cex", niveau: 2,
      enonce: R`(TD 8, Ex. 2.2) Est-il vrai que « $y$ récurrent et $P^n(x,y)>0$ pour un $n$ » entraîne $N_y=\infty$ $P_x$-p.s. ? Quel exemple tranche ?`,
      choix: [
        { t: R`Non : sur $\{1,2,3\}$, de 1 on va en 2 ou en 3 avec probabilité $\frac12$, et 2 et 3 sont absorbants`, ok: true, fb: R`2 est récurrent et accessible depuis 1, mais $N_2=0$ avec probabilité $\frac12$. On a seulement $P_x(N_y=\infty)\ge P^n(x,y)>0$.` },
        { t: R`Oui : la marche simple sur $\mathbb Z$ le confirme`, fb: R`Un exemple qui vérifie une affirmation ne la démontre pas ; et elle est fausse en général.` },
        { t: R`Non : la marche biaisée sur $\mathbb Z$`, fb: R`Là, aucun état n'est récurrent : l'hypothèse n'est pas satisfaite.` },
        { t: R`Oui, par Markov forte`, fb: R`Markov forte donne $P_x(N_y=\infty)=P_x(T_y<\infty)$, qui peut être $<1$.` },
      ] },
    { id: "K3-q1", comp: "K3", type: "qcm", niveau: 1,
      enonce: R`Chaîne sur un espace d'états **infini**, irréductible (une seule classe, donc close). Que peut-on dire ?`,
      choix: [
        { t: R`Rien en général : elle peut être transitoire, récurrente nulle ou récurrente positive`, ok: true, fb: R`Marche biaisée sur $\mathbb Z$ (transitoire), marche simple sur $\mathbb Z$ (récurrente nulle), marche réfléchie biaisée vers 0 sur $\mathbb N$ (récurrente positive).` },
        { t: R`Elle est récurrente car sa classe est close`, fb: R`« Close ⇒ récurrente » n'est vrai qu'en espace **fini**.` },
        { t: R`Elle est récurrente positive`, fb: R`Seulement en espace fini.` },
        { t: R`Elle est transitoire car l'espace est infini`, fb: R`La marche simple sur $\mathbb Z$ est récurrente.` },
      ] },
    { id: "K3-q2", comp: "K3", type: "qcm", niveau: 1,
      enonce: R`Chaîne irréductible sur un espace fini avec un état $x$ tel que $P(x,x)>0$. Sa période est :`,
      choix: [
        { t: R`1`, ok: true, fb: R`Une boucle donne un retour en 1 pas, donc le pgcd vaut 1, et la période est commune à toute la classe.` },
        { t: R`le nombre d'états`, fb: R`La période d'une chaîne irréductible divise les longueurs de tous les circuits ; une boucle de longueur 1 la force à valoir 1.` },
        { t: R`la longueur du plus court cycle passant par un autre état`, fb: R`La période est un pgcd, et la boucle la fait tomber à 1.` },
        { t: R`impossible à déterminer`, fb: R`La boucle suffit.` },
      ] },
    // ---------------------------------------------------------------- K4
    { id: "K4-c1", comp: "K4", type: "cex", niveau: 1,
      enonce: R`Exemple de chaîne irréductible **transitoire** :`,
      choix: [
        { t: R`Marche sur $\mathbb Z$ de pas $+1$ avec probabilité $\frac23$, $-1$ avec probabilité $\frac13$`, ok: true, fb: R`$S_n/n\to\frac13$ p.s. (LGN) : chaque état n'est visité qu'un nombre fini de fois.` },
        { t: R`Marche simple symétrique sur $\mathbb Z^2$`, fb: R`Récurrente (Pólya, $d\le2$).` },
        { t: R`Toute chaîne irréductible sur un espace fini`, fb: R`Elle est récurrente positive.` },
        { t: R`Marche simple symétrique sur $\mathbb Z$`, fb: R`Récurrente nulle.` },
      ] },
    { id: "K4-c2", comp: "K4", type: "cex", niveau: 2,
      enonce: R`(Examen 2026, Pb Q1b) Exemple de chaîne irréductible qui admet une **mesure** invariante mais pas de **loi** invariante :`,
      choix: [
        { t: R`Marche simple symétrique sur $\mathbb Z$ (mesure de comptage invariante)`, ok: true, fb: R`Récurrente nulle : les mesures invariantes sont les multiples de la mesure de comptage, de masse infinie.` },
        { t: R`Processus de Derman`, fb: R`Il est irréductible mais n'a **aucune** mesure invariante (c'est l'exemple de la question 1c).` },
        { t: R`Une chaîne irréductible sur un espace fini`, fb: R`Elle a une loi invariante.` },
        { t: R`Marche sur $\mathbb N$ réfléchie en 0 avec dérive vers 0`, fb: R`Récurrente positive : elle a une loi invariante.` },
      ] },
    { id: "K4-h1", comp: "K4", type: "hyp", niveau: 3,
      enonce: R`Critère de Foster : $P$ irréductible, $V$ minorée, $F$ fini non vide, $\varepsilon>0$, et $PV\le V-\varepsilon$ hors de $F$. Quelle hypothèse du Th. 5.8.2 manque pour conclure à la récurrence positive ?`,
      choix: [
        { t: R`$PV<\infty$ sur $F$`, ok: true, fb: R`Sans elle, la chaîne pourrait sauter depuis $F$ vers des états où $V$ est si grand que le retour en $F$ prend en moyenne un temps infini.` },
        { t: R`$V\ge0$`, fb: R`Minorée suffit (on ajoute une constante).` },
        { t: R`$V$ bornée`, fb: R`Au contraire, $V$ doit typiquement tendre vers l'infini.` },
        { t: R`la chaîne est apériodique`, fb: R`L'apériodicité n'intervient pas dans la récurrence positive.` },
      ] },
    { id: "K4-o1", comp: "K4", type: "outil", niveau: 1,
      enonce: R`(Examen 2025, Pb Q1d) $S_n(\alpha)-S_n(\beta)$ est une marche simple symétrique sur $\mathbb Z$. Montrer que $\liminf_n|S_n(\alpha)-S_n(\beta)|=0$ p.s. Quel outil ?`,
      choix: [
        { t: R`Récurrence de la marche simple sur $\mathbb Z$ : elle revient en 0 infiniment souvent.`, ok: true, fb: R`Corrigé : chaîne irréductible récurrente, chaque état est visité une infinité de fois.` },
        { t: R`LGN : $\frac{S_n(\alpha)-S_n(\beta)}n\to0$.`, fb: R`Cela ne dit pas que la différence elle-même revient en 0.` },
        { t: R`TLC.`, fb: R`Convergence en loi seulement.` },
        { t: R`Théorème d'arrêt en $T_0$.`, fb: R`Il ne montre pas des retours infiniment souvent.` },
      ] },
    { id: "K4-q1", comp: "K4", type: "qcm", niveau: 1,
      enonce: R`Marche simple symétrique sur $\mathbb Z^d$. Elle est récurrente si et seulement si :`,
      choix: [
        { t: R`$d\le2$`, ok: true, fb: R`Théorème de Pólya ; en $d\le2$ elle est récurrente **nulle**.` },
        { t: R`$d=1$`, fb: R`En dimension 2 aussi.` },
        { t: R`$d\le3$`, fb: R`Transitoire dès $d=3$.` },
        { t: R`toujours`, fb: R`Transitoire en $d\ge3$.` },
      ] },
    // ---------------------------------------------------------------- K5, K6
    { id: "K5-q1", comp: "K5", type: "qcm", niveau: 2,
      enonce: R`Marche sur $\mathbb N$, de pas $+1$ avec probabilité $p=\frac23$ et $-1$ avec probabilité $\frac13$, absorbée en 0. $h(x)=P_x(T_0<\infty)$ vérifie $h(0)=1$ et $h(x)=\frac23h(x+1)+\frac13h(x-1)$. Ce système a les solutions $h(x)=A+B(\frac12)^x$ avec $A+B=1$. Laquelle est la bonne ?`,
      choix: [
        { t: R`$h(x)=(\frac12)^x$, la solution positive minimale`, ok: true, fb: R`Th. 5.6.1 : la probabilité d'atteinte est la plus petite solution positive. Ici la dérive vers $+\infty$ rend l'atteinte de 0 incertaine.` },
        { t: R`$h\equiv1$`, fb: R`C'est aussi une solution, mais pas la minimale : elle dirait que 0 est atteint p.s., ce qui est faux car la marche dérive vers $+\infty$.` },
        { t: R`$h(x)=2^x$`, fb: R`Ce n'est pas de la forme $A+B(\frac12)^x$, et une probabilité est $\le1$.` },
        { t: R`On ne peut pas trancher sans condition en l'infini`, fb: R`Si : la minimalité tranche.` },
      ] },
    { id: "K6-q1", comp: "K6", type: "qcm", niveau: 1,
      enonce: R`Chaîne irréductible sur un espace fini, de loi invariante $\mu=(\frac16,\frac12,\frac13)$. Que vaut $E_2(T_2^+)$ ?`,
      choix: [
        { t: R`$2$`, ok: true, fb: R`Formule de Kac : $1/\mu(2)$.` },
        { t: R`$\frac12$`, fb: R`C'est $\mu(2)$, pas son inverse.` },
        { t: R`$0$`, fb: R`C'est le temps d'**atteinte** $T_2$ partant de 2 ; $T_2^+$ est un temps de **retour** ($n\ge1$).` },
        { t: R`$3$`, fb: R`Il s'agit de $1/\mu(2)$ et non du nombre d'états.` },
      ] },
    // ---------------------------------------------------------------- K7
    { id: "K7-q1", comp: "K7", type: "qcm", niveau: 1,
      enonce: R`(Examen 2026, Pb Q1a) Une chaîne **irréductible** possède une loi invariante. Que dit le cours ?`,
      choix: [
        { t: R`Elle est récurrente positive, la loi invariante est unique et charge tous les états`, ok: true, fb: R`Corrigé ; et $\mu(x)=1/E_x(T_x^+)$.` },
        { t: R`Elle est récurrente positive, mais la loi invariante peut ne pas être unique`, fb: R`L'irréductibilité donne l'unicité. La non-unicité vient de plusieurs classes closes.` },
        { t: R`Elle est apériodique`, fb: R`Non : la chaîne $1\leftrightarrow2$ a la loi uniforme invariante et est de période 2.` },
        { t: R`$X_n$ converge en loi vers cette loi`, fb: R`Il faut en plus l'apériodicité (Doblin).` },
      ] },
    { id: "K7-c1", comp: "K7", type: "cex", niveau: 1,
      enonce: R`Exemple de chaîne sur un espace fini dont la loi invariante n'est **pas** unique :`,
      choix: [
        { t: R`$P=I_2$ (deux états absorbants)`, ok: true, fb: R`Toute loi est invariante : deux classes closes. Les lois invariantes sont les mélanges des lois portées par chaque classe de récurrence.` },
        { t: R`$P=\begin{pmatrix}0&1\\1&0\end{pmatrix}$`, fb: R`Irréductible : loi invariante unique $(\frac12,\frac12)$, même si la chaîne est périodique.` },
        { t: R`$P=\begin{pmatrix}\frac12&\frac12\\\frac12&\frac12\end{pmatrix}$`, fb: R`Irréductible : unique.` },
        { t: R`une chaîne avec un état transitoire et une seule classe close`, fb: R`Une seule classe de récurrence : unique (les transitoires ne sont pas chargés).` },
      ] },
    { id: "K7-e1", comp: "K7", type: "err", niveau: 1,
      enonce: R`Une copie cherche la loi invariante de $P=\begin{pmatrix}\frac12&\frac12\\\frac14&\frac34\end{pmatrix}$ :`,
      lignes: [
        R`La chaîne est irréductible sur un espace fini : la loi invariante existe et est unique.`,
        R`On résout $Pv=v$ : $\frac12v_1+\frac12v_2=v_1$, d'où $v_1=v_2$.`,
        R`Il reste à normaliser pour obtenir une loi.`,
        R`Cette loi sera l'unique loi invariante, puisque la chaîne est finie et irréductible.`,
      ], fausse: 1,
      explication: R`$\mu$ est un vecteur **ligne** : il faut résoudre $\mu P=\mu$. L'équation $Pv=v$ a toujours le vecteur constant pour solution (car $P$ est stochastique), d'où le faux résultat. Ici $\mu(1)=\frac12\mu(1)+\frac14\mu(2)$ donne $\mu=(\frac13,\frac23)$. Pour vérifier un calcul, calculer $\mu P$.` },
    { id: "K7-h1", comp: "K7", type: "hyp", niveau: 2,
      enonce: R`Pour affirmer « les mesures invariantes de $P$ sont toutes proportionnelles », quelle hypothèse le Th. 5.7.5 demande-t-il ?`,
      choix: [
        { t: R`$P$ irréductible et récurrent`, ok: true, fb: R`Dans le cas transitoire, l'ensemble des mesures invariantes peut être vide ou de dimension $>1$.` },
        { t: R`$P$ irréductible`, fb: R`Insuffisant : dans le cas transitoire, il peut y avoir plusieurs mesures non proportionnelles (marche biaisée sur $\mathbb Z$ : comptage et $(p/q)^x$).` },
        { t: R`$P$ apériodique`, fb: R`Sans rapport.` },
        { t: R`$E$ fini`, fb: R`Insuffisant : deux classes closes donnent deux lois non proportionnelles.` },
      ] },
    // ---------------------------------------------------------------- K8
    { id: "K8-c1", comp: "K8", type: "cex", niveau: 2,
      enonce: R`Exemple de loi **invariante** mais **pas réversible** :`,
      choix: [
        { t: R`Marche tournante sur $\mathbb Z/3\mathbb Z$ : $P(i,i+1)=\frac23$, $P(i,i-1)=\frac13$, loi uniforme`, ok: true, fb: R`Bistochastique donc l'uniforme est invariante, mais $\frac13\cdot\frac23\ne\frac13\cdot\frac13$ : le bilan détaillé échoue (on tourne plus dans un sens). Critère de Kolmogorov : $(\frac23)^3\ne(\frac13)^3$.` },
        { t: R`Marche simple sur un graphe fini, $\mu\propto\deg$`, fb: R`Réversible.` },
        { t: R`Chaîne de naissance et de mort irréductible`, fb: R`Toujours réversible.` },
        { t: R`$P$ symétrique, loi uniforme`, fb: R`$P(x,y)=P(y,x)$ donne le bilan détaillé pour l'uniforme.` },
      ] },
    { id: "K8-q1", comp: "K8", type: "qcm", niveau: 1,
      enonce: R`(Examen 2026, Pb Q4b) Les colonnes de $P$ somment aussi à 1 ($P$ bistochastique). Conséquence ?`,
      choix: [
        { t: R`La mesure de comptage (la loi uniforme si $E$ est fini) est invariante`, ok: true, fb: R`$\sum_xP(x,y)=1$ pour tout $y$. C'est l'argument du corrigé pour le mélange « top to random ».` },
        { t: R`La loi uniforme est réversible`, fb: R`Seulement si $P$ est symétrique.` },
        { t: R`La chaîne est apériodique`, fb: R`Sans rapport : la permutation $\begin{pmatrix}0&1\\1&0\end{pmatrix}$ est bistochastique et de période 2.` },
        { t: R`La chaîne est irréductible`, fb: R`$I$ est bistochastique et n'est pas irréductible.` },
      ] },
    { id: "K8-t1", comp: "K8", type: "trou", niveau: 3,
      enonce: R`(Examen 2025, Ex. 2 Q4) $\mu$ réversible, $L=P-I$, $\varphi$ nulle hors d'un ensemble fini. On veut $\sum_{x,y}\mu(x)P(x,y)(\varphi(x)-\varphi(y))^2=2\langle-L\varphi,\varphi\rangle_\mu$. En développant le carré on obtient trois sommes.`,
      avant: [R`$\sum_{x,y}\mu(x)L(x,y)\varphi(x)^2=\sum_x\mu(x)\varphi(x)^2\sum_yL(x,y)=0$ car les lignes de $L$ somment à 0.`],
      apres: [R`Il reste $-2\sum_{x,y}\mu(x)L(x,y)\varphi(x)\varphi(y)=2\langle-L\varphi,\varphi\rangle_\mu$.`],
      choix: [
        { t: R`$\sum_{x,y}\mu(x)L(x,y)\varphi(y)^2=\sum_{x,y}\mu(y)L(y,x)\varphi(y)^2=0$ par réversibilité ($\mu(x)L(x,y)=\mu(y)L(y,x)$), puis même argument.`, ok: true, fb: R`C'est ce que fait le corrigé (l'invariance $\sum_x\mu(x)L(x,y)=0$ suffirait d'ailleurs pour ce terme).` },
        { t: R`$\sum_{x,y}\mu(x)L(x,y)\varphi(y)^2=0$ car les colonnes de $L$ somment à 0.`, fb: R`Les **colonnes** de $L$ ne somment pas à 0 en général ; il faut la réversibilité pour échanger les rôles.` },
        { t: R`Ce terme vaut $\sum_y\mu(y)\varphi(y)^2$ par invariance.`, fb: R`L'invariance donne $\sum_x\mu(x)L(x,y)=0$ : utilisable aussi, mais pas avec ce résultat.` },
        { t: R`Ce terme se simplifie avec le terme croisé.`, fb: R`Les termes ne se compensent pas ainsi.` },
      ] },
    // ---------------------------------------------------------------- K9
    { id: "K9-h1", comp: "K9", type: "hyp", niveau: 1,
      enonce: R`On veut : « la fraction du temps passé en $x$ tend p.s. vers $\mu(x)$ ». Hypothèses suffisantes ?`,
      choix: [
        { t: R`Chaîne irréductible récurrente positive de loi invariante $\mu$ (loi initiale quelconque)`, ok: true, fb: R`Th. 5.9.2 avec $f=\mathbf 1_x$, $g=1$.` },
        { t: R`Irréductible, récurrente positive **et apériodique**`, fb: R`L'apériodicité est inutile pour une moyenne temporelle ; elle sert pour la convergence de la **loi** de $X_n$.` },
        { t: R`$X_0\sim\mu$`, fb: R`Le théorème vaut pour toute loi initiale ; et sans irréductibilité, la limite peut être aléatoire.` },
        { t: R`Irréductible`, fb: R`Il faut la récurrence positive (sinon la fraction tend vers 0).` },
      ] },
    // ---------------------------------------------------------------- K10
    { id: "K10-c1", comp: "K10", type: "cex", niveau: 1,
      enonce: R`Exemple de chaîne irréductible récurrente positive pour laquelle $P^n(x,y)$ ne converge pas :`,
      choix: [
        { t: R`$P=\begin{pmatrix}0&1\\1&0\end{pmatrix}$`, ok: true, fb: R`Période 2 : $P^n(1,1)$ vaut alternativement 0 et 1. Les moyennes de Cesàro tendent vers $\frac12$.` },
        { t: R`$P=\begin{pmatrix}\frac12&\frac12\\\frac12&\frac12\end{pmatrix}$`, fb: R`Apériodique : $P^n$ est constante égale à $P$.` },
        { t: R`$P=I_2$`, fb: R`Pas irréductible, et $P^n=I$ converge.` },
        { t: R`la marche simple sur $\mathbb Z$`, fb: R`Récurrente nulle, pas positive (et $P^n(x,y)\to0$).` },
      ] },
    { id: "K10-h1", comp: "K10", type: "hyp", niveau: 1,
      enonce: R`Théorème de Doblin ($X_n\to\mu$ en loi pour toute loi initiale). Quelles hypothèses ?`,
      choix: [
        { t: R`Irréductible, récurrente positive, apériodique`, ok: true, fb: R`Th. 5.10.6.` },
        { t: R`Irréductible et récurrente positive`, fb: R`Il manque l'apériodicité.` },
        { t: R`Irréductible et apériodique`, fb: R`Il manque la récurrence positive (automatique en espace fini).` },
        { t: R`Réversible`, fb: R`Sans rapport direct.` },
      ] },
    { id: "K10-q1", comp: "K10", type: "qcm", niveau: 1,
      enonce: R`Distance en variation totale entre deux lois $\nu_1,\nu_2$ sur un ensemble dénombrable :`,
      choix: [
        { t: R`$\frac12\sum_x|\nu_1(x)-\nu_2(x)|$`, ok: true, fb: R`Lemme A.1.1 (iii) du poly ; elle est comprise entre 0 et 1.` },
        { t: R`$\sum_x|\nu_1(x)-\nu_2(x)|$`, fb: R`Il manque le facteur $\frac12$ (la distance vaut au plus 1).` },
        { t: R`$\max_x|\nu_1(x)-\nu_2(x)|$`, fb: R`C'est une autre distance, plus faible.` },
        { t: R`$\sum_x(\nu_1(x)-\nu_2(x))$`, fb: R`Vaut toujours 0.` },
      ] },
    { id: "K10-o1", comp: "K10", type: "outil", niveau: 1,
      enonce: R`(Examen 2026, Pb Q4a) Mélange « top to random » : $X_{n+1}=\sigma_nX_n$ avec $\sigma_n=(U_n,\dots,1)$. Comment justifier l'apériodicité ?`,
      choix: [
        { t: R`Si $U_n=1$, le cycle $(1)$ est l'identité : $P(x,x)=\frac1d>0$, d'où la période 1 (chaîne irréductible).`, ok: true, fb: R`Corrigé : « la chaîne peut rester sur place avec probabilité non nulle ».` },
        { t: R`La loi uniforme est invariante.`, fb: R`Sans rapport avec la période.` },
        { t: R`L'espace d'états est fini.`, fb: R`Une chaîne finie peut être périodique.` },
        { t: R`La matrice est bistochastique.`, fb: R`Une permutation est bistochastique et peut être périodique.` },
      ] },
    { id: "K10-o2", comp: "K10", type: "ordre", niveau: 3,
      enonce: R`(TD 10, Ex. 1 Q4) De 1, la chaîne entre dans la classe $\{4,6\}$ (irréductible, apériodique, loi $\mu$) au temps $T_6$, avec $P_1(T_6<\infty)=p_1$. Ordre de la preuve de $P_1(X_n=4)\to p_1\mu(4)$ ?`,
      etapes: [
        R`Markov forte au temps d'arrêt $T_6$ : $P_1(X_n=4)=\sum_{k\le n}P_1(T_6=k)P_6(X_{n-k}=4)$.`,
        R`Dans cette somme, pour chaque $k$ fixé, $P_6(X_{n-k}=4)\to\mu(4)$ quand $n\to\infty$ (Doblin sur la classe $\{4,6\}$, irréductible, récurrente positive, apériodique), et chaque terme est dominé par $P_1(T_6=k)$, sommable : convergence dominée.`,
        R`Donc $P_1(X_n=4)\to\sum_kP_1(T_6=k)\mu(4)=p_1\mu(4)$.`,
      ], explication: R`Corrigé du TD 10 (où l'on trouve $\frac13\cdot\frac23=\frac29$).` },
    // ---------------------------------------------------------------- K11
    { id: "K11-o1", comp: "K11", type: "ordre", niveau: 2,
      enonce: R`(Examen 2025, Ex. 2 Q2) Unicité pour le problème de Dirichlet : $\tilde f$ vérifie $L\tilde f=0$ sur $D$ et $\tilde f=0$ sur $\partial D$ ($D$ fini, $\tau<\infty$ p.s.). Ordre de la preuve par martingale ?`,
      etapes: [
        R`Prolonger $\tilde f$ par 0 ; $D$ fini donc $\tilde f$ bornée.`,
        R`$M_n=\tilde f(X_n)-\sum_{k<n}L\tilde f(X_k)$ est une martingale.`,
        R`Partant de $x\in D$, $X_k\in D$ pour $k<n\wedge\tau$, donc $M_{n\wedge\tau}=\tilde f(X_{n\wedge\tau})$.`,
        R`$\tilde f$ bornée et $\tau<\infty$ p.s. : théorème d'arrêt (domination), $\tilde f(x)=E_x(\tilde f(X_\tau))$.`,
        R`$X_\tau\in\partial D$ où $\tilde f=0$, donc $\tilde f(x)=0$.`,
      ], explication: R`Corrigé officiel (seconde méthode).` },
    { id: "K11-h1", comp: "K11", type: "hyp", niveau: 2,
      enonce: R`Représentation de Kakutani $f(x)=E_x(g(X_{T_{\partial D}}))$ comme **unique** solution de $Lf=0$ sur $D$, $f=g$ sur $\partial D$. Quelles hypothèses (Th. 5.6.5) ?`,
      choix: [
        { t: R`$D$ et $\partial D$ finis non vides, et $P_x(T_{\partial D}<\infty)=1$ pour tout $x\in D$`, ok: true, fb: R`Finitude pour la bornitude (théorème d'arrêt), sortie p.s. pour que $X_T$ ait un sens.` },
        { t: R`$D$ fini seulement`, fb: R`Il faut aussi que la chaîne sorte p.s.` },
        { t: R`la chaîne est irréductible récurrente`, fb: R`Cela garantit la sortie p.s. d'un $D$ fini, mais il faut aussi $\partial D$ fini et non vide (bornitude de $g$ et de la martingale arrêtée).` },
        { t: R`$g$ bornée seulement`, fb: R`Insuffisant pour l'unicité.` },
      ] },
    // ---------------------------------------------------------------- K12
    { id: "K12-q1", comp: "K12", type: "qcm", niveau: 1,
      enonce: R`Marche simple symétrique issue de 0, $T_1=\inf\{n:S_n=1\}$. Que valent $P(T_1<\infty)$ et $E(T_1)$ ?`,
      choix: [
        { t: R`$1$ et $+\infty$`, ok: true, fb: R`Récurrente donc $T_1<\infty$ p.s. ; si $E(T_1)<\infty$, Wald donnerait $1=E(S_{T_1})=E(T_1)\cdot0$ (partiel 2024-2025, Ex. 1 Q3).` },
        { t: R`$1$ et $1$`, fb: R`$T_1=1$ seulement si le premier pas est $+1$.` },
        { t: R`$\frac12$ et $+\infty$`, fb: R`La marche est récurrente : elle atteint 1 p.s.` },
        { t: R`$1$ et $2$`, fb: R`Pas de valeur finie possible (argument de Wald).` },
      ] },
    { id: "K12-o1", comp: "K12", type: "outil", niveau: 2,
      enonce: R`(Examen 2026, ruine, Q5) $S_n=\sum_{k\le n}(X_k-pE_k)$ i.i.d. de moyenne $\lambda-p/\mu>0$. Montrer que $\sup_nS_n=+\infty$ p.s.`,
      choix: [
        { t: R`LGN : $S_n/n\to\lambda-p/\mu>0$, donc $S_n\to+\infty$ p.s.`, ok: true, fb: R`Corrigé.` },
        { t: R`TLC.`, fb: R`Convergence en loi : insuffisant pour un énoncé presque sûr.` },
        { t: R`Théorème d'arrêt de Doob.`, fb: R`Pas besoin ici.` },
        { t: R`Récurrence de la marche simple.`, fb: R`Les pas ne sont pas $\pm1$ et la moyenne n'est pas nulle.` },
      ] },
  );
})(window.CONTENU);
/* ========================= Chapitre P : Poisson et temps continu ========================= */
(function (C) {
  const R = String.raw;
  C.competences.push(
    { id: "P1", ch: "P", titre: "Lois exponentielles : amnésie, compétition", poids: 3, deps: [], ref: "Lemmes 6.2.1, 6.11.7", preuve: false,
      fiche: R`**Exponentielle** $\mathrm{Exp}(\lambda)$ : densité $\lambda e^{-\lambda t}$ sur $\mathbb R_+$, $P(X>t)=e^{-\lambda t}$, moyenne $1/\lambda$ ($\lambda$ est une **intensité** : plus elle est grande, plus l'événement arrive tôt).
**Amnésie** (caractérise l'exponentielle) : $P(X>t+s\mid X>t)=P(X>s)$. Ce qui reste à attendre ne dépend pas de ce qu'on a déjà attendu.
**Compétition** : $U\sim\mathrm{Exp}(\lambda)$, $V\sim\mathrm{Exp}(\mu)$ indépendantes ⇒ $\min(U,V)\sim\mathrm{Exp}(\lambda+\mu)$, $P(U<V)=\frac{\lambda}{\lambda+\mu}$, et le minimum est indépendant de l'identité du gagnant.
**Version discrète** : la loi géométrique est la seule loi amnésique sur $\mathbb N^*$ (collectionneur de coupons).`,
      enonce: R`(Lemme 6.2.1) Pour $X$ sur $\mathbb R_+$ de loi $\ne\delta_0$ : la loi de $X$ est exponentielle ssi $\mathrm{Loi}(X-t\mid X>t)=\mathrm{Loi}(X)$ pour tout $t\ge0$. (Lemme 6.11.7) Si $U\sim\mathrm{Exp}(\lambda)$, $V\sim\mathrm{Exp}(\mu)$ indépendantes, $\min(U,V)\sim\mathrm{Exp}(\lambda+\mu)$ et $P(\min(U,V)=U)=\frac\lambda{\lambda+\mu}$.`,
      erreurs: [R`$P(U<V)=\frac{\mu}{\lambda+\mu}$ (inversion).`, R`$\min\sim\mathrm{Exp}(\lambda\mu)$.`, R`Confondre paramètre et moyenne.`] },
    { id: "P2", ch: "P", titre: "Processus de Poisson simple : caractérisations et lois", poids: 3, deps: ["P1"], ref: "Th. 6.5.2, Lemme 6.5.1", preuve: false,
      fiche: R`**Trois définitions équivalentes** (Th. 6.5.2) d'un PPS d'intensité $\lambda$ :
1. comptage de tops séparés par des durées i.i.d. $\mathrm{Exp}(\lambda)$ ;
2. accroissements **indépendants** sur des intervalles disjoints, $N_t-N_s\sim\mathrm{Poi}(\lambda(t-s))$ ;
3. accroissements indépendants, $P(\text{un top dans }[t,t+\varepsilon])\approx\lambda\varepsilon$, deux tops : $o(\varepsilon)$.
**Lois** (Lemme 6.5.1) : $N_t\sim\mathrm{Poi}(\lambda t)$ ; $T_n\sim\mathrm{Gamma}(n,\lambda)$, $E(T_n)=n/\lambda$ ; **sachant $N_t=n$, les tops sont $n$ points uniformes indépendants sur $[0,t]$, rangés dans l'ordre**, ce qui donne $E(T_k\mid N_t=n)=\frac{kt}{n+1}$ et $N_s\mid N_t=n\sim\mathrm{Bin}(n,s/t)$.
**Piège.** $N_s$ et $N_t$ ne sont pas indépendants ; $N_s$ et $N_t-N_s$ le sont.`,
      enonce: R`(Th. 6.5.2) Pour $N$ à valeurs dans $\mathbb N$, issu de 0, à trajectoires p.s. croissantes et continues à droite, et $\lambda>0$, sont équivalents : (i) $N$ compte des tops espacés par des durées i.i.d. de loi $\mathrm{Exp}(\lambda)$ ; (ii) pour $0\le t_0\le\dots\le t_n$, les accroissements $N_{t_i}-N_{t_{i-1}}$ sont indépendants de lois $\mathrm{Poi}(\lambda(t_i-t_{i-1}))$ ; (iii) accroissements indépendants avec $P(N_{t+\varepsilon}-N_t=0)=1-\lambda\varepsilon+o(\varepsilon)$ et $P(N_{t+\varepsilon}-N_t=1)=\lambda\varepsilon+o(\varepsilon)$, uniformément en $t\in\mathbb R_+$.`,
      erreurs: [R`$N_s$ et $N_t$ indépendants.`, R`$E(T_1\mid N_t=n)=t/n$.`] },
    { id: "P3", ch: "P", titre: "Markov forte, LGN et TLC pour le processus de Poisson", poids: 3, deps: ["P2", "K2", "F2"], ref: "Th. 6.4.2, 6.5.5", preuve: true,
      fiche: R`**Markov forte** (Th. 6.4.2) : en un temps d'arrêt $T$, sachant $T<\infty$, $(N_{T+t}-N_T)_t$ est un PPS$(\lambda)$ indépendant du passé. Le processus « recommence ».
**Temps long** (Th. 6.5.5) : $\frac{N_t}t\to\lambda$ p.s. et $\sqrt t(\frac{N_t}t-\lambda)\to\mathcal N(0,\lambda)$ en loi.
**Preuves attendues (examen 2026, Q2).** LGN : encadrer $N_t$ entre $N_{\lfloor t\rfloor}$ et $N_{\lfloor t\rfloor+1}$, sommes télescopiques de Poisson i.i.d. et LGN, ou bien $T_{N_t}\le t<T_{N_t+1}$ avec $T_n/n\to1/\lambda$. TLC : fonction caractéristique $E(e^{i\theta N_t})=e^{\lambda t(e^{i\theta}-1)}$ et développement limité.`,
      enonce: R`(Th. 6.4.2) Soit $N$ un PPS$(0,\lambda)$, $T$ un temps d'arrêt. Sachant $\{T<\infty\}$, $(N_{T+t}-N_T)_t$ est un PPS$(0,\lambda)$ indépendant de $\mathcal F_T$. (Th. 6.5.5) $N_t/t\to\lambda$ p.s. et $\sqrt t(N_t/t-\lambda)\to\mathcal N(0,\lambda)$ en loi.`,
      erreurs: [R`Variance limite $\lambda^2$ au lieu de $\lambda$.`, R`LGN sans encadrement.`] },
    { id: "P4", ch: "P", titre: "Amincissement et superposition", poids: 2, deps: ["P2"], ref: "TD 11 Ex. 1", preuve: false,
      fiche: R`**Amincissement.** On marque chaque top indépendamment, marque $j$ avec probabilité $\mu(j)$. Les processus des tops de chaque marque sont des PPS d'intensités $\lambda\mu(j)$, **indépendants** entre eux (résultat surprenant : savoir qu'il y a eu beaucoup de tops rouges ne dit rien sur les bleus).
**Superposition.** La réunion de PPS indépendants d'intensités $\lambda_i$ est un PPS d'intensité $\sum\lambda_i$, et chaque top vient du processus $i$ avec probabilité $\lambda_i/\sum\lambda_j$.`,
      enonce: R`(TD 11 Ex. 1) Si les tops d'un PPS$(\lambda)$ reçoivent des marques i.i.d. de loi $\mu$, indépendantes du processus, alors les processus $X^{(j)}$ des tops de marque $j$ sont indépendants, et $X^{(j)}$ est un PPS d'intensité $\lambda\mu(j)$.`, erreurs: [R`Oublier l'indépendance des sous-processus.`] },
    { id: "P5", ch: "P", titre: "Processus de Poisson composé", poids: 3, deps: ["P2", "F1"], ref: "Examen 2026, Ex. 1 Q3", preuve: false,
      fiche: R`$Z_t=\sum_{k=1}^{N_t}X_k$, $N$ PPS$(\lambda)$ **indépendant** des $X_k$ i.i.d. On conditionne par $N_t$ :
- $\varphi_{Z_t}(\theta)=E\big(\varphi_X(\theta)^{N_t}\big)=e^{\lambda t(\varphi_X(\theta)-1)}$ ;
- $E(Z_t)=\lambda t\,E(X)$, $\mathrm{Var}(Z_t)=\lambda t\,E(X^2)$ (et non $\lambda t\,\mathrm{Var}X$) ;
- $Z_t/t\to\lambda E(X)$ p.s. ; $\sqrt t(Z_t/t-\lambda E X)\to\mathcal N(0,\lambda E(X^2))$.
Ces calculs sont tombés à l'examen 2026 (sinistres d'une compagnie d'assurance).`,
      enonce: R`Examen 2026 Ex. 1 Q3 : $Z_t/t\to\lambda\mu$ p.s. et $\sqrt t(Z_t/t-\lambda\mu)\to\mathcal N(0,\mu a)$ avec $a=E(X_1^2)$ (notations de l'examen : intensité $\mu$, moyenne des sauts $\lambda$).`,
      erreurs: [R`$\mathrm{Var}Z_t=\lambda t\,\mathrm{Var}X$.`, R`Utiliser l'indépendance de $N$ et $X$ sans la citer.`] },
    { id: "P6", ch: "P", titre: "Paradoxe de l'autobus", poids: 1, deps: ["P2", "P1"], ref: "§6.7", preuve: false,
      fiche: R`Bus selon un PPS$(\lambda)$. En arrivant à un instant $t$ (grand), l'attente est $\mathrm{Exp}(\lambda)$ (amnésie) et le temps depuis le dernier bus aussi (à la limite) : l'intervalle qui contient $t$ dure en moyenne $\frac{1-e^{-\lambda t}}\lambda+\frac1\lambda\to\frac2\lambda$, **le double** de l'intervalle moyen $\frac1\lambda$. Explication du poly : fixer $t$ sélectionne l'intervalle $I_{N_t}$, dont l'indice $N_t$ dépend des longueurs des intervalles ; sa longueur n'est donc plus exponentielle. (Le poly distingue ce phénomène du biais par la taille de l'échantillonnage.)`,
      enonce: R`§6.7 Paradoxe de l'autobus (ou de l'inspection).`, erreurs: [R`Répondre $1/\lambda$ pour l'intervalle contenant $t$.`] },
    { id: "P7", ch: "P", titre: "Chaînes de Markov à temps continu", poids: 2, deps: ["P1", "K7"], ref: "Lemme 6.3.1, §6.9-6.13", preuve: false,
      fiche: R`**Construction.** En $x$, on attend un temps $\mathrm{Exp}(q(x))$ puis on saute en $y$ avec probabilité $Q(x,y)/q(x)$ (chaîne **sautée**). Générateur $Q$ : $Q(x,y)\ge0$ pour $x\ne y$, $Q(x,x)=-q(x)$, lignes de somme **0**.
**Loi invariante** : $\pi Q=0$. Si $\nu$ est invariante pour la chaîne sautée, $\pi(x)\propto\nu(x)/q(x)$ (on reste plus longtemps là où $q$ est petit).
**Non-explosion** (Lemme 6.3.1) : des horloges indépendantes $\mathrm{Exp}(\lambda_n)$, $0<\lambda_n<\infty$, avec $\sum1/\lambda_n=\infty$ ont une somme infinie p.s. (processus de Yule : $\lambda_n=n$).
**Pas aux annales.**`,
      enonce: R`(Lemme 6.3.1) Si $E_n\sim\mathrm{Exp}(\lambda_n)$, $0<\lambda_n<\infty$ : $\sum1/\lambda_n<\infty\Rightarrow P(\sum E_n=\infty)=0$ ; $\sum1/\lambda_n=\infty$ et indépendance $\Rightarrow P(\sum E_n=\infty)=1$.`,
      erreurs: [R`Loi invariante de la chaîne sautée prise pour celle du processus.`, R`Lignes du générateur qui somment à 1.`] },
    { id: "P8", ch: "P", titre: "Poissonisation : coupons, Yule, Pólya", poids: 2, deps: ["P2", "P4"], ref: "§6.8, TD 11", preuve: false,
      fiche: R`**L'idée.** Remplacer un nombre fixe $n$ d'essais par un nombre de Poisson, ou des instants discrets par les tops d'un PPS : les compteurs de chaque type deviennent **indépendants** (amincissement). On calcule dans le monde poissonisé, puis on revient au cas discret.
**Coupons** : $T=$ temps pour voir les $d$ types $=\sum_{i=1}^d G_i$, $G_i$ géométriques indépendantes de paramètres $\frac{d-i+1}d$, $E(T)=d\sum_{i\le d}\frac1i\approx d\log d$ (examen 2026, Pb Q2).
**Yule** : naissances au taux $n$ quand la population vaut $n$, $e^{-t}X_t\to$ une exponentielle.`,
      enonce: R`§6.8 Poissonisation d'une chaîne de Markov ; TD 11.`, erreurs: [R`Oublier de dépoissoniser.`] },
  );

  C.items.push(
    { id: "P1-q1", comp: "P1", type: "qcm", niveau: 1,
      enonce: R`$U\sim\mathrm{Exp}(1)$ et $V\sim\mathrm{Exp}(3)$ indépendantes. Quelle affirmation est juste ?`,
      choix: [
        { t: R`$P(U<V)=\frac14$ et $\min(U,V)\sim\mathrm{Exp}(4)$`, ok: true, fb: R`$P(U<V)=\frac{\lambda_U}{\lambda_U+\lambda_V}$ : l'horloge la plus **rapide** ($V$, intensité 3) gagne le plus souvent.` },
        { t: R`$P(U<V)=\frac34$`, fb: R`Inversion : intensité forte = petite durée moyenne. $V$ sonne en moyenne au temps $\frac13$, donc avant $U$.` },
        { t: R`$\min(U,V)\sim\mathrm{Exp}(3)$`, fb: R`$P(\min>t)=e^{-t}e^{-3t}$ : les intensités s'additionnent.` },
        { t: R`$\min(U,V)\sim\mathrm{Exp}(\frac34)$`, fb: R`Ce n'est pas la moyenne harmonique.` },
      ] },
    { id: "P1-c1", comp: "P1", type: "cex", niveau: 2,
      enonce: R`L'amnésie $P(X>t+s\mid X>t)=P(X>s)$ pour tous $s,t\ge0$ caractérise l'exponentielle **parmi les lois sur $\mathbb R_+$ différentes de $\delta_0$**. Quelle loi est amnésique sur les **entiers** $s,t$ seulement ?`,
      choix: [
        { t: R`La loi géométrique sur $\mathbb N^*$`, ok: true, fb: R`$P(X>n)=(1-p)^n$ : la version discrète (collectionneur de coupons, lancers jusqu'au premier succès).` },
        { t: R`La loi uniforme sur $\{1,\dots,6\}$`, fb: R`$P(X>3\mid X>2)=\frac34\ne P(X>1)=\frac56$.` },
        { t: R`La loi de Poisson`, fb: R`Pas amnésique.` },
        { t: R`La loi binomiale`, fb: R`Support borné : pas amnésique.` },
      ] },
    { id: "P2-q1", comp: "P2", type: "qcm", niveau: 1,
      enonce: R`$N$ PPS d'intensité $\lambda$, $0<s<t$. Lesquelles sont indépendantes ?`,
      choix: [
        { t: R`$N_s$ et $N_t-N_s$`, ok: true, fb: R`Accroissements sur des intervalles disjoints.` },
        { t: R`$N_s$ et $N_t$`, fb: R`$N_t=N_s+(N_t-N_s)\ge N_s$ : ils sont positivement corrélés, $\mathrm{Cov}(N_s,N_t)=\lambda s$.` },
        { t: R`$T_1$ et $T_2$`, fb: R`$T_2=T_1+(T_2-T_1)\ge T_1$ ; ce sont les **écarts** qui sont indépendants.` },
        { t: R`$N_t$ et $T_1$`, fb: R`Si $T_1>t$ alors $N_t=0$.` },
      ] },
    { id: "P2-q2", comp: "P2", type: "qcm", niveau: 2,
      enonce: R`$N$ PPS d'intensité $\lambda$, de premier temps de saut $T_1$. Que vaut $E(T_1\mid N_t=1)$ ?`,
      choix: [
        { t: R`$t/2$`, ok: true, fb: R`Sachant $N_t=1$, l'unique top est uniforme sur $[0,t]$, indépendamment de $\lambda$.` },
        { t: R`$1/\lambda$`, fb: R`C'est $E(T_1)$ sans conditionnement ; sachant qu'il y a exactement un top avant $t$, la loi change.` },
        { t: R`$\min(t,1/\lambda)$`, fb: R`Pas de formule de ce type : la loi conditionnelle est uniforme.` },
        { t: R`$t$`, fb: R`Le top n'est pas forcément à la fin de l'intervalle.` },
      ] },
    { id: "P3-o1", comp: "P3", type: "ordre", niveau: 2,
      enonce: R`(Examen 2026, Ex. 1 Q2) Preuve de $N_t/t\to\lambda$ p.s. pour un PPS. Ordre ?`,
      etapes: [
        R`Les accroissements $N_k-N_{k-1}$, $k\ge1$, sont i.i.d. de loi $\mathrm{Poi}(\lambda)$.`,
        R`LGN : $N_n/n=\frac1n\sum_{k\le n}(N_k-N_{k-1})\to\lambda$ p.s.`,
        R`Par monotonie, $N_{\lfloor t\rfloor}\le N_t\le N_{\lfloor t\rfloor+1}$, donc $\frac{N_{\lfloor t\rfloor}}{\lfloor t\rfloor}\frac{\lfloor t\rfloor}t\le\frac{N_t}t\le\frac{N_{\lfloor t\rfloor+1}}{\lfloor t\rfloor+1}\frac{\lfloor t\rfloor+1}t$, et les deux bornes tendent vers $\lambda$ par l'étape précédente.`,
      ], explication: R`Corrigé de l'examen 2026. Passer du temps entier au temps réel par monotonie est le point que les copies oublient.` },
    { id: "P3-q1", comp: "P3", type: "qcm", niveau: 1,
      enonce: R`TLC pour le PPS : $\sqrt t\big(\frac{N_t}t-\lambda\big)$ converge en loi vers :`,
      choix: [
        { t: R`$\mathcal N(0,\lambda)$`, ok: true, fb: R`$\mathrm{Var}(N_t)=\lambda t$, donc $\mathrm{Var}(\sqrt t\,N_t/t)=\lambda$.` },
        { t: R`$\mathcal N(0,\lambda^2)$`, fb: R`La variance d'une loi de Poisson est égale à sa moyenne, pas à son carré.` },
        { t: R`$\mathcal N(0,1)$`, fb: R`Il faudrait diviser encore par $\sqrt\lambda$.` },
        { t: R`$\mathrm{Poi}(\lambda)$`, fb: R`Non : c'est une limite gaussienne.` },
      ] },
    { id: "P4-c1", comp: "P4", type: "qcm", niveau: 2,
      enonce: R`Tops d'un PPS$(\lambda)$ marqués rouge (probabilité $p$) ou bleu, indépendamment. On observe 10 tops rouges dans $[0,1]$. Quelle est la loi du nombre de tops bleus dans $[0,1]$ ?`,
      choix: [
        { t: R`$\mathrm{Poi}(\lambda(1-p))$, sans changement`, ok: true, fb: R`Les processus rouge et bleu sont **indépendants** : l'information sur les rouges ne change rien aux bleus.` },
        { t: R`une loi binomiale de paramètre $1-p$`, fb: R`Ce serait vrai sachant le nombre **total** de tops, pas sachant les rouges.` },
        { t: R`$\mathrm{Poi}(\lambda)-10$`, fb: R`Les deux comptages sont indépendants.` },
        { t: R`proportionnelle à 10`, fb: R`Les comptages rouge et bleu sont indépendants : observer 10 rouges ne change pas la loi des bleus.` },
      ] },
    { id: "P5-e1", comp: "P5", type: "err", niveau: 1,
      enonce: R`Poisson composé $Z_t=\sum_{k\le N_t}X_k$, $N$ PPS$(\lambda)$ indépendant des $X_k$ i.i.d. de carré intégrable. Une copie calcule la variance :`,
      lignes: [
        R`$E(Z_t\mid N_t)=N_tE(X_1)$ par indépendance de $N$ et des $X_k$.`,
        R`$\mathrm{Var}(Z_t\mid N_t)=N_t\mathrm{Var}(X_1)$.`,
        R`$\mathrm{Var}(Z_t)=E(N_t)\mathrm{Var}(X_1)+\mathrm{Var}(N_t)E(X_1)^2$.`,
        R`$=\lambda t\,\mathrm{Var}(X_1)+\lambda t\,E(X_1)^2=\lambda t\,E(X_1)^2$.`,
      ], fausse: 3,
      explication: R`Simplification fausse : $\mathrm{Var}(X_1)+E(X_1)^2=E(X_1^2)$, pas $E(X_1)^2$. Le résultat correct est $\lambda t\,E(X_1^2)$. Les trois premières lignes sont justes.` },
    { id: "P5-o1", comp: "P5", type: "outil", niveau: 2,
      enonce: R`(Examen 2026, Ex. 1 Q3) $Z_t=\sum_{k\le N_t}X_k$, $N$ PPS$(\mu)$ indépendant des $X_k$ i.i.d. Calculer $\varphi_{Z_t}(\theta)$. Quelle stratégie ?`,
      choix: [
        { t: R`Conditionner par $N_t$ (indépendant des $X_k$) : $E(\varphi_X(\theta)^{N_t})=e^{\mu t(\varphi_X(\theta)-1)}$ (série de Poisson).`, ok: true, fb: R`Corrigé de l'examen ; puis développement limité de $\varphi_X$ pour le TLC.` },
        { t: R`TLC sur $\sum X_k$.`, fb: R`On demande une formule exacte à $t$ fixé.` },
        { t: R`Supposer $N_t=\mu t$.`, fb: R`$N_t$ est aléatoire : il faut conditionner, pas remplacer par la moyenne.` },
        { t: R`Utiliser que $Z$ est une martingale.`, fb: R`Faux en général (si $E X\ne0$), et sans rapport avec le calcul.` },
      ] },
    { id: "P7-q1", comp: "P7", type: "qcm", niveau: 2,
      enonce: R`Chaîne à temps continu de générateur $Q$, taux de sortie $q(x)$, chaîne sautée de loi invariante $\nu$. La loi invariante du processus est proportionnelle à :`,
      choix: [
        { t: R`$\nu(x)/q(x)$`, ok: true, fb: R`On visite $x$ en proportion $\nu(x)$ et on y reste en moyenne $1/q(x)$.` },
        { t: R`$\nu(x)$`, fb: R`Oublie la durée de séjour.` },
        { t: R`$\nu(x)q(x)$`, fb: R`Sens inverse : un grand $q(x)$ signifie un séjour **court**.` },
        { t: R`uniforme`, fb: R`Seulement si $\nu/q$ est constant ; en général, les états où l'on séjourne longtemps (petit $q$) pèsent plus.` },
      ] },
    { id: "P8-q1", comp: "P8", type: "qcm", niveau: 1,
      enonce: R`(Examen 2026, Pb Q2a) Collectionneur de coupons à $d$ types. Pourquoi $E(T)=d\sum_{i=1}^d\frac1i$ ?`,
      choix: [
        { t: R`$T=\sum_iG_i$ où $G_i$, le temps pour obtenir un $i$-ème type nouveau, est géométrique de paramètre $\frac{d-i+1}d$, de moyenne $\frac d{d-i+1}$.`, ok: true, fb: R`Corrigé (« jeu de pile ou face »).` },
        { t: R`Il faut $d$ tirages en moyenne pour chaque type, donc $d^2$.`, fb: R`Les types se collectent en parallèle.` },
        { t: R`$T\sim\mathrm{Geo}(1/d)$.`, fb: R`Seulement pour le **dernier** type.` },
        { t: R`$T$ suit une loi de Poisson de paramètre $d\log d$.`, fb: R`$T\ge d$ toujours, ce qui exclut une loi de Poisson ; c'est une somme de géométriques indépendantes.` },
      ] },
  );
})(window.CONTENU);

/* ========================= Chapitre B : mouvement brownien ========================= */
(function (C) {
  const R = String.raw;
  C.competences.push(
    { id: "B1", ch: "B", titre: "Mouvement brownien : définition, caractérisation, invariances", poids: 2, deps: ["F4"], ref: "Déf. 7.0.1, Th. 7.1.1", preuve: false,
      fiche: R`**Définition.** $B$ issu de 0, trajectoires **continues**, accroissements indépendants, $B_t-B_s\sim\mathcal N(0,t-s)$.
**Caractérisation (Th. 7.1.1).** $X$ continu issu de 0 est un MB ssi $X$ est un processus gaussien centré de covariance $E(X_sX_t)=s\wedge t$.
**Invariances.** Scaling : $(c^{-1/2}B_{ct})_t$ est un MB. Inversion : $(tB_{1/t})_t$ est un MB (prolongé par 0). Symétrie : $-B$. Markov : $(B_{s+t}-B_s)_t$ est un MB indépendant de $\mathcal F_s$.
**Pont brownien.** $W_t=B_t-tB_1$, covariance $s\wedge t-st$ ; c'est le MB conditionné à $B_1=0$.`,
      enonce: R`(Th. 7.1.1) Soit $X$ un processus sur $\mathbb R$, issu de 0, continu. Alors $X$ est un MB ssi $X$ est gaussien, centré, de covariance $E(X_tX_s)=s\wedge t$ pour tous $s,t$.`,
      erreurs: [R`Oublier la continuité.`, R`Covariance du pont $s\wedge t$.`] },
    { id: "B2", ch: "B", titre: "Martingales browniennes et temps d'atteinte", poids: 2, deps: ["B1", "M3"], ref: "Th. 7.1.5, Cor. 7.3.2", preuve: false,
      fiche: R`**Trois martingales.** $B_t$, $B_t^2-t$, $e^{\lambda B_t-\lambda^2t/2}$.
**Même méthode qu'en temps discret** (arrêt borné puis limite) : pour $a<0<b$ et $T=T_a\wedge T_b$, $P(B_T=b)=\frac{-a}{b-a}$, $E(T)=-ab$. Partant de $x$ : $P(B_T=b)=\frac{x-a}{b-a}$, $E(T)=(b-x)(x-a)$.
**Atteinte d'un seul niveau** $a>0$ : $T_a<\infty$ p.s. mais $E(T_a)=\infty$ ; transformée de Laplace $E(e^{-\lambda T_a})=e^{-a\sqrt{2\lambda}}$ (martingale exponentielle arrêtée, bornée).`,
      enonce: R`(Cor. 7.3.2) Pour $a>0$, $T_a=\inf\{t:B_t=a\}$ a pour transformée de Laplace $E(e^{-\lambda T_a})=e^{-a\sqrt{2\lambda}}$ et pour densité $t\mapsto\frac{a}{\sqrt{2\pi t^3}}e^{-a^2/(2t)}$.`,
      erreurs: [R`$E(T_a)<\infty$.`, R`Arrêt de Doob en $T_a$ sans borne.`] },
    { id: "B3", ch: "B", titre: "Principe de réflexion", poids: 2, deps: ["B1", "P3"], ref: "Th. 7.5.1, Cor. 7.5.2", preuve: false,
      fiche: R`**L'idée.** Après $T_a$, le MB repart de $a$ (Markov forte) de façon symétrique : on peut réfléchir la trajectoire.
- $P(S_t\ge a,B_t\le b)=P(B_t\ge2a-b)$ pour $a\ge0$, $b\le a$, avec $S_t=\sup_{s\le t}B_s$ ;
- en particulier $P(S_t\ge a)=2P(B_t\ge a)$, et $S_t\overset{d}{=}|B_t|$.
Avec le scaling, $P(B_t\ge x)=P(B_1\ge x/\sqrt t)$.`,
      enonce: R`(Cor. 7.5.2) Pour $B$ MB issu de 0 et $S_t=\sup_{s\le t}B_s$ : (ii) $P(S_t\ge a,B_t\le b)=P(B_t\ge2a-b)$ pour $a\ge0$, $b\le a$ ; (iii) $S_t$ et $|B_t|$ ont même loi.`,
      erreurs: [R`$P(S_t\ge a)=P(B_t\ge a)$ (facteur 2 oublié).`] },
    { id: "B4", ch: "B", titre: "Propriétés des trajectoires", poids: 2, deps: ["B1", "F2"], ref: "Th. 7.3.1, 7.6.6", preuve: true,
      fiche: R`**À savoir (Th. 7.3.1).** Blumenthal : un événement de $\mathcal F_{0^+}$ a probabilité 0 ou 1. P.s. : $B$ prend des valeurs $>0$ et $<0$ dans tout $[0,\varepsilon]$ ; $\limsup_{t\to\infty}B_t=+\infty$ et $\liminf=-\infty$ ; donc $B$ repasse par 0 pour des temps arbitrairement grands ; $B$ n'est monotone sur aucun intervalle. (Il n'est dérivable nulle part : résultat admis, mentionné dans le poly sans preuve.)
**Piège.** $\limsup|B_t|=+\infty$ mais $\liminf|B_t|=0$ : $|B_t|$ ne tend **pas** vers l'infini.
**LLI** (Th. 7.6.6) : $\limsup_{t\to\infty}\frac{B_t}{\sqrt{2t\log\log t}}=1$ p.s.`,
      enonce: R`(Th. 7.3.1) (iii) Presque sûrement, $\inf_tB_t=\liminf_{t\to\infty}B_t=-\infty$ et $\sup_tB_t=\limsup_{t\to\infty}B_t=+\infty$ (ceci n'implique pas que $|B_t|\to\infty$). (v) Presque sûrement, $t\mapsto B_t$ n'est monotone sur aucun intervalle non singleton.`,
      erreurs: [R`$|B_t|\to\infty$ p.s.`] },
  );
  C.items.push(
    { id: "B1-h1", comp: "B1", type: "hyp", niveau: 1,
      enonce: R`$X$ est un processus gaussien centré issu de 0 de covariance $s\wedge t$. Que faut-il de plus pour que ce soit un mouvement brownien (Th. 7.1.1) ?`,
      choix: [
        { t: R`la continuité des trajectoires`, ok: true, fb: R`La covariance ne détermine que les lois fini-dimensionnelles ; la continuité est une propriété des trajectoires.` },
        { t: R`des accroissements indépendants`, fb: R`Ils découlent déjà de la covariance (vecteur gaussien de covariance diagonale).` },
        { t: R`des accroissements stationnaires`, fb: R`Idem, conséquence de la covariance.` },
        { t: R`rien`, fb: R`Il manque la continuité.` },
      ] },
    { id: "B2-c1", comp: "B2", type: "qcm", niveau: 1,
      enonce: R`MB issu de 0, $T_1=\inf\{t:B_t=1\}$. Quelle affirmation est vraie ?`,
      choix: [
        { t: R`$T_1<\infty$ p.s. mais $E(T_1)=+\infty$`, ok: true, fb: R`Comme pour la marche simple : si $E(T_1)$ était fini, l'identité de Wald pour le brownien donnerait $1=E(B_{T_1})=0$. On le voit aussi sur la densité de Lévy, en $t^{-3/2}$.` },
        { t: R`$E(B_{T_1})=0$ par le théorème d'arrêt`, fb: R`$B_{T_1}=1$ : aucune des hypothèses du théorème d'arrêt n'est satisfaite.` },
        { t: R`$E(T_1)=1$`, fb: R`Faux : la moyenne est infinie (queue de la loi de Lévy en $t^{-1/2}$).` },
        { t: R`$P(T_1<\infty)=\frac12$`, fb: R`$\limsup B_t=+\infty$ p.s. : le niveau 1 est atteint p.s.` },
      ] },
    { id: "B3-q1", comp: "B3", type: "qcm", niveau: 1,
      enonce: R`$S_t=\sup_{s\le t}B_s$. Que vaut $P(S_t\ge a)$ pour $a>0$ ?`,
      choix: [
        { t: R`$2P(B_t\ge a)=P(|B_t|\ge a)$`, ok: true, fb: R`Réflexion : chaque trajectoire qui atteint $a$ et finit en dessous correspond à une trajectoire réfléchie qui finit au-dessus.` },
        { t: R`$P(B_t\ge a)$`, fb: R`Oublie les trajectoires qui ont dépassé $a$ puis sont redescendues.` },
        { t: R`$\frac12P(B_t\ge a)$`, fb: R`Sens inverse.` },
        { t: R`$1$`, fb: R`Seulement quand $t\to\infty$.` },
      ] },
    { id: "B4-o1", comp: "B4", type: "outil", niveau: 2,
      enonce: R`(TD 13, Ex. 1) On sait que p.s. $\limsup_{t\downarrow0}B_t/\sqrt t=+\infty$. Comment en déduire que, pour $s$ fixé, $t\mapsto B_t$ n'est p.s. pas dérivable à droite en $s$ ?`,
      choix: [
        { t: R`Propriété de Markov en $s$ : $(B_{s+t}-B_s)_t$ est un MB, donc $\limsup_{t\downarrow0}\frac{B_{s+t}-B_s}t\ge\limsup\frac{B_{s+t}-B_s}{\sqrt t}=+\infty$ p.s.`, ok: true, fb: R`Pour $t<1$, $\frac1t\ge\frac1{\sqrt t}$ ; le taux d'accroissement n'est pas borné.` },
        { t: R`Loi des grands nombres : $B_t/t\to0$.`, fb: R`C'est un comportement en temps long, pas au voisinage de $s$.` },
        { t: R`$B_t$ est gaussienne, donc pas dérivable.`, fb: R`Argument sans contenu : il faut un énoncé trajectoriel.` },
        { t: R`Le principe de réflexion.`, fb: R`Il donne la loi du maximum, pas la régularité locale.` },
      ] },
    { id: "B4-c1", comp: "B4", type: "qcm", niveau: 1,
      enonce: R`Lequel de ces énoncés sur le MB est **faux** ?`,
      choix: [
        { t: R`$|B_t|\to+\infty$ p.s. quand $t\to\infty$`, ok: true, fb: R`Faux : $B$ repasse par 0 indéfiniment. Le poly le souligne en note du Th. 7.3.1.` },
        { t: R`$\limsup_{t\to\infty}B_t=+\infty$ p.s.`, fb: R`Vrai (Th. 7.3.1 (iii)).` },
        { t: R`$B$ n'est monotone sur aucun intervalle p.s.`, fb: R`Vrai (Th. 7.3.1 (v)).` },
        { t: R`$B_t/t\to0$ p.s.`, fb: R`Vrai : LGN pour le MB (Th. 7.4.1).` },
      ] },
  );
})(window.CONTENU);
/* ========================= T : reconnaître l'outil ; simulations ========================= */
(function (C) {
  const R = String.raw;
  C.competences.push(
    { id: "T1", ch: "T", titre: "Reconnaître l'outil face à une question d'annale", poids: 5, deps: [], ref: "Annales", preuve: false,
      fiche: R`Comme aux échecs : on reconnaît un motif, puis on calcule. Avant d'écrire, pose-toi trois questions.
1. **Quel objet ?** Martingale (positive ? bornée ? dans $L^2$ ?), chaîne de Markov (irréductible ? finie ?), somme i.i.d., vecteur gaussien, processus de Poisson.
2. **Quel type de conclusion ?** Convergence p.s. (LGN, martingales, Borel-Cantelli), en loi (TLC, fonctions caractéristiques), égalité d'espérances (théorème d'arrêt, tour), probabilité exacte (premier pas, réflexion, martingale arrêtée).
3. **Quelles hypothèses dois-je vérifier ?** Écris-les explicitement dans la copie.
Ici, les énoncés sont tirés des annales (hors exercices réservés au test).`,
      enonce: "", erreurs: [] },
  );
  C.items.push(
    { id: "T1-1", comp: "T1", type: "outil", niveau: 2,
      enonce: R`(Examen 2025, Pb Q3e) $f(|\Delta_n|)$ est une sous-martingale **bornée**, $f$ injective croissante, et $|\Delta_n|$ n'est stationnaire à partir d'aucun rang. Montrer que $|\Delta_n|\to\infty$ p.s.`,
      choix: [
        { t: R`Convergence p.s. d'une sous-martingale bornée, puis : les valeurs $f(\mathbb N)$ sont discrètes, le seul point d'accumulation possible est $\lim_{n\to\infty}f(n)$.`, ok: true, fb: R`Corrigé : une suite à valeurs dans un ensemble discret qui converge sans être stationnaire tend vers le point d'accumulation.` },
        { t: R`LGN pour $\Delta_n$.`, fb: R`Les incréments ne sont pas indépendants (renforcement).` },
        { t: R`Théorème d'arrêt de Doob.`, fb: R`On cherche une convergence, pas une égalité d'espérances.` },
        { t: R`Récurrence de la marche simple.`, fb: R`$\Delta$ n'est pas une marche simple : ses probabilités de transition dépendent de $|\Delta_n|$.` },
      ] },
    { id: "T1-2", comp: "T1", type: "outil", niveau: 1,
      enonce: R`(Examen 2025, Ex. 2 Q1) Montrer que $f(x)=E_x\big(h(X_\tau)-\sum_{k<\tau}g(X_k)\big)$ vérifie $(P-I)f=g$ sur $D$.`,
      choix: [
        { t: R`Propriété de Markov faible au temps 1 (analyse au premier pas), en séparant le terme $k=0$.`, ok: true, fb: R`Corrigé : on conditionne par $X_1=y$ et la chaîne repart de $y$.` },
        { t: R`Théorème ergodique.`, fb: R`Il concerne le comportement en temps long, pas une équation exacte.` },
        { t: R`Théorème de Doblin.`, fb: R`Idem.` },
        { t: R`Inégalité maximale de Doob.`, fb: R`Sans rapport.` },
      ] },
    { id: "T1-3", comp: "T1", type: "outil", niveau: 2,
      enonce: R`(Examen 2026, ruine, Q7) Marche $S_n$ à pas i.i.d. **centrés** de variance $\sigma^2>0$. Montrer que $\sup_nS_n>c$ p.s. pour tout $c$.`,
      choix: [
        { t: R`Loi du logarithme itéré : $\limsup_nS_n/\sqrt{2n\log\log n}=\sigma>0$, donc $\limsup S_n=+\infty$.`, ok: true, fb: R`C'est l'indication de l'énoncé.` },
        { t: R`LGN.`, fb: R`Elle donne $S_n/n\to0$ : trop faible pour conclure.` },
        { t: R`TLC.`, fb: R`Convergence en loi : ne donne rien presque sûrement à elle seule.` },
        { t: R`Théorème d'arrêt.`, fb: R`Pas directement.` },
      ] },
    { id: "T1-4", comp: "T1", type: "outil", niveau: 1,
      enonce: R`(Examen 2026, Pb Q2b) Collectionneur de coupons, $A_i=\bigcap_{k\le m}\{Z_k\ne i\}$, $m=\lceil d\log d+cd\rceil$. Montrer $P(T>m)\le e^{-c}$.`,
      choix: [
        { t: R`$\{T>m\}=\bigcup_iA_i$, borne de l'union, indépendance $P(A_i)=(1-\frac1d)^m$, puis $1-x\le e^{-x}$.`, ok: true, fb: R`Corrigé : $d\,e^{-m/d}\le d\,e^{-\log d-c}=e^{-c}$.` },
        { t: R`Inégalité de Markov avec $E(T)=d\sum1/i$.`, fb: R`Donnerait une borne en $\frac{\log d+1}{\log d+c}$, bien moins bonne qu'une décroissance exponentielle en $c$.` },
        { t: R`TLC pour $T$.`, fb: R`Pas de borne explicite non asymptotique.` },
        { t: R`Borel-Cantelli.`, fb: R`On veut une borne à $d$ fixé, pas un énoncé presque sûr.` },
      ] },
    { id: "T1-5", comp: "T1", type: "outil", niveau: 2,
      enonce: R`(Partiel 2024, Ex. 2) Galton-Watson avec immigration, $m>1$ : $Y_n=Z_n/m^n$ vérifie $E(Y_n\mid\mathcal F_{n-1})=Y_{n-1}+\frac{m_+}{m^n}$. Montrer que $Y_n$ converge p.s.`,
      choix: [
        { t: R`C'est une sous-martingale positive, et $E(Y_n)=1+m_+\sum_{k\le n}m^{-k}$ est borné : sous-martingale bornée dans $L^1$ (Th. 4.8.4).`, ok: true, fb: R`Corrigé : on n'a pas de théorème pour les sous-martingales positives seules, il faut la bornitude $L^1$.` },
        { t: R`Martingale positive, donc convergente.`, fb: R`Ce n'est pas une martingale : le terme d'immigration la fait croître en moyenne.` },
        { t: R`Surmartingale positive.`, fb: R`C'est une **sous**-martingale.` },
        { t: R`LGN.`, fb: R`$Z_n$ n'est pas une somme i.i.d.` },
      ] },
    { id: "T1-6", comp: "T1", type: "outil", niveau: 1,
      enonce: R`(Partiel 2026, Ex. 1.2) $(S_k,S_n)$ est un vecteur gaussien centré, de variances $k$ et $n$ et de covariance $k$. Loi conditionnelle de $S_k$ sachant $S_n=x$ : outil ?`,
      choix: [
        { t: R`Régression gaussienne : $S_k-\frac knS_n$ est décorrélé de $S_n$, donc indépendant (vecteur gaussien) ; d'où $\mathcal N(\frac knx,k-\frac{k^2}n)$.`, ok: true, fb: R`Corrigé.` },
        { t: R`Formule de Bayes avec les densités, sans utiliser la gaussianité jointe.`, fb: R`Possible en principe mais beaucoup plus long ; et l'indépendance reste à justifier par la gaussianité jointe.` },
        { t: R`Théorème d'arrêt.`, fb: R`Sans rapport.` },
        { t: R`LGN.`, fb: R`Sans rapport : $n$ est fixé.` },
      ] },
    { id: "T1-7", comp: "T1", type: "outil", niveau: 2,
      enonce: R`(Examen 2025, Pb Q2d) On sait que $M_n\to M_\infty$ p.s. et que $M_n$ suit la loi uniforme sur $\{\frac{1+k}{n+2}:0\le k\le n\}$. Comment obtenir la loi de $M_\infty$ ?`,
      choix: [
        { t: R`La convergence p.s. entraîne la convergence en loi, et les lois uniformes discrètes convergent vers la loi uniforme sur $[0,1]$ : unicité de la limite en loi.`, ok: true, fb: R`Corrigé : « la convergence en loi fait le reste ».` },
        { t: R`$E(M_\infty)=E(M_0)=\frac12$ suffit à identifier la loi.`, fb: R`Une moyenne ne détermine pas une loi.` },
        { t: R`Théorème d'arrêt de Doob.`, fb: R`Sans rapport avec une loi limite.` },
        { t: R`TLC.`, fb: R`La limite n'est pas gaussienne.` },
      ] },
    { id: "T1-8", comp: "T1", type: "outil", niveau: 2,
      enonce: R`(TD 10, Ex. 1) Chaîne réductible : de 1, on est absorbé dans la classe $\{4,6\}$ (irréductible apériodique, loi $\mu=(\frac23,\frac13)$) avec probabilité $\frac13$. Calculer $\lim_nP_1(X_n=4)$.`,
      choix: [
        { t: R`Markov forte au temps d'entrée en 6, Doblin sur la classe $\{4,6\}$, puis convergence dominée : limite $\frac13\cdot\frac23=\frac29$.`, ok: true, fb: R`Corrigé du TD 10.` },
        { t: R`Théorème ergodique : la limite est $\mu(4)=\frac23$.`, fb: R`Il faut pondérer par la probabilité d'atteindre la classe ; et pour une limite de $P_1(X_n=4)$, c'est Doblin qu'il faut, pas le théorème ergodique.` },
        { t: R`La chaîne n'étant pas irréductible, la limite n'existe pas.`, fb: R`Elle existe ici car la classe d'arrivée est apériodique (pour $\{3,5\}$, de période 2, ce serait différent).` },
        { t: R`$\frac13$`, fb: R`C'est la probabilité d'entrer dans la classe, pas d'être en 4.` },
      ] },
    { id: "T1-9", comp: "T1", type: "outil", niveau: 1,
      enonce: R`(Examen 2025, Pb Q1b) Sans renforcement, $S_n(\alpha)=\sum_{k\le n}\mathbf 1_{\{X_k=\alpha\}}$ avec des $X_k$ i.i.d. équiprobables. Montrer $S_n(\alpha)/n\to\frac12$ p.s.`,
      choix: [
        { t: R`Loi forte des grands nombres pour des Bernoulli i.i.d.`, ok: true, fb: R`Corrigé.` },
        { t: R`TLC.`, fb: R`Donne la fluctuation en $\sqrt n$, en loi.` },
        { t: R`Théorème d'arrêt de Doob.`, fb: R`Il donne des égalités d'espérances à un temps d'arrêt, pas une convergence presque sûre.` },
        { t: R`Inégalité maximale de Doob.`, fb: R`Elle contrôle un maximum ; elle ne donne pas la limite.` },
      ] },
  );

  // ----------------------------------------------------------------- simulations
  C.simulations.push(
    { id: "sim-markov", simu: "markov", titre: "Chaîne de Markov : fréquences et loi de $X_n$", texte: R`Compare la **fraction du temps** passé dans chaque état (théorème ergodique, bleu) et la **loi** de $X_n$ (Doblin, orange). Choisis l'exemple de période 2 : les fréquences convergent quand même vers $\mu$, alors que la loi de $X_n$ oscille. Puis l'exemple réductible : la limite dépend de la classe où la chaîne est capturée.` },
    { id: "sim-poisson", simu: "poisson", titre: "Processus de Poisson, amincissement, autobus", texte: R`Fais varier $\lambda$ et la proportion $p$ de tops marqués. Le bouton « paradoxe de l'autobus » mesure la durée de l'intervalle qui contient un instant fixé : environ $2/\lambda$, le double de l'intervalle moyen.` },
    { id: "sim-doob", simu: "doob", titre: "Théorème d'arrêt : quand ça marche, quand ça échoue", texte: R`Sortie d'un intervalle borné : $E(S_T)=0$, comme le prédit le théorème d'arrêt. Atteinte du seul niveau $b=3$ : $E(S_{n\wedge T})=0$ pour tout $n$, mais $S_T=3$. Regarde où se cache la masse manquante.` },
  );
  C.items.push(
    { id: "K10-s1", comp: "K10", type: "simu", niveau: 1, simu: "markov", params: { preset: "periodique", fixe: true },
      enonce: R`Chaîne $1-2-3-4$ en ligne, de période 2. Lance la simulation et observe les barres.`,
      question: R`Que constates-tu quand $n$ est grand ?`,
      choix: [
        { t: R`Les fréquences (bleu) se rapprochent de $\mu$, mais la loi de $X_n$ (orange) alterne entre deux profils`, ok: true, fb: R`Théorème ergodique sans apériodicité, mais pas de Doblin : $P^n(1,\cdot)$ charge $\{1,3\}$ aux temps pairs et $\{2,4\}$ aux temps impairs.` },
        { t: R`La loi de $X_n$ converge vers $\mu$`, fb: R`Regarde deux temps consécutifs : la masse saute d'une sous-classe à l'autre.` },
        { t: R`Les fréquences ne convergent pas`, fb: R`Elles convergent : c'est le théorème ergodique, qui n'exige pas l'apériodicité.` },
        { t: R`Rien ne converge`, fb: R`Les fréquences convergent.` },
      ] },
    { id: "M3-s1", comp: "M3", type: "simu", niveau: 1, simu: "doob", params: { mode: "atteinte" },
      enonce: R`Marche simple issue de 0, arrêtée quand elle atteint $b=3$ (aucune barrière en bas). La simulation coupe à 400 pas.`,
      question: R`Pourquoi $E(S_{T_3})=3$ alors que $E(S_{n\wedge T_3})=0$ pour tout $n$ ?`,
      choix: [
        { t: R`Les trajectoires pas encore arrivées sont très négatives : elles compensent, et $(S_{n\wedge T})$ n'est pas uniformément intégrable`, ok: true, fb: R`On ne peut pas passer à la limite dans l'espérance.` },
        { t: R`Parce que la simulation est trop courte`, fb: R`Même avec une simulation infinie, $E(S_{n\wedge T})=0$ pour tout $n$ et $S_T=3$ : c'est structurel.` },
        { t: R`Parce que $T_3$ n'est pas un temps d'arrêt`, fb: R`C'en est un.` },
        { t: R`Parce que la marche n'atteint pas toujours 3`, fb: R`Elle l'atteint p.s. (récurrence).` },
      ] },
    { id: "P6-s1", comp: "P6", type: "simu", niveau: 1, simu: "poisson", params: { lambda: 1, p: 0 },
      enonce: R`Bus selon un processus de Poisson d'intensité $\lambda$. Appuie sur « Paradoxe de l'autobus ».`,
      question: R`L'intervalle entre deux bus qui contient ton arrivée dure en moyenne :`,
      choix: [
        { t: R`environ $2/\lambda$`, ok: true, fb: R`L'instant fixé sélectionne l'intervalle $I_{N_t}$, dont l'indice dépend des longueurs : l'attente reste $\mathrm{Exp}(\lambda)$, et le temps écoulé depuis le dernier bus aussi (à la limite), d'où $2/\lambda$.` },
        { t: R`$1/\lambda$`, fb: R`C'est la durée moyenne d'un intervalle **quelconque**, pas de celui qui contient ton arrivée.` },
        { t: R`$1/(2\lambda)$`, fb: R`Sens inverse.` },
        { t: R`$\lambda$`, fb: R`Homogénéité : une durée s'exprime en $1/\lambda$.` },
      ] },
  );
})(window.CONTENU);
/* ========================= Exercices longs (rédaction sur papier) =========================
   Énoncés tirés des annales et des TD (hors exercices réservés au test), corrigés détaillés
   d'après les éléments de solution officiels, grilles de correction. */
(function (C) {
  const R = String.raw;
  C.problemes.push(
    // ------------------------------------------------------------------------------------
    { id: "pb-chaine6", titre: "Une chaîne explicite à six états", source: "TD 9 Ex. 4 = TD 10 Ex. 1", duree: 35, comps: ["K3", "K7", "K6", "K5", "K10"],
      enonce: R`Soit $(X_n)$ la chaîne de Markov sur $\{1,\dots,6\}$ de matrice $$P=\begin{pmatrix}\frac14&\frac38&\frac38&0&0&0\\\frac1{10}&\frac12&\frac1{10}&0&0&\frac3{10}\\0&0&0&0&1&0\\0&0&0&\frac34&0&\frac14\\0&0&1&0&0&0\\0&0&0&\frac12&0&\frac12\end{pmatrix}$$ On note $T_i^+=\inf\{n\ge1:X_n=i\}$.`,
      questions: [
        { q: R`Déterminer les classes, les états récurrents et transitoires.`,
          corrige: R`Graphe : $1\leftrightarrow2$, $1\to3$, $2\to3$, $2\to6$, $3\to5\to3$, $4\leftrightarrow6$. Classes : $\{1,2\}$ (non close : on en sort vers 3 ou 6), $\{3,5\}$ (close), $\{4,6\}$ (close). Espace fini : $\{3,5\}$ et $\{4,6\}$ sont récurrentes, $\{1,2\}$ est transitoire.`,
          criteres: [R`Les trois classes sont correctes.`, R`Le statut récurrent/transitoire est justifié par « close / non close **en espace fini** ».`] },
        { q: R`Déterminer les mesures invariantes, puis $E_i(T_i^+)$ pour tout $i$.`,
          corrige: R`Résoudre $\mu P=\mu$ : les mesures invariantes sont $\alpha(\delta_3+\delta_5)+\beta(2\delta_4+\delta_6)$, $\alpha,\beta\ge0$ non tous deux nuls (rien sur les transitoires). Pour $i\in\{1,2\}$ : transitoire, donc $P_i(T_i^+=\infty)>0$ et $E_i(T_i^+)=\infty$. Pour $i\in\{3,5\}$ : $T_i^+=2$ p.s. Pour $i\in\{4,6\}$ : la chaîne restreinte à $\{4,6\}$ est irréductible de loi invariante $(\frac23,\frac13)$, d'où (Kac) $E_4(T_4^+)=\frac32$ et $E_6(T_6^+)=3$.`,
          criteres: [R`Mesures invariantes : deux paramètres, supportées par les classes de récurrence.`, R`$E_i(T_i^+)=\infty$ pour les transitoires, avec la raison.`, R`Kac appliqué sur la classe $\{4,6\}$ : $\frac32$ et $3$ ; et $2$ pour $\{3,5\}$.`] },
        { q: R`Calculer $p_1=P_1(T_6^+<\infty)$ et $p_2=P_2(T_6^+<\infty)$.`,
          corrige: R`Premier pas : $p_1=\frac14p_1+\frac38p_2+\frac38\cdot0$ (de 3, on ne quitte jamais $\{3,5\}$), $p_2=\frac1{10}p_1+\frac12p_2+\frac1{10}\cdot0+\frac3{10}\cdot1$. D'où $2p_1=p_2$ et $5p_2=p_1+3$, soit $p_1=\frac13$, $p_2=\frac23$.`,
          criteres: [R`Système du premier pas correct, avec les valeurs au bord justifiées ($P_3(\cdot)=0$, $P_6(T_6<\infty)=1$).`, R`$p_1=\frac13$, $p_2=\frac23$.`] },
        { q: R`Comportement de $P_1(X_n=4)$ et de $P_1(X_n=5)$ quand $n\to\infty$.`,
          corrige: R`Markov forte au temps $T_6$ : $P_1(X_n=4)=\sum_{k\le n}P_1(T_6=k)P_6(X_{n-k}=4)$. Sur $\{4,6\}$, la chaîne est irréductible apériodique (boucles), donc $P_6(X_m=4)\to\frac23$ (Doblin). Convergence dominée : $P_1(X_n=4)\to\frac23p_1=\frac29$.
Pour 5 : la classe $\{3,5\}$ est de période 2, on y entre toujours par 3. $P_1(X_n=5)$ ne converge pas : $P_1(X_{2n}=5)\to\frac{10}{21}$ (probabilité d'entrer en 3 à un temps impair) et $P_1(X_{2n+1}=5)\to\frac4{21}$ ; les deux limites somment à $\frac23=1-p_1$.`,
          criteres: [R`Décomposition par Markov forte et passage à la limite justifié (Doblin + convergence dominée) : $\frac29$.`, R`Non-convergence pour l'état 5, expliquée par la période 2 de $\{3,5\}$.`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-polya", titre: "Renforcement : absence et renforcement linéaire (urne de Pólya)", source: "Examen 2024-2025, Problème, parties 1 et 2", duree: 40, comps: ["M1", "M6", "M10", "K4", "F2"],
      enonce: R`Deux chemins $\alpha,\beta$ ; $X_n\in\{\alpha,\beta\}$ est le chemin du $n$-ième passant. $A_0=B_0=1$, $r:(0,\infty)\to(0,\infty)$ avec $r(x)\ge x$, $(U_n)$ i.i.d. uniformes sur $[0,1]$, et $(X_{n+1},A_{n+1},B_{n+1})=(\alpha,r(A_n),B_n)$ si $U_{n+1}\le\frac{A_n}{A_n+B_n}$, $(\beta,A_n,r(B_n))$ sinon. $S_n(\alpha)=\sum_{k\le n}\mathbf 1_{\{X_k=\alpha\}}$, $S_n(\beta)=n-S_n(\alpha)$.`,
      questions: [
        { q: R`Absence de renforcement, $r(x)=x$. Montrer que $S(\alpha)$ est une marche aléatoire d'incréments de Bernoulli symétriques, puis que $S_n(\alpha)/n\to\frac12$ p.s.`,
          corrige: R`$A_n=B_n=1$ pour tout $n$, donc $X_{n+1}=\alpha$ ssi $U_{n+1}\le\frac12$ : les $\mathbf 1_{\{X_k=\alpha\}}$ sont i.i.d. de Bernoulli$(\frac12)$. LGN forte : $S_n(\alpha)/n\to\frac12$ p.s.`,
          criteres: [R`Récurrence $A_n=B_n=1$ et indépendance des $U_k$ citées.`, R`LGN forte invoquée (variables bornées donc intégrables).`] },
        { q: R`Toujours sans renforcement : montrer que $S(\alpha)-S(\beta)$ est une marche simple symétrique sur $\mathbb Z$ et que $\liminf_n|S_n(\alpha)-S_n(\beta)|=0$ p.s.`,
          corrige: R`L'incrément vaut $+1$ si $U_{n+1}\le\frac12$, $-1$ sinon : marche simple symétrique. C'est une chaîne irréductible récurrente sur $\mathbb Z$ : chaque état, en particulier 0, est visité infiniment souvent p.s.`,
          criteres: [R`Incréments i.i.d. $\pm1$ équiprobables.`, R`Récurrence de la marche simple sur $\mathbb Z$ citée pour conclure.`] },
        { q: R`Renforcement linéaire, $r(x)=1+x$. Montrer $A_n=1+S_n(\alpha)$, puis que $M_n=\frac{1+S_n(\alpha)}{n+2}$ est une martingale pour la filtration de $(U_n)$.`,
          corrige: R`Récurrence immédiate. Puis $E(1+S_{n+1}(\alpha)\mid\mathcal F_n)=1+S_n(\alpha)+P(U_{n+1}\le\frac{1+S_n(\alpha)}{n+2}\mid\mathcal F_n)=(1+S_n(\alpha))\frac{n+3}{n+2}$ (gel : $S_n(\alpha)$ est $\mathcal F_n$-mesurable, $U_{n+1}$ indépendante de $\mathcal F_n$). En divisant par $n+3$ : $E(M_{n+1}\mid\mathcal F_n)=M_n$. Adaptation et intégrabilité ($0\le M_n\le1$) sont claires.`,
          criteres: [R`Adaptation et intégrabilité mentionnées.`, R`Calcul de l'espérance conditionnelle par gel, avec la justification d'indépendance.`, R`Normalisation par $n+3$ correcte.`] },
        { q: R`Montrer que $M_n$ converge p.s. vers $M_\infty\in[0,1]$, que $M_n$ est uniforme sur $\{\frac{1+k}{n+2}:0\le k\le n\}$, et en déduire la loi de $M_\infty$.`,
          corrige: R`$M$ est une martingale à valeurs dans $[0,1]$, donc bornée dans $L^2$ : convergence p.s. et dans $L^2$ (Th. 4.8.1) ; la limite est dans $[0,1]$. Loi : récurrence sur $n$ ($P(S_n(\alpha)=k)=\frac1{n+1}$ ; vérifier que la formule se propage). Une loi uniforme discrète sur $\{\frac{1+k}{n+2}\}$ converge en loi vers la loi uniforme sur $[0,1]$, et la convergence p.s. entraîne la convergence en loi : $M_\infty\sim\mathcal U([0,1])$.`,
          criteres: [R`Théorème de convergence cité avec son hypothèse (bornitude).`, R`Récurrence pour la loi uniforme discrète.`, R`Identification de la loi limite : p.s. ⇒ en loi, et limite des lois uniformes discrètes.`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-renf-geo", titre: "Renforcement géométrique : un chemin finit par gagner", source: "Examen 2024-2025, Problème, partie 3", duree: 45, comps: ["M6", "M1", "K2", "F2"],
      enonce: R`Même modèle qu'à l'exercice « Renforcement » avec $r(x)=\rho x$, $\rho>1$. On a $A_n=\rho^{S_n(\alpha)}$, $B_n=\rho^{S_n(\beta)}$. Soit $\Delta_n=S_n(\alpha)-S_n(\beta)$. On admet que $P(|\Delta_{n+1}|=|\Delta_n|+1\mid\mathcal F_n)=\frac{\rho^{|\Delta_n|}}{1+\rho^{|\Delta_n|}}$ si $\Delta_n\ne0$ (et 1 si $\Delta_n=0$), $P(|\Delta_{n+1}|=|\Delta_n|-1\mid\mathcal F_n)=\frac1{1+\rho^{|\Delta_n|}}$ si $\Delta_n\ne0$.`,
      questions: [
        { q: R`Soit $f:\mathbb N\to\mathbb R$ avec $f(1)\ge f(0)$ et $\rho^\ell(f(\ell+1)-f(\ell))=f(\ell)-f(\ell-1)$ pour $\ell\ge1$. Montrer que $f(|\Delta_n|)$ est une sous-martingale.`,
          corrige: R`Si $\Delta_n=\ell\ne0$ en valeur absolue : $E(f(|\Delta_{n+1}|)\mid\mathcal F_n)-f(\ell)=\frac{\rho^\ell(f(\ell+1)-f(\ell))-(f(\ell)-f(\ell-1))}{1+\rho^\ell}=0$. Si $\Delta_n=0$ : le pas est forcé vers 1, d'où un accroissement moyen $f(1)-f(0)\ge0$. Donc $E(f(|\Delta_{n+1}|)\mid\mathcal F_n)=f(|\Delta_n|)+(f(1)-f(0))\mathbf 1_{\{\Delta_n=0\}}\ge f(|\Delta_n|)$.`,
          criteres: [R`Distinction des cas $\Delta_n=0$ et $\Delta_n\ne0$.`, R`Calcul exact de l'espérance conditionnelle dans le cas $\Delta_n\ne0$ (elle vaut $f(\ell)$).`] },
        { q: R`Avec $f(0)=0$ et $f(n)=\sum_{k=0}^{n-1}\rho^{-k(k+1)/2}$, montrer que $f(|\Delta_n|)$ converge p.s.`,
          corrige: R`Cette $f$ vérifie la relation (rapport des incréments $\rho^{-\ell}$) et $f(1)=1\ge f(0)$. Elle est bornée par $\sum_k\rho^{-k(k+1)/2}<\infty$. Une sous-martingale bornée est bornée dans $L^1$ : elle converge p.s. (Th. 4.8.4).`,
          criteres: [R`Vérification que $f$ convient.`, R`$f$ bornée ⇒ sous-martingale bornée dans $L^1$ ⇒ convergence p.s., théorème cité.`] },
        { q: R`En déduire que $|\Delta_n|\to\infty$ p.s.`,
          corrige: R`$f$ est injective et croissante, donc $f(|\Delta_n|)$ prend ses valeurs dans l'ensemble discret $f(\mathbb N)$, dont le seul point d'accumulation est $\lim f=\sum_k\rho^{-k(k+1)/2}$. $|\Delta_n|$ n'est stationnaire à partir d'aucun rang (il change de $\pm1$ à chaque pas), donc $f(|\Delta_n|)$ ne l'est pas non plus ; une suite convergente à valeurs dans un ensemble discret qui n'est pas stationnaire converge vers un point d'accumulation : $f(|\Delta_n|)\to\lim f$, donc $|\Delta_n|\to\infty$.`,
          criteres: [R`Argument « valeurs discrètes + non stationnaire ⇒ limite = point d'accumulation ».`, R`Utilisation explicite de l'injectivité de $f$.`] },
        { q: R`Montrer que la probabilité que $|\Delta|$ soit croissante à partir du rang $N$, sachant $|\Delta_N|=d\ge1$, vaut $p_d=\prod_{k\ge d}\frac1{1+\rho^{-k}}$, et en déduire que p.s. $|\Delta|$ est croissante à partir d'un certain rang. Que fait $(X_n)$ ?`,
          corrige: R`Markov (la suite $|\Delta|$ est une chaîne de Markov) : produit des probabilités de monter à chaque pas, $\frac{\rho^k}{1+\rho^k}=\frac1{1+\rho^{-k}}$, indépendant de $N$ ; $p_d\uparrow1$ car $\sum\rho^{-k}<\infty$. Pour $d=0$ le premier pas est forcé, on pose $p_0:=p_1$. Puis $P(\exists N,\forall n\ge N\text{ croissance})\ge\sup_N\sum_dp_dP(|\Delta_N|=d)\ge p_D\sup_NP(|\Delta_N|\ge D)$ et $P(|\Delta_N|\ge D)\to1$ par la question précédente ; $D\to\infty$ conclut. Donc p.s. un des deux chemins est choisi par tous les passants à partir d'un certain rang ; par symétrie, $X_n$ converge en loi vers la loi uniforme sur $\{\alpha,\beta\}$.`,
          criteres: [R`Produit infini et sa convergence vers 1.`, R`Passage « pour tout $D$ » ⇒ probabilité 1, avec l'usage de $|\Delta_N|\to\infty$.`, R`Conclusion sur $X_n$ (absorption et symétrie).`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-dirichlet", titre: "Problème de Dirichlet inhomogène et fonction de Green", source: "Examen 2024-2025, Exercice 2, questions 1 à 5", duree: 40, comps: ["K11", "K2", "K8", "M3"],
      enonce: R`$(X_n)$ chaîne de Markov sur $E$ au plus dénombrable, de noyau $P$, $L=P-I$. $D\subset E$, $\partial D=\{y\notin D:\exists x\in D,P(x,y)>0\}$, $\bar D=D\cup\partial D$, $D$ et $\partial D$ finis non vides, $\tau=\inf\{n:X_n\in\partial D\}$ avec $E_x(\tau)<\infty$ pour tout $x\in D$.`,
      questions: [
        { q: R`Montrer que pour $g:D\to\mathbb R$ et $h:\partial D\to\mathbb R$, $f(x)=E_x\big(h(X_\tau)-\sum_{0\le k<\tau}g(X_k)\big)$ est bien définie et vérifie $Lf=g$ sur $D$, $f=h$ sur $\partial D$.`,
          corrige: R`Bien définie : $|h(X_\tau)-\sum_{k<\tau}g(X_k)|\le\|h\|_\infty+\|g\|_\infty\tau$, intégrable car $E_x(\tau)<\infty$ (et $h,g$ bornées car $D,\partial D$ finis). Sur $\partial D$ : $\tau=0$, $f=h$. Pour $x\in D$, $\tau\ge1$ et Markov faible au temps 1 : $E_x(h(X_\tau))=\sum_yP(x,y)E_y(h(X_\tau))$ et $E_x(\sum_{k<\tau}g(X_k))=g(x)+\sum_yP(x,y)E_y(\sum_{k<\tau}g(X_k))$. Donc $f(x)=-g(x)+(Pf)(x)$, i.e. $Lf(x)=g(x)$.`,
          criteres: [R`Intégrabilité justifiée par $E_x(\tau)<\infty$ et bornitude.`, R`Cas $x\in\partial D$ traité.`, R`Markov faible au temps 1, terme $k=0$ isolé.`] },
        { q: R`Montrer que cette solution est unique.`,
          corrige: R`Par linéarité, il suffit qu'une solution $\tilde f$ avec $g=0$, $h=0$ soit nulle. Martingale : $M_n=\tilde f(X_n)-\sum_{k<n}L\tilde f(X_k)$ est une martingale ; sous $P_x$, $x\in D$, $M_{n\wedge\tau}=\tilde f(X_{n\wedge\tau})$, bornée ; $\tau<\infty$ p.s. : arrêt de Doob, $\tilde f(x)=E_x(\tilde f(X_\tau))=0$. (Ou principe du maximum.)`,
          criteres: [R`Réduction au problème homogène par linéarité.`, R`Martingale identifiée et théorème d'arrêt avec hypothèse vérifiée (bornitude, $\tau<\infty$).`] },
        { q: R`Soit $G_D(x,y)$ le nombre moyen de passages en $y$ partant de $x$ avant $\tau$. Montrer que $G_D=-L^{-1}$ sur les fonctions nulles sur $\partial D$.`,
          corrige: R`Avec $h=0$ et $g=-\mathbf 1_{\{y\}}$, la question 1 donne $f(x)=E_x(\sum_{k<\tau}\mathbf 1_{\{X_k=y\}})=G_D(x,y)$, donc $-LG_D(\cdot,y)=\mathbf 1_{\{y\}}$ et $G_D(\cdot,y)=0$ sur $\partial D$. Par linéarité, pour $g$ sur $D$, $G_Dg=-f$ où $f$ résout le problème avec $h=0$, donc $LG_Dg=-g$ : $G_D=-L^{-1}$.`,
          criteres: [R`Choix $g=-\mathbf 1_{\{y\}}$, $h=0$.`, R`Conclusion opératorielle par linéarité et unicité.`] },
        { q: R`On suppose la chaîne irréductible avec une mesure réversible $\mu$. Montrer que pour $\varphi$ nulle sur $\partial D$ (et hors de $\bar D$), $-\sum_{x,y}\mu(x)L(x,y)\varphi(x)\varphi(y)=\frac12\sum_{x,y}\mu(x)P(x,y)(\varphi(x)-\varphi(y))^2$, puis que $(\varphi_1,\varphi_2)\mapsto\langle-L\varphi_1,\varphi_2\rangle_\mu$ est un produit scalaire.`,
          corrige: R`$P(x,y)=L(x,y)$ pour $x\ne y$ ; développer le carré : le premier terme est nul (lignes de $L$ de somme 0), le troisième aussi par réversibilité ($\mu(x)L(x,y)=\mu(y)L(y,x)$, puis lignes de somme 0) ; il reste $-2\sum\mu(x)L(x,y)\varphi(x)\varphi(y)$. Produit scalaire : symétrie par réversibilité, positivité par la formule, définie : $\mu>0$ (irréductible), si la forme est nulle, $\varphi(x)=\varphi(y)$ dès que $P(x,y)>0$, donc $\varphi$ constante par irréductibilité, donc nulle car nulle sur $\partial D$.`,
          criteres: [R`Développement et usage de la réversibilité pour le troisième terme.`, R`Les trois propriétés du produit scalaire, dont la définie positivité via l'irréductibilité.`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-ruine", titre: "Ruine d'une compagnie d'assurance", source: "Examen 2025-2026, Exercice 1", duree: 45, comps: ["P2", "P3", "P5", "F2", "K12", "K2"],
      enonce: R`$Y_t=c+pt-Z_t$, $Z_t=\sum_{k=1}^{N_t}X_k$ ; $(X_k)$ i.i.d. de moyenne $\lambda$, $a=E(X_1^2)$, $a-\lambda^2>0$ ; $N$ PPS d'intensité $\mu$, de temps de sauts $(T_n)$, indépendant des $X_k$ ; $p>0$, $c\ge0$. Temps de ruine $\tau=\inf\{t:Y_t<0\}$.`,
      questions: [
        { q: R`Allure des trajectoires de $Y$ (monotones ? continues ?).`,
          corrige: R`Càdlàg, affines de pente $p$ entre les sauts, saut de $-X_n$ à l'instant $T_n$. Pas monotones (montent entre les sauts, descendent aux sauts si $X_n>0$), pas continues : une infinité de sauts p.s. car $X_k\ne0$ avec probabilité $>0$ (variance non nulle).`,
          criteres: [R`Description correcte (affine par morceaux, sauts de $-X_n$).`, R`Réponse justifiée aux deux questions.`] },
        { q: R`Rappeler la preuve de $N_t/t\to\mu$ p.s. et $\sqrt t(N_t/t-\mu)\to\mathcal N(0,\mu)$.`,
          corrige: R`LGN : accroissements $N_k-N_{k-1}$ i.i.d. $\mathrm{Poi}(\mu)$ ; LGN aux temps entiers, puis encadrement monotone $N_{\lfloor t\rfloor}\le N_t\le N_{\lfloor t\rfloor+1}$. TLC : $E(e^{i\theta\sqrt t(N_t/t-\mu)})=e^{-i\mu\theta\sqrt t}e^{\mu t(e^{i\theta/\sqrt t}-1)}\to e^{-\mu\theta^2/2}$ par développement limité, puis théorème de Lévy.`,
          criteres: [R`LGN avec le passage au temps réel par monotonie.`, R`TLC par fonction caractéristique, développement à l'ordre 2 correct.`] },
        { q: R`Montrer $Z_t/t\to\lambda\mu$ p.s. et $\sqrt t(Z_t/t-\lambda\mu)\to\mathcal N(0,\mu a)$.`,
          corrige: R`$\frac{Z_t}t=\frac{X_1+\dots+X_{N_t}}{N_t}\frac{N_t}t\to\lambda\mu$ (LGN pour les $X_k$, $N_t\to\infty$ p.s.). TLC : $\varphi_{Z_t}(\theta)=E(\varphi_X(\theta)^{N_t})=e^{\mu t(\varphi_X(\theta)-1)}$ (conditionnement par $N_t$, indépendance) et $\varphi_X(\theta)=1+i\lambda\theta-\frac a2\theta^2+o(\theta^2)$ donnent la limite $e^{-\mu a\theta^2/2}$.`,
          criteres: [R`Factorisation et deux LGN, avec $N_t\to\infty$.`, R`Fonction caractéristique du Poisson composé par conditionnement, en citant l'indépendance.`, R`Variance limite $\mu a$ (et non $\mu(a-\lambda^2)$).`] },
        { q: R`Montrer que $P(\tau<\infty)=P(\sup_nS_n>c)$ où $S_n=\sum_{k\le n}(X_k-pE_k)$, $E_k=T_k-T_{k-1}$.`,
          corrige: R`$Y$ croît entre les sauts : il ne peut passer sous 0 qu'à un instant de saut. Or $Y_{T_n}=c+pT_n-\sum_{k\le n}X_k=c-S_n$. Donc $\{\tau<\infty\}=\{\exists n:S_n>c\}$.`,
          criteres: [R`Argument « ruine seulement aux sauts ».`, R`Calcul de $Y_{T_n}$.`] },
        { q: R`En déduire que si $p<\lambda\mu$ alors $P(\tau<\infty)=1$.`,
          corrige: R`$S_n$ somme de $n$ v.a. i.i.d. de moyenne $\lambda-p/\mu>0$ : LGN, $S_n\to+\infty$ p.s., donc $\sup S_n=\infty$.`,
          criteres: [R`Moyenne $\lambda-p/\mu$ calculée ($E(E_k)=1/\mu$) et LGN.`] },
        { q: R`Montrer que si $p>\lambda\mu$ alors $P(\tau<\infty)<1$.`,
          corrige: R`$S_n\to-\infty$ p.s. Par l'absurde : si $\tau_1=\inf\{n:S_n>c\}$ était fini p.s., Markov forte en $\tau_1$ donne que $(S_{\tau_1+n}-S_{\tau_1})_n$ a la loi de $S$ ; en itérant, $S$ dépasserait $kc$ pour tout $k$, d'où $\limsup S_n=+\infty$ p.s., contradiction. (Si $c=0$ : les dépassements successifs $S_{\sigma_k}-S_{\sigma_{k-1}}>0$ sont i.i.d. par Markov forte, donc $S_{\sigma_k}\to+\infty$ : même contradiction.)`,
          criteres: [R`Raisonnement par l'absurde avec Markov forte (temps d'arrêt, loi de la suite après $\tau_1$).`, R`Contradiction avec $S_n\to-\infty$.`] },
        { q: R`Montrer que si $p=\lambda\mu$ alors $P(\tau<\infty)=1$.`,
          corrige: R`Pas centrés de variance $\sigma^2=(a-\lambda^2)+p^2/\mu^2>0$ ; LLI : $\limsup S_n/\sqrt{2n\log\log n}=\sigma>0$, donc $\sup S_n=+\infty$ p.s.`,
          criteres: [R`LLI avec la variance des pas (non nulle).`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-tfs", titre: "Chaînes de Markov : cours, coupons, mélange de cartes", source: "Examen 2025-2026, Problème, parties 1, 2 et 4", duree: 45, comps: ["K7", "K4", "K3", "K8", "P8", "K10", "K1"],
      enonce: R`Pour une CM irréductible de loi invariante $\mu$, un temps fort de stationnarité (TFS) est un temps d'arrêt $T$ tel que $T$ et $X_T$ sont indépendants et $X_T\sim\mu$.`,
      questions: [
        { q: R`(a) Une CM irréductible possédant une loi invariante est-elle récurrente positive ? La loi invariante est-elle unique ? Charge-t-elle tous les états ? (b) Exemple de chaîne irréductible avec une mesure invariante mais pas de loi invariante. (c) Exemple sans mesure invariante.`,
          corrige: R`(a) Oui, oui, oui (cours). (b) Marche simple sur $\mathbb Z$ (récurrente nulle) : multiples de la mesure de comptage. (c) Processus de Derman : $E=\mathbb N$, $P(x,x+1)=p_x$, $P(x,0)=1-p_x$ pour $x\ge1$, $P(0,1)=1$, avec $0<p_x<1$ et $\prod p_x>0$.`,
          criteres: [R`Les trois réponses de (a) correctes.`, R`Exemple (b) correct et justifié (récurrence nulle).`, R`Exemple (c) cité.`] },
        { q: R`Collectionneur de coupons : $T=\inf\{n:\{Z_1,\dots,Z_n\}=\{1,\dots,d\}\}$. (a) Montrer que $T\overset{d}{=}T_1+\dots+T_d$, $T_i$ indépendantes, $T_i\sim\mathrm{Geo}_{\mathbb N^*}(\frac{d-i+1}d)$, et donner $E(T)$. (b) Montrer $P(T>\lceil d\log d+cd\rceil)\le e^{-c}$.`,
          corrige: R`(a) Temps entre la $(i-1)$-ème et la $i$-ème nouveauté : succès de probabilité $\frac{d-i+1}d$ à chaque tirage, indépendamment (jeu de pile ou face). $E(T)=d\sum_{i\le d}\frac1i$. (b) $\{T>m\}=\bigcup_iA_i$, $A_i=\{Z_k\ne i,\ k\le m\}$, $P(A_i)=(1-\frac1d)^m\le e^{-m/d}$, union : $\le de^{-\log d-c}=e^{-c}$.`,
          criteres: [R`Décomposition en géométriques indépendantes.`, R`Borne de l'union et $1-x\le e^{-x}$.`] },
        { q: R`Mélange « top to random » : $X_{n+1}=\sigma_nX_n$ avec $\sigma_n=(U_n,\dots,1)$, $U_n$ uniformes sur $\{1,\dots,d\}$. (a) Montrer que la chaîne est irréductible, récurrente positive, apériodique. (b) Montrer que la loi uniforme sur $\Sigma_d$ est invariante.`,
          corrige: R`(a) Parmi les $\sigma$ possibles figurent $(2,1)$ et $(d,\dots,1)$ ; ces deux permutations engendrent les transpositions adjacentes, donc $\Sigma_d$ : irréductible ; espace fini : récurrente positive ; $U=1$ donne $\sigma=\mathrm{id}$ : $P(x,x)>0$, apériodique. (b) Structure de groupe : chaque état a exactement $d$ antécédents, chacun avec probabilité $\frac1d$ : les colonnes somment à 1, matrice bistochastique, donc l'uniforme est invariante.`,
          criteres: [R`Irréductibilité par génération du groupe.`, R`Récurrence positive (espace fini) et apériodicité ($P(x,x)>0$).`, R`Bistochasticité ⇒ uniforme invariante.`] },
        { q: R`On part de $X_0=\mathrm{id}$, $T_1=\inf\{n:X_n(d)=1\}$ (la carte initialement en bas arrive en haut). Montrer que $T=1+T_1$ a la loi d'un collectionneur de coupons.`,
          corrige: R`La carte initialement en bas monte d'un cran chaque fois que la carte du dessus est insérée **sous** elle. Quand $i-1$ cartes sont déjà sous elle ($i=1,\dots,d-1$), une insertion tombe sous elle avec probabilité $\frac id$ (il y a $i$ positions possibles sous elle), indépendamment des étapes précédentes : le temps d'attente $G_i$ est $\mathrm{Geo}_{\mathbb N^*}(\frac id)$. Elle est en haut quand $d-1$ cartes sont sous elle : $T_1=G_1+\dots+G_{d-1}$, $G_i$ indépendantes. Et $T=1+T_1=G_1+\dots+G_{d-1}+G_d$ avec $G_d\equiv1\sim\mathrm{Geo}(\frac dd)$ : c'est la loi du collectionneur de coupons $\sum_{i=1}^d\mathrm{Geo}(\frac id)$.`,
          criteres: [R`Décomposition en temps de remontée géométriques indépendants, paramètres $\frac id$.`, R`Identification avec le collectionneur de coupons.`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-gw-critique", titre: "Galton-Watson critique : extinction", source: "Partiel 2026-2027, Exercice 2", duree: 20, comps: ["M3", "M6", "M10"],
      enonce: R`$(Z_n)$ Galton-Watson issu de 1, chaque individu a 0 ou 2 enfants avec probabilités $\frac12$, indépendamment. On admet que $(Z_n)$ est une martingale pour sa filtration naturelle. $T_a=\inf\{n:Z_n\ge a\}$, $a\ge2$.`,
      questions: [
        { q: R`En appliquant le théorème d'arrêt de Doob à $T_a\wedge n$, montrer que $P(\sup_nZ_n\ge a)\le1/a$.`,
          corrige: R`$T_a\wedge n$ est borné : $E(Z_{T_a\wedge n})=E(Z_0)=1$. Comme $Z\ge0$, $Z_{T_a\wedge n}\ge a\mathbf 1_{\{T_a\le n\}}$, donc $P(T_a\le n)\le1/a$. En faisant $n\to\infty$ (continuité croissante), $P(T_a<\infty)=P(\sup Z_n\ge a)\le1/a$.`,
          criteres: [R`Théorème d'arrêt au temps **borné** $T_a\wedge n$.`, R`Minoration $Z_{T_a\wedge n}\ge a\mathbf 1_{\{T_a\le n\}}$ utilisant $Z\ge0$.`, R`Passage $n\to\infty$ justifié.`] },
        { q: R`À l'aide d'un théorème de convergence des martingales, montrer que le processus s'éteint presque sûrement.`,
          corrige: R`Martingale positive : converge p.s. vers une limite finie. Valeurs entières : p.s. stationnaire à partir d'un certain rang. $P(Z_N=\dots=Z_{N+r}=k)\le(1-2^{-k})^r\to0$ pour $k\ge1$ ; réunion dénombrable sur $N$ et $k$ : la limite vaut 0 p.s.`,
          criteres: [R`Théorème de convergence (martingale positive) cité.`, R`Argument « entiers ⇒ stationnaire ».`, R`Exclusion des valeurs $k\ge1$ par la borne $(1-2^{-k})^r$.`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-pont", titre: "Pont gaussien", source: "Partiel 2026-2027, Exercice 1", duree: 25, comps: ["F4", "F1"],
      enonce: R`$S_0=0$, $S_{n+1}=S_n+\xi_{n+1}$ avec $(\xi_n)$ i.i.d. $\mathcal N(0,1)$.`,
      questions: [
        { q: R`Montrer que $(S_1,\dots,S_n)$ est un vecteur gaussien centré et $\mathrm{Cov}(S_k,S_\ell)=\min(k,\ell)$.`,
          corrige: R`Image linéaire du vecteur gaussien $(\xi_1,\dots,\xi_n)$ (coordonnées i.i.d. gaussiennes), donc gaussien centré. $\mathrm{Cov}(S_k,S_\ell)=\sum_{i\le k}\sum_{j\le\ell}E(\xi_i\xi_j)=\min(k,\ell)$.`,
          criteres: [R`Argument « image linéaire d'un vecteur gaussien ».`, R`Calcul de covariance par bilinéarité.`] },
        { q: R`Pour $0\le k\le n$, déterminer la loi conditionnelle de $S_k$ sachant $S_n=x$.`,
          corrige: R`$(S_k,S_n)$ gaussien centré, variances $k,n$, covariance $k$. $\mathrm{Loi}(S_k\mid S_n=x)=\mathcal N(\frac knx,k-\frac{k^2}n)$.`,
          criteres: [R`Formule de régression gaussienne correctement appliquée.`, R`Variance conditionnelle $k(n-k)/n$, indépendante de $x$.`] },
        { q: R`$B_k=S_k-\frac knS_n$. Montrer que $(B_0,\dots,B_n)$ est indépendant de $S_n$ et calculer $\mathrm{Cov}(B_k,B_\ell)$.`,
          corrige: R`$(B_0,\dots,B_n,S_n)$ est gaussien (image linéaire). $\mathrm{Cov}(B_k,S_n)=k-\frac knn=0$ : dans un vecteur gaussien, décorrélé ⇒ indépendant. $\mathrm{Cov}(B_k,B_\ell)=\min(k,\ell)-\frac{k\ell}n$.`,
          criteres: [R`Gaussianité **jointe** de $(B,S_n)$ établie avant de conclure.`, R`Covariance $\min(k,\ell)-k\ell/n$.`] },
        { q: R`Montrer que la loi conditionnelle de $(S_0,\dots,S_n)$ sachant $S_n=x$ est celle de $(B_k+\frac knx)_{0\le k\le n}$.`,
          corrige: R`$S_k=B_k+\frac knS_n$ et $B$ est indépendant de $S_n$ : sachant $S_n=x$, $B$ garde sa loi et $S_k=B_k+\frac knx$ (gel).`,
          criteres: [R`Écriture $S=B+\frac knS_n$ et usage de l'indépendance (gel).`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-gw-imm", titre: "Galton-Watson surcritique avec immigration", source: "Partiel 2024-2025, Exercice 2", duree: 30, comps: ["M10", "M6", "F1", "M4"],
      enonce: R`$(X_{n,k})$ i.i.d. intégrables de loi $\mu$ sur $\mathbb N$ (moyenne $m$, variance $\sigma^2$), $(I_n)$ i.i.d. de loi $\mu_+$ (moyenne $m_+$, variance $\sigma_+^2$), indépendantes des précédentes. $Z_0=1$, $Z_{n+1}=I_{n+1}+\sum_{k=1}^{Z_n}X_{n+1,k}$.`,
      questions: [
        { q: R`Calculer $E(Z_n)$ et en déduire son comportement selon $m<1$, $m=1$, $m>1$.`,
          corrige: R`Gel : $E(Z_{n+1}\mid\mathcal F_n)=m_++mZ_n$, donc $E(Z_{n+1})=mE(Z_n)+m_+$. D'où $E(Z_n)=m^n+m_+\frac{m^n-1}{m-1}$ si $m\ne1$, $1+nm_+$ si $m=1$. Si $m<1$ : $\to\frac{m_+}{1-m}$ ; si $m>1$ : $\sim m^n(1+\frac{m_+}{m-1})$.`,
          criteres: [R`Espérance conditionnelle par gel (indépendance citée).`, R`Résolution de la récurrence et trois régimes.`] },
        { q: R`On suppose $m>1$. Montrer que $Y_n=Z_n/m^n$ converge p.s. vers $Y_\infty\ge0$.`,
          corrige: R`$E(Y_n\mid\mathcal F_{n-1})=Y_{n-1}+\frac{m_+}{m^n}\ge Y_{n-1}$ : sous-martingale positive. $E(Y_n)=1+m_+\sum_{k\le n}m^{-k}\le1+\frac{m_+}{m-1}$ : bornée dans $L^1$. Th. 4.8.4 : convergence p.s.`,
          criteres: [R`Nature de sous-martingale établie.`, R`Bornitude $L^1$ montrée (pas seulement la positivité).`, R`Théorème cité.`] },
        { q: R`Si $\sigma,\sigma_+<\infty$, montrer la convergence dans $L^2$ et $E(Y_\infty)=1+\frac{m_+}{m-1}$.`,
          corrige: R`$\mathrm{Var}(Z_{n+1})=m^2\mathrm{Var}(Z_n)+\sigma^2E(Z_n)+\sigma_+^2$, donc $\mathrm{Var}(Z_n)=O(m^{2n})$ et $E(Y_n^2)$ converge : $Y$ est bornée dans $L^2$. Par exemple $Y_n-\sum_{k\le n}m_+m^{-k}$ est une martingale bornée dans $L^2$, donc converge dans $L^2$ ; d'où $Y_n\to Y_\infty$ dans $L^2$, donc dans $L^1$, et $E(Y_\infty)=\lim E(Y_n)=1+\frac{m_+}{m-1}$.`,
          criteres: [R`Récurrence sur la variance par variance totale.`, R`Argument de convergence $L^2$ (martingale bornée dans $L^2$ ou Cauchy).`, R`Passage à la limite de l'espérance justifié par la convergence $L^1$.`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-wald", titre: "Formules de Wald", source: "Partiel 2025-2026, Exercice 3", duree: 30, comps: ["M4", "M3", "K12"],
      enonce: R`$(M_n)$ martingale de carré intégrable, $T$ temps d'arrêt.`,
      questions: [
        { q: R`Montrer que $M^T=(M_{T\wedge n})_n$ est une martingale de carré intégrable.`,
          corrige: R`Martingale par le théorème d'arrêt (i). Carré intégrable : $M_{T\wedge n}^2\le\sum_{k\le n}M_k^2\in L^1$.`,
          criteres: [R`Théorème d'arrêt (i) cité.`, R`Majoration de $M_{T\wedge n}^2$ par une somme finie intégrable.`] },
        { q: R`Montrer que $\langle M^T\rangle=\langle M\rangle^T$.`,
          corrige: R`$E((M_{T\wedge k}-M_{T\wedge(k-1)})^2\mid\mathcal F_{k-1})=\mathbf 1_{\{T\ge k\}}E((\Delta M_k)^2\mid\mathcal F_{k-1})$ car $\{T\ge k\}\in\mathcal F_{k-1}$. Sommer : $\langle M^T\rangle_n=\langle M\rangle_{T\wedge n}$. (Ou : unicité de la décomposition de Doob.)`,
          criteres: [R`$\{T\ge k\}\in\mathcal F_{k-1}$ utilisé.`, R`Sommation ou argument d'unicité correct.`] },
        { q: R`Si $T<\infty$ p.s. et $\langle M\rangle_T\in L^1$, montrer $M_T\in L^2$ et $M_{T\wedge n}\to M_T$ dans $L^2$.`,
          corrige: R`$E((M_{T\wedge n}-M_{T\wedge m})^2)=E(\langle M\rangle_{T\wedge n}-\langle M\rangle_{T\wedge m})\to0$ (convergence monotone vers $E(\langle M\rangle_T)<\infty$) : suite de Cauchy dans $L^2$, elle converge dans $L^2$ ; comme $M_{T\wedge n}\to M_T$ p.s., la limite est $M_T$.`,
          criteres: [R`Orthogonalité des accroissements / crochet pour l'écart.`, R`Critère de Cauchy et identification de la limite par la convergence p.s.`] },
        { q: R`En déduire $E(M_T)=E(M_0)$ et $E(M_T^2)=E(M_0^2)+E(\langle M\rangle_T)$. Montrer qu'on peut avoir $M_T\in L^2$ et $\langle M\rangle_T\notin L^1$.`,
          corrige: R`Passer à la limite $L^1$ dans $E(M_{T\wedge n})=E(M_0)$ et $E(M^2_{T\wedge n})=E(M_0^2)+E(\langle M\rangle_{T\wedge n})$. Exemple : marche simple, $T=\inf\{n\ge1:M_n=0\}$, $M_T=0$, $\langle M\rangle_T=T$ et $E(T)=\infty$.`,
          criteres: [R`Passage à la limite justifié par la convergence $L^2$.`, R`Contre-exemple correct.`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-naissance-mort", titre: "Chaîne de naissance et de mort sur $\\mathbb N$", source: "TD 9, Exercice 1", duree: 35, comps: ["K8", "K4", "K7", "M3"],
      enonce: R`Matrice sur $\mathbb N$ : $Q(0,0)=r_0$, $Q(0,1)=p_0>0$, et pour $i\ge1$ : $Q(i,i+1)=p_i>0$, $Q(i,i-1)=q_i>0$, $Q(i,i)=r_i$, $p_i+q_i+r_i=1$.`,
      questions: [
        { q: R`Montrer que la chaîne est irréductible.`,
          corrige: R`$i\to i+1$ (car $p_i>0$) et $i+1\to i$ (car $q_{i+1}>0$) : tous les états communiquent.`, criteres: [R`Les deux sens de passage justifiés.`] },
        { q: R`On suppose $\sum_{i\ge1}\frac{p_0\cdots p_{i-1}}{q_1\cdots q_i}<\infty$. Montrer qu'il existe une loi réversible $\pi$ et conclure sur la chaîne.`,
          corrige: R`Bilan détaillé entre $i$ et $i+1$ : $\pi(i)p_i=\pi(i+1)q_{i+1}$, d'où $\pi(i)=\pi(0)\frac{p_0\cdots p_{i-1}}{q_1\cdots q_i}$ (les autres paires ont $Q=0$ dans les deux sens). Normalisable par hypothèse : loi réversible, donc invariante. Irréductible avec loi invariante : récurrente positive.`,
          criteres: [R`Bilan détaillé résolu de proche en proche.`, R`Réversible ⇒ invariante, puis récurrence positive par le cours.`] },
        { q: R`Soit $f(j)=\sum_{i=0}^{j-1}\frac{q_1\cdots q_i}{p_1\cdots p_i}$ ($f(0)=0$, $f(1)=1$) et $\tau=\inf\{n:X_n=0\}$. Montrer que $f(X_{n\wedge\tau})$ est une martingale et en déduire que la chaîne est récurrente ssi $\sum_{i\ge0}\frac{q_1\cdots q_i}{p_1\cdots p_i}=\infty$.`,
          corrige: R`Pour $j\ge1$ : $p_j(f(j+1)-f(j))=q_j(f(j)-f(j-1))$ par construction, donc $f$ est harmonique hors de 0 et $f(X_{n\wedge\tau})$ est une martingale (bornée tant qu'on reste sous un niveau). Partant de $1\le x<N$, arrêt en $\tau\wedge T_N$ (fini p.s., martingale bornée) : $P_x(T_N<\tau)=\frac{f(x)-f(0)}{f(N)-f(0)}=\frac{f(x)}{f(N)}$. Si $f(N)\to\infty$, $P_x(\tau<\infty)=1$ : 0 est atteint de partout, récurrence. Sinon $P_x(\tau=\infty)>0$ : transience.`,
          criteres: [R`Harmonicité de $f$ hors de 0 vérifiée.`, R`Théorème d'arrêt en $\tau\wedge T_N$ avec hypothèses vérifiées.`, R`Dichotomie selon la limite de $f(N)$.`] },
        { q: R`À quelle condition la chaîne est-elle récurrente nulle ?`,
          corrige: R`Récurrente (série $\sum\frac{q_1\cdots q_i}{p_1\cdots p_i}$ divergente) et sans loi invariante, c'est-à-dire $\sum\frac{p_0\cdots p_{i-1}}{q_1\cdots q_i}=\infty$ (la mesure réversible, unique à constante près, n'est pas normalisable).`,
          criteres: [R`Les deux séries divergentes, avec l'argument d'unicité de la mesure invariante.`] },
      ] },
    // ------------------------------------------------------------------------------------
    { id: "pb-brownien", titre: "Brownien : maximum avant 0, maximum avec dérive", source: "TD 13, Exercice 7", duree: 25, comps: ["B2", "B1", "M3"],
      enonce: R`$B$ mouvement brownien.`,
      questions: [
        { q: R`$B$ issu de $x>0$, $T_0$ son temps d'atteinte de 0. Déterminer la loi de $\sup_{t\le T_0}B_t$.`,
          corrige: R`Pour $y\ge x$ : $\{\sup_{t\le T_0}B_t\ge y\}=\{T_y<T_0\}$, de probabilité $\frac{x-0}{y-0}=\frac xy$ (sortie de $]0,y[$ par arrêt de la martingale bornée $B_{t\wedge T_0\wedge T_y}$). Donc $P(\sup\ge y)=\min(1,\frac xy)$ : $\sup/x$ suit une loi de Pareto.`,
          criteres: [R`Égalité d'événements $\{\sup\ge y\}=\{T_y<T_0\}$.`, R`Probabilité de sortie par le théorème d'arrêt, hypothèses vérifiées.`] },
        { q: R`$B$ issu de 0, $\mu>0$. Montrer que $\sup_{t\ge0}(B_t-\mu t)$ suit la loi $\mathrm{Exp}(2\mu)$.`,
          corrige: R`$M_t=e^{2\mu B_t-2\mu^2t}=e^{2\mu(B_t-\mu t)}$ est une martingale (exponentielle avec $\lambda=2\mu$). Soit $T_a$ l'atteinte de $a>0$ par $X_t=B_t-\mu t$. $M_{t\wedge T_a}\le e^{2\mu a}$ : bornée. $E(M_{t\wedge T_a})=1$. Quand $t\to\infty$ : sur $\{T_a<\infty\}$, $M\to e^{2\mu a}$ ; sur $\{T_a=\infty\}$, $X_t\to-\infty$ (LGN pour le MB, $B_t/t\to0$) donc $M\to0$. Convergence dominée : $1=e^{2\mu a}P(T_a<\infty)$, soit $P(\sup X\ge a)=e^{-2\mu a}$.`,
          criteres: [R`Choix de la martingale exponentielle avec le bon paramètre.`, R`Domination de la martingale arrêtée.`, R`Limite sur $\{T_a=\infty\}$ justifiée ($X_t\to-\infty$).`] },
      ] },
  );
})(window.CONTENU);
/* ========================= Test avant / après : 5 exercices d'annales réservés =========================
   Leurs questions n'apparaissent nulle part ailleurs dans le site (vérifié par recherche des références). */
(function (C) {
  const R = String.raw;
  C.test.push(
    { id: "test1", titre: "Diffusion et sauts", source: "Examen 2024-2025, Exercice 1",
      enonce: R`Soient $(N_t)$ un processus de Poisson simple issu de 0 d'intensité $\lambda>0$, $(Z_n)_{n\ge1}$ i.i.d. de loi $\mu$, et $(B_t)$ un mouvement brownien réel issu de 0, ces trois ingrédients étant indépendants. On pose $X_t=B_t+\sum_{1\le n\le N_t}Z_n$. Les questions sont indépendantes.`,
      questions: [
        { q: R`Calculer la fonction caractéristique de $X_t$ en fonction de $t$, $\lambda$ et $\mu$.`,
          corrige: R`Indépendance de $B_t\sim\mathcal N(0,t)$ et de la partie sauts ; conditionnement par $N_t\sim\mathrm{Poi}(\lambda t)$ : $E(e^{i\theta\sum_{k\le N_t}Z_k})=E(\varphi_\mu(\theta)^{N_t})=e^{-\lambda t+\lambda t\varphi_\mu(\theta)}$. D'où $\varphi_{X_t}(\theta)=\exp\big(-t(\frac{\theta^2}2+\lambda(1-\varphi_\mu(\theta)))\big)$.`,
          criteres: [R`Factorisation par indépendance de $B$ et des sauts.`, R`Conditionnement par $N_t$ (indépendance citée) et série de Poisson.`, R`Formule finale correcte.`] },
        { q: R`Déterminer le comportement asymptotique p.s. de $X_t$ quand $t\to\infty$ lorsque $\mu$ a une moyenne $m\ne0$.`,
          corrige: R`$\frac{X_t}t=\frac{B_t}t+\frac{N_t}t\cdot\frac{Z_1+\dots+Z_{N_t}}{N_t}\to0+\lambda m$ p.s. (LGN pour $B$, pour $N$, pour les $Z_k$ avec $N_t\to\infty$ p.s.). Donc $X_t\sim\lambda mt\to\pm\infty$ selon le signe de $m$.`,
          criteres: [R`Trois LGN identifiées, dont $B_t/t\to0$.`, R`Usage de $N_t\to\infty$ p.s. pour la LGN des $Z$.`] },
        { q: R`Montrer que $X_t\to0$ quand $t\to0$, p.s., et dans $L^2$ quand $\mu$ a un moment d'ordre 2.`,
          corrige: R`P.s. : $N_t=0$ pour $t<T_1$ et $T_1>0$ p.s. ; $B$ est continu en 0. $L^2$ : $E(B_t^2)=t\to0$, et par conditionnement $E((X_t-B_t)^2)=\lambda t(\sigma^2+m^2)+(\lambda t)^2m^2\to0$.`,
          criteres: [R`Argument p.s. ($T_1>0$, continuité de $B$).`, R`Calcul du moment d'ordre 2 de la partie sauts par conditionnement.`] },
        { q: R`Déterminer $\limsup$ et $\liminf$ p.s. de $N_{|B_t|}$ quand $t\to\infty$.`,
          corrige: R`$\limsup|B_t|=+\infty$ p.s. et $N_s\to\infty$ : $\limsup N_{|B_t|}=+\infty$. $B$ est continu, $\limsup B=+\infty$, $\liminf B=-\infty$ : par les valeurs intermédiaires, $B$ s'annule pour des temps arbitrairement grands, donc $\liminf|B_t|=0$ et $\liminf N_{|B_t|}=N_0=0$.`,
          criteres: [R`$\limsup=+\infty$ justifié.`, R`$\liminf=0$ via les zéros du brownien pour des temps arbitrairement grands.`] },
      ] },
    { id: "test2", titre: "Cascades multiplicatives de Mandelbrot", source: "Examen 2025-2026, Exercice 2",
      enonce: R`Sur l'arbre binaire infini, on dispose des poids $W_{a_1,\dots,a_k}\ge0$ i.i.d., non constants, de moyenne 1. Une énergie $E_\emptyset>0$ à la racine se propage : $E_{a_1,\dots,a_k}=2^{-k}W_{a_1,\dots,a_k}\cdots W_{a_1}E_\emptyset$. On note $E_k=\sum_{a_1,\dots,a_k}E_{a_1,\dots,a_k}$ l'énergie totale à la profondeur $k$.`,
      questions: [
        { q: R`Montrer que $E(E_k)=E_\emptyset$ pour tout $k$.`,
          corrige: R`Chaque $E_{a_1,\dots,a_k}$ a pour moyenne $2^{-k}E_\emptyset$ (produit de variables indépendantes de moyenne 1) et il y a $2^k$ sommets.`, criteres: [R`Indépendance des poids le long d'une branche utilisée.`, R`Comptage $2^k$.`] },
        { q: R`Si $\log W_1\in L^1$, montrer que $e_k=2^kE_{1,\dots,1}$ vérifie $E(e_k)=E_\emptyset$ et $e_k\to0$ p.s.`,
          corrige: R`$e_k=E_\emptyset\exp(X_1+\dots+X_k)$ avec $X_i=\log W_{1,\dots,1}$ ($i$ fois) i.i.d. Jensen strict ($W$ non constante) : $E(X_1)<\log E(W)=0$. LGN : $\frac1k\sum X_i\to E(X_1)<0$, donc $e_k\to0$ p.s.`,
          criteres: [R`Jensen **strict** avec la non-constance.`, R`LGN et conclusion.`] },
        { q: R`Montrer que $(E_k)$ est une martingale pour $\mathcal F_k=\sigma(W_{a_1,\dots,a_i}:i\le k)$.`,
          corrige: R`$E_k=\sum\frac{W_{a_1,\dots,a_k}}2E_{a_1,\dots,a_{k-1}}$ ; $E_{a_1,\dots,a_{k-1}}$ est $\mathcal F_{k-1}$-mesurable et $W_{a_1,\dots,a_k}$ indépendant de $\mathcal F_{k-1}$, de moyenne 1 : $E(E_k\mid\mathcal F_{k-1})=\sum_{a_1..a_k}\frac12E_{a_1,\dots,a_{k-1}}=E_{k-1}$. Adaptation et intégrabilité claires.`,
          criteres: [R`Gel avec l'indépendance des nouveaux poids.`, R`Comptage : chaque parent a deux enfants.`] },
        { q: R`En déduire que $(E_k)$ converge p.s.`, corrige: R`Martingale positive (surmartingale positive, ou sous-martingale bornée dans $L^1$) : convergence p.s. vers une limite intégrable.`, criteres: [R`Théorème de convergence correct cité.`] },
        { q: R`On observe $E_k=\frac{W_1}2A+\frac{W_2}2B$ avec $A,B$ i.i.d. de même loi que $E_{k-1}$, indépendantes de $W_1,W_2$. Montrer que si $E(W_1^2)<2$, $(E_k)$ converge p.s. et dans $L^2$ vers $E_\infty$ de moyenne $E_\emptyset$.`,
          corrige: R`$E(E_k^2)=\frac12E(W^2)E(E_{k-1}^2)+\frac12E_\emptyset^2$ (développer, indépendance, $E(W)=1$). Avec $\rho=\frac12E(W^2)<1$, cette suite est bornée : martingale bornée dans $L^2$, convergence p.s. et $L^2$ (donc $L^1$), et $E(E_\infty)=E_\emptyset$.`,
          criteres: [R`Calcul de $E(E_k^2)$.`, R`Bornitude de la suite récurrente.`, R`Théorème $L^2$ et moyenne de la limite par convergence $L^1$.`] },
        { q: R`Si de plus $P(W_1>0)=1$, montrer que $P(E_\infty>0)=1$.`,
          corrige: R`$E_\infty=\frac{W_1}2A+\frac{W_2}2B$ avec $A,B$ i.i.d. de loi $E_\infty$. $W_i>0$ : $P(E_\infty=0)=P(A=0)P(B=0)=P(E_\infty=0)^2$, donc $0$ ou $1$ ; or $E(E_\infty)=E_\emptyset>0$, donc 0.`,
          criteres: [R`Équation de point fixe pour $P(E_\infty=0)$.`, R`Exclusion de la valeur 1 par la moyenne.`] },
      ] },
    { id: "test3", titre: "Hypercube et convergence à l'équilibre", source: "Examen 2025-2026, Problème, parties 3 et 5",
      enonce: R`Pour une CM irréductible de loi invariante $\mu$, un temps fort de stationnarité (TFS) est un temps d'arrêt $T$ tel que $T$ et $X_T$ sont indépendants et $X_T\sim\mu$. Sur $E=\{0,1\}^d$ : $(I_n)$ i.i.d. uniformes sur $\{1,\dots,d\}$, $(B_n)$ i.i.d. uniformes sur $\{0,1\}$, $X_0$, $(I_n)$, $(B_n)$ indépendants, et $X_{n+1,i}=X_{n,i}$ si $i\ne I_{n+1}$, $X_{n+1,i}=B_{n+1}$ si $i=I_{n+1}$.`,
      questions: [
        { q: R`Montrer que $(X_n)$ est une CM irréductible apériodique, et que la loi uniforme est invariante.`,
          corrige: R`Suite récurrente aléatoire $X_{n+1}=f(X_n,(I_{n+1},B_{n+1}))$, innovations i.i.d. indépendantes de $X_0$ : CM. Noyau : $\frac1{2d}$ vers un voisin (distance 1), $\frac12$ sur place. Irréductible (on peut changer une coordonnée à la fois), apériodique ($P(x,x)>0$), noyau symétrique donc l'uniforme est réversible, donc invariante.`,
          criteres: [R`Argument de suite récurrente aléatoire.`, R`Noyau explicite.`, R`Irréductibilité, apériodicité, invariance justifiées.`] },
        { q: R`Montrer que $T=\inf\{n:\{I_1,\dots,I_n\}=\{1,\dots,d\}\}$ est un TFS.`,
          corrige: R`Temps d'arrêt pour $\mathcal F_n=\sigma(X_0,I_k,B_k:k\le n)$. À l'instant $T$, chaque coordonnée a été rafraîchie au moins une fois : $X_T$ a des coordonnées i.i.d. Bernoulli$(\frac12)$, donc uniforme sur $E$. La loi de $X_T$ ne dépend pas de $(I_n)$, alors que $T$ ne dépend que de $(I_n)$ : indépendance.`,
          criteres: [R`Temps d'arrêt justifié.`, R`Loi uniforme de $X_T$ (coordonnées rafraîchies, i.i.d.).`, R`Indépendance de $T$ et $X_T$.`] },
        { q: R`(Cas général) Montrer que si $T$ est un TFS, $P(T\le n,X_n=x)=P(T\le n)\mu(x)$.`,
          corrige: R`$P(T\le n,X_n=x)=\sum_{k\le n}\sum_yP(T=k,X_k=y,X_n=x)=\sum_{k,y}P^{n-k}(y,x)P(T=k,X_k=y)$ (Markov forte au temps d'arrêt) $=\sum_{k,y}P^{n-k}(y,x)\mu(y)P(T=k)$ (indépendance, $X_T\sim\mu$) $=\mu(x)P(T\le n)$ (invariance).`,
          criteres: [R`Décomposition selon $T$ et $X_T$.`, R`Markov forte, indépendance et invariance utilisées chacune à sa place.`] },
        { q: R`En déduire que si $T$ est un TFS pour $X_0=x$, alors $s_x(n):=\sup_y\big(1-\frac{P^n(x,y)}{\mu(y)}\big)\le P(T>n)$.`,
          corrige: R`$1-\frac{P^n(x,y)}{\mu(y)}\le1-\frac{P_x(X_n=y,T\le n)}{\mu(y)}=1-P_x(T\le n)=P_x(T>n)$.`, criteres: [R`Minoration $P^n(x,y)\ge P_x(X_n=y,T\le n)$ et question précédente.`] },
        { q: R`Montrer que $d_{VT}(\nu_1,\nu_2)=\frac12\sum_x|\nu_1(x)-\nu_2(x)|=\sum_{y:\nu_1(y)<\nu_2(y)}(\nu_2(y)-\nu_1(y))$, puis $d_{VT}(P^n(x,\cdot),\mu)\le s_x(n)$.`,
          corrige: R`Même masse totale : avec $A=\{\nu_1<\nu_2\}$, $\sum_A(\nu_2-\nu_1)=\sum_{A^c}(\nu_1-\nu_2)$, d'où la formule. Puis avec $A_{x,n}=\{y:P^n(x,y)<\mu(y)\}$ : $d_{VT}=\sum_{A_{x,n}}\mu(y)(1-\frac{P^n(x,y)}{\mu(y)})\le s_x(n)\sum\mu\le s_x(n)$. Conséquence : $d_{VT}(P^n(x,\cdot),\mu)\le P(T>n)$.`,
          criteres: [R`Égalité des masses utilisée.`, R`Majoration par $s_x(n)$.`] },
      ] },
    { id: "test4", titre: "Isométrie d'Itô pour l'intégrale stochastique à temps discret", source: "Partiel 2025-2026, Exercice 2",
      enonce: R`$(M_n)$ martingale de carré intégrable, $(H_n)$ processus prévisible borné. Pour des suites $u,v$ : $\Delta v_n=v_n-v_{n-1}$, $(u\cdot v)_n=\sum_{k=1}^nu_k\Delta v_k$ si $n\ge1$, $(u\cdot v)_0=0$.`,
      questions: [
        { q: R`Montrer que $H\cdot M$ est une martingale de carré intégrable.`,
          corrige: R`$(H\cdot M)_n=\sum_{k\le n}H_k(M_k-M_{k-1})\in L^2$ car $H_k$ bornée et $M_k\in L^2$. Adapté. $E(\Delta(H\cdot M)_n\mid\mathcal F_{n-1})=H_nE(\Delta M_n\mid\mathcal F_{n-1})=0$ car $H$ est prévisible (sort de l'espérance conditionnelle) et $M$ martingale.`,
          criteres: [R`Carré intégrable justifié (bornitude de $H$).`, R`Prévisibilité utilisée pour sortir $H_n$.`] },
        { q: R`Montrer que $\langle H\cdot M\rangle=H^2\cdot\langle M\rangle$, d'où $E((H\cdot M)_n^2)=E((H^2\cdot\langle M\rangle)_n)$.`,
          corrige: R`$\Delta\langle H\cdot M\rangle_n=E((\Delta(H\cdot M)_n)^2\mid\mathcal F_{n-1})=E(H_n^2(\Delta M_n)^2\mid\mathcal F_{n-1})=H_n^2E((\Delta M_n)^2\mid\mathcal F_{n-1})=H_n^2\Delta\langle M\rangle_n$. Comme $(H\cdot M)^2-\langle H\cdot M\rangle$ est une martingale nulle en 0, on prend l'espérance.`,
          criteres: [R`Incrément du crochet comme espérance conditionnelle du carré de l'incrément.`, R`Sortie de $H_n^2$ par prévisibilité.`, R`Passage à l'espérance justifié.`] },
        { q: R`En déduire que si $E\sum_{k\ge1}H_k^2\Delta\langle M\rangle_k<\infty$, alors $(H\cdot M)_n$ converge dans $L^2$ vers $(H\cdot M)_\infty$ et $E((H\cdot M)_\infty^2)=E\sum_{k\ge1}H_k^2\Delta\langle M\rangle_k$.`,
          corrige: R`Pour $n<m$, $E(((H\cdot M)_m-(H\cdot M)_n)^2)=E\sum_{k=n+1}^mH_k^2\Delta\langle M\rangle_k\to0$ (orthogonalité des accroissements, convergence monotone) : suite de Cauchy dans $L^2$, donc convergente ; la norme $L^2$ passe à la limite.`,
          criteres: [R`Critère de Cauchy dans $L^2$ via la question précédente.`, R`Convergence monotone pour la limite de l'espérance.`] },
      ] },
    { id: "test5", titre: "Processus auto-régressif gaussien", source: "Partiel 2025-2026, Exercice 1 (questions 1 et 2)",
      enonce: R`$X_{n+1}=\theta X_n+\varepsilon_{n+1}$, $\theta\in\mathbb R$, $(\varepsilon_n)$ i.i.d. $\mathcal N(0,1)$, $X_0=\varepsilon_0$, $\mathcal F_n=\sigma(\varepsilon_0,\dots,\varepsilon_n)$.`,
      questions: [
        { q: R`Montrer que $X_n\sim\mathcal N(0,1+\theta^2+\dots+\theta^{2n})$. Le processus est-il borné dans $L^2$ ?`,
          corrige: R`$X_n=\sum_{k\le n}\theta^{n-k}\varepsilon_k$, somme de gaussiennes indépendantes. Bornée dans $L^2$ ssi $|\theta|<1$.`, criteres: [R`Formule explicite et loi.`, R`Condition $|\theta|<1$.`] },
        { q: R`En déduire la convergence ou la divergence en loi de $(X_n)$ selon $\theta$.`,
          corrige: R`Une suite de gaussiennes converge en loi ssi moyennes et variances convergent : ici ssi $|\theta|<1$, vers $\mathcal N(0,\frac1{1-\theta^2})$.`, criteres: [R`Critère par fonctions caractéristiques.`, R`Limite explicite.`] },
        { q: R`Montrer que $(X_n)$ ne converge ni p.s. ni dans $L^2$.`,
          corrige: R`Si $X_n\to X_\infty$ en probabilité, alors $\varepsilon_{n+1}=X_{n+1}-\theta X_n\to(1-\theta)X_\infty$ en probabilité, et (carrés u.i.) dans $L^2$ ; impossible car $\|\varepsilon_n-\varepsilon_m\|_2^2=2$ : pas de Cauchy. Donc ni p.s. ni $L^2$ (ni même en probabilité).`,
          criteres: [R`Réduction à la suite $(\varepsilon_n)$.`, R`Argument « pas de Cauchy dans $L^2$ » avec u.i. pour passer de la probabilité à $L^2$.`] },
        { q: R`$(X_n)$ est-il une martingale, sous-martingale, surmartingale ? Donner sa décomposition de Doob.`,
          corrige: R`$E(X_{n+1}\mid\mathcal F_n)=\theta X_n$ : martingale ssi $\theta=1$ ; $E(X_{n+1}-X_n\mid\mathcal F_n)=(\theta-1)X_n$ de signe aléatoire, donc ni sur- ni sous-martingale en général. Partie prévisible : $A_n=(\theta-1)\sum_{k<n}X_k$, et $X_n=X_0+M_n+A_n$ avec $M_n=\sum_{k=1}^n\varepsilon_k$.`,
          criteres: [R`Espérance conditionnelle correcte et discussion selon $\theta$.`, R`Décomposition de Doob explicite.`] },
        { q: R`Soit $\tilde X_n=\sum_{k\le n}\theta^k\varepsilon_k$. Montrer que $\tilde X_n$ converge dans $L^2$ ssi $|\theta|<1$, et p.s. dans ce cas.`,
          corrige: R`$\|\tilde X_{n+m}-\tilde X_n\|_2^2=\sum_{k=n+1}^{n+m}\theta^{2k}$ : Cauchy ssi $|\theta|<1$. Dans ce cas, $\tilde X$ est une martingale bornée dans $L^2$, donc converge aussi p.s. (Th. 4.8.1).`,
          criteres: [R`Critère de Cauchy dans $L^2$.`, R`Convergence p.s. par martingale bornée dans $L^2$ (ou Doob + Borel-Cantelli).`] },
      ] },
  );
})(window.CONTENU);
