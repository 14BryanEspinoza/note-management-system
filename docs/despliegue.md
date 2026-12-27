# Despliegue

El proyecto se despliega como dos piezas independientes:

- **Frontend** estático (Vite) en Vercel o en el contenedor nginx de
  `docker-compose.yml`.
- **Backend** Express en un contenedor con un **volumen persistente** para
  SQLite (`/data/database.sqlite`).

> **Demo publicada (2026-12-27):**
>
> - Frontend (Vercel Hobby): https://note-management-system-tawny.vercel.app
> - API (Railway, volumen persistente en `/data`):
>   https://backend-production-43294e26.up.railway.app
> - Evidencia de verificación: [evidencia-despliegue.md](evidencia-despliegue.md)
>
> El resto de la guía usa `https://app.example.com` y
> `https://api.example.com` como placeholders para otras cuentas o dominios.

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
- El backend inicia su entrypoint como root solo para ajustar el dueño del
  volumen `/data` (algunos proveedores lo montan como root) y luego ejecuta la
  aplicación como `node` mediante `setpriv`; el proceso final no es root. El
  frontend usa nginx unprivileged (`nginx`, uid 101).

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

Pasos (configuración real de la demo):

1. En Vercel, **Add New → Project** e importa
   `14BryanEspinoza/note-management-system`; el repositorio queda conectado
   para deploys automáticos de la rama `main`.
2. **Root Directory**: `frontend`. Deja activada la opción _Include source files
   outside of the Root Directory in the Build Step_ (necesaria para leer
   `pnpm-workspace.yaml` y el lockfile de la raíz; en proyectos nuevos suele
   estar activa).
3. Framework preset: **Vite**; Node.js **22.x** (coherente con `.nvmrc`).
4. Variables de entorno (Production y Preview):

   | Variable        | Valor real                                                        |
   | --------------- | ----------------------------------------------------------------- |
   | `VITE_API_URL`  | `https://backend-production-43294e26.up.railway.app/api`          |
   | `VITE_SITE_URL` | `https://note-management-system-tawny.vercel.app` (sin `/` final) |

   `VITE_API_URL` vacío usa `/api`; si el frontend se sirve en Vercel y la API
   está en otro dominio, **debe** ser la URL absoluta terminada en `/api`.

5. Deploy. Las variables `VITE_*` se incrustan en el build: si cambian, hay que
   redeployar.

Configuración equivalente por CLI (desde `frontend/` con `vercel login`):

```bash
vercel project create note-management-system
vercel link --yes --project note-management-system
vercel git connect https://github.com/14BryanEspinoza/note-management-system.git --yes
vercel project update note-management-system \
  --root-directory frontend \
  --source-files-outside-root-directory \
  --framework vite --node-version 22.x --git-branch main
vercel env add VITE_API_URL -e production,preview --value "https://backend-production-43294e26.up.railway.app/api"
vercel env add VITE_SITE_URL -e production,preview --value "https://note-management-system-tawny.vercel.app"
```

Notas:

- El alias de producción (`https://note-management-system-tawny.vercel.app`)
  es público. Las URLs por deployment (`<proyecto>-<hash>-<team>.vercel.app`)
  pueden quedar protegidas por SSO de Vercel; usa el alias de producción.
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

Despliegue actual: proyecto `note-management-system`, servicio `backend`,
región `sfo`, volumen `backend-volume` de 0.5 GB montado en `/data` (límite
del plan Free) y dominio
`https://backend-production-43294e26.up.railway.app`.

Railway construye `backend/Dockerfile` con el contexto raíz del repositorio.
Pasos equivalentes por CLI (requiere `railway login`):

```bash
railway init --name note-management-system
railway add --service backend
railway service link backend
railway variable set \
  RAILWAY_DOCKERFILE_PATH=backend/Dockerfile \
  NODE_ENV=production PORT=5000 DATABASE_PATH=/data/database.sqlite \
  CORS_ORIGIN=https://note-management-system-tawny.vercel.app \
  SESSION_HOURS=8 ADMIN_NAME="Administrador Demo" \
  ADMIN_USER=admin ADMIN_PASSWORD='...' \
  SEED_ON_START=true SEED_FORCE=false \
  --service backend --skip-deploys
railway volume add --mount-path /data
railway up --service backend --ci
railway domain --service backend --port 5000
```

Notas específicas de Railway (comprobadas en producción):

- **Sin `VOLUME` en el Dockerfile:** Railway rechaza la instrucción
  (`docker VOLUME at Line ... is not supported, use Railway Volumes`). El
  volumen se declara en Railway o en `docker-compose.yml`.
- **Volumen montado como root:** Railway monta `/data` propiedad de root; con
  `USER node` el seed fallaba con `SQLITE_CANTOPEN`. El entrypoint inicia como
  root, hace `chown -R node:node` del directorio de `DATABASE_PATH` y baja
  privilegios con `setpriv` antes de ejecutar la app (el proceso final corre
  como uid 1000).
- **Variables:** `RAILWAY_DOCKERFILE_PATH=backend/Dockerfile`; `PORT=5000`;
  `CORS_ORIGIN` debe ser el origen exacto del frontend; `ADMIN_USER` y
  `ADMIN_PASSWORD` son obligatorios para el seed en producción;
  `SEED_ON_START=true` es seguro porque el seed es idempotente
  (`SEED_FORCE=false`).
- **Plan Free:** 0.5 GB de volumen, el servicio puede dormir tras 5–10
  minutos sin tráfico (cold start de unos segundos) y hay una cuota mensual de
  crédito; mantén una sola réplica por SQLite.
- **Operación:** `railway logs --service backend --lines 50`,
  `railway service restart --service backend --yes` (conserva el volumen) y
  `railway variable set ...` (sin `--skip-deploys` redeploya).
- **Despliegue continuo:** el servicio quedó vinculado al repositorio
  `14BryanEspinoza/note-management-system`, rama `main`:

  ```bash
  railway service source connect \
    --repo 14BryanEspinoza/note-management-system \
    --branch main --service backend
  ```

  El volumen y las variables se conservan. Para que los push a `main` disparen
  autodeploys hay que instalar la GitHub App de Railway en el repositorio; sin
  ella el vínculo no recibe eventos y el deploy se hace manualmente:

  ```bash
  railway up --service backend --ci
  ```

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

Resultados sobre la demo publicada el 2026-12-27 (detalle en
[evidencia-despliegue.md](evidencia-despliegue.md)):

1. `GET https://backend-production-43294e26.up.railway.app/api/health` →
   `200 {"status":"ok","database":"ok"}`.
2. `GET .../api/estudiantes` sin token → `401`.
3. Login con el administrador demo → `200` con `token`; la SPA navega a
   `/dashboard`.
4. Crear/editar/eliminar estudiante y nota, enviar/eliminar contacto y
   verificar reportes (56 comprobaciones API en total).
5. Recargar una ruta profunda como `/reportes` en el frontend → sirve la SPA
   (rewrite en Vercel / `try_files` en nginx), no 404.
6. Reiniciar el servicio backend (`railway service restart --service backend --yes`)
   y verificar que estudiante, nota y sesión persisten en el volumen.
7. Revisar cabeceras: `X-Powered-By` ausente, `Content-Security-Policy`,
   `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options` y
   `Referrer-Policy` presentes; rutas internas (`/.env`, `/database.sqlite`,
   `/backend/...`) no exponen archivos.
8. Ejecutar el smoke de navegador contra producción: 11/11 checks, 0
   violaciones axe, sin errores de navegador ni requests externos.
9. Lighthouse de producción: 6/6 rutas cumplen aserciones (Performance 94–99,
   Accesibilidad 100, Best Practices 100, CLS 0).

Reproducción:

```bash
SMOKE_BASE_URL=https://note-management-system-tawny.vercel.app \
SMOKE_API_ORIGIN=https://backend-production-43294e26.up.railway.app \
SMOKE_ADMIN_USER=admin SMOKE_ADMIN_PASSWORD='...' \
SMOKE_SHOTS_DIR="$PWD/docs/capturas/produccion" \
pnpm smoke:production

# Lighthouse contra producción (desde frontend/)
ADMIN_USER=admin ADMIN_PASSWORD='...' \
LIGHTHOUSE_BASE_URL=https://note-management-system-tawny.vercel.app \
LIGHTHOUSE_API_URL=https://backend-production-43294e26.up.railway.app/api \
pnpm exec lhci autorun --config=./lighthouserc.cjs
```

## 9. Solución de problemas

| Síntoma                                               | Causa probable y solución                                                                                                                       |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| El frontend muestra errores de red o CORS             | `CORS_ORIGIN` no incluye el origen exacto del frontend o `VITE_API_URL` no termina en `/api`                                                    |
| `CORS_ORIGIN no puede ser '*' en producción`          | Define el origen exacto del frontend                                                                                                            |
| Los datos desaparecen tras un deploy                  | Falta el disco/volumen persistente o `DATABASE_PATH` no apunta a `/data/database.sqlite`                                                        |
| El seed falla en producción                           | Faltan `ADMIN_USER`/`ADMIN_PASSWORD`                                                                                                            |
| Error de `sqlite3` por `GLIBC_... not found`          | La imagen runtime necesita glibc moderna; usa `node:22-trixie-slim` como en el Dockerfile                                                       |
| `EACCES` o `SQLITE_CANTOPEN` al escribir la base      | El volumen se monta como root; el entrypoint hace `chown` y baja a `node`. Verifica `DATABASE_PATH=/data/...` y no fijes `USER node` en Railway |
| `dockerfile invalid: docker VOLUME ... not supported` | Railway no admite `VOLUME` en Dockerfiles; usa un Railway Volume montado en `/data`                                                             |
| `429` en login durante pruebas                        | Rate limit de 10 intentos fallidos por IP cada 15 min                                                                                           |
| El contenedor backend no pasa el healthcheck          | Revisa `docker compose logs backend`; confirma que `/api/health` responde dentro de `start_period`                                              |
