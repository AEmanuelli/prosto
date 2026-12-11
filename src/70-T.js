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
