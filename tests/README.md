# Tests bout en bout

Les tests ne dépendent que de `playwright` (`npm ci` installe la version figée dans `package.json`).

```
python3 tools/cloudflare/build.py                 # construit dist/
node tools/cloudflare/serve.js "$PWD/dist" 8787 &   # serveur local qui imite Cloudflare
npm test                                          # = BASE_URL=http://localhost:8787/ node tests/e2e/run.cjs
npm run test:pwa                                  # mise à jour depuis la version ChatGPT vers dist/
BASE_URL=https://galop1.cldudouyt.workers.dev/ node tests/e2e/run.cjs   # contre un site en ligne
```

| Fichier | Couvre (CLAUDE.md) |
|---|---|
| `profiles.test.cjs` | DATA-001 : rechargement, deux profils, export/import, fichier corrompu, import malveillant, ancienne progression |
| `offline.test.cjs` | PWA-001 : ouverture hors ligne après une première visite |
| `pwa-update.local.cjs` | PWA-001 : passage d'une ancienne version à la nouvelle sur la même origine, sans perte de profil |
| `responsive-a11y.test.cjs` | UX-001 : cartes de réponses de 320 à 1280 px, clavier et focus, cibles de 44 px, réduction du mouvement |

Les tests utilisent des profils fictifs (« Léa », « Tom ») dans des navigateurs vierges : jamais de données réelles.
