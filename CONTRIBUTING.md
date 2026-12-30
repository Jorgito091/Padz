# Contributing

Last reviewed: 2026-12-30

## Quick start

1. Clone the repository:
   ```bash
   git clone https://github.com/Jorgito091/Padz.git
   cd Padz
   ```
2. Start the database (optional, if you do not have PostgreSQL). Compose needs `JWT_SECRET` in the root `.env`:
   ```bash
   docker compose up -d db
   ```
3. Start the backend:
   ```bash
   cd Back
   cp .env.example .env    # adjust DATABASE_URL
   npm install
   npx prisma migrate dev
   npm run dev
   ```
4. In another terminal, start the frontend:
   ```bash
   cd Front
   npm install
   npm run dev
   ```

## Git conventions

- Branches: `main` (production), `dev` (integration) and `feature/<desc>` for features.
- Commits: use Conventional Commits (feat, fix, docs, chore, refactor, perf, test).
- Pull requests: describe the changes, link the issue and include steps to reproduce.

## Code style and linters

- ESLint and Prettier are not set up yet; add them.
- Once they are, run `npm run lint` on every pull request (CI runs `lint --if-present`).

## Testing

- Add unit tests for controllers and services.
- Add integration tests for critical endpoints (auth, board creation, real-time flows).

## Pull request checklist

- The code builds (`npm run build`).
- There are no secrets or credentials in the pull request.
- Changes are recorded in `CHANGELOG.md`.
- Tests are included, or the reason they do not apply.
