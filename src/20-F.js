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
