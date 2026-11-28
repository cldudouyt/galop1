# Mon Galop 1

Application de révision du Galop 1 d’équitation. L’accueil reprend la carte, le parcours et les quatre onglets de la version Cloudflare, dont la base est disponible dans le [commit 4bca80c](https://github.com/cldudouyt/galop1/tree/4bca80c676ba7a4845e047b5fd883b7296bf2f3d).

## Développement

Node.js 22.12 ou plus récent et npm.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

- `src/Home.tsx`, `src/ClubNavigation.tsx` et `src/ui.tsx` contiennent les éléments d’interface React écrits en TypeScript.
- `src/animations.ts` centralise les effets Motion et respecte le réglage système qui réduit les animations.
- `src/game` contient les modules du jeu, dont les leçons, les exercices et les profils. Les données de partie restent dans le navigateur et peuvent être transférées par fichier.
- `src/game/ride-scene.ts` contient le modèle et le moteur de la balade. Il est chargé à l’ouverture de la balade. Les allures restent accessibles en dessin lorsque WebGL 2 est indisponible.
- `npm run build` génère le site dans `dist/` et prépare les ressources pour le mode hors connexion.

## Publication sur Cloudflare Workers

Le site est publié sur le Worker `galop1` avec les ressources statiques compilées dans `dist/`.
Le fichier `wrangler.jsonc` fixe la configuration du déploiement sans toucher aux données
de progression enregistrées localement dans les navigateurs.

Pour les déploiements automatiques, configurer **Workers & Pages → galop1 → Settings → Builds** :

- Dépôt : `cldudouyt/galop1`, branche de production : `main`
- Dossier racine : racine du dépôt
- Build command : `npm run build`
- Deploy command : `npx wrangler deploy`

Le build génère les ressources hors connexion et le Service Worker versionné.
Pour vérifier le résultat, ouvrir `https://galop1.cldudouyt.workers.dev/sw.js` :
le script publié doit contenir `self.GALOP_CACHE = "galop-1-..."` directement
et une stratégie de navigation avec `fetch(event.request)` prioritaire.
