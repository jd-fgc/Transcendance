# ft_transcendence — Footsies Fighting Game

Projet de tronc commun 42 : un jeu de combat 2 joueurs inspiré de **Footsies (Rollback Edition)**, intégré dans une plateforme web complète (comptes, amis, messagerie, jeu en ligne).

> ⚠️ **La version la plus avancée et fonctionnelle du projet se trouve sur la branche d'Ana.** C'est celle-ci qui contient l'intégration complète (backend + frontend + moteur de jeu) prête à être lancée via Docker.

## Concept du jeu

Contrairement à un jeu de combat classique, il n'y a **pas de saut** — tout se joue sur le neutral game : gestion de la distance, dash, whiff punish et confirms. Chaque personnage dispose de 4 coups :

- **2 coups normaux** : rapide à courte portée (neutre) et plus lent à plus longue portée (directionnel), déclenchés par un appui court
- **2 coups spéciaux** : neutre et directionnel, déclenchés en maintenant la touche d'attaque, ou en enchaînant depuis un normal via un **cancel** (fenêtre de confirm courte après un hit/block, matérialisée par une barre de progression à l'écran)

## Roster

9 personnages, chacun avec ses propres animations et coups signature :

| Personnage | Spécial directionnel | Spécial neutre |
|---|---|---|
| Evil-Ryu | Metsu Shoryuken | Metsu Tenma Kuujinkyaku |
| Chun-Li | Spinning Bird Kick | Hyakuretsukyaku |
| Haohmaru | Kogetsuzan | Sanren Zan |
| M. Bison | Devil Reverse | Psycho Crusher |
| Mai | Ryuenbu | Kacho Sen |
| Sakura | Shouoken | Haru Ichiban |
| Shermie | Super Shermie Kick | Shermie Clutch |
| Terry | Power Dunk | Burning Knuckle |
| Zangief | Spinning Piledriver | Double Lariat |

## Mécaniques de jeu

- **Boucliers** : 3 par round, perdus un par un sur un coup bloqué. À 0, la garde peut être cassée (guard break)
- **Dash avant/arrière** : double-tap sur une direction, avec cooldown anti-spam
- **Cancel / Confirm** : après un normal qui touche, une fenêtre courte permet d'enchaîner vers un special. Un input arrivé après la fenêtre est mis en attente et part quand même à la fin du recovery, mais bien plus tard — donc punissable
- **Whiff punish / Counter hit** : toucher un adversaire pendant sa recovery (punish) ou pendant son propre startup/active (counter hit) déclenche un popup dédié et étend légèrement la portée du coup suivant
- **K.O.** : seul un special en hit direct (hors garde) termine un round
- **Rounds / Matchs** : au meilleur des 3 rounds, compteur de matchs gagnés affiché à l'écran
- **Stage aléatoire** parmi plusieurs décors

## Architecture du projet

Le dépôt est structuré en plusieurs parties, développées en parallèle par l'équipe :

```
game/               → moteur de jeu (canvas, physique, combat, animations, IA)
  game_local.js / local.js   → boucle de jeu et mode local
  select_screen.js           → écran de sélection de personnage
  cpu.js / ennemy.js         → adversaire IA
  GameState.js               → gestion de l'état de partie
  data/                       → frame data, manifest de sprites, assets

backend/app/        → API (Fastify + Prisma/PostgreSQL, auth JWT)
  routes/           → auth, users, friends, messages, games

frontend/app/       → interface (Vue 3 + Vite)
  src/              → MainMenu, Arcade, Online, Multiplayer, Training,
                       Keybinding, Options, Audio, Credits, PauseMenu...

docs/ws-protocol.md → protocole WebSocket pour le jeu en ligne (en cours de rédaction)
docker-compose.yml  → orchestration des 3 services (base de données, backend, frontend)
```

### Répartition du travail

- **Moteur de combat (`game/`)** : logique de mouvement, animations sprite, système de coups (normaux/spéciaux, cancel, hitstun/blockstun), whiff punish, gestion des rounds — développé et itéré au fil du projet, avec sprites recalibrés perso par perso
- **IA / sélection de personnage** : adversaire contrôlé par ordinateur et écran de sélection, intégrés au moteur de jeu
- **Backend** : API Fastify avec base PostgreSQL via Prisma, authentification JWT, gestion des comptes, amis et messagerie
- **Frontend** : application Vue découpée en plusieurs écrans (menu principal, arcade, entraînement, multijoueur local/en ligne, réglages, crédits)
- **Infrastructure** : conteneurisation Docker (base de données, backend, frontend) via `docker-compose.yml`

## Lancer le projet (branche d'Ana)

```bash
cp env.example .env   # à compléter avec les bonnes valeurs
docker compose up --build
```

Le frontend sert l'application (Vite/Nginx) et fait office de reverse-proxy vers le backend ; la base de données PostgreSQL tourne dans son propre conteneur, accessible uniquement depuis le réseau Docker interne.

Pour lancer uniquement le moteur de jeu en local (hors plateforme, mode développement) :

1. Servir le dossier `game/` via un serveur HTTP local (ex. Live Server)
2. Ouvrir la page du jeu dans le navigateur — **nécessaire** car les données (`frame_data.json`, sprites) sont chargées via `fetch()`, incompatible avec une ouverture directe en `file://`

## Contrôles (mode local)

| Action | Joueur 1 | Joueur 2 |
|---|---|---|
| Déplacement | `A` / `D` | `←` / `→` |
| Dash | double-tap `A` ou `D` | double-tap `←` ou `→` |
| Attaque (tap = normal, hold = special) | `Espace` | `Shift` |

## Crédits & sources des assets

Certains sprites de personnages ont été fournis par un développeur tiers (fan-game inspiré de Pocket Fighter), avec son accord pour un usage privé dans le cadre de ce projet scolaire. **Ces assets ne sont pas destinés à une distribution publique.**

## Statut

- Moteur de combat local : fonctionnel (mouvement, dash, normaux/spéciaux, garde, hitstun/blockstun, K.O., rounds, feedback visuel et sonore)
- Plateforme (backend/frontend/Docker) : en place sur la branche d'Ana, intégration la plus avancée
- Jeu en ligne (WebSocket) : en cours
- Reste à finaliser : équilibrage (frame data par personnage), polish des menus
