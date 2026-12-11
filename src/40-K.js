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
