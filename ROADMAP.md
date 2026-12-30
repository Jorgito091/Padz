# Roadmap de Padz

Última revisión: 30 de diciembre de 2026

Las fases van en orden de prioridad y no tienen fechas: Padz no está en uso activo. Si se retoma, conviene empezar por la fase 1. También está como menú en `MenuInteractivo/MenuRoadmap.html`.

**Tamaño:** chico es un cambio acotado, mediano toca la API y la pantalla, y grande requiere decidir algo antes de empezar.

## Fase 1: Seguridad y limpieza

Antes de volver a publicarlo. Nada de esto cambia lo que ve el usuario.

| Mejora | Prioridad | Tamaño |
|---|---|---|
| Actualizar dependencias | Alta | Chico |
| Limitar los orígenes permitidos | Alta | Chico |
| Borrar sesiones vencidas | Media | Chico |
| Quitar código sin uso | Baja | Chico |

### Actualizar dependencias

Al 30 de diciembre de 2026 hay avisos críticos o altos en paquetes que Padz usa directamente o a través de otros: axios, vite, react-router y Socket.io, entre ellos.

**Listo cuando:** npm audit no muestra avisos altos ni críticos, y pasan las pruebas y la compilación. Después, CI falla si aparece uno nuevo: hoy lo ignora con `|| true`.

### Limitar los orígenes permitidos

Cualquier página web puede llamar a la API.

**Listo cuando:** Una variable `CORS_ORIGIN` define los dominios permitidos en `Back/src/server.ts`, y otro origen se rechaza.

### Borrar sesiones vencidas

Cada renovación agrega una fila y ninguna se borra.

**Listo cuando:** Una tarea diaria borra las vencidas.

### Quitar código sin uso

`ConfigMenu`, `ThemeToggle` y `LoadingButton` no se usan. En `Back` sobran `@hono/node-server` y scripts sueltos como `test_api.js`, que apunta a un puerto viejo.

**Listo cuando:** No quedan esos archivos ni paquetes y todo compila.

## Fase 2: Confianza

Para poder cambiar cosas sin romper otras.

| Mejora | Prioridad | Tamaño |
|---|---|---|
| Pruebas de pantalla en el repositorio | Alta | Mediano |
| Recuperar contraseña | Alta | Mediano |
| Revisión de estilo del código | Media | Chico |
| Registros y errores | Media | Mediano |

### Pruebas de pantalla en el repositorio

Los bugs más graves (mover tarjetas, sesión, modo oscuro) estaban en la pantalla.

**Listo cuando:** CI prueba con Playwright: entrar, mover una tarjeta entre listas, ver el cambio en otro navegador, rol de invitado y modo oscuro.

### Recuperar contraseña

Quien olvida su contraseña pierde la cuenta. Hay que elegir un servicio de correo.

**Listo cuando:** Llega un correo con un enlace de un solo uso que vence en una hora. Cambiar la contraseña cierra las demás sesiones.

### Revisión de estilo del código

Hay variables y archivos sin uso que nadie detecta.

**Listo cuando:** `npm run lint` existe en las dos partes y corre en CI.

### Registros y errores

Si algo falla en producción, no queda dónde buscar.

**Listo cuando:** Registros en JSON con un ID por petición, sin contraseñas ni tokens, y avisos de errores.

## Fase 3: Uso diario

Lo que más se nota al trabajar con Padz.

| Mejora | Prioridad | Tamaño |
|---|---|---|
| Comentarios y subtareas en vivo | Alta | Chico |
| Renombrar y mover listas | Alta | Mediano |
| Más notificaciones | Media | Mediano |
| Archivar en lugar de borrar | Media | Mediano |
| Uso en teléfono y con teclado | Media | Mediano |

### Comentarios y subtareas en vivo

El tablero sí se actualiza en vivo, pero el detalle no.

**Listo cuando:** Dos personas con la misma tarjeta abierta ven los comentarios y subtareas de la otra sin recargar.

### Renombrar y mover listas

Hoy hay que borrar una lista para corregir su nombre.

**Listo cuando:** El título se edita con un clic y las listas se arrastran.

### Más notificaciones

Los comentarios, las invitaciones y los vencimientos pasan sin aviso.

**Listo cuando:** Hay avisos para comentarios en tus tarjetas, invitaciones a un tablero y vencimientos próximos. Al pulsarlos se abre la tarjeta.

### Archivar en lugar de borrar

No hay forma de recuperar algo borrado por error.

**Listo cuando:** Listas y tarjetas se archivan y se pueden restaurar.

### Uso en teléfono y con teclado

Los botones de editar y borrar están ocultos hasta pasar el ratón, algo que no existe en un teléfono.

**Listo cuando:** Todas las acciones se pueden usar al tacto y con teclado.

## Fase 4: Crecer

Solo si Padz vuelve a tener usuarios.

| Mejora | Prioridad | Tamaño |
|---|---|---|
| Archivos en tarjetas | Media | Grande |
| Historial de actividad | Media | Mediano |
| Plantillas y copias | Baja | Mediano |
| Varios servidores a la vez | Baja | Mediano |

### Archivos en tarjetas

Hoy la foto es una dirección web. Hay que decidir dónde guardar los archivos y su tamaño máximo.

**Listo cuando:** Se suben, se ven y se borran archivos, con los permisos del tablero.

### Historial de actividad

En un tablero compartido no se sabe quién movió o borró algo.

**Listo cuando:** Cada tarjeta muestra sus cambios.

### Plantillas y copias

Los proyectos parecidos se arman a mano cada vez.

**Listo cuando:** Se puede copiar un tablero sin sus miembros.

### Varios servidores a la vez

Socket.io guarda las salas en memoria. Con dos servidores, algunos usuarios no recibirían avisos.

**Listo cuando:** Los avisos llegan entre servidores mediante Redis.

## Fuera del plan

- **Microservicios y Kubernetes:** estaban en el roadmap anterior. Con un solo servidor alcanza, y complicarían el mantenimiento.
- **Cambiar de base de datos o de framework:** no resuelve ningún problema actual.

## Cómo mantenerlo

Al terminar una mejora, quítala de aquí y del menú, y anótala en `CHANGELOG.md`.
