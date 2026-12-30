# API reference

Last reviewed: 2026-12-30

The endpoints listed here match the routes in `Back/src/routes/` and the controllers in `Back/src/controllers/`.

Base URL (development): http://localhost:4000/api

## Project context

- **Goal:** Padz is a collaborative Trello-style app for managing boards, lists and cards with real-time notifications.
- **Motivation:** a self-hosted, secure and extensible solution that does not depend on external SaaS.
- **Key technologies:** Express 5, TypeScript and Prisma on the backend; React 18, Vite and TailwindCSS on the frontend; PostgreSQL, Socket.io and JWT.
- **Main risks:** the `dev` and `main` branches drifting apart, accidental exposure of secrets, and database migrations without backups.

## Authentication

- The system uses a JWT as `accessToken`, plus rotating refresh tokens stored in the database.
- Protected endpoints need the header `Authorization: Bearer <accessToken>`.

## Endpoints

### Auth

- POST `/api/auth/register`
  - Body: `{ email, password, name }`
  - Validation: `password` needs at least 8 characters, with uppercase, lowercase, a digit and a special character
  - Response: `{ user, accessToken, refreshToken }` (201)
- POST `/api/auth/login`
  - Body: `{ email, password }`
  - Response: `{ user, accessToken, refreshToken }`
- POST `/api/auth/refresh`
  - Body: `{ refreshToken }`
  - Response: `{ accessToken, refreshToken }` (rotation: each refresh token works once)
- POST `/api/auth/logout`
  - Body: `{ refreshToken }`
  - Response: 204
- PUT `/api/auth/profile` (protected)
  - Body: `{ name?, avatar? }`
  - Response: `{ user }`

### Boards (protected)

- GET `/api/boards`: owned and shared boards, in each user's own order
- POST `/api/boards`: create
- GET `/api/boards/:id`: full board
- PUT `/api/boards/:id`: update (owner only)
- DELETE `/api/boards/:id`: delete (owner) or leave (member)
- PATCH `/api/boards/:id/star`: add or remove the star
- PUT `/api/boards/reorder`: `{ boardIds: [{ id, order }] }`, personal order

### Lists (protected)

- GET `/api/lists?boardId=`: lists of a board
- POST `/api/lists`: create
- PUT `/api/lists/:id`: update
- DELETE `/api/lists/:id`: delete

### Cards (protected)

- POST `/api/cards`: create
- PUT `/api/cards/:id`: update
- PUT `/api/cards/reorder`: `{ listId, cardIds }`, contents and order of a list (204)
- DELETE `/api/cards/:id`: delete
- POST `/api/cards/assign`: assign a user to a card
- DELETE `/api/cards/unassign/:cardId/:userId`: unassign

### Advanced search (protected)

- GET `/api/cards/search`: only returns cards from boards the user belongs to
  - Query params, all optional:
    - `q` (string): text to find in `title` or `description`, case-insensitive
    - `labelIds` (string): comma-separated `labelId` values, e.g. `id1,id2`
    - `assignedTo` (uuid): cards assigned to that `userId`
    - `boardId` (uuid): limit to one board
    - `isDone` (string): `true` or `false`
    - `page` (int) and `limit` (int): pagination
  - Response: `{ data: Card[], meta: { total, page, limit } }`

```bash
curl -G "http://localhost:4000/api/cards/search" \
  --data-urlencode "q=bug" \
  --data-urlencode "labelIds=<labelId>,<labelId>" \
  --data-urlencode "boardId=<boardId>" \
  -H "Authorization: Bearer <accessToken>"
```

### Comments (protected)

- POST `/api/comments`: create, `{ cardId, text }`
- GET `/api/comments/:cardId`: list
- DELETE `/api/comments/:id`: delete

### Labels (protected)

- GET `/api/labels/board/:boardId`: labels of a board
- POST `/api/labels`: create
- DELETE `/api/labels/:id`: delete
- POST `/api/labels/assign`: add a label to a card
- DELETE `/api/labels/unassign/:cardId/:labelId`: remove a label from a card

### Members (protected)

- POST `/api/members`: add a member to a board
- GET `/api/members/:boardId`: list members
- PATCH `/api/members/role`: change a role
- DELETE `/api/members/:boardId/:userId`: remove a member

### Notifications (protected)

- GET `/api/notifications`: list
- PUT `/api/notifications/:id/read`: mark as read
- DELETE `/api/notifications/:id`: delete
- DELETE `/api/notifications`: delete all of your own

### Checklists (protected)

- GET `/api/checklists/card/:cardId`
- POST `/api/checklists`: `{ cardId, title? }`
- PUT / DELETE `/api/checklists/:id`
- POST `/api/checklists/items`: `{ checklistId, title }`
- PUT / DELETE `/api/checklists/items/:id`

## Common errors

| Code | Meaning |
|---|---|
| 400 Bad Request | Zod validation failed |
| 401 Unauthorized | Missing or expired token |
| 403 Forbidden | Insufficient permissions |
| 404 Not Found | The resource does not exist or does not belong to the board |
| 409 Conflict | Already exists (duplicate label, user already assigned) |
| 429 Too Many Requests | Rate limit reached |

## Example: login

```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Abc!1234"}'
```

## Notes

- Zod schemas are in `Back/src/validation/`.
- Authorization relies on the `userId` set by the `authenticate` middleware.
