# Mon Galop 1

Site de révision du Galop 1 d’équitation, conçu pour une enfant de 9 ans. Ouvrez `index.html` dans un navigateur. Le site utilise HTML, CSS et JavaScript sans installation ni compilation. La balade 3D charge Three.js à l’ouverture. Si la 3D est indisponible, les mêmes allures restent accessibles en 2D.

## Contenu

- **Huit thèmes** : le corps du cheval, les robes, le matériel, le pansage, la sécurité, à pied, à cheval, le cheval et le club.
- **Leçons illustrées** avec lecture à voix haute selon le navigateur, reprise de la page et mini-défi.
- **Jeux d’entraînement** : repérer les parties du cheval, faire le pansage, seller, ranger le matériel, jouer au Memory, placer les étiquettes et faire le nœud de sécurité.
- **Défi du jour** de trois activités visuelles, avec indice, seconde chance et bilan. Il tient compte des erreurs sur les notions couvertes par le défi et reprend au même endroit pour chaque joueur.
- **Révision express** de cinq questions, **défi éclair** de 60 secondes, **examen blanc** de dix questions et révision des erreurs, y compris les questions illustrées.
- **Observation des allures** en 2D et en 3D, avec pause, ralenti et repères de rythme.
- **Mon poney**, album d’autocollants, objectifs à cocher et dictionnaire.

## Profils et sauvegarde

Au démarrage, sélectionne ton profil ou retape le même prénom pour le retrouver. Clique sur ton prénom en haut du parcours pour changer de joueur. Les scores, les objectifs, le poney et la reprise sont propres à chaque profil et restent dans le navigateur utilisé.

Dans « Mes réponses », retrouve tes essais des défis du jour, tes réponses de la dernière partie de chaque quiz et celles de la partie en cours.

Le bouton « Reprendre » rouvre la dernière leçon ou le dernier entraînement. Une leçon reprend à la dernière page ouverte. Un entraînement reprend à la première activité non terminée, au début de cette activité. Le défi éclair se joue en une seule fois.

Si tu jouais avant l’ajout des profils, coche « Récupérer mon ancienne progression » lors de la création du profil auquel elle appartient. Cette reprise est disponible une seule fois, dans le navigateur qui contient la sauvegarde.

## Organisation du site

`index.html` charge `styles.css` et les scripts du dossier `js/`. Les leçons et questions du parcours sont dans `lessons.js`, les illustrations dans `illustrations.js`, le défi du jour dans `daily.js`, les allures en 2D dans `gaits.js`, la sauvegarde dans `progress.js` et la balade 3D dans `ride.js`. `app.js` relie les écrans et fait fonctionner les jeux.

Le [programme du Galop 1 de la FFE](https://www.ffe.com/system/files/presse/guides-federaux/GALOP_1_GUIDE_FEDERAL_EXTRAITS.pdf) sert de référence. Le moniteur accompagne les exercices au club et valide les compétences pratiques.
