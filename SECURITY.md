# Security

Last reviewed: 2026-12-30

This document covers current security practices, known risks and prioritized recommendations.

## Current status

- Authentication: JWT plus rotating refresh tokens, stored hashed (`RefreshToken` model).
- `JWT_SECRET` is required in production; the API does not start without it.
- Board access is checked on every route (`boardAccess.ts`, `cardAccess.ts`).
- Helmet and rate limiting are enabled in `Back/src/server.ts`.
- Passwords: hashed with bcrypt (bcryptjs).
- CORS: enabled with `origin: "*"` by default (restrict it in production).

## Known risks (high priority)

1. Plain-text secret in `docker-compose.yml` (`POSTGRES_PASSWORD: password`). Move it to a secret manager.
2. Open CORS (`*`). Restrict it to the frontend domains in production.
3. No audit control or logging for critical actions (creating or deleting users, role changes).
4. No WAF/IPS or protection against bots and DDoS in the infrastructure (depends on the cloud provider).
5. Dependencies with known high and critical vulnerabilities, reported by `npm audit`. See phase 1 of [ROADMAP.md](ROADMAP.md).

## Immediate recommendations

- Move secrets to GitHub Secrets, and to a secret manager in production.
- Set CORS in `Back/src/server.ts` to the frontend origin in production.
- Add the `HttpOnly` and `Secure` flags if refresh tokens move to cookies (they are currently returned in the body).
- Add structured logging with `pino` and send it to a central system (ELK, Datadog or Splunk).
- Add dependency scanning (Dependabot and Snyk) and a review policy for critical vulnerabilities.

## Authentication and tokens

- Access tokens: short-lived JWT (configurable with `ACCESS_TOKEN_EXPIRY`).
- Refresh tokens: random, stored as a `sha256` hash in the `RefreshToken` table, with a `revoked` flag and `expiresAt`.
- Rotation: `/refresh` revokes the old token and creates a new one, which prevents replay.

## OWASP checklist

- XSS: sanitize any HTML content in comments (not currently implemented).
- CSRF: add CSRF protection if cookies are used.
- SQL injection: Prisma prevents it in most cases; review any raw queries.
- Authentication: strengthen the password policy (already enforced with Zod) and enable 2FA if needed.

## Action checklist (urgent)

1. Stop exposing secrets in `docker-compose.yml`.
2. Set up GitHub Secrets: `DATABASE_URL`, `JWT_SECRET`, `PG_PASSWORD`.
3. Restrict CORS in production and document the variables for each environment.
4. Add logging and send it to a central system.

## Code references

- Helmet and rate limiter: [Back/src/server.ts](Back/src/server.ts#L1)
- Refresh token logic: [Back/src/controllers/authController.ts](Back/src/controllers/authController.ts#L1)
- Prisma schema: [Back/prisma/schema.prisma](Back/prisma/schema.prisma#L1)

## Open decisions

Cookies or localStorage for refresh tokens, expiration times, and log retention.
