# Evidencia del despliegue

Verificación de la demo publicada el **2026-12-27**.

- **Frontend (Vercel Hobby):** https://note-management-system-tawny.vercel.app
- **API (Railway Free):** https://backend-production-43294e26.up.railway.app
- **Repositorio:** https://github.com/14BryanEspinoza/note-management-system
- **Commit desplegado:** `dae66fb` (merge del PR #1 `develop → main`, release
  `v2.0.0`).
- **Railway:** proyecto `note-management-system`, servicio `backend`, volumen
  `backend-volume` (0.5 GB) montado en `/data`, deploy
  `046bb35e-2c64-4db6-aae9-4f6a6047998d` construido desde `main` con
  `railway up --service backend --ci`.
- **Vercel:** proyecto `note-management-system`, Root Directory `frontend`,
  Node 22.x, rama de producción `main`.
- **CORS:** `CORS_ORIGIN=https://note-management-system-tawny.vercel.app`.
- **Seed:** idempotente al arranque (`SEED_ON_START=true`, `SEED_FORCE=false`)
  con 5 estudiantes y 15 notas ficticias; administrador demo definido por
  `ADMIN_USER`/`ADMIN_PASSWORD` (ver [README](../README.md#demo-y-credenciales)).

Índice de documentación: [`docs/README.md`](README.md). Guía de despliegue:
[`despliegue.md`](despliegue.md).

## Resumen

| Comprobación                       | Resultado                                             |
| ---------------------------------- | ----------------------------------------------------- |
| API funcional contra producción    | 56/56 checks (`37` + `19`), 0 fallos                  |
| Persistencia tras reinicio Railway | Estudiante, nota y sesión conservados en `/data`      |
| Smoke de navegador (Playwright)    | 11/11 checks, 0 violaciones axe, 0 errores de consola |
| Requests externos inesperados      | 0                                                     |
| Lighthouse de producción           | 6/6 rutas cumplen aserciones, Performance 97–99       |
| Capturas de producción             | 5 en [`capturas/produccion/`](capturas/produccion/)   |

## 1. Verificación de la API (56 comprobaciones)

Scripts `curl` + `jq` ejecutados contra la API y el frontend publicados.

**Salud, autenticación y CORS (10 checks):**

- `GET /api/health` → `200 {"status":"ok","database":"ok"}`.
- `GET /api/estudiantes` y `GET /api/contactos` sin token → `401`.
- `POST /api/auth/login` con el administrador demo y `Origin` de Vercel → `200`,
  `Access-Control-Allow-Origin` exacto al origen permitido y token de sesión.
- `GET /api/auth/sesion` con el token → `200`; usuario `admin`.

**Datos demo y reportes (7 checks):**

- `GET /api/estudiantes` → 5 estudiantes; `GET /api/notas` → 15 notas.
- `GET /api/reportes/estadisticas` → `totalEstudiantes=5`, `totalNotas=15`.

**Contacto público y gestión (4 checks):**

- `POST /api/contactos` → `201`; visible en `GET /api/contactos`; eliminado con
  `DELETE /api/contactos/:id` → `200`.

**CRUD de estudiante y nota (8 checks):**

- Crear estudiante (`201`, id 6), crear nota (`201`, id 16), actualizar nota a
  `88` (`200`), reporte individual con `promedio=88` y `totalNotas=1`.

**Archivos internos y SPA (10 checks):**

- Backend: `/database.sqlite`, `/.env`, `/backend/src/config/env.ts` y
  `/backend/Dockerfile` → `404` (sin exposición de archivos internos).
- Frontend: rutas profundas como `/database.sqlite` devuelven la SPA
  (`text/html`), sin contenido SQLite ni Dockerfile; `/` sirve `<div id="root">`.

**Persistencia y ciclo de sesión (14 checks, tras reinicio):**

- `railway service restart --service backend --yes` y espera de health `200`.
- Tras el reinicio, la sesión (`GET /api/auth/sesion` → `200`), el estudiante
  `VERIF-PROD-001` y la nota con calificación `88` siguen presentes en el
  volumen `/data` (el seed reportó `0 nuevos, 5 existentes` y `0 nuevas, 15
existentes`, sin duplicar datos).
- Limpieza: eliminar el estudiante borra su nota en cascada, deja `404` y
  restaura los totales demo (5 estudiantes / 15 notas).
- `POST /api/auth/logout` → `200`; la misma sesión devuelve `401` después.

**Cabeceras de seguridad y proxy (3 checks + preflight):**

- `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`,
  `Referrer-Policy` y `Content-Security-Policy` presentes; `X-Powered-By`
  ausente.
- Preflight CORS con el origen permitido devuelve las cabeceras de allow; un
  origen no autorizado no recibe `Access-Control-Allow-Origin`.

## 2. Persistencia con volumen

El volumen de Railway se monta con dueño `root`; el entrypoint del backend
hace `chown -R node:node` del directorio de `DATABASE_PATH` y baja privilegios a
`node` (uid 1000) antes de ejecutar el servidor. Los logs del reinicio
muestran el montaje del volumen, el seed idempotente y el servidor escuchando en
el puerto 5000. La base SQLite queda en `/data/database.sqlite` y sobrevive a
reinicios y redeploys.

## 3. Smoke de navegador contra producción

`pnpm smoke:production` (`frontend/scripts/smoke-production.mjs`) con
Playwright + axe-core contra la URL pública: **11/11 checks**.

- Landing pública carga, cumple axe y captura pantalla.
- Contacto público visible.
- Ruta privada sin sesión redirige a `/login`.
- Login con administrador demo y dashboard cargado con métricas reales.
- Estudiantes demo visibles (`001-250101-1001A`).
- Notas demo visibles (`Bases de Datos`).
- Reportes, gráfico y tabla cargados.
- Vista móvil 390 px sin overflow horizontal, menú accesible operable con
  teclado (`aria-expanded`, `Escape`).
- Logout limpia el token local y bloquea de nuevo `/dashboard`.
- Sin errores de consola ni `pageerror`.
- Sin requests fuera de los orígenes de Vercel y Railway.

Comando usado:

```bash
SMOKE_BASE_URL=https://note-management-system-tawny.vercel.app \
SMOKE_API_ORIGIN=https://backend-production-43294e26.up.railway.app \
SMOKE_ADMIN_USER=admin SMOKE_ADMIN_PASSWORD='<password demo>' \
SMOKE_SHOTS_DIR="$PWD/docs/capturas/produccion" \
pnpm smoke:production
```

Capturas generadas: `landing.jpg`, `dashboard.jpg`, `estudiantes.jpg`,
`reportes.jpg` y `dashboard-movil.jpg` en
[`capturas/produccion/`](capturas/produccion/).

## 4. Lighthouse de producción

`lhci autorun` contra la URL publicada (6 rutas, emulación móvil por defecto):

| Ruta           | Performance | Accesibilidad | Best practices | SEO |  LCP |   TBT | CLS | Peso total |
| -------------- | ----------: | ------------: | -------------: | --: | ---: | ----: | --: | ---------: |
| `/`            |          99 |           100 |            100 | 100 | 1.0s |  90ms |   0 |    166 KiB |
| `/login`       |          99 |           100 |            100 |  61 | 1.8s |  80ms |   0 |    132 KiB |
| `/dashboard`   |          98 |           100 |            100 |  61 | 2.3s |  60ms |   0 |    133 KiB |
| `/estudiantes` |          98 |           100 |            100 |  61 | 2.3s |  70ms |   0 |    139 KiB |
| `/notas`       |          97 |           100 |            100 |  61 | 2.3s | 120ms |   0 |    140 KiB |
| `/reportes`    |          97 |           100 |            100 |  61 | 2.3s | 100ms |   0 |    200 KiB |

Las 6 rutas cumplen todas las aserciones de `frontend/lighthouserc.cjs`. El
`61` de SEO en login y rutas privadas es intencional por `noindex`; el resto de
audits SEO están al 100%.

## 5. Límites conocidos de la demo

- **Plan Free de Railway:** el servicio puede dormir tras varios minutos sin
  tráfico; la primera petición puede tardar unos segundos. Hay una sola réplica
  porque SQLite requiere un único escritor.
- **Credenciales públicas:** la contraseña demo es pública y sirve solo para
  mostrar la aplicación. Cualquier visitante puede crear, editar o eliminar
  registros; no se deben ingresar datos personales ni reutilizar credenciales
  reales.
- **Datos efímeros de demo:** el volumen de 0.5 GB es suficiente para los datos
  ficticios del seed; no está pensado como almacenamiento de producción real.
- **Despliegue continuo:** Vercel publica automáticamente desde `main`. Railway
  quedó vinculado al repositorio y rama `main`, pero el push a `main` no disparó
  un build automático porque falta instalar la GitHub App de Railway en el
  repositorio; el deploy final se hizo con
  `railway up --service backend --ci` desde `main`. Para autodeploys, instala la
  GitHub App (ver [`despliegue.md`](despliegue.md)).
