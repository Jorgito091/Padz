# Architecture

Last reviewed: 2026-12-30

## Summary

- Type: monorepo with a monolithic backend and a single-page frontend
- Backend: TypeScript, Express, Prisma, Socket.io
- Frontend: React, Vite, Tailwind
- Database: PostgreSQL (Prisma)
- Orchestration: Docker Compose (development) and GitHub Actions (CI)

## High-level diagram

```mermaid
flowchart TB
  A["User browser"] -->|HTTP| F["Frontend (NGINX)"]
  A -->|REST and WebSocket| B["Backend (Express + Socket.io)"]
  B -->|SQL| D[("Postgres")]
  subgraph CI
    G["GitHub Actions"]
  end
```

## Components and responsibilities

- `Front/`: user interface (Vite build, served by Nginx). Uses the REST API and WebSocket.
- `Back/`: REST API, WebSocket server, authentication, business logic and Prisma client.
- Database: Postgres, with versioned migrations in `Back/prisma/migrations`.
- CI: `.github/workflows/ci.yml` runs on every push: API tests, web app build, browser tests and Docker. See [CONTRIBUTING.md](CONTRIBUTING.md#automatic-checks).

## Critical flows

- **Authentication:** login returns a short-lived JWT access token and a refresh token, stored hashed in the database. Endpoints: `/api/auth/login`, `/api/auth/refresh`, `/api/auth/logout`, `/api/auth/register`, `/api/auth/profile`.
- **Real time:** Socket.io rooms per board and per user. Controllers emit events through `req.app.get('io')`.
- **Permissions:** `Back/src/utils/boardAccess.ts` and `cardAccess.ts`. Every route that receives an ID must use them.
- **Card order:** `PUT /api/cards/reorder` saves a whole list in one transaction.
- Step-by-step detail: `MenuInteractivo/MenuFlujos.html`.

## Design decisions

- Monolithic backend, for simple development and deployment (one codebase, one deployment). It scales vertically and could be split by bounded contexts if microservices were ever needed.
- Prisma as ORM, for its SQL migrations and typed client.
- JWT plus refresh token, with rotation and revocation stored in the database (`RefreshToken` model).

## Patterns

- Controllers and routes: each endpoint has its own controller and route.
- Centralized error handling: `AppError` and `errorHandler`.
- Validation layer: Zod schemas and the `validate` middleware.
- Async wrapper: the `catchAsync` utility.

## Integration points

- `Front/src/services/api.ts`: axios client for the API.
- `Back/entrypoint.sh`: applies migrations when the container starts.
- CI runs `npx prisma migrate deploy` against its own database.

## Critical dependencies

- Prisma: migrations and client
- PostgreSQL: main database
- Socket.io: real time
- express-rate-limit and helmet: basic security

## Scalability and limits

- To scale the monolith, run backend replicas behind a load balancer or move to microservices.
- Scaling Socket.io horizontally may need sticky sessions or a Redis adapter.

## Notes and risks

- The backend has integration tests in `Back/tests` and the whole app has browser tests in `e2e/tests`. There are no unit tests.
- Observability is limited: there is no pino, Sentry or metrics.
- Secrets in CI and Compose should move to a secret manager.

## Code references

- Backend entry point: [Back/src/server.ts](Back/src/server.ts#L1)
- Auth controller: [Back/src/controllers/authController.ts](Back/src/controllers/authController.ts#L1)
- Prisma schema: [Back/prisma/schema.prisma](Back/prisma/schema.prisma#L1)

## To do

- Add deployment diagrams (Kubernetes or cloud) if Padz goes to production.
