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
