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
- Once they are, run `npm run lint` on every pull request and add it to CI.

## Automatic checks

Enable the commit check once per clone (it needs `npm ci` in `Back` and `Front`, and Node, either installed or from `source scripts/node-env.sh`):

```bash
git config core.hooksPath .githooks
```

| When | What is checked | Defined in |
|---|---|---|
| Commit | Types of the part you changed, `.env` files and merge conflicts | `.githooks/pre-commit` |
| Push and pull request | **API:** migrations on an empty database, schema without missing migrations, build and tests | `.github/workflows/ci.yml` |
| | **Web app:** types and build | |
| | **Browser tests:** login, session, dark mode, moving cards, live changes, card detail, roles, search and the interactive menus | `e2e/tests` |
| | **Docker:** the images build, and the API and web app respond | |
| | **Dependency audit:** informative, does not stop anything | |

If the commit check cannot run because Node or the packages are missing, it says so and lets the commit through. If a browser test fails, the run on GitHub keeps a report with screenshots for 7 days, as `browser-report`.

A failed run does not undo the push. To stop broken code from reaching `main`, require these checks in the repository settings on GitHub (Settings, Branches) and work through pull requests.

## Testing

- Add unit tests for controllers and services.
- Add integration tests for critical endpoints (auth, board creation, real-time flows).

## Pull request checklist

- The code builds (`npm run build`).
- There are no secrets or credentials in the pull request.
- Changes are recorded in `CHANGELOG.md`.
- Tests are included, or the reason they do not apply.
