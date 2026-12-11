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
