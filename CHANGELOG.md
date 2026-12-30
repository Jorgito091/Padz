# CHANGELOG

Se mantiene histórico de cambios y releases.

## [Unreleased]

### 2026-12-30: corrección de bugs
El detalle de cada uno está en `MenuInteractivo/MenuBugs.html`.
- Migraciones: tabla `RefreshToken` (faltaba) y `BoardOrder` (orden por usuario).
- Seguridad: control de acceso en búsqueda, comentarios, etiquetas, miembros y orden; `JWT_SECRET` obligatorio en producción.
- Sesión: se renueva sola en el cliente.
- Tablero: mover tarjetas entre listas se guarda; cambios en vivo; listas vacías aceptan tarjetas.
- API nueva: `PUT /api/cards/reorder`, `DELETE /api/notifications`.
- **Requiere** definir `JWT_SECRET`, aplicar migraciones y publicar API y pantalla juntas.
- Documentación: menús interactivos y README corregido.
- Repositorio: `.env`, `Back/prisma/dev.db` y `Back/dist` dejan de versionarse. Respalda tu `.env` antes de actualizar.
- README en inglés y roadmap nuevo, con menú interactivo.

### Anterior
- Documentación técnica inicial añadida.
 - Añadido endpoint `GET /api/cards/search` y UI `/search` para búsqueda avanzada por etiquetas, asignados y texto.
- Checklists (subtareas) en tarjetas: API `/api/checklists`, UI en detalle de tarjeta y progreso en la vista del tablero.
