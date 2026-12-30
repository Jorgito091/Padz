# Troubleshooting

Common problems and quick fixes.

- **Can't reach database server at `localhost:5432`**
  - Make sure `docker compose up -d` is running and `db` is healthy.
  - Check `DATABASE_URL` in `.env`.

- **Prisma table does not exist**
  - Run `npx prisma migrate deploy`. Avoid `db push`: it creates tables without leaving a migration.

- **Sign-up or login returns 500**
  - Migrations are missing: run `npx prisma migrate deploy`.

- **`Define JWT_SECRET en el archivo .env de la raiz` when using Docker**
  - Add `JWT_SECRET=...` to the root `.env` (`openssl rand -hex 48` generates one).

- **Error 429**
  - Wait 15 minutes or adjust `RATE_LIMIT_MAX` / `AUTH_RATE_LIMIT_MAX`.

- **Invalid credentials (login)**
  - If you use `seed_test_user.js`, run the seed again, or delete the user and sign up again.
