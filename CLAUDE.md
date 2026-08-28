# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

This is `ft_transcendence`, a 42 School project: a web app centered on a fighting/pong-style
arcade game with accounts, friends, real-time chat, and online multiplayer. It's an npm
workspaces monorepo with three main pieces:

- `backend/app` — Fastify (Node, ESM) REST + WebSocket API, Prisma ORM over PostgreSQL.
- `frontend/app` — Vue 3 + Pinia SPA (Vite), the UI shell (menus, auth, chat, friends).
- `game` — a standalone vanilla-JS canvas game engine (not a Vue component). The frontend
  imports it directly by relative path (see `frontend/app/src/Game.vue`, which calls
  `main()` from `../../game/game_local.js`). Vite's `fs.allow` in
  `frontend/app/vite.config.js` is what makes reaching outside `frontend/app` possible.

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
then route plugins under prefixes:

- `routes/auth.js` → `/api/auth` (register/login/logout/refresh/me)
- `routes/users.js` → `/api/users`
- `routes/friends.js` → `/api/friends`
- `routes/messages.js` → `/api/` (chat/messages)
- `routes/games_r.js` → no prefix, owns the `/ws/play` WebSocket endpoint

Auth: JWT access tokens (15min) + refresh tokens (7d), both signed with `JWT_SECRET`.
`fastify.decorate('authenticate', ...)` in `server.js` is the `preHandler` guard used on
protected routes (see `routes/auth.js`'s `/me` route for the pattern). Passwords are hashed
with bcrypt.

Database access always goes through the singleton Prisma client at `backend/app/lib/prisma.js`
(uses `@prisma/adapter-pg` against `DATABASE_URL`) — import that rather than instantiating a
new `PrismaClient`. Schema is `backend/app/prisma/schema.prisma`; core models are `User`,
`Friendship`, `Message`, `Game` (a finished match record: player1/player2/winner + rounds won).

**Multiplayer game flow** (`routes/games_r.js`, `/ws/play`): server holds in-memory
`MatchMakingQueue`, `activeRooms` (roomId → `{p1, p2}` connections), and `connectedClients`.
Message types over the socket: `JOIN_QUEUE` (pairs two queued clients into a room and emits
`MATCH_FOUND`), `READY` (both ready → `GAME_START`), `PLAYER_INPUT` (relayed verbatim to the
opponent as `OPPONENT_INPUT` — the server does not simulate the game, clients do, then
reconcile), `MATCH_RESULT` (each client reports the result; the server only persists the `Game`
row via Prisma once both sides agree on the winner). `docs/ws-protocol.md` exists as the
intended wire-protocol reference but is currently empty — check git history or fill it in as
the protocol solidifies.

## Frontend architecture

Vue 3 SPA, no router library — view switching is done through Pinia state
(`frontend/app/src/Stores/UserPlace.js` holds `place`, e.g. `'GameTraining'`, `'GameArcade'`,
`'GameOnline'`) rather than URL-based routing. `App.vue` is the shell; feature views are
top-level `.vue` files (`MainMenu`, `Multiplayer`, `Online`, `Training`, `Arcade`, `Options`,
`Credits`, `Keybinding`, `PauseMenu`, `Audio`), with `Components/` holding reusable UI
(`SignIn`, `SignUp`, `Chat`, `User`, `Parameters`, `PutImage`, `Change`, `Validation`,
`AppButton`). Other Pinia stores: `token.js` (JWT), `avatar.js`, `Username.js`.

`Game.vue` is the bridge into the standalone `game/` engine: it picks a `gametype` string
(`'local'`, `'training'`, `'cpu'`, or `''` for online) based on `UserPlace`, mounts a `<canvas>`,
and calls `main(gametype, canvasRef)` from `game/game_local.js` inside `onMounted`. Game assets
(sprites, fonts, frame data) live under `game/data/`; game logic itself is plain JS, not Vue —
treat `game/` as an engine consumed by the frontend, not a Vue component tree.

## Known gaps / in-progress areas

(from `backend/todo.md`, `frontend/NOTREADME.md`, `game/todo.md` — check these files for the
current state before assuming a feature is finished)

- Avatar upload endpoint and real-time `/ws/chat` are marked in-progress.
- Frontend refresh-token flow isn't wired up yet, causing stray 401s after token expiry.
- Tournament, stats/leaderboard, notifications, and OAuth/2FA routes are not implemented.
- The local game has known issues: dash move and P2 hit range.
