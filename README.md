# Padz

Collaborative Trello-style boards: lists, cards, labels, subtasks, comments and live updates.

**To understand the system, open [`MenuInteractivo/index.html`](MenuInteractivo/index.html) in your browser.** It covers usage, internal flows, the API, the data model, operations, fixed bugs and the roadmap. The interactive menus are in Spanish; the documents linked below are in English.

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

Requires Node 22 and PostgreSQL 15.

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

The tests use a real database and do not delete what they create, so point them at a database used only for testing. They need the migrations applied first.

## Documentation

- [ROADMAP.md](ROADMAP.md): planned work
- [API_REFERENCE.md](API_REFERENCE.md): endpoints
- [ARCHITECTURE.md](ARCHITECTURE.md): design
- [DEPLOYMENT.md](DEPLOYMENT.md): deployment
- [SECURITY.md](SECURITY.md): security status and risks
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md): common problems
- [CONTRIBUTING.md](CONTRIBUTING.md): how to contribute
- [CHANGELOG.md](CHANGELOG.md): changes
