# Vérifications effectuées (11 décembre 2026)

1. **Calculs générés (29 générateurs, au moins 10 variantes chacun)** : 1 720 instances recalculées en
   arithmétique exacte par un programme Python écrit séparément du site (fractions, sympy) :
   0 écart. Environ 400 instances recoupées par simulation Monte-Carlo (tolérance 4,5 écarts-types) :
   0 écart après correction du test du Galton-Watson critique (voir plus bas). Les autres (périodes, lois
   réversibles, arrêt optimal) sont vérifiées par un calcul indépendant exhaustif (puissances de
   matrices, bilan détaillé exact, énumération de toutes les stratégies à seuil).
2. **Validité des modèles** : matrices stochastiques, irréductibilité ou apériodicité quand l'énoncé
   l'exige, probabilités d'absorption strictement entre 0 et 1, lois centrées quand c'est requis,
   générateurs à lignes de somme nulle : 0 défaut.
3. **Réponses tapées** : 17 905 comparaisons (formes équivalentes acceptées : 2/6, (1)/(3), \frac{1}{3},
   décimales à 7 chiffres, 4e^{-2}, exp(-2)*4... ; réponses fausses refusées) : 0 échec.
4. **Formules** : 12 929 formules passées au moteur KaTeX en mode strict : 0 erreur.
5. **Énoncés de théorèmes** : relus contre le poly par un relecteur indépendant (un autre agent, sans
   accès à mon raisonnement). 1 erreur mathématique (TLC martingale) et 9 hypothèses différentes du
   poly trouvées, toutes corrigées.
6. **Exercices, corrigés, test** : deux relectures indépendantes successives. Corrigé : énoncés
   à plusieurs bonnes réponses, retours inexacts, attributions d'annales fausses, et surtout des
   **fuites du test** (questions des exercices réservés présentes ailleurs) : supprimées ; l'exercice
   de test « partiel 2024-2025 Ex. 1 » a été remplacé par « partiel 2025-2026 Ex. 2 ».
7. **Navigateur** : séances complètes simulées sur un écran de téléphone, tous les onglets ouverts,
   persistance après rechargement : aucune erreur JavaScript. Simulation d'un étudiant sur 45 jours :
   à 85 % de réussite, toutes les compétences sont maîtrisées avant l'examen ; à 60 %, très peu.

Écart signalé puis expliqué : pour Galton-Watson critique, la simulation coupée à 40 générations
donnait 0,91 à 0,95 au lieu de 1 (l'extinction est lente, en 1/n). Le test compare désormais à la
probabilité exacte d'extinction en 40 générations et vérifie séparément la convergence vers q.
