# TROUBLESHOOTING

Problemas comunes y soluciones rápidas.

- Error: Can't reach database server at `localhost:5432`
  - Asegúrate de que `docker-compose up -d` está corriendo y `db` está healthy.
  - Verifica `DATABASE_URL` en `.env`.

- Error: Prisma table does not exist
  - Ejecuta `npx prisma migrate deploy`. Evita `db push`: crea tablas sin dejar migración.

- Registro o login responde 500
  - Faltan migraciones: ejecuta `npx prisma migrate deploy`.

- `Define JWT_SECRET en el archivo .env de la raiz` al usar Docker
  - Agrega `JWT_SECRET=...` al `.env` de la raíz (`openssl rand -hex 48` genera una).

- Error 429
  - Espera 15 minutos o ajusta `RATE_LIMIT_MAX` / `AUTH_RATE_LIMIT_MAX`.

- Error: Invalid credentials (login)
  - Si estás usando seed_test_user.js, vuelve a ejecutar el seed o elimina el usuario y regístrate de nuevo.
