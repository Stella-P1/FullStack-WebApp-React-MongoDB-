# Correction

Vous serez corrigés sur le respect des exigences fonctionnelles de l’énoncé ainsi que la qualité du JavaScript.

Important :

- Lisez **attentivement** l'énoncé, le code fourni et les commentaires dans le code.
- Utilisez les outils de développement de votre navigateur web pour vous aider à déboguer votre code JS (raccourci <kbd>F12</kbd>).
- Utilisez les méthodes des tableaux JS (`map`, `filter`, `find`, `reduce`, etc.) au lieu des boucles `for` classiques.
- N'ajoutez pas de fichiers non-voulu à l'entrepôt Git, incluant des fichiers dans `server/data/`. (Vous pouvez supprimer les fichiers de bases de `server/data/`, tant que cela ne créé pas de bogue dans votre code).
- Il peut y avoir plusieurs manières correctes de résoudre un problème. Si vous avez une solution différente de celle attendue, mais qui fonctionne, elle sera considérée comme correcte.
- Des points peuvent être retirés pour une mauvaise utilisation du langage JS. Par exemple : l'utilisation de `var` au lieu de `let` ou `const`.
- L'ensemble des tests fournis doivent réussir lors de votre remise.
- Aucune erreur ne doit être détectée lors de l'exécution de la commande `npm run lint`, aussi bien dans le dossier `site` que dans le dossier `server`.

## Grille de correction

| **Exigences**                                                       | **Note** | **Points** |
| ------------------------------------------------------------------- | :------: | :--------: |
| Complétion du fichier `server.js`                                   |    1     |     1      |
| Création d'images avec le gestionnaire d'images                     |    2     |     2      |
| Accès aux images avec le gestionnaire d'images                      |    2     |     2      |
| Modification et suppression d'images avec le gestionnaire d'images  |    2     |     2      |
| Réinitialisation des images avec le gestionnaire administrateur     |    1     |     1      |
| Comportement attendu lorsque le maximum de vues est atteint         |    2     |     2      |
| Implémentation des routes HTTP et respect de la sémantique HTTP     |    3     |     4      |
| Complétion du fichier `request.js` et bon fonctionement du site web |    2     |     2      |
| Définition et description adéquates de la documentation Swagger     |    2     |     2      |
| Qualité et clarté du code                                           |    0     |     2      |
| Pénalité en cas de mauvaise remise ou fichiers non-voulu            |    0     |     -2     |
| Bonus                                                               |    0     |     1      |
| **Total**                                                           |  **17**  |   **20**   |

**Note** : La note maximale pour ce travail ne peut pas dépasser 20/20.

---

## Commentaires

- Complétion du fichier `server.js`: OK
- Création d'images avec le gestionnaire d'images: OK
- Accès aux images avec le gestionnaire d'images: OK
- Modification et suppression d'images avec le gestionnaire d'images: OK
- Réinitialisation des images avec le gestionnaire administrateur: OK
- Comportement attendu lorsque le maximum de vues est atteint: OK
- Implémentation des routes HTTP et respect de la sémantique HTTP:
  - Utilisation de POST au lieu de DELETE pour la route de réinitialisation dans request.js (ligne 87) -1.0
- Complétion du fichier `request.js` et bon fonctionement du site web: OK
- Définition et description adéquates de la documentation Swagger: OK
- Qualité et clarté du code:
  - 109 erreurs ESLint dans le serveur: espacement manquant, formatage d'objets, arrow functions, blocks, etc. (qualité abusive) -2
  - 0 erreur ESLint dans le site
- Pénalité en cas de mauvaise remise ou fichiers non-voulu: OK
- Bonus: Non obtenu

## Utilisation de systèmes d'intelligence artificielle générative (SIAG)

Rappel des consignes présentées dans le plan du cours en lien avec l'utilisation des SIAGs :

- **L'utilisation doit être raisonnable** : la majorité du travail doit provenir de l'étudiant.e;
- **Une utilisation jugée exagérée de SIAGs peut résulter en pénalité allant jusqu'à la note de 0 au travail**;
- **L'utilisation est clairement indiquée dans la remise des travaux.** Voir la section Fraude du plan du cours;
