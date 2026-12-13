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

## Chasse aux étoiles

L'accueil propose une découverte de trois questions par thème. Un indice ou une erreur ajoute une reprise de la question en fin de série. Les étoiles de découverte restent distinctes des rosettes des entraînements et de l’examen blanc. Une nouvelle partie du même thème ne cumule pas les étoiles.

- `src/game/hunt.js` compose les 24 défis avec les dessins, les questions et les allures du jeu.
- `src/game/hunt-model.js` gère les reprises et les identifiants des étoiles. Le profil conserve la partie en cours dans `hunt`, les étoiles dans `flags` et le dernier type d’activité dans `lastGame`. Ces champs sont facultatifs pour les anciens profils.
- `src/game/groom-stroke.js` interprète les mouvements par rapport à la taille de la cible. Une commande accessible au clavier permet aussi de valider chaque geste.
- Les polices et l’illustration d’accueil sont incluses dans le build et dans le cache hors connexion.

## Révisions et gestes du club

Les huit thèmes ont chacun une fiche de révision. Les 40 repères du club ouvrent le passage correspondant ou le dictionnaire, sans déplacer le marque-page de la leçon. Les cases se cochent avec le moniteur. La rosette obtenue à 8/10 dans l’examen blanc reste une récompense du jeu.

- `src/game/club-content.js` rassemble les consignes communes. `src/game/objectives.js` relie les repères à leurs pages. Vérifier ces liens après une réorganisation des leçons.
- `src/game/review-model.js` garde en mémoire les questions difficiles. Dans la chasse aux étoiles, l’indice ou l’erreur déclenche une révision. Une réussite au tour bonus ne suffit pas à l’effacer. La prochaine série propose jusqu’à cinq questions en commençant par la sécurité.
- `src/game/trail-model.js` définit les deux tracés de la piste aux plots. L’accueil reprend l’étape enregistrée dans `trail`. La fin du parcours débloque un autocollant et inverse le tracé suivant. Le dessin et les animations se chargent à l’ouverture du jeu et respectent le réglage de réduction des animations.
