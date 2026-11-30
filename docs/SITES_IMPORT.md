# Réconciliation Sites / Cloudflare — 29 novembre 2026

Les 38 fichiers du commit Sites 72af9eda688d4b2e4166353122025a993550384c avaient été importés dans sources/sites/ par le commit GitLab 9dc7ca42. Ils sont maintenant raccordés à la construction Cloudflare.

## Source de production

- sources/sites/ : application React/Vite, correction du formulaire mobile, journal durable, validation des sauvegardes, progression en thèmes réussis et nouvelles illustrations.
- sources/sites/src/game/club-exam.js : port des ajouts Cloudflare précédemment injectés dans un bundle compilé (jour J, examen pratique et illustrations à pied).
- tools/3d/ et tools/vendor/ : rendu Quaternius conservé, préparé par build-3d.py ; les assets générés ne sont pas versionnés.
- tools/cloudflare/build.py : construction depuis les sources et vérifications.
- tools/cloudflare/build-legacy.py : construction historique conservée comme référence.

Les corrections de niveaux de titres, des cartes de pansage, du nœud de sécurité et de la fiche À pied sont reportées dans les sources. Le Service Worker précache /, utilise le réseau pour la navigation avec repli hors ligne et conserve le cache précédent pour les anciens modules.

## Vérifications

9 tests unitaires couvrent les imports, la fusion de progression, le journal et les champs spécifiques Cloudflare (jourj et pxBest). TypeScript et la compilation sont exécutés à chaque build. La CI exécute aussi les 12 parcours existants, 2 parcours ajoutés (connexion mobile et examen pratique complet), puis la mise à jour PWA.

Contrôles visuels locaux : formulaire 320 px sur la version Sites d'origine, reprise du profil, illustrations, check-list et première épreuve pratique sur la version réunifiée. Le clavier d'un vrai téléphone reste à vérifier. Les résultats de CI et de production sont à consulter dans le pipeline du commit livré.

## Publication et rollback

À la demande explicite du propriétaire le 29 novembre 2026, chaque push sur main déploie automatiquement sur Cloudflare après réussite de la construction et des tests. verify-release.cjs confirme que release.json expose le SHA GitLab attendu et une source propre avant les tests sur le site publié.

Aucun profil utilisateur n'est effacé. Avant de revenir d'une version avec journal vers la version ancienne, exporter les profils et vérifier leur restauration sur une copie de test. Un rollback Cloudflare restaure le code mais pas les données du navigateur.
