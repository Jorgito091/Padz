# Padz interactive menus

Last updated: December 30, 2026

They explain how Padz works. To view them, open `index.html` in your browser; there is nothing to install. Without an internet connection, only the typeface changes. The menus are in English; the app itself is in Spanish, so they quote its buttons as they appear.

| File | What it explains | Audience |
|---|---|---|
| `index.html` | Entry point to the others | Everyone |
| `MenuUso.html` | What each person can do | Padz users |
| `MenuFlujos.html` | What happens inside, step by step | Developers |
| `MenuApi.html` | Routes, permissions and responses | Developers |
| `MenuDatos.html` | Tables, deletions and migrations | Developers |
| `MenuOperacion.html` | Install, configure, test and deploy | Maintainers |
| `MenuBugs.html` | Fixed bugs and pending issues | Everyone |
| `MenuRoadmap.html` | Future improvements by priority. Matches `ROADMAP.md` | Everyone |

## How to use them

- Each menu is a board: lists are areas and cards are topics.
- **Filter cards** also searches the text inside each card, ignoring accents.
- Every card has its own address, for example `MenuBugs.html#b-mover`.

## How to change them

- The content is in `MENU`, inside each `Menu*.html`. To add a topic, copy a card and give it an `id` that is unique in that file.
- `menu.js` draws the page and `menu.css` styles it. All menus share them.
- To add a menu, create the file and add it to `MENUS` in `menu.js` and to `index.html`.
- If you change a route, a table or a permission, update its card in the same commit.
