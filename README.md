# Padz

Tableros colaborativos al estilo de Trello: listas, tarjetas, etiquetas, subtareas, comentarios y cambios en vivo.

**Para entender el sistema, abre [`MenuInteractivo/index.html`](MenuInteractivo/index.html) en el navegador.** Explica el uso, los flujos, la API, los datos, la operación y los bugs corregidos.

## Qué incluye

- Registro y entrada con JWT y sesión que se renueva sola
- Roles por tablero: dueño, colaborador e invitado (solo lectura y comentarios)
- Arrastrar y soltar tarjetas y tableros
- Cambios y notificaciones en vivo con Socket.io
- Búsqueda por texto, tablero, persona, etiqueta y estado
- Tema claro y oscuro

## Tecnología

| Parte | Con qué |
|---|---|
| `Front/` | React 18, Vite, TypeScript, Tailwind, dnd-kit, Framer Motion |
| `Back/` | Express 5, TypeScript, Prisma, Zod, Socket.io |
| Base de datos | PostgreSQL 15 |
| Revisión automática | GitHub Actions |

## Con Docker

En el `.env` de la raíz define una clave propia (`openssl rand -hex 48` genera una):

```
JWT_SECRET=una_clave_larga_y_aleatoria
```

```bash
docker compose up -d --build
```

La aplicación queda en http://localhost y la API en http://localhost:4000.

## Sin Docker

Requiere Node 22 y PostgreSQL 15.

```bash
# API, en http://localhost:4000
cd Back
cp .env.example .env        # ajusta DATABASE_URL
npm ci
npx prisma migrate deploy
npm run dev
```

```bash
# Pantalla, en http://localhost:3000
cd Front
cp .env.example .env
npm ci
npm run dev
```

## Pruebas

```bash
cd Back
DATABASE_URL=postgresql://... npm test
```

Usan una base real y no borran lo que crean: apunta a una base solo para pruebas.

## Más documentación

- [API_REFERENCE.md](API_REFERENCE.md): rutas
- [ARCHITECTURE.md](ARCHITECTURE.md): diseño
- [DEPLOYMENT.md](DEPLOYMENT.md): publicación
- [SECURITY.md](SECURITY.md): estado y riesgos
- [TROUBLESHOOTING.md](TROUBLESHOOTING.md): problemas comunes
- [CONTRIBUTING.md](CONTRIBUTING.md): cómo contribuir
- [CHANGELOG.md](CHANGELOG.md): cambios
