# ADR-0003: despliegue con SQLite y volumen persistente

- Estado: Aceptado
- Fecha: 2026-12

## Contexto

El proyecto es un portafolio académico con tráfico bajo y un solo
administrador. Se busca una demo pública de costo mínimo o nulo que conserve
los datos entre despliegues y sea reproducible en local con Docker.

## Decisión

- **Base de datos**: SQLite mediante el paquete `sqlite3` y Sequelize, con
  `PRAGMA foreign_keys = ON`, en la ruta absoluta `DATABASE_PATH`.
- **Persistencia**: en Docker, volumen nombrado `sqlite-data` montado en
  `/data` con `DATABASE_PATH=/data/database.sqlite`. En Render u otra
  plataforma, disco persistente montado en la misma ruta.
- **Arranque seguro**: `initDatabase()` usa `sync()` sin `force` ni `alter`.
  El seed es idempotente (`findOrCreate`) y solo corre al arrancar si
  `SEED_ON_START=true`; el modo destructivo exige además `SEED_FORCE=true`.
- **Separación de servicios**: frontend estático en Vercel (o nginx en
  Compose) y API en contenedor con volumen. El contenedor backend corre como
  usuario `node`; el frontend usa `nginxinc/nginx-unprivileged`.
- **Imágenes base**: `node:22-trixie-slim` para build y runtime del backend
  (glibc compatible con el binario precompilado de `sqlite3`) y
  `nginxinc/nginx-unprivileged:1.27-alpine` para el frontend.

## Alternativas consideradas

1. **Postgres gestionado (Neon, Supabase, Render Postgres)**: más adecuado para
   escalado y réplicas, pero añade un proveedor, credenciales y costo/gestión
   que no se justifican para una demo de un administrador.
2. **SQLite efímero en el contenedor**: gratuito y simple, pero pierde los
   datos en cada redeploy; inaceptable para un portafolio que debe mostrar
   persistencia.
3. **Frontend y backend en un mismo contenedor**: reduce servicios, pero impide
   usar la CDN/hosting estático de Vercel y mezcla ciclos de despliegue.

## Consecuencias

- Un solo escritor; el rendimiento es suficiente para demo y uso docente
  pequeño, no para alta concurrencia.
- Es obligatorio contratar un plan con disco persistente si se elige Render u
  otra plataforma similar; sin disco, la base se pierde en cada deploy.
- Las copias de seguridad son copias del archivo SQLite (o `sqlite3 .backup`).
- El backend no expone archivos estáticos ni la base; solo `/api/*`.

## Estado de implementación

La demo del portafolio se desplegó el 2026-12-27 con el frontend en Vercel y la
API en Railway (plan Free, volumen de 0.5 GB montado en `/data`). Railway monta
el volumen como root, por lo que el entrypoint del backend hace `chown` del
directorio de datos y baja privilegios a `node` con `setpriv`. Evidencia en
[../evidencia-despliegue.md](../evidencia-despliegue.md).
