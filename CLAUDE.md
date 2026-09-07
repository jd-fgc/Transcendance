# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

This is `ft_transcendence`, a 42 School project: a web app centered on a fighting/pong-style
arcade game with accounts, friends, real-time chat, and online multiplayer. It's an npm
workspaces monorepo with three main pieces:

- `backend/app` — Fastify (Node, ESM) REST + WebSocket API, Prisma ORM over PostgreSQL.
- `frontend/app` — Vue 3 + Pinia SPA (Vite), the UI shell (menus, auth, chat, friends, i18n).
- `game` — a standalone vanilla-JS canvas game engine (not a Vue component). The frontend
  imports it directly by relative path from `frontend/app/src/Game.vue`, which picks between
  `main()` (from `game/game_local.js`, used for local/training/cpu modes) and `mainOnline()`
  (from `game/game_online.js`, used for online multiplayer) based on Pinia's `UserPlace` state.
  Vite's `fs.allow` in `frontend/app/vite.config.js` is what makes reaching outside
  `frontend/app` possible.

Root `package.json` lists a `shared` workspace that does not currently exist as a directory —
don't assume shared code lives there until it's actually created.

Everything runs via Docker Compose (`docker-compose.yml`): a `postgres:16` DB, the backend
container, and an nginx-fronted frontend container that also mounts `./game`.

## Commands

Root workspace (`package.json`) drives backend + frontend together:

```bash
npm run dev     # concurrently runs backend `dev` (nodemon) and frontend `dev` (vite)
npm run build   # runs `build` in every workspace that defines it
```

Backend (`backend/app`):

```bash
npm run dev          # nodemon server.js — auto-restart on change
npm start             # node server.js
npm run generate      # prisma generate (also runs automatically on postinstall)
npx prisma migrate dev --name <name>   # create/apply a migration (schema.prisma -> prisma/migrations)
npx prisma studio      # DB browser (exposed on port 5555 in docker-compose)
```

Frontend (`frontend/app`):

```bash
npm run dev     # vite dev server on 0.0.0.0
npm run build   # vite build
```

Docker (full stack, Postgres + backend + frontend/nginx):

```bash
docker compose up --build
```

There is no test runner configured in either workspace (frontend's `npm test` is a stub that
exits with an error; there is no backend test script).

## Environment

Both backend and frontend read from a single `.env` at the repo root (see `env.example`):
`JWT_SECRET`, `DATABASE_URL`, `VITE_API_URL`. The backend loads it explicitly via
`dotenv.config({ path: path.resolve(process.cwd(), '../.env') })` in `server.js`, so it must
be run with `backend/app` as the cwd (which `npm run dev -w backend` guarantees).

## Backend architecture

`backend/app/server.js` is the single Fastify entrypoint. It registers, in order: `@fastify/jwt`,
`@fastify/cors` (open origin), `@fastify/websocket`, `@fastify/multipart` (2MB upload limit),
then route plugins:

- `routes/auth.js` → `/api/auth` — register/login/`login/42` (42 OAuth)/logout/refresh/me,
  plus `2fa/enable` and `2fa/verify` (TOTP via `otplib`/`qrcode`)
- `routes/users.js` → `/api/users`
- `routes/friends.js` → `/api/friends`
- `routes/messages.js` → `/api/messages`
- `routes/games_r.js` → no prefix, owns the `/ws/play` WebSocket endpoint

Auth: JWT access tokens (15min) + refresh tokens (7d), both signed with `JWT_SECRET`.
`fastify.decorate('authenticate', ...)` in `server.js` is the `preHandler` guard used on
protected routes (see `routes/auth.js`'s `/me` route for the pattern). Passwords are hashed
with bcrypt.

Database access always goes through the singleton Prisma client at `backend/app/lib/prisma.js`
(uses `@prisma/adapter-pg` against `DATABASE_URL`) — import that rather than instantiating a
new `PrismaClient`. Schema is `backend/app/prisma/schema.prisma`; core models are `User`
(includes `isTwoFactorEnabled`/`twoFactorSecret` and a `Role` enum), `Friendship`, `Message`,
`Game` (a match record: player1/player2/winner + rounds won + `MatchStatus`).

**Multiplayer game flow** (`routes/games_r.js`, `/ws/play`): server holds in-memory
`MatchMakingQueue`, `activeRooms` (roomId → `{p1, p2}` connections), and `connectedClients`.
Message types over the socket: `JOIN_QUEUE` (pairs two queued clients into a room and emits
`MATCH_FOUND`), `READY` (both ready → `GAME_START`), `PLAYER_INPUT` (relayed verbatim to the
opponent as `OPPONENT_INPUT` — the server does not simulate the game, clients do, then
reconcile), `ROUND_OVER`, `MATCH_RESULT` (each client reports the result; the server only
persists the `Game` row via Prisma once both sides agree on the winner). `docs/ws-protocol.md`
exists as the intended wire-protocol reference but is currently empty — check git history or
fill it in as the protocol solidifies.

## Game concept (`game/`)

The game is a 2-player fighting game inspired by *Footsies (Rollback Edition)* — no jumping;
play revolves around spacing, dashes, whiff punishes, and cancel confirms. 9 characters, each
with 2 normals (short tap, short/long range) and 2 specials (held input, or canceled into from
a normal during a short post-hit/block confirm window shown as an on-screen progress bar).
Each player has 3 guard shields, lost one per blocked hit; at 0 shields, guard can be broken.
A round ends only on a special landing as a direct (unblocked) hit; matches are best-of-3
rounds. Key files: `game_local.js` (game loop for local/training/cpu modes — see `local.js`),
`game_online.js` (parallel engine for the `/ws/play` online mode, driven by `mainOnline()`),
`select_screen.js` (character select), `cpu.js`/`ennemy.js` (AI opponent), `GameState.js`
(match state), `data/` (frame data, sprite manifest, assets — loaded via `fetch()`, so the game
must be served over HTTP, not opened as `file://`).

## Frontend architecture

Vue 3 SPA, no router library — view switching is done through Pinia state
(`frontend/app/src/Stores/UserPlace.js` holds `place`, e.g. `'GameTraining'`, `'GameArcade'`,
`'GameOnline'`) rather than URL-based routing. `App.vue` is the shell; top-level views are
`MainMenu.vue`, `Multiplayer.vue`, `Arcade.vue`, `Training.vue`, `Settings.vue`, `Game.vue`,
with `Components/` holding reusable UI (`SignIn`, `SignUp`, `Chat`, `FriendManager`, `User`,
`Parameters`, `PutImage`, `Change`, `Validation`, `AppButton`, `PauseMenu`). Other Pinia stores:
`token.js` (JWT), `avatar.js`, `Username.js`, `UserAction.js`, `chat.js`, `friends.js`.
`langs/english.js` and `langs/french.js` hold i18n strings.

`Game.vue` is the bridge into the standalone `game/` engine — see "Game concept" above for how
it picks between `game_local.js` and `game_online.js`. Game assets (sprites, fonts, frame data)
live under `game/data/`; game logic itself is plain JS, not Vue — treat `game/` as an engine
consumed by the frontend, not a Vue component tree.

## Known gaps / in-progress areas

- `game/todo.md` notes known issues in the local game engine — check it before assuming a
  gameplay bug is new.
- Root `package.json` references a `shared` workspace directory that doesn't exist yet.
- `docs/ws-protocol.md` is an empty placeholder for the WebSocket protocol reference.
