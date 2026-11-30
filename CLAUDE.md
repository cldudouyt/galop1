# CLAUDE.md — Mon Galop 1

Document de pilotage produit, design et technique — 28 novembre 2026
Rôles couverts : Product Manager, UX/UI Lead, Tech Lead, CTO, QA / sécurité.
Référence publique : https://galop1.cldudouyt.workers.dev/
Dépôt déclaré par le propriétaire : cldudouyt/galop1 (contenu non auditable lors de la rédaction).
Statut : feuille de route et consignes pour un futur agent de développement. Ce fichier n'atteste d'aucune modification du site ni d'aucun déploiement.

## 0. Comment utiliser ce document

Ce fichier est à placer à la racine du dépôt lorsque son accès sera disponible. Il sert à cadrer les choix des agents de codage et des développeurs. Pour chaque tâche :

1. Lire ce document, puis inspecter le code réel du dépôt, les scripts, les versions, la configuration Cloudflare et les tests.
2. Identifier l'état de production et la différence avec `main` avant toute modification. Ne jamais supposer que la copie locale ou GitHub est plus récente que Cloudflare.
3. Formuler une proposition courte et une liste de fichiers impactés. Favoriser un changement petit, réversible et testable.
4. Préserver les profils, les réponses, la progression, les sauvegardes exportées et l'accès hors connexion.
5. Exécuter les validations adaptées et tester les parcours enfants et adultes, surtout sur mobile.
6. Livrer un résumé factuel : changements, captures avant/après si disponibles, tests, risques, migration des données, méthode de retour arrière.

**Règle absolue** : aucune mise en production, destruction de données, migration de stockage, réinitialisation de cache, désactivation de sécurité ou changement de domaine sans validation explicite du propriétaire. Ne jamais « réparer » une anomalie en supprimant le stockage de l'utilisateur.

## 1. État des lieux et niveau de certitude

### Constats vérifiés ou visibles

- Le site public s'appelle Mon Galop 1, application en français de leçons, jeux et quiz pour réviser le Galop 1. Un parcours navigateur public, avec un profil de test local fictif, a permis d'explorer plusieurs écrans sans connexion à un compte serveur.
- L'écran d'entrée comporte « Qui joue ? », « Quel est ton prénom ? », « En selle ! » et les fonctions Télécharger mes profils / Importer une sauvegarde.
- Navigation déjà en place : quatre onglets **Parcours, Jeux, Fiches, Moi**. Il ne faut pas les recréer ni les renommer sans motif utilisateur.
- Parcours : huit étapes — Le corps du cheval, Les robes, Le matériel, Le pansage, La sécurité, À pied, À cheval, Le cheval et le club — puis un examen blanc de dix questions avec seuil affiché de huit bonnes réponses pour une grande rosette. Un appel à l'action « Continuer » existe déjà ; missions, leçons et entraînements sont visibles.
- Jeux : Défi du jour (3 questions), Défi éclair (60 secondes), Révision express (5 questions), Examen pratique (7 épreuves), Mes erreurs, Balade en 3D et mission « Prépare ton poney pour la reprise ». Ces fonctions existent déjà au moins comme entrées visibles ; leur fonctionnement complet n'a pas été testé.
- Fiches : huit fiches thématiques, possibilité de les imprimer, boutons Écouter et Revoir la leçon.
- Moi : personnalisation du poney (nom et robe), album (17 autocollants), objectifs (40), mes réponses, dictionnaire (43 mots), statistiques de rosettes et fers, changer de joueur, sons et anecdotes.
- Accessibilité déjà présente dans les écrans explorés : boutons sémantiques, plusieurs libellés ARIA, lecture à voix haute et commande des sons. Leur conformité complète reste à tester avec clavier et lecteur d'écran.
- Une capture mobile fournie précédemment montre une mission de pansage avec barre Pansage 1 / 4, trois réponses illustrées (« Le bouchon », « L'étrille », « La brosse douce »), démonstration et commandes audio. Les cartes à trois colonnes y paraissent étroites. Cette capture historique ne prouve pas que la version publiée aujourd'hui a exactement le même défaut : il faut le reproduire sur l'écran actuel.
- Le site est hébergé sur Cloudflare Workers. L'interface publique répond ; les sources et paramètres Cloudflare restent inaccessibles au connecteur lors de cet audit (403).
- L'URL du dépôt GitHub déclarée n'était pas consultable publiquement (404). Cela ne prouve pas que le dépôt n'existe pas : il peut être privé ou inaccessible.

### À confirmer dans le dépôt / par tests navigateur

- Technologies actuelles, structure des composants, version du Service Worker, présence et configuration d'une PWA, pipeline CI/CD.
- Support réel du mode hors ligne, du son, des profils multiples, du système de récompense et de la reprise de session sur plusieurs navigateurs.
- Format, version, intégrité et emplacement de la sauvegarde des données ; durée de conservation ; compatibilité des imports.
- Couverture pédagogique actuelle, inventaire des médias et autorisations d'utilisation des images, voix et vidéos.
- Qualité réelle des performances, de l'accessibilité et de la sécurité.

Ne pas présenter les éléments « à confirmer » comme des défauts avérés.

## 2. Vision produit — décision PM

### Proposition de valeur

Créer une expérience agréable, fiable et pédagogique pour découvrir et réviser les fondamentaux du Galop 1 d'équitation, utilisable par les débutants de tous âges, avec une attention particulière aux enfants et aux personnes peu à l'aise avec les interfaces complexes.

### Principes

- Apprendre avant de gagner : chaque erreur doit expliquer, jamais humilier.
- Illustrations utiles : le visuel doit aider à identifier le matériel, les gestes et le cheval, pas simplement décorer.
- Mobile first : lisible et utilisable sur téléphone sans zoom horizontal.
- Reprendre exactement où l'on s'est arrêté : progression prioritaire sur tout effet visuel.
- Fonctionner même sans réseau pour les contenus promis comme accessibles hors ligne.
- Zéro complexité inutile : pas de compte obligatoire, pas d'abonnement, pas de notifications intrusives.
- Respecter les différents âges : tonalité chaleureuse sans infantilisation systématique.
- Évoluer sans casser l'existant : les utilisateurs et leurs données ne sont pas des cobayes d'une refonte.

### Publics et besoins

| Persona | Besoin essentiel | Point de friction à éliminer |
|---|---|---|
| Débutant enfant | Comprendre par images, gestes, audio et mini-jeux | Petits choix tactiles, surcharge de texte, punition des erreurs |
| Débutant adolescent/adulte | Réviser vite et précisément | Parcours trop enfantin, absence d'explications ou de choix du niveau |
| Parent / accompagnateur | Mettre en route facilement, préserver les acquis | Perte de progression, installation ou sauvegarde opaque |
| Créateur / mainteneur | Publier de nouveaux contenus sans casser les anciens | Questions codées en dur, faible testabilité, déploiements risqués |

### Objectif d'expérience

En moins d'une minute, un nouveau visiteur doit pouvoir comprendre le concept, choisir/créer un profil local et jouer à une première activité ; un visiteur de retour doit pouvoir reprendre directement son activité.

### Améliorer la navigation existante, pas en inventer une nouvelle

- **Parcours** : garder le bouton « Continuer », les 8 étapes, l'examen et la mission. Clarifier la différence entre « J'apprends », « Je m'entraîne », le défi du jour et les autres modes si les tests montrent une confusion.
- **Jeux** : mettre en avant les entrées déjà présentes (Révision express, Mes erreurs, Défi éclair, Examen pratique, Balade en 3D) ; mesurer leur découvrabilité avant d'en ajouter d'autres.
- **Fiches** : conserver impression, lecture audio et accès à la leçon ; améliorer le repérage des notions, et vérifier que les huit fiches sont cohérentes avec les huit étapes.
- **Moi** : conserver Mon poney, Mon album, Mes objectifs, Mes réponses, Mon petit dico et Changer de joueur ; clarifier l'usage des sauvegardes et la signification des fers/rosettes.
- **Mission de pansage** : question d'abord, illustrations entièrement visibles, trois réponses préservées, feedback instructif et retour au parcours explicite.

Contrainte : pas de cinquième onglet « Progrès » ou « Révisions » sans démontrer que les modules existants ne couvrent pas déjà le besoin.

## 3. Audit UX/UI — premières corrections

### P0 — cartes illustrées des réponses sur téléphone

Problème observé sur une capture historique : trois images et leurs libellés restent côte à côte sur une largeur étroite ; « La brosse douce » passe sur deux lignes, les objets se touchent presque, la carte de droite manque d'espace visuel.

Décision design : conserver les trois choix fonctionnels, mais pas nécessairement sur une seule rangée. À largeur étroite : grille de deux cartes puis troisième carte pleine largeur ou pile de trois cartes, selon les tests de lisibilité. À largeur intermédiaire : deux colonnes. À largeur confortable : trois colonnes. Choisir selon la largeur réelle du composant et l'espace disponible, pas une seule largeur de téléphone.

Spécification indicative (à adapter aux vrais sélecteurs et au design existant) :

```css
.answer-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(0.625rem, 2vw, 1rem);
}
.answer-card {
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-card, 1rem);
}
.answer-card__media {
  display: grid;
  place-items: center;
  aspect-ratio: 4 / 3;
  min-width: 0;
  overflow: hidden;
}
.answer-card__media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain; /* pas de crop sur un outil à identifier */
}
.answer-card__label {
  overflow-wrap: anywhere;
  text-wrap: balance;
  line-height: 1.3;
  text-align: center;
}
@media (max-width: 42rem) {
  .answer-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 25rem) {
  .answer-grid { grid-template-columns: 1fr; }
}
```

Règles d'implémentation :

- Adapter aux noms de classes réels ; ne pas coller ce bloc tel quel sans vérifier la cascade CSS et les images/SVG.
- Une illustration d'objet pédagogique doit être entièrement visible ; préférer `object-fit: contain` à `cover`.
- La surface cliquable doit englober toute la carte ; utiliser un vrai `button` si possible.
- Rendre « sélectionné », « bonne réponse », « mauvaise réponse » et « focus clavier » distincts sans se reposer uniquement sur la couleur.
- Ne pas tronquer les intitulés ni les textes accessibles.
- Ne pas supposer qu'une grille 2 colonnes convient à tous les mobiles : test visuel obligatoire à 320, 360, 375, 390, 414, 768 et 1280 px de large.

Critères d'acceptation : zéro défilement horizontal ; aucun chevauchement ou découpage des illustrations ; toutes les réponses et leurs libellés visibles ; taille de cible confortable (objectif interne 44 × 44 px minimum) ; fonctionnement au toucher, au clavier et avec lecteur d'écran ; aucune régression de validation de réponse.

### P0 — stabilité des profils et de la progression

- Vérifier qu'un rechargement simple, un redémarrage, un passage hors ligne puis le retour du réseau ne font perdre ni profil ni progression.
- Vérifier l'export et surtout l'import : fichier valide, fichier corrompu, ancien format, doublon, annulation, import sur autre appareil.
- Prévenir clairement avant toute action destructive ; rendre l'export facile à trouver.
- Établir un scénario de non-régression en conservant une copie fictive de sauvegarde ancienne, jamais les données privées d'un utilisateur réel.

### P1 — hiérarchie, lisibilité, réponses

- Simplifier l'écran de mission : question d'abord, réponses ensuite, aide/démonstration en dessous, progression visible mais discrète.
- Vérifier d'abord le feedback déjà présent dans les leçons/quiz (non explorés de bout en bout), puis l'améliorer s'il est insuffisant : « Bien joué », ou « Observe… », suivi d'une explication concise.
- Garantir des textes lisibles sur téléphone (viser une base de 16 px et des contrastes compatibles WCAG AA).
- Prévoir un état de chargement, un état sans contenu, un état hors ligne et un état d'échec de média.
- Éviter les sons joués automatiquement avant une interaction explicite ; mémoriser le choix son activé/désactivé.

### P1 — design system

Définir des tokens au lieu d'accumuler des constantes dans tous les composants :

- Couleurs : forêt sombre pour l'identité, crème pour les fonds, sable/ocre pour les récompenses, couleurs d'état suffisamment contrastées.
- Typographie : police affichage très lisible, police de texte robuste avec accents français ; limiter les variantes.
- Espacements : échelle 4 / 8 / 12 / 16 / 24 / 32 px ; marges adaptées aux encoches et aux zones de sécurité mobiles.
- Rayon : cohérence des cartes / boutons, pas d'arrondis différents sans raison.
- Images : style d'illustration homogène, versions optimisées et attributs alternatifs appropriés ; garder des images réalistes quand l'identification du matériel le nécessite.
- Composants : `PageShell`, `ProfilePicker`, `LessonCard`, `MissionHeader`, `AnswerCard`, `ProgressBar`, `FeedbackPanel`, `AudioToggle`, `BackupDialog`, `OfflineBanner`.

### P2 — plaisir d'utilisation

- Transition courte et douce entre activités.
- Micro-animation à la validation d'une bonne réponse ; feedback sobre en cas d'erreur.
- Animation de progression lors d'une mission terminée.
- Récompense visuelle pour une notion maîtrisée, pas pour encourager des clics répétitifs.
- Ne pas masquer une réponse, gêner l'interaction ou ralentir l'apprentissage pour une animation.

## 4. Pédagogie et contenu — décisions PM

### Parcours pédagogique existant — à consolider

Les huit thèmes recensés dans l'application sont :

1. Le corps du cheval.
2. Les robes.
3. Le matériel.
4. Le pansage.
5. La sécurité.
6. À pied.
7. À cheval.
8. Le cheval et le club.

Le site propose déjà un examen blanc et renvoie à un document « Programme de la FFE ». La priorité est une revue éditoriale : alignement entre leçon, quiz, fiche et examen ; exactitude des consignes ; distinction des contenus Galop 1 / Galop 2 ; traçabilité des sources ; explication des bonnes réponses. Ne jamais modifier la nomenclature et l'ordre pédagogiques existants sans justification.

Ne pas revendiquer une conformité officielle au programme FFE sans contrôle avec le référentiel actuel et les droits de reproduction. Le projet n'est pas une certification ; l'apprentissage pratique reste encadré par un moniteur.

### Modèle d'activité cible

Chaque activité doit avoir des données déclaratives distinctes de l'interface : identifiant stable, domaine de compétence, âge/complexité indicative si pertinent, énoncé, choix, média, bonne(s) réponse(s), feedback, référence pédagogique, version et éventuelles ressources audio.

Exemple de contrat de données cible (non représentatif du code existant) :

```ts
type Activity = {
  id: string;                      // stable à travers les versions
  revision: number;
  topic: 'pansage' | 'anatomie' | 'securite' | 'equipement';
  type: 'single-choice' | 'order' | 'match' | 'identify';
  prompt: string;
  choices?: Array<{ id: string; label: string; image?: string }>;
  correctChoiceIds?: string[];
  explanation: string;
  media?: { image?: string; audio?: string; video?: string };
  sourceReference?: string;
};
```

Vérifier au démarrage du build l'unicité des IDs, les références de médias, la présence d'une explication et la validité des réponses. Ne pas modifier arbitrairement les IDs existants : ils peuvent être liés à la progression sauvegardée.

### Boucle d'apprentissage

Découvrir → pratiquer → recevoir une explication → réessayer → consolider. Favoriser la pratique espacée pour les erreurs récurrentes. Limiter le chronomètre et les sanctions inutiles, notamment pour les plus jeunes.

## 5. Stratégie technique — décisions Tech Lead / CTO

### Principe d'architecture

Faire évoluer le logiciel, pas le réécrire pour suivre une mode. Le site est une application interactive avec profils, progression, activités, médias, PWA et contraintes d'accessibilité. Une architecture en composants et des types apporteraient vraisemblablement un bénéfice, mais la migration doit être justifiée par l'audit du code.

### Stack cible proposée, conditionnelle

| Domaine | Choix envisagé | Pourquoi / limite |
|---|---|---|
| Interface | React + TypeScript | Composants testables, écrans dynamiques ; ne migrer que si le coût de maintenance actuel le justifie |
| Build | Vite | Développement et build modernes ; configuration Cloudflare documentée |
| Styles | CSS Modules + variables CSS, ou CSS existant rationalisé | Évite d'imposer Tailwind et une refonte graphique sans nécessité |
| Animations | Motion pour React (`motion`) si React est retenu | Transitions fluides ; respecter `prefers-reduced-motion`, lazy-load si nécessaire |
| Données des activités | JSON/TS validés par Zod ou schéma équivalent | Contenus éditables, contrôle de qualité |
| État applicatif | État React local/context, puis Zustand seulement si utile | Ne pas introduire une usine à gaz |
| Stockage local | Adaptateur encapsulant le système existant ; IndexedDB si besoin réel | Migrer uniquement avec rétrocompatibilité et tests |
| PWA | Stratégie de cache versionnée, tests de mise à jour | Mode hors ligne et mise à jour sans pertes |
| Tests unitaires | Vitest | Rapide pour contenu, logique, sauvegardes |
| Tests composants | Testing Library + axe | Parcours et accessibilité |
| Tests bout en bout | Playwright | Android simulé, responsive, offline, import/export, mise à jour |
| Hébergement | Cloudflare Workers avec Static Assets si compatible avec l'existant | Continuité d'hébergement ; éviter double source de vérité |
| Livraison | Build reproductible + prévisualisation + déploiement contrôlé | Empêcher l'écrasement d'une version de production plus récente |

**Décision CTO** : pas de backend, de base distante, de comptes centralisés, d'IA générative, de microservices ni de système de paiement avant besoin utilisateur démontré. Une application local-first est adaptée à ce stade. Ne pas « améliorer » en ajoutant des dépendances sans valeur mesurable.

### Comparatif de stratégie de migration

| Option | Quand la retenir | Risque |
|---|---|---|
| A. Garder l'architecture actuelle + refactor CSS/JS | Correctifs rapides et code encore maîtrisable | Faible |
| B. Ajouter TypeScript et modulariser progressivement | Logique importante mais pas besoin immédiat d'un framework | Moyen |
| C. Migrer progressivement vers React + TS + Vite | Écrans et interactions nombreuses, couverture de tests créée, bénéfices démontrés | Moyen à élevé |
| D. Réécrire tout d'un coup | Déconseillé | Très élevé : progression, PWA et bugs réintroduits |

Séquence recommandée : A → B → décision documentée sur C ; jamais D par défaut.

### Architecture cible indicative (non constatée)

```
src/
  app/                # démarrage, routes, providers, gestion des mises à jour
  features/
    profiles/         # profils et changement de joueur
    parcours/         # carte des compétences
    missions/         # moteur de mission, réponses, feedback
    revision/         # reprise et consolidation
    rewards/          # progression et récompenses
    backups/          # export, import et validation
  content/            # activités, images, sons, références pédagogiques
  components/ui/      # composants génériques accessibles
  styles/             # tokens, styles globaux et thèmes
  services/
    storage/          # interface, implémentations et migrations
    audio/            # sons et préférences
    offline/          # PWA, Service Worker et états de connectivité
  lib/                # fonctions pures de domaine
  tests/              # tests transverses et fixtures
public/               # icônes, manifest, ressources publiques
```

Cette structure est une cible possible, pas une consigne de déplacer immédiatement les fichiers.

### Séparer les responsabilités

- `ActivityRenderer` n'écrit jamais directement dans localStorage / IndexedDB.
- `ProgressService` centralise les règles de réussite et l'historique des tentatives.
- `StorageAdapter` gère lecture/écriture/versions ; le nom du stockage courant reste à identifier.
- `BackupService` valide, exporte, importe et protège contre les écrasements.
- `AudioService` respecte les préférences et les permissions de lecture média.
- `UpdateService` traite les versions de PWA sans supprimer les données applicatives.

### Politique de migration des données

1. Inventorier les clés et formats réellement présents.
2. Conserver les anciennes versions dans des fixtures ; définir `schemaVersion` côté données si absent.
3. Écrire des migrations idempotentes vN → vN+1 et leurs tests.
4. Créer une sauvegarde avant une migration à risque ; disposer d'un protocole de restauration.
5. Refuser proprement un format inconnu, avec message clair et sans écraser le profil existant.
6. Séparer les caches de ressources statiques de la base de progression ; ne jamais effacer les données de l'application pour réparer le Service Worker.

### PWA / Service Worker : exigences impératives

- Cache cohérent par version de build ; ne jamais conserver indéfiniment des bundles HTML et JS incompatibles.
- HTML/navigation : stratégie définie et vérifiée ; ressources statiques hashées : cache adapté ; contenu hors ligne essentiel précaché.
- Nettoyer seulement les anciens caches appartenant à l'application, jamais les stockages utilisateur.
- Indiquer qu'une mise à jour est prête, proposer son activation à un moment sûr (pas en plein quiz).
- Vérifier en conditions online → offline → online, mise à jour depuis un ancien cache, retour arrière et import de sauvegarde.
- Donner un comportement intelligible en cas d'absence de réseau ou de médias non encore téléchargés.

### Performance : budgets cibles à mesurer

- Affichage principal utilisable rapidement sur smartphone moyen et réseau mobile ; mesurer LCP, INP, CLS sur conditions réalistes avant de fixer les seuils finaux.
- Objectifs initiaux : LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 au 75e percentile sur les données éligibles ; adapter à la taille de l'échantillon.
- Optimiser les images (WebP/AVIF si pertinent, dimensions intrinsèques, chargement des images utiles en priorité).
- Charger les autres leçons, vidéos et animations de façon différée ; éviter les paquets JS volumineux.
- Ajouter un contrôle de poids du bundle et des médias en CI avec seuils décidés après le premier audit.

### Sécurité / vie privée / conformité

- Données locales par défaut ; ne pas collecter d'adresse, de date de naissance, de localisation ou d'informations identifiantes d'enfant sans nécessité.
- Pas de classement public des enfants, pas d'analytics nominatives, pas de publicité ciblée.
- Sauvegarde exportée : validation stricte du contenu et des tailles, aucune exécution de code contenu dans un fichier importé.
- Éviter le HTML brut non assaini ; CSP, dépendances à jour, HTTPS, secrets jamais dans les sources.
- Documenter les données réellement stockées et proposer des actions claires d'effacement volontaire.
- Si une collecte ou une synchronisation serveur est ajoutée un jour : effectuer une analyse juridique / RGPD préalable, particulièrement pour les mineurs.

## 6. Animations : qualité professionnelle sans surdesign

### Catalogue d'animations autorisées

| Moment | Animation proposée | Durée cible indicative | Option sans animation |
|---|---|---|---|
| Choix de réponse | Micro-pression puis retour | 100–160 ms | Changement d'état immédiat |
| Bonne réponse | Éclaircie discrète, coche, petite apparition du feedback | 180–300 ms | Feedback statique |
| Mauvaise réponse | Indication sobre, jamais de secousse agressive | 180–250 ms | Texte et pictogramme |
| Étape suivante | Fondu ou glissement léger | 180–280 ms | Changement instantané |
| Mission terminée | Badge / fer à cheval animé une fois | 450–650 ms max | Badge statique |
| Progression | Animation déterministe de la barre | 200–350 ms | Mise à jour directe |

Les durées sont des hypothèses ergonomiques à ajuster avec des tests. Pour `prefers-reduced-motion: reduce`, supprimer les déplacements, effets de zoom, confettis et transitions non nécessaires. Ne jamais rendre le clic dépendant d'une animation qui termine.

### Ce que nous ne ferons pas

- Bibliothèque d'animation pour chaque composant ; 3D lourde ou décorations automatiques ; effets continus distrayants.
- Animations cachant les énoncés ou capturant les gestes de l'utilisateur.
- Vidéos automatiques avec son, obligation de regarder un tutoriel, effets de récompense sans fonction pédagogique.

## 7. Accessibilité et inclusivité

Cible : WCAG 2.2 AA comme référence de qualité, avec contrôle humain. Priorité :

- Toute commande clavier utilisable et focus visible.
- Structure sémantique, labels accessibles et annonces de résultat via `aria-live` lorsque c'est adapté.
- Cibles tactiles confortables (objectif produit 44 × 44 px), espacement et zones cliquables cohérents.
- Contraste suffisant, texte redimensionnable à 200 %, pas de texte dans une image indispensable à comprendre.
- Alternatives aux sons ; sous-titres/transcriptions pour les démonstrations pertinentes.
- Aucune réponse dépendant uniquement d'une couleur, d'un son ou d'un mouvement.
- Réduction des animations, absence de flashes et de pression chronométrée injustifiée.
- Vérification sur petits écrans, mode paysage, zoom, lecteurs d'écran et faible débit.

## 8. Assurance qualité — stratégie de tests et de livraison

### Pyramide de tests

- **Unitaires** : règles des quiz, calcul de progression, unicité des IDs, score et badges, migrations, import/export, filtrage de fichier invalide.
- **Composants** : choix illustrés, états sélection/correction, feedback, focus, audio, dialogues.
- **Intégration** : profil → parcours → mission → résultat → reprise ; profil A et B séparés.
- **E2E** : parcours réel navigateur, responsive, PWA, hors ligne, redémarrage, ancienne sauvegarde.
- **Visuels** : snapshots pertinents des écrans de mission sur différents breakpoints, examen manuel des images.

### Matrice de non-régression minimale

| Cas | Résultat attendu | Priorité |
|---|---|---|
| Première visite | Nom/profil puis première mission sans erreur | P0 |
| Deux profils | Progression indépendante et sélection persistée | P0 |
| Mission 3 réponses | Les 3 objets et textes restent visibles, validation correcte | P0 |
| Navigation Parcours/Jeux/Fiches/Moi | Écrans cohérents, pas de régression des quatre onglets | P0 |
| Récompenses / profil poney | Compteurs, robe, nom, autocollants et objectifs préservés | P0 |
| Dictionnaire et lecture vocale | 43 entrées accessibles, recherche et commande audio opérantes | P1 |
| Balade en 3D | Pas de blocage ni régression, option de réduction du mouvement | P1 |
| Mobile 320–414 px | Aucun débordement ou chevauchement | P0 |
| Export puis import | Restauration conforme, sans écrasement non autorisé | P0 |
| Rafraîchir/revenir | Progression identique | P0 |
| Ancienne version PWA | Mise à jour sans rupture de page ni perte de profil | P0 |
| Hors ligne | Parcours prévu jouable ; états d'indisponibilité explicites | P0/P1 |
| Clavier/lecteur d'écran | Question et réponses identifiables et actionnables | P1 |
| Réduction de mouvement | Animations non essentielles neutralisées | P1 |
| Son désactivé | Pas de lecture involontaire, préférence conservée | P1 |
| Image absente | Placeholder utile, texte accessible, pas de carte cassée | P1 |

### Commandes standard à ajouter ou adapter après inspection du projet

```
npm ci
npm run typecheck
npm run lint
npm run test
npm run test:e2e
npm run build
```

Ne pas promettre que ces scripts existent déjà. Les ajouter progressivement si pertinents. Tests bloquants pour tout changement du stockage, des routes de sauvegarde ou du Service Worker.

### Livraisons Cloudflare

1. Identifier la source de vérité actuelle : dépôt, Worker direct, Pages, ou combinaison.
2. Capturer version/identifiant de déploiement, code et configuration de production avant intervention ; sauvegarder une référence vérifiable.
3. Créer un environnement de prévisualisation distinct de la production ; ne pas relier les tests à des données utilisateur réelles.
4. Vérifier le diff, les migrations et les tests ; effectuer une revue manuelle mobile.
5. Publier après feu vert, vérifier le contenu réellement servi (pas simplement une réponse HTTP 200).
6. Surveiller erreurs et comportement PWA ; savoir revenir au code précédent sans présumer que le rollback restaure les données.
7. Réconcilier impérativement les modifications faites directement sur Cloudflare avec le dépôt avant de réactiver un déploiement automatique GitHub ; sinon la version la plus récente risque d'être écrasée.

### Contraintes d'accès au 28/11/2026

Les lectures du catalogue Workers et de Pages via le connecteur Cloudflare ont renvoyé 403 malgré un compte reconnu ; il manque des portées de lecture compatibles. Ce document ne déduit donc pas la structure du Worker ni l'état des déploiements. Les opérations de publication sont bloquées jusqu'à ce que les accès nécessaires soient effectivement disponibles ; aucune reconnexion répétée n'est une garantie de solution.

## 9. Roadmap priorisée — Product Manager + Tech Lead

### Phase 0 — établir une baseline fiable (P0, préalable)

But : éviter d'écraser les modifications récentes.

- [ ] Accéder à une copie de code effectivement identique à la production et relever la révision Git / Worker.
- [ ] Faire l'inventaire des fichiers, dépendances, routes, contenu, stockage et caches.
- [ ] Capturer les parcours existants (desktop + mobile) et conserver des données fictives de test.
- [ ] Lister les différences production / dépôt et décider de la source de vérité.
- [ ] Écrire le protocole de sauvegarde, rollback et déploiement sécurisé.

Sortie de phase : schéma de l'existant, baseline et plan de non-régression approuvés.

### Phase 1 — confiance et lisibilité (P0, premier lot de livraison)

- [ ] Corriger la grille de réponses et le cadrage des images sur petits écrans.
- [ ] Assurer les libellés lisibles, la prise en main tactile et le focus clavier.
- [ ] Tester profils/progression, export/import et parcours complet.
- [ ] Fiabiliser les mises à jour hors connexion et le Service Worker si les tests identifient encore un défaut.
- [ ] Ajouter un premier test automatisé Playwright pour la mission de pansage.

Sortie : 0 débordement sur les résolutions ciblées ; 0 perte de progression sur la matrice ; parcours nominal automatisé vert.

### Phase 2 — expérience produit cohérente (P1)

- [ ] Établir les tokens de design et les composants d'interface réutilisables.
- [ ] Améliorer si nécessaire le bouton « Continuer » déjà présent, son contexte et la reprise de la dernière activité (test utilisateur d'abord).
- [ ] Auditer, puis renforcer si nécessaire les explications post-réponse et l'aide existante.
- [ ] Ajouter les états offline, chargement et erreurs compréhensibles.
- [ ] Uniformiser les images et vérifier les licences/médias.

Sortie : un parcours test utilisateur enfant et adulte sans assistance ; UI cohérente ; tests d'accessibilité de base verts.

### Phase 3 — industrialiser le code (P1, après audit)

- [ ] Mettre sous test le moteur de quiz et le stockage avant migration.
- [ ] Extraire le contenu des composants et mettre en place la validation des données.
- [ ] Décider par ADR si TypeScript suffit ou si React/Vite apporte un gain net.
- [ ] Si React est retenu, migrer un écran pilote, vérifier l'équivalence puis migrer par lots.
- [ ] Mettre en place CI, prévisualisations, contrôle de bundle, dépendances et alertes d'échec.

Sortie : architecture documentée, changements réversibles, protections de données prouvées.

### Phase 4 — engagement et apprentissage (P2)

- [ ] Auditer les animations et la Balade en 3D déjà présentes, puis améliorer les transitions utiles avec réduction du mouvement.
- [ ] Améliorer le mode « Mes erreurs » existant : priorisation, retentatives et explications.
- [ ] Clarifier la progression déjà présente (fers, rosettes, album, objectifs) et tester sa compréhension.
- [ ] Évaluer la qualité des interactions existantes, dont le repérage sur image ; nouveaux types de jeux seulement si besoin démontré.
- [ ] Bibliothèque de contenus réutilisables et processus de validation pédagogique.

Sortie : bénéfices constatés sur la compréhension et le retour volontaire au jeu, sans pénaliser la vitesse ou l'accessibilité.

### Phase 5 — options futures, non engagées (P3)

- Synchronisation multiappareil facultative et conforme à la vie privée.
- Espace accompagnateur facultatif, sans collecte excessive.
- Internationalisation si usage réel, sans la présupposer.
- Outils d'édition de contenu si la fréquence d'ajout le justifie.

Ne pas lancer P3 avant d'avoir obtenu une base stable et des retours utilisateurs.

## 10. Backlog opérationnel — tickets prêts à instruire

### UX-001 · Responsive des cartes illustrées — P0

En tant qu'apprenant sur téléphone, je veux distinguer complètement chaque outil et pouvoir sélectionner la réponse sans zoom, afin d'apprendre sans erreur de manipulation.
- Critères : trois réponses conservées ; aucune image tronquée ; aucun chevauchement ; états accessibles ; tests visuels 320/360/390/414 px.
- Dépendance : identifier composants/classes existants.
- Risques : modification CSS globale ; changement imprévu du comportement de sélection.
- Vérification : test screenshot avant/après + test E2E sélection correcte.

### DATA-001 · Non-régression des profils / sauvegardes — P0

En tant qu'utilisateur de retour, je veux récupérer exactement ma progression après rechargement et import sur un autre appareil.
- Critères : export valide ; import conforme ; collision ou fichier corrompu gérés sans perte ; ancienne sauvegarde testée.
- Dépendance : analyser format et API du stockage existant.
- Risque : écrasement de progression ; aucun changement de format avant protection de tests.

### PWA-001 · Mises à jour fiables — P0

En tant qu'utilisateur, je veux accéder à une version cohérente du site, en ligne ou hors ligne, sans perdre ma session.
- Critères : ancien cache → nouvelle version ; sans réseau ; retour réseau ; mise à jour différée pendant une mission ; cache et stockage séparés.
- Dépendance : connaître l'implémentation du Service Worker actuellement déployé.

### UX-002 · Réponse pédagogique — P1

En tant qu'apprenant, je veux comprendre pourquoi une réponse est correcte pour retenir la notion.
- Critères : explication courte, non punitive, liée à l'activité ; commande « Continuer » claire ; fonctionnement clavier/audio.

### TECH-001 · Découpage du moteur de quiz — P1

En tant que mainteneur, je veux ajouter une question sans modifier la logique de navigation et de sauvegarde.
- Critères : données validées ; IDs stables ; tests des erreurs et de la progression ; aucun changement silencieux des scores historiques.

### ANIM-001 · Animations d'états sobres — P2

En tant qu'apprenant, je veux des retours agréables sans ralentissement.
- Critères : durée courte, sans animation en mode réduit, sans blocage de navigation ; performance mesurée.

## 11. Mesures de succès et instrumentations

Ne pas instrumenter nominativement les enfants. Favoriser au départ une évaluation qualitative et des mesures locales agrégées sans transmission serveur.

| Indicateur | Pourquoi | Collecte possible / garde-fou |
|---|---|---|
| Mission achevée sans aide | Clarté du parcours | Session de test consentie, pas de profilage |
| Erreurs de toucher / mauvais choix involontaires | Ergonomie des réponses | Observation volontaire en test utilisateur |
| Compréhension après correction | Qualité pédagogique | Entretien court après une activité |
| Reprise réussie après fermeture | Confiance et stockage | Scénario E2E automatique |
| Import de sauvegarde réussi | Portabilité | Tests automatisés avec données factices |
| Bugs visuels par taille d'écran | Robustesse UX | Captures de régression automatisées |
| Web Vitals | Performance | RUM uniquement si base juridique/consentement et minimisation appropriés |

Ne pas créer de dashboards avant d'avoir défini des données pertinentes, fiables et collectables légalement.

## 12. Arbitrages CTO, coûts et risques

### Choix assumés

- Fiabilité > refonte cosmétique.
- Progression locale sécurisée > synchronisation complexe.
- Explication pédagogique > simple gamification.
- React/TypeScript uniquement si vérifié utile > choix de technologie par effet de mode.
- Cloudflare existant + chaîne de livraison contrôlée > multiplication de plateformes.

### Registre de risques

| Risque | Impact | Prévention |
|---|---|---|
| Source GitHub plus ancienne que le Worker en production | Écrasement de fonctionnalités | Comparer les deux, sauvegarder, bloquer le déploiement aveugle |
| Changement du format des profils | Perte d'acquis | Fixtures anciennes, tests de migration et import non destructif |
| Service Worker obsolète ou mix de versions | Site cassé selon navigateur | Version de cache, tests de mise à jour et récupération contrôlée |
| Refonte React immédiate | Régressions coûteuses | Audit, écran pilote, migration progressive, possibilité de rollback |
| Images inadaptées / tronquées | Erreur d'apprentissage | `contain`, ratio défini, revues visuelles et éditoriales |
| Animations trop nombreuses | Inconfort/performance | Motion réduit, budget d'animation, tests mobiles |
| Dépendance aux images/sons tiers | Copyright, disponibilité | Vérification des licences, versionnement des médias |
| Mesures des enfants invasives | Atteinte à la vie privée | Pas de suivi nominatif, privacy by design |
| Accès Cloudflare insuffisant | Audit et publication bloqués | Maintenir le plan hors ligne, résoudre les scopes avant toute écriture |

## 13. Definition of Ready / Definition of Done

### Ready : une tâche peut être développée si…

- Le problème réel est décrit, avec preuve ou observation.
- L'impact sur profils, sauvegardes et PWA a été analysé.
- Les critères d'acceptation sont vérifiables.
- Le code et l'environnement concernés sont connus.
- Le plan de retour arrière existe pour les modifications risquées.

### Done : une tâche est terminée si…

- Fonctionnellement correcte, sans régression identifiée.
- Accessible, responsive, sans débordement visuel connu.
- Testée au niveau adapté et build reproductible.
- Compatible avec les données et anciennes versions documentées.
- Documentation mise à jour, capture de changement fournie si visuel.
- Vérifiée sur une prévisualisation avant publication ; validation de production réellement effectuée si déployée.

## 14. Instructions de travail à tout futur agent de code

Lorsqu'on te demande de développer sur Mon Galop 1 :

1. Commence par les faits. Inspecte le code et le déploiement ; ne prétends pas connaître les composants, la structure du repo ni les droits Cloudflare si tu ne peux pas les lire.
2. Ne réécris pas l'application pour résoudre un simple problème de grille mobile.
3. Ne change pas les noms/IDs des activités et profils sans migration documentée.
4. Ne publie pas directement une copie non synchronisée avec la production.
5. N'efface jamais localStorage, IndexedDB, Cache Storage ou les profils utilisateurs comme opération « corrective » globale. La purge ciblée de caches gérés par le Service Worker doit préserver toutes les données.
6. Développe les fonctionnalités de manière composable, testable, accessible, progressive ; respecte les composants et styles déjà valides.
7. Pour toute nouvelle dépendance, consigne son bénéfice, son poids, ses coûts, sa licence, ses alternatives et son plan de maintenance.
8. Valide les images, le cadrage, le texte, les états tactiles et les animations sur de vrais petits formats.
9. Privilégie la langue française, les consignes simples et les explications pédagogiques. N'invente pas une qualification officielle FFE.
10. Termine par un compte rendu des fichiers modifiés, des tests effectués (et non effectués), des impacts sur les données, de la version déployée le cas échéant et des risques restants.

## 15. Sources publiques et périmètre de preuve

- Site actuel (interface publique) : https://galop1.cldudouyt.workers.dev/
- Documentation officielle, Workers Static Assets / Vite : https://developers.cloudflare.com/workers/static-assets/ et https://developers.cloudflare.com/workers/vite-plugin/
- Déploiement React avec Cloudflare Workers : https://developers.cloudflare.com/workers/framework-guides/web-apps/react/
- Motion pour React et accessibilité : https://motion.dev/docs/react et https://motion.dev/docs/react-accessibility
- Guide PWA sur la mise à jour : https://web.dev/learn/pwa/update
- Référentiel WCAG 2.2 : https://www.w3.org/TR/WCAG22/

Limites de l'audit au 28 novembre 2026 : plusieurs écrans publics ont été parcourus avec un profil local fictif, mais pas l'ensemble du contenu des leçons, de l'examen, des jeux, de l'album, des objectifs ni de la Balade en 3D. Aucune métrique de performance ou de conformité AA n'a été mesurée. Accès aux sources du Worker refusé (403) ; dépôt GitHub non consultable publiquement ; recommandations non encore implémentées ; capture mobile historique. Les décisions de code exactes sont conditionnées à un audit des sources et à des tests de la version actuellement déployée.

## Décision du propriétaire — 29 novembre 2026

Chaque push sur main doit déployer automatiquement sur Cloudflare après réussite du build et des tests GitLab. Cette demande explicite remplace la validation manuelle de production des sections précédentes. La construction utilise les sources React/Vite réconciliées de sources/sites, les ajouts Cloudflare et le poney Quaternius. Les tests avant publication et la vérification du commit servi restent obligatoires.
