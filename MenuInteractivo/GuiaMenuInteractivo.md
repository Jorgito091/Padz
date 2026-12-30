# Menús interactivos de Padz

Última actualización: 30 de diciembre de 2026

Explican cómo funciona Padz. Para verlos, abre `index.html` en el navegador; no hace falta instalar nada. Sin internet solo cambia el tipo de letra.

| Archivo | Qué explica | Para quién |
|---|---|---|
| `index.html` | Entrada a los demás | Todos |
| `MenuUso.html` | Qué puede hacer cada persona | Quien usa Padz |
| `MenuFlujos.html` | Qué pasa por dentro, paso a paso | Desarrollo |
| `MenuApi.html` | Rutas, permisos y respuestas | Desarrollo |
| `MenuDatos.html` | Tablas, borrados y migraciones | Desarrollo |
| `MenuOperacion.html` | Instalar, configurar, probar y publicar | Quien lo mantiene |
| `MenuBugs.html` | Bugs corregidos y pendientes | Todos |
| `MenuRoadmap.html` | Mejoras futuras por prioridad. Va a la par de `ROADMAP.md` | Todos |

## Cómo se usan

- Cada menú es un tablero: las listas son áreas y las tarjetas son temas.
- **Filtrar tarjetas** busca también dentro del texto de cada tarjeta, sin importar acentos.
- Cada tarjeta tiene su dirección. Por ejemplo, `MenuBugs.html#b-mover`.

## Cómo se cambian

- El contenido está en `MENU`, dentro de cada `Menu*.html`. Para agregar un tema, copia una tarjeta y dale un `id` que no se repita en ese archivo.
- `menu.js` dibuja la página y `menu.css` le da estilo. Los comparten todos.
- Para agregar un menú, crea el archivo y añádelo a `MENUS` en `menu.js` y a `index.html`.
- Si cambias una ruta, una tabla o un permiso, actualiza su tarjeta en el mismo commit.
