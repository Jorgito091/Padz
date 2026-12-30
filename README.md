# Padz

Collaborative Trello-style boards: lists, cards, labels, subtasks, comments and live updates.

**To understand the system, open [`MenuInteractivo/index.html`](MenuInteractivo/index.html) in your browser.** It covers usage, internal flows, the API, the data model, operations, fixed bugs and the roadmap.

## Features

- Sign-up and login with JWT, with sessions that renew themselves
- Roles per board: owner, member and viewer (read and comment only)
- Drag and drop for cards and boards
- Live updates and notifications with Socket.io
- Search by text, board, assignee, label and status
- Light and dark themes

The user interface is in Spanish.

## Tech stack

| Part | Built with |
|---|---|
| `Front/` | React 18, Vite, TypeScript, Tailwind, dnd-kit, Framer Motion |
| `Back/` | Express 5, TypeScript, Prisma, Zod, Socket.io |
| Database | PostgreSQL 15 |
| CI | GitHub Actions |

## Run with Docker

Set your own secret in the `.env` file at the repository root (`openssl rand -hex 48` generates one):

```
JWT_SECRET=a_long_random_secret
```

```bash
docker compose up -d --build
```

The app runs at http://localhost and the API at http://localhost:4000. Migrations are applied on startup.

## Run without Docker

Requires Node 22 and PostgreSQL 15. If you do not have Node, this puts it inside the project folder without changing your computer (run it in each new terminal, from the repository root):

```bash
source scripts/node-env.sh
```

```bash
# API, at http://localhost:4000
cd Back
cp .env.example .env        # adjust DATABASE_URL
npm ci
npx prisma migrate deploy
npm run dev
```

```bash
# Web app, at http://localhost:3000
cd Front
cp .env.example .env
npm ci
npm run dev
```

## Tests

```bash
cd Back
DATABASE_URL=postgresql://... npm test
```

The API tests need the migrations applied first. The browser tests apply them, build the app and start it on ports 3000 and 4000, which must be free:

```bash
cd Back && npm ci && npx prisma generate
cd ../Front && npm ci
cd ../e2e && npm ci && npx playwright install chromium
DATABASE_URL=postgresql://... npm test
```

Both use a real database and do not delete what they create, so point them at a database used only for testing.

## Checks on every change

- **On commit:** a quick check of types, `.env` files and merge conflicts. Enable it once per clone with `git config core.hooksPath .githooks`.
- **On push:** GitHub Actions tests the API, the web app, the app in a browser and Docker. See [CONTRIBUTING.md](CONTRIBUTING.md#automatic-checks).

## Documentation

- [ROADMAP.md](ROADMAP.md): planned work
- [API_REFERENCE.md](API_REFERENCE.md): endpoints
- [ARCHITECTURE.md](ARCHITECTURE.md): design
- [DEPLOYMENT.md](DEPLOYMENT.md): deployment
- [SECURITY.md](SECURITY.md): security status and risks
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md): common problems
- [CONTRIBUTING.md](CONTRIBUTING.md): how to contribute
- [CHANGELOG.md](CHANGELOG.md): changes
