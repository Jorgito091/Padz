# Deployment

Last reviewed: 2026-12-30

## Local deployment (development)

Requirements: Docker and Docker Compose.

```bash
# From the repository root, with JWT_SECRET set in .env
docker compose up -d --build
```

Without containers:

```bash
# Backend
cd Back
npm install
# create .env with DATABASE_URL and JWT_SECRET
npx prisma migrate dev
npm run dev
```

```bash
# Frontend
cd Front
npm install
npm run dev
```

## Production deployment (suggested)

Managed infrastructure (ECS, EKS, GKE or Azure AKS) and a managed Postgres service are recommended.

- Containers with a load balancer and autoscaling
- RDS or Cloud SQL for Postgres, with automatic backups
- A secret manager for `JWT_SECRET` and the database credentials

## Dockerfile notes

- `Back/Dockerfile` is multi-stage: it builds and runs on node:22, and starts `entrypoint.sh`.
- `entrypoint.sh` runs `npx prisma migrate deploy` before starting the app.

## CI/CD

- `.github/workflows/ci.yml` builds the backend and frontend, generates the Prisma client and runs `npx prisma migrate deploy` on the runner.
- Recommendation: separate the build, canary and deploy pipelines, and use `migrate deploy` only in controlled environments with backups.

## Rollback

- Keep database snapshots or backups from before applying migrations in production.
- Strategy: blue/green or canary deployment for the backend, with migrations compatible with the previous schema.

## Pre-deploy checklist (summary)

- Back up the database
- Run `prisma migrate status` against the target
- Check the secrets in the secret manager
- Run smoke tests

## References

- Docker Compose: `docker-compose.yml`
- Backend Dockerfile: `Back/Dockerfile`
- Entrypoint: `Back/entrypoint.sh`
