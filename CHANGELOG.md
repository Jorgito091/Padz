# Changelog

History of changes and releases.

## [Unreleased]

### 2026-12-30: bug fixes

Each fix is explained in `MenuInteractivo/MenuBugs.html`.

- Migrations: `RefreshToken` table (it was missing) and `BoardOrder` (order per user).
- Security: access control on search, comments, labels, members and ordering; `JWT_SECRET` is required in production.
- Session: the client renews it automatically.
- Board: moving cards between lists is saved, changes appear live, and empty lists accept cards.
- New API endpoints: `PUT /api/cards/reorder`, `DELETE /api/notifications`.
- **Required:** set `JWT_SECRET`, apply the migrations, and deploy the API and the web app together.
- Documentation: interactive menus, corrected README, and a new roadmap with its own interactive menu.
- Repository: `.env`, `Back/prisma/dev.db` and `Back/dist` are no longer tracked. Back up your `.env` before updating.
- Automatic checks: quick check on commit (`.githooks/pre-commit`) and a new GitHub Actions pipeline with browser tests (`e2e/`), Docker and time limits.
- `scripts/node-env.sh`: Node 22 inside the project folder, without installing it on the computer.
- All Markdown documents and interactive menus are now in English.

### Earlier

- Added the initial technical documentation.
- Added the `GET /api/cards/search` endpoint and the `/search` page, for advanced search by labels, assignees and text.
- Card checklists (subtasks): `/api/checklists` API, editing in the card detail and progress on the board.
