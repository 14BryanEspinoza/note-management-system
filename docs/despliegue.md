# Despliegue

El proyecto se despliega como dos piezas independientes:

- **Frontend** estático (Vite) en Vercel o en el contenedor nginx de
  `docker-compose.yml`.
- **Backend** Express en un contenedor con un **volumen persistente** para
  SQLite (`/data/database.sqlite`).

> **Estado actual:** los archivos de configuración y esta guía están listos para
> desplegar, pero el despliegue público del portafolio (Fase 8, tareas F8-6/F8-7)
> requiere autorización, credenciales y cuentas de los proveedores. Mientras
> tanto, reemplaza los dominios de ejemplo (`https://app.example.com` y
> `https://api.example.com`) por los reales.

## 1. Docker Compose (local y verificación)

Requisitos: Docker Engine y Docker Compose v2.

```bash
cp .env.example .env
# Edita ADMIN_USER y ADMIN_PASSWORD (no uses valores de ejemplo en público)
docker compose up -d --build
docker compose ps
curl http://localhost:8080/api/health
```

- `frontend` escucha en `http://localhost:8080` (configurable con
  `FRONTEND_PORT`), sirve el build y reenvía `/api/` a `backend:5000` por la red
  interna.
- `backend` no publica el puerto 5000 al host; solo es accesible desde nginx.
  Expone `GET /api/health` para healthchecks.
- El volumen nombrado `sqlite-data` se monta en `/data`; la base vive en
  `/data/database.sqlite`.
- Ambos contenedores corren como usuarios no root (`node` y `nginx`).

### Sembrar datos demo

Por defecto `SEED_ON_START=false` y la base arranca vacía (o conserva lo que ya
tenga el volumen). Para cargar los datos demo **una vez**, de forma idempotente:

```bash
SEED_ON_START=true docker compose up -d
# o con el stack ya levantado, reiniciar solo backend:
SEED_ON_START=true ADMIN_USER=admin ADMIN_PASSWORD='...' docker compose up -d backend
```

El seed crea el administrador con `ADMIN_USER`/`ADMIN_PASSWORD`/`ADMIN_NAME` y 5
estudiantes con 15 notas mediante `findOrCreate`; volver a ejecutarlo no
duplica registros. El modo destructivo solo ocurre con
`SEED_ON_START=true` **y** `SEED_FORCE=true`, o ejecutando manualmente
`node dist/scripts/seed.js --force` dentro del contenedor. No dejes
`SEED_FORCE=true` de forma permanente.

En `NODE_ENV=production` el seed falla si `ADMIN_USER` o `ADMIN_PASSWORD` están
vacíos.

### Persistencia y limpieza

```bash
# Reiniciar sin perder datos
docker compose restart backend

# Detener conservando el volumen
docker compose down

# Detener y BORRAR la base
docker compose down -v
```

### Variables de Compose

Copia `.env.example` (raíz) a `.env`; Docker Compose lo lee automáticamente.

| Variable         | Default                 | Descripción                                                         |
| ---------------- | ----------------------- | ------------------------------------------------------------------- |
| `FRONTEND_PORT`  | `8080`                  | Puerto del host para nginx                                          |
| `CORS_ORIGIN`    | `http://localhost:8080` | Orígenes permitidos por la API (separados por coma)                 |
| `VITE_SITE_URL`  | vacío                   | Origen público del frontend; genera canonical, Open Graph y sitemap |
| `SESSION_HOURS`  | `8`                     | Duración de la sesión en horas (1–168)                              |
| `ADMIN_NAME`     | `Administrador`         | Nombre mostrado del administrador del seed                          |
| `ADMIN_USER`     | vacío                   | Usuario del seed (obligatorio si se siembra en producción)          |
| `ADMIN_PASSWORD` | vacío                   | Contraseña del seed (obligatoria en producción)                     |
| `SEED_ON_START`  | `false`                 | Ejecuta el seed idempotente al arrancar el backend                  |
| `SEED_FORCE`     | `false`                 | Junto con `SEED_ON_START=true`, recrea los datos demo               |

`VITE_API_URL` se fija en `docker-compose.yml` como `/api` (URL relativa, mismo
origen que nginx), por lo que no requiere configuración adicional en Compose.

## 2. Frontend en Vercel

Configuración incluida en `frontend/vercel.json`:

- `framework: vite`, `outputDirectory: dist`.
- `installCommand: pnpm install --frozen-lockfile --filter frontend...` y
  `buildCommand: pnpm --filter frontend build`.
- `rewrites`: todas las rutas a `/index.html` para el enrutamiento SPA.
- `headers`: caché inmutable de un año para `/assets/*`; cabeceras
  `X-Content-Type-Options`, `X-Frame-Options` y `Referrer-Policy` en todo el
  sitio.

Pasos:

1. En Vercel, **Add New → Project** e importa
   `14BryanEspinoza/note-management-system`.
2. **Root Directory**: `frontend`. Deja activada la opción _Include source files
   outside of the Root Directory in the Build Step_ (necesaria para leer
   `pnpm-workspace.yaml` y el lockfile de la raíz; suele estar activa por
   defecto en proyectos nuevos).
3. Framework preset: **Vite** (o "Other" con los comandos del `vercel.json`).
4. Variables de entorno (Production y Preview):

   | Variable        | Valor de ejemplo                            |
   | --------------- | ------------------------------------------- |
   | `VITE_API_URL`  | `https://api.example.com/api`               |
   | `VITE_SITE_URL` | `https://app.example.com` (sin barra final) |

   `VITE_API_URL` vacío usa `/api`; si el frontend se sirve en Vercel y la API
   está en otro dominio, **debe** ser la URL absoluta terminada en `/api`.

5. Deploy. Las variables `VITE_*` se incrustan en el build: si cambian, hay que
   redeployar.

Notas:

- Vercel publica los sourcemaps si existen en `dist`; no contienen secretos.
- Si usas un dominio propio, actualízalo en `VITE_SITE_URL` y añádelo a
  `CORS_ORIGIN` del backend.

## 3. Backend en Render

El repositorio incluye `render.yaml` (Blueprint) para la API:

```yaml
services:
  - type: web
    name: note-management-system-api
    runtime: docker
    dockerfilePath: ./backend/Dockerfile
    dockerContext: .
    healthCheckPath: /api/health
    disk:
      mountPath: /data
```

Pasos:

1. Render → **New → Blueprint** → conecta el repositorio y acepta
   `render.yaml`; o crea un **Web Service** con runtime Docker, Dockerfile
   `backend/Dockerfile`, contexto raíz `.`.
2. Plan: elige uno que permita **disks** (el disco persistente no está
   disponible en el plan free de web services; si no se añade disco, los datos
   se pierden en cada deploy o reinicio). Monta el disco en `/data`, por
   ejemplo 1 GB.
3. Variables de entorno:

   | Variable         | Valor                                                       |
   | ---------------- | ----------------------------------------------------------- |
   | `NODE_ENV`       | `production`                                                |
   | `PORT`           | `10000` (Render lo asigna; el servidor respeta la variable) |
   | `DATABASE_PATH`  | `/data/database.sqlite`                                     |
   | `CORS_ORIGIN`    | `https://app.example.com` (origen exacto de Vercel)         |
   | `SESSION_HOURS`  | `8`                                                         |
   | `ADMIN_NAME`     | `Administrador`                                             |
   | `ADMIN_USER`     | valor secreto dedicado                                      |
   | `ADMIN_PASSWORD` | contraseña fuerte y rotable                                 |
   | `SEED_ON_START`  | `false` (cambiar a `true` solo para sembrar)                |

   `render.yaml` marca `CORS_ORIGIN`, `ADMIN_USER` y `ADMIN_PASSWORD` con
   `sync: false`: Render los pedirá al aplicar el Blueprint y no los guarda en
   Git.

4. Health check: `/api/health` (configurado en el blueprint).
5. Primer despliegue y seed: cambia `SEED_ON_START` a `true`, guarda/redeploya
   una vez, comprueba el log `SEED_ON_START=true: loading idempotent demo data`
   y vuelve a ponerlo en `false`. El volumen conserva los datos.
6. Verificación:

   ```bash
   curl https://api.example.com/api/health
   curl -i https://api.example.com/api/estudiantes   # debe responder 401
   ```

### Nota sobre `trust proxy`

El backend configura `app.set("trust proxy", 1)` porque siempre queda detrás de
un proxy inverso (nginx, Render, Railway o Fly). Expón la API solo a través del
proxy del proveedor; no la publiques directamente sin proxy si te importa que
el rate limit use la IP real del cliente.

## 4. Backend en Railway

Railway puede construir directamente el `backend/Dockerfile`:

1. **New Project → Deploy from GitHub repo** y elige el repositorio.
2. Settings → Build: Dockerfile `backend/Dockerfile`, contexto raíz `.`.
3. Añade un **Volume** montado en `/data`.
4. Variables: `NODE_ENV=production`, `PORT` (Railway inyecta `PORT`; déjalo
   como variable si el panel lo pide), `DATABASE_PATH=/data/database.sqlite`,
   `CORS_ORIGIN=https://app.example.com`, `ADMIN_NAME`, `ADMIN_USER`,
   `ADMIN_PASSWORD`, `SESSION_HOURS=8` y `SEED_ON_START=false`.
5. Networking → Generate Domain y usa `https://<dominio>/api/health` como
   healthcheck. Para sembrar, pon `SEED_ON_START=true` en un deploy y vuelve a
   `false`.

## 5. Backend en Fly.io

No se incluye `fly.toml` para evitar configuración específica de una cuenta;
el flujo con el Dockerfile actual es:

```bash
fly launch --no-deploy --dockerfile backend/Dockerfile
# fly.toml generado: edita [env] y monta el volumen en /data
fly volumes create sqlite_data --size 1 --region <region>
fly secrets set CORS_ORIGIN="https://app.example.com" \
  ADMIN_USER="..." ADMIN_PASSWORD="..."
fly deploy
```

En `fly.toml`, dentro de `[mounts]`, usa `source = "sqlite_data"` y
`destination = "/data"`. Mantén una sola máquina (`min_machines_running = 1`,
sin autoescalado) porque SQLite admite un único escritor y las sesiones viven en
el mismo archivo. Define `DATABASE_PATH=/data/database.sqlite` y
`SEED_ON_START=false` en `[env]`; para sembrar, cámbialo a `true` en un deploy y
revierte. El healthcheck puede apuntar a `GET /api/health` en el puerto
`5000`.

## 6. Variables de entorno del backend

| Variable                       | Obligatoria | Default                 | Notas                                                                |
| ------------------------------ | ----------- | ----------------------- | -------------------------------------------------------------------- |
| `NODE_ENV`                     | No          | `development`           | `production` activa validaciones y exige credenciales de seed        |
| `PORT`                         | No          | `5000`                  | El contenedor escucha este puerto                                    |
| `DATABASE_PATH`                | No          | `./database.sqlite`     | Relativa al paquete `backend`; en contenedor `/data/database.sqlite` |
| `CORS_ORIGIN`                  | Sí en prod  | `http://localhost:5173` | Lista separada por comas; `*` prohibido en producción                |
| `SESSION_HOURS`                | No          | `8`                     | Entero positivo, máximo 168                                          |
| `ADMIN_NAME`                   | No          | `Administrador`         | Nombre del administrador del seed                                    |
| `ADMIN_USER`                   | Sí (seed)   | —                       | Obligatorio para sembrar en producción                               |
| `ADMIN_PASSWORD`               | Sí (seed)   | —                       | Contraseña fuerte; nunca la subas a Git                              |
| `SEED_ON_START` / `SEED_FORCE` | No          | `false`                 | Solo los lee `backend/docker-entrypoint.sh`                          |

Alias heredados `SEED_ADMIN_NOMBRE`, `SEED_ADMIN_USUARIO` y
`SEED_ADMIN_PASSWORD` siguen aceptándose en `backend/src/config/env.ts`.

## 7. Backups y mantenimiento

- Haz una copia consistente del archivo SQLite con el servicio detenido o con
  `sqlite3 /data/database.sqlite ".backup '/data/backup.sqlite'"` desde dentro
  del contenedor; descarga el archivo resultante antes de un cambio de plan o
  migración.
- `initDatabase()` solo crea tablas faltantes (`sync()` sin `force` ni `alter`).
  No borra datos al reiniciar.
- Si una base antigua tiene la columna `grado`, el arranque falla y solicita
  ejecutar `pnpm migrate:grado` (o `node dist/scripts/migrateGrado.js` en
  producción). Haz copia antes de migrar.

## 8. Verificación posterior al despliegue

1. `GET https://api.example.com/api/health` → `200 {"status":"ok","database":"ok"}`.
2. `GET https://api.example.com/api/estudiantes` sin token → `401`.
3. Login con el administrador → `200` con `token`; la SPA navega a `/dashboard`.
4. Crear/editar/eliminar un estudiante y una nota.
5. Recargar una ruta profunda como `/reportes` en el frontend → sirve la SPA
   (rewrite en Vercel / `try_files` en nginx), no 404.
6. Reiniciar el servicio backend y verificar que los datos creados persisten.
7. Revisar cabeceras: `X-Powered-By` ausente, `Content-Security-Policy` presentes
   en respuestas de la API, cabeceras de seguridad en el frontend.
8. Probar `POST /api/contactos` y verlo en `/contactos`.

## 9. Solución de problemas

| Síntoma                                      | Causa probable y solución                                                                          |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| El frontend muestra errores de red o CORS    | `CORS_ORIGIN` no incluye el origen exacto del frontend o `VITE_API_URL` no termina en `/api`       |
| `CORS_ORIGIN no puede ser '*' en producción` | Define el origen exacto del frontend                                                               |
| Los datos desaparecen tras un deploy         | Falta el disco/volumen persistente o `DATABASE_PATH` no apunta a `/data/database.sqlite`           |
| El seed falla en producción                  | Faltan `ADMIN_USER`/`ADMIN_PASSWORD`                                                               |
| Error de `sqlite3` por `GLIBC_... not found` | La imagen runtime necesita glibc moderna; usa `node:22-trixie-slim` como en el Dockerfile          |
| `EACCES` al escribir la base                 | El volumen debe ser escribible por el usuario `node` (uid 1000)                                    |
| `429` en login durante pruebas               | Rate limit de 10 intentos fallidos por IP cada 15 min                                              |
| El contenedor backend no pasa el healthcheck | Revisa `docker compose logs backend`; confirma que `/api/health` responde dentro de `start_period` |
