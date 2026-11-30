# Mon Galop 1

Site de révision du Galop 1 d'équitation (FFE), pensé pour les enfants.
En ligne : https://galop1.cldudouyt.workers.dev/ (Cloudflare Workers).

Parcours en 8 étapes et examen blanc, leçons illustrées et lues à voix haute, jeux (défi du jour, défi éclair,
révision express, mission pansage, nœud de sécurité, examen pratique), fiches imprimables, check-list du jour J,
balade en 3D aux allures justes (pas 4 temps, trot diagonal, galop 3 temps), profils multiples avec sauvegarde
exportable, fonctionnement hors ligne. Aucune donnée n'est envoyée à un serveur.

## Organisation du dépôt

| Dossier | Contenu |
|---|---|
| `CLAUDE.md` | Document de pilotage produit, design et technique (règles à suivre) |
| `docs/BASELINE.md` | État de la production, stockage, Service Worker, protocole de déploiement et de retour arrière |
| `production/2026-11-28_v393853c3/` | Copie exacte de la version précédente (pour comparaison et retour arrière) ; la version actuelle est reconstruite par `build.py` |
| `production/2026-11-28_v527fe2ee_chatgpt/` | Version de base compilée (React/Vite) sur laquelle s'appliquent les correctifs |
| `tools/cloudflare/` | `build.py` (construit `dist/`), `deploy.sh` (secours), serveur local de test |
| `wrangler.jsonc`, `.gitlab-ci.yml` | Configuration Cloudflare et chaîne de déploiement GitLab |
| `tools/3d/` | Balade 3D : allures, rendu du poney, harnachement, modèle Quaternius (CC0) |
| `tools/vendor/three-r160/` | three.js r160 (licence MIT) |
| `tests/e2e/` | Tests bout en bout Playwright (profils, sauvegardes, hors ligne, responsive, clavier) |
| `index.html` | Ancienne version monofichier (historique, n'est plus celle en ligne) |

## Utilisation

```
npm ci                 # installe playwright (tests) et wrangler (déploiement)
npm run build          # construit dist/
npm run serve &        # serveur local http://localhost:8787/
npm test               # 12 tests bout en bout
npm run test:pwa       # mise à jour depuis l'ancienne version
```

Déploiement : GitLab CI (`.gitlab-ci.yml`) — construction et tests automatiques ; mise en production automatique après les tests sur la branche `main`, puis tests sur le site en ligne. Détails et retour arrière : `docs/BASELINE.md` §6.

Le contenu suit le programme officiel des Galops de la FFE ; en cas de doute, c'est le moniteur qui a raison.

## Mise à jour du 29 novembre 2026 — sources réconciliées

La construction de production utilise désormais le code React/Vite de `sources/sites/`, avec les corrections mobile, sauvegardes, progression et images. Les ajouts Cloudflare sont portés dans `src/game/club-exam.js` et les sources existantes : check-list, examen pratique, illustrations à pied, accessibilité et fiche À pied. Le poney Quaternius et son animation sont conservés dans `tools/3d/`.

`npm ci --prefix sources/sites` installe le projet applicatif. `npm run build` à la racine prépare les assets 3D, lance 9 tests unitaires, TypeScript et Vite, puis produit `dist/`. La chaîne GitLab exécute ensuite 14 tests de parcours et le test de mise à jour PWA. Le déploiement est automatique sur main après réussite des tests ; il vérifie le commit servi dans `/release.json` avant les tests en production.

Les anciens paragraphes décrivent l'organisation précédente. Voir `docs/SITES_IMPORT.md` pour l'état de la réconciliation.
