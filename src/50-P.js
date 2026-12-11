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
