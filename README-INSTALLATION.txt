# PWA — Ligues sportives UQAR

## Fichiers à publier

Déposer `index.html`, `manifest.webmanifest`, `service-worker.js` et le dossier `icons/`
dans le dépôt **Site_ligue_volley_uqar**, à la racine (au même niveau que index.html).

Les fichiers CSV et les logos d'équipes restent dans le dépôt séparé
**Site_ligue_volley_uqar_team_schedule**. Le service worker utilise leurs URL
`raw.githubusercontent.com` existantes; il n'est pas nécessaire de déplacer les CSV.

## Mise en ligne

1. Remplacer l'ancien `index.html` par celui du paquet.
2. Ajouter `manifest.webmanifest`, `service-worker.js` et le dossier `icons/`.
3. Commit/push et attendre le déploiement HTTPS.
4. Ouvrir l'adresse publique du site, puis recharger une fois.
5. Vérifier dans les outils développeur que le manifeste et le service worker sont chargés.

## Installation

- Android : Chrome > menu > Installer l'application / Ajouter à l'écran d'accueil.
- iPhone : Safari > Partager > Ajouter à l'écran d'accueil. Activer « Ouvrir comme app Web » si proposé.

## Cache hors ligne

Le shell de l'application et les icônes sont précachés.
Les deux CSV distants sont mis en cache après une récupération réseau réussie.
En cas de perte de connexion, les dernières réponses CSV mises en cache peuvent être utilisées.

Note : lors de la toute première visite, une connexion Internet est nécessaire pour charger les CSV et remplir leur cache.
