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

## Vérification et livraison

`npm run verify` exécute les tests de sauvegarde, le contrôle des types et la compilation. `npm test` exécute les parcours navigateur après installation de Chromium avec Playwright. Le workflow GitHub exécute ces vérifications et conserve le dossier `dist` comme artefact associé au commit.

Avant publication, enregistrer les modifications dans Git, exécuter les contrôles et publier le build de ce même commit. `dist/release.json` contient son identifiant et indique si les sources étaient modifiées pendant la compilation. Une livraison doit porter `sourceState: clean`. Vérifier après publication le formulaire à 320 et 390 pixels, une reprise de profil et le fichier `release.json`.

Le dépôt Sites porte la source de ses publications. Toute publication externe à partir de GitHub doit reprendre le même état source et ses contrôles. Le retour à une version antérieure se fait en redéployant son artefact conservé. Exporter les profils avant de revenir à une version antérieure au journal de sauvegarde introduit ici.

Les sauvegardes utilisent un journal local par opération. Chaque opération est enregistrée avant le retour à l’interface, puis intégrée au fichier de profils sous verrou lorsque Web Locks est disponible. Le journal reste lisible sans Web Locks. Les anciens exports au format 1 restent pris en charge. En cas d’échec du stockage, un message demande d’exporter les progrès de la page avant de la fermer.
