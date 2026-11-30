# Registre des dépendances (CLAUDE.md §14, point 7)

Chaque dépendance ajoutée est consignée ici : bénéfice, poids, coût, licence, alternatives, maintenance.

## @fontsource/baloo-2 et @fontsource/andika — 5.3.0 (ajout du 30/11/2026)

| Critère | Détail |
|---|---|
| Bénéfice | Les deux polices du site sont servies par le site lui-même : plus aucun appel à Google Fonts (vie privée des enfants, CLAUDE.md §5) et typographie identique hors connexion |
| Poids | 5 fichiers woff2 (sous-ensemble latin, accents français compris) : environ 96 Ko, précachés pour le hors ligne. Les fichiers `.woff` générés en plus sont exclus du précache (jamais utilisés) |
| Coût | Aucun à l'exécution ; dépendances de construction uniquement |
| Licence | SIL Open Font License 1.1 (polices), MIT (paquets Fontsource) |
| Alternatives | Google Fonts (situation précédente : requêtes tierces, pas de hors ligne) ; polices système (perte de l'identité visuelle) |
| Maintenance | Versions figées (`--save-exact`) ; mise à jour seulement si besoin, avec vérification visuelle |
