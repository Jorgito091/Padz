# Padz roadmap

Last reviewed: December 30, 2026

Phases are in priority order and have no dates, because Padz is not in active use. If work resumes, start with phase 1. The roadmap is also available as an interactive menu, in Spanish, at `MenuInteractivo/MenuRoadmap.html`.

**Size:** small is a contained change, medium touches the API and the interface, and large needs a decision before starting.

## Phase 1: Security and cleanup

Before publishing it again. None of this changes what users see.

| Improvement | Priority | Size |
|---|---|---|
| Update dependencies | High | Small |
| Restrict allowed origins | High | Small |
| Delete expired sessions | Medium | Small |
| Remove unused code | Low | Small |

### Update dependencies

As of December 30, 2026, there are critical or high advisories in packages Padz uses directly or through others, including axios, vite, react-router and Socket.io.

**Done when:** `npm audit` shows no high or critical advisories, and the tests and builds pass. After that, CI fails if a new one appears; today it ignores them with `|| true`.

### Restrict allowed origins

Any website can call the API.

**Done when:** A `CORS_ORIGIN` variable sets the allowed domains in `Back/src/server.ts`, and any other origin is rejected.

### Delete expired sessions

Each renewal adds a row to `RefreshToken`, and none are ever deleted.

**Done when:** A daily job deletes the expired ones.

### Remove unused code

`ConfigMenu`, `ThemeToggle` and `LoadingButton` are not used. In `Back`, `@hono/node-server` is unnecessary, and so are loose scripts such as `test_api.js`, which points to an old port.

**Done when:** Those files and packages are gone and everything builds.

## Phase 2: Confidence

To be able to change things without breaking others.

| Improvement | Priority | Size |
|---|---|---|
| Browser tests in the repository | High | Medium |
| Password recovery | High | Medium |
| Linting | Medium | Small |
| Logging and error tracking | Medium | Medium |

### Browser tests in the repository

The most serious bugs (moving cards, sessions, dark mode) were in the frontend, which has no automated tests.

**Done when:** CI uses Playwright to test login, moving a card between lists, seeing the change in another browser, the viewer role and dark mode.

### Password recovery

The link exists but does nothing, so anyone who forgets their password loses the account. An email service has to be chosen.

**Done when:** The user receives an email with a single-use link that expires in one hour. Changing the password closes all other sessions.

### Linting

CI calls lint, but it is not set up. There are unused variables and files that nothing detects.

**Done when:** `npm run lint` exists in both parts and runs in CI.

### Logging and error tracking

There are only console messages. If something fails in production, there is nowhere to look.

**Done when:** Logs are JSON with an ID per request, without passwords or tokens, and errors trigger alerts.

## Phase 3: Daily use

What people notice most when working with Padz.

| Improvement | Priority | Size |
|---|---|---|
| Live comments and subtasks | High | Small |
| Rename and move lists | High | Medium |
| More notifications | Medium | Medium |
| Archive instead of delete | Medium | Medium |
| Phone and keyboard use | Medium | Medium |

### Live comments and subtasks

The board updates live, but an open card does not.

**Done when:** Two people with the same card open see each other's comments and subtasks without reloading.

### Rename and move lists

The API already allows it; the interface is missing. Today, fixing a list's name means deleting the list.

**Done when:** The title can be edited with a click and lists can be dragged.

### More notifications

Only card assignments send one. Comments, invitations and due dates go unnoticed.

**Done when:** There are notifications for comments on your cards, board invitations and upcoming due dates. Clicking one opens the card.

### Archive instead of delete

Deleting a list removes everything in it, and there is no way to recover it.

**Done when:** Lists and cards are archived and can be restored.

### Phone and keyboard use

The edit and delete buttons stay hidden until the mouse passes over them, which does not happen on a phone.

**Done when:** Every action works by touch and by keyboard.

## Phase 4: Growth

Only if Padz has users again.

| Improvement | Priority | Size |
|---|---|---|
| Card attachments | Medium | Large |
| Activity history | Medium | Medium |
| Templates and copies | Low | Medium |
| Several servers at once | Low | Medium |

### Card attachments

It would also allow uploading a profile picture, which today is a web address. Where to store files and their maximum size must be decided.

**Done when:** Files can be uploaded, viewed and deleted, following the board's permissions.

### Activity history

On a shared board, nobody can tell who moved or deleted something.

**Done when:** Each card shows its changes.

### Templates and copies

Similar projects are set up by hand every time.

**Done when:** A board can be copied without its members.

### Several servers at once

Socket.io keeps its rooms in memory. With two servers, some users would not receive live updates.

**Done when:** Updates travel between servers through Redis.

## Out of scope

- **Microservices and Kubernetes:** they were in the previous roadmap. A single server is enough, and they would make maintenance harder.
- **Changing the database or framework:** it does not solve any current problem.

## Keeping it up to date

When an improvement is finished, remove it from here and from the menu, and record it in `CHANGELOG.md`.
