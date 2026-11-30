> Mise à jour du 29 novembre 2026 : les sources React/Vite ont été récupérées et réconciliées avec les ajouts Cloudflare. La construction courante est décrite dans SITES_IMPORT.md. Le relevé ci-dessous est conservé comme historique de la version du 28 novembre.

# Baseline de production — Phase 0 du CLAUDE.md

Relevé du 28 novembre 2026. Ce document décrit ce qui tourne réellement, d'où cela vient,
et comment déployer ou revenir en arrière sans perdre de données.

## 1. Source de vérité

| Élément | État constaté |
|---|---|
| Production | Worker Cloudflare `galop1` — https://galop1.cldudouyt.workers.dev/ |
| Version en ligne | `45e01847-2ac1-4c4a-ac8f-96be71251383` (déploiement `b996e530…`, 28/11 20:54 UTC), fichiers `*-cl1fx13l` — construite depuis ce dépôt, 12/12 tests réussis en production |
| Version précédente | `393853c3-1868-4b92-ac22-94f9002be5ad` (fichiers `*-cl1fx11j`, copie dans `production/2026-11-28_v393853c3/`) |
| Base de cette version | Version compilée déployée par ChatGPT avec wrangler : `527fe2ee-837f-45c2-8428-e014f8e4aa30` (28/11 12:18 UTC) — application React/Vite |
| Code source React/Vite de ChatGPT | **Non disponible** : sur GitHub, dont l'accès est bloqué (compte restreint, erreur 403) |
| Dépôt de référence | **GitLab `cldudouyt/galop1`** (déploiement par la chaîne GitLab CI, voir §6) |
| Dépôt GitHub `main` (dernier commit connu `4bca80c`) | **Obsolète** (compte bloqué) : ancienne version monofichier. Ne pas redéployer depuis GitHub |

**Décision** : tant que les sources de ChatGPT ne sont pas récupérées, la source de vérité est :
- `production/2026-11-28_v527fe2ee_chatgpt/` : la base compilée (copie exacte de ce que ChatGPT avait déployé) ;
- `tools/cloudflare/build.py` + `tools/cloudflare/addon.js` + `tools/3d/` : nos correctifs, appliqués de façon reproductible ;
- `production/2026-11-28_v393853c3/` : copie exacte des 19 fichiers servis en production (empreintes vérifiées identiques à Cloudflare).

`python3 tools/cloudflare/build.py` reconstruit `dist/` à l'identique de la version candidate (vérifié : 19/19 fichiers identiques).

Quand l'accès GitHub reviendra : récupérer les sources de ChatGPT, y reporter les correctifs listés au §5, puis comparer
le build obtenu avec `production/…` avant de réactiver tout déploiement automatique.

## 2. Inventaire des fichiers servis (version 393853c3)

| Fichier | Taille | Rôle |
|---|---|---|
| `index.html` | 1 Ko | Coquille de l'application |
| `assets/index-cl1fx11j.js` | 482 Ko | Application (React, compilée) + ajouts : jour J, examen pratique, dessins « À pied » |
| `assets/index-cl1fx11j.css` | 46 Ko | Styles |
| `assets/ride-scene-cl1fx11j.js` | 24 Ko | Balade 3D (chargée seulement à l'ouverture de la balade) |
| `assets/three-r160-cl4.js`, `gltf-loader-cl4.js`, `bgu-cl4.js`, `room-env-cl5.js` | 815 Ko | three.js r160 (licence MIT), chargé avec la balade |
| `assets/horse-rig-cl9.js`, `horse-look-cl5.js`, `tack3d-cl8.js` | 36 Ko | Allures, rendu du poney, harnachement |
| `assets/poney-cl4.glb` | 488 Ko | Modèle 3D Quaternius (CC0) |
| `sw.js`, `offline-assets.js` | 3 Ko | Service Worker et liste du précache |
| `manifest.webmanifest`, `icons/*`, `images/*` | 224 Ko | PWA, icônes, photos de la mission de pansage |

Configuration du Worker : fichiers statiques seuls (pas de code serveur, aucune liaison KV/D1),
`not_found_handling = single-page-application`, date de compatibilité 2026-11-27.
En-têtes : `index.html`, `sw.js`, `offline-assets.js` sans cache ; `assets/*` immuables pendant un an
(**tout fichier modifié doit donc changer de nom**).

## 3. Données utilisateur (navigateur uniquement)

| Clé localStorage | Contenu |
|---|---|
| `mon-galop-1-joueurs` | `{ players: [{ id, name, progress }], legacyClaimed? }` — tous les profils |
| `mon-galop-1-dernier-joueur` | identifiant du dernier profil utilisé |
| `mon-galop-1` | ancienne progression (version monofichier), récupérable à la création d'un profil |

`progress` contient : `fers`, `best`, `lu`, `obj`, `flags`, `pages`, `attempts`, `stickers`, `answers`,
`lessonChecks`, `dailyHistory`, `mistakes`, `pony`, `groomMission`, et nos ajouts `jourj` (check-list) et `pxBest`
(record de l'examen pratique).

Sauvegarde exportée : `mes-profils-mon-galop-1.json` = `{ format: "mon-galop-1", version: 1, players }`.
Import : 8 Mo maximum, format et version vérifiés, champs validés, HTML assaini ; un import n'écrase jamais un profil
(doublon identique ignoré, sinon copie renommée « (2) »).

Aucune donnée n'est envoyée à un serveur.

## 4. Service Worker

- Cache nommé par version (`galop-1-<version>`), précache de la liste `GALOP_ASSETS`.
- Navigation : réseau d'abord, repli sur la page en cache hors ligne.
- Fichiers `assets/` : cache d'abord ; une page restée sur l'ancienne version retrouve ses fichiers dans le cache précédent.
- À l'activation : suppression des anciens caches `galop-1-*`, en gardant le précédent. **Les données (localStorage) ne sont jamais touchées.**

## 5. Écarts corrigés depuis la base ChatGPT (dans `build.py`)

1. Hors ligne réparé (le précache contenait `/index.html`, servi en redirection 307 : la page ne s'ouvrait pas hors ligne).
2. Fiche « À pied » ajoutée (8 fiches pour 8 étapes).
3. Étiquettes du jeu du nœud de sécurité lisibles sur téléphone.
4. Accessibilité : titres de niveau 1, ordre des titres, contrastes (audit axe : 0 problème).
5. Cartes de réponses de la mission de pansage : images dans leur cadre ; une colonne sous 360 px (aucun mot coupé).
6. Ajouts : check-list « Le jour de l'examen », « Examen pratique », dessins de la leçon « À pied ».
7. Balade 3D : poney Quaternius, allures conformes (pas 4 temps, trot diagonal, galop 3 temps), sabots sans glissade,
   harnachement ajusté, respect de « réduire les animations ».
8. Import : validation des champs `jourj` et `pxBest`.

## 6. Protocole de déploiement et de retour arrière

Déploiement classique par **GitLab CI** (`.gitlab-ci.yml`), avec `wrangler` (configuration `wrangler.jsonc`) :

| Étape | Quand | Ce qu'elle fait |
|---|---|---|
| `build` | chaque commit | `python3 tools/cloudflare/build.py` → `dist/` (dont `dist/_headers` : règles de cache) |
| `test` | chaque commit | 12 tests bout en bout sur `dist/` servi localement + test de mise à jour PWA |
| `deploy_production` | branche `main`, **bouton manuel** | `wrangler deploy --env=""` → production, vérifie le fichier servi (validation explicite du propriétaire, CLAUDE.md §0) |
| `test_production` | après la mise en production | les 12 tests contre le site en ligne (profils fictifs, navigateurs vierges) |

Pas de prévisualisation en ligne : décision du propriétaire (28/11/2026), le Worker `galop1-preview` a été supprimé.
Les changements sont vérifiés par les tests sur la version construite avant le bouton de production. Écart assumé avec
le CLAUDE.md §8 (« environnement de prévisualisation ») ; pour le rétablir, ajouter un environnement `preview` dans
`wrangler.jsonc` et une étape de déploiement correspondante.

Variables GitLab (Settings → CI/CD → Variables) : `CLOUDFLARE_API_TOKEN` (masquée, protégée ; jeton Cloudflare
« Edit Cloudflare Workers ») et `CLOUDFLARE_ACCOUNT_ID`. Sans jeton, les déploiements sont ignorés.

En local : `npm run build`, `npm run serve &`, `npm test`, `npm run test:pwa`.
Secours sans GitLab : `CONFIRM=production tools/cloudflare/deploy.sh` (API directe).

Retour arrière : `npx wrangler rollback --env=""` (version précédente) ou `npx wrangler versions deploy <version>`,
ou le tableau de bord Cloudflare (Workers → galop1 → Deployments). Versions de référence : `45e01847` (actuelle),
`393853c3`, `527fe2ee` (ChatGPT). Un retour arrière ne touche pas aux données des utilisateurs ; le Service Worker de la
version restaurée reprend la main à la navigation suivante.
