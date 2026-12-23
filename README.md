# Processus stochastiques — site de révision

Site de révision pour le cours de processus stochastiques du M1 de l'ENS (D. Chafaï, 2026-2027),
pour préparer son examen. Séances courtes et quotidiennes, mais l'objectif est l'examen :
reconnaître le bon outil, mener les calculs, rédiger les preuves. La date d'examen est facultative
(Réglages) : avec une date, les révisions sont resserrées avant elle ; sans date, elles suivent
seulement leur espacement.

**En ligne : https://aemanuelli.github.io/prosto/** — ou ouvrir `index.html` dans un navigateur, sur ordinateur ou téléphone.
Aucun compte ; la progression reste dans le navigateur (sauvegarde par copier-coller dans Réglages).

## Contenu

- 39 compétences pondérées par les annales (carte : [`carte/carte-competences.html`](carte/carte-competences.html)),
  chacune avec une fiche et l'énoncé du poly.
- 116 exercices courts : QCM dont les mauvaises réponses sont des erreurs réelles, hypothèse manquante,
  contre-exemple, erreur dans une preuve, étapes à remettre en ordre, étape clé à compléter,
  choix de l'outil sur des questions d'annales.
- 29 générateurs de calculs à paramètres (au moins 10 variantes chacun), réponses tapées acceptant
  les formes équivalentes ; exemples résolus dont les étapes s'effacent au fil des réussites.
- 12 exercices longs d'annales à rédiger sur papier, avec corrigé détaillé et grille de correction.
- 3 simulations (chaîne de Markov, processus de Poisson, théorème d'arrêt).
- Théorèmes cliquables : chaque mention d'un théorème (par son nom ou son numéro du poly) ouvre son énoncé et la liste de ses hypothèses (dictionnaire de 63 théorèmes dans `src/05-theoremes.js`).
- Réciter les théorèmes : on donne le nom, on récite l'énoncé et toutes ses hypothèses, puis on coche
  ce qu'on avait (auto-évalué, répétition espacée propre à chaque théorème).
- Carnet d'erreurs : chaque réponse fausse est gardée avec son explication et revient dans les séances
  jusqu'à ce qu'elle soit réussie.
- Répétition espacée, seuil de maîtrise par compétence, entrelacement des chapitres, vue de ce qui
  reste à maîtriser, test avant/après sur 5 exercices d'annales réservés.

## Limites

Elles sont détaillées dans le site (onglet Réglages, « Limites de ce site »). En bref : la rédaction
n'est pas corrigée automatiquement (auto-évaluation sur grille), les poids reposent sur deux examens
finaux et trois partiels, et plusieurs parties du cours n'ont pas d'exercices fiables (propriétés
fines du brownien, intégrale de Wiener, TLC des martingales, processus ponctuels, Metropolis, etc.).

## Organisation

| Fichier | Rôle |
|---|---|
| `index.html` | moteur : interface, pédagogie, test avant/après |
| `contenu.js` | **tout le contenu**, assemblé depuis `src/` par `build_site.sh` |
| `src/` | contenu par chapitre (`20-F.js` … `90-test.js`), théorèmes (`05-theoremes.js`) et générateurs (`10-generateurs.js`) |
| `lib.js` | fractions exactes, chaînes de Markov finies, lecture des réponses |
| `sims.js` | simulations |
| `katex/` | rendu des formules hors ligne |
| `carte/` | carte des compétences et pondération par les annales |
| `verification/` | vérifications indépendantes (voir `VERIFICATIONS.md`) |
| `tests/` | tests de l'interface dans un navigateur (Playwright) |
| `documents/` | poly, TD, corrigés et annales (PDF) |

**Ajouter un chapitre** : créer `src/XX-nom.js` avec un bloc `(function (C) { ... })(window.CONTENU);`
(format décrit en tête de `src/00-base.js`), l'ajouter à `build_site.sh`, puis lancer `./build_site.sh`.
Le moteur n'est pas à modifier.

## Vérifier

```sh
cd verification
npm install katex@0.16.11           # pour check_content.js
node check_content.js               # structure + toutes les formules KaTeX
node test_parser.js                 # formes équivalentes des réponses
node run_gens.js ../src/10-generateurs.js && python3 verifier.py instances.json   # calcul exact + Monte-Carlo (numpy, sympy)
```

## Documents du cours

`documents/cours/` : poly (`cours-prosto.pdf`, version du 2 octobre 2026), feuilles de TD 1 à 13 et
leurs corrigés (pas de corrigé du TD 12). `documents/annales/` : examens 2024-2025 et 2025-2026,
partiels 2024-2025 à 2026-2027, avec éléments de solution. Ces documents sont ceux de l'équipe
pédagogique (D. Chafaï, G. Gomez, A. Metz-Donnadieu) ; le site en reprend des énoncés et des solutions.
