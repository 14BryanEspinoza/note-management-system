# Sistema de Gestión Académica

Aplicación web full-stack para gestionar estudiantes, notas y reportes
académicos. Monorepo con **React + Vite** en el frontend y **Node.js + Express

- Sequelize + SQLite** en el backend, escrito en TypeScript, con autenticación
  por sesiones, pruebas automatizadas, auditorías de accesibilidad y despliegue
  en contenedores.

* **Repositorio:** https://github.com/14BryanEspinoza/note-management-system
* **Demo pública:** https://note-management-system-tawny.vercel.app (Vercel)
* **API:** https://backend-production-43294e26.up.railway.app/api (Railway)
* **Licencia:** Apache 2.0 (ver [`LICENSE`](LICENSE))
* **Idioma:** interfaz, README y documentación en español; código,
  configuración y commits en inglés.

> **Estado:** aplicación desplegada en Vercel (frontend) y Railway (API con
> volumen SQLite persistente). El plan de trabajo está en
> [`odd/tasks/portfolio-consolidation.md`](odd/tasks/portfolio-consolidation.md).
> La aplicación activa es este repositorio; no confundir con el proyecto
> académico donante.

## Demo y credenciales

- **URL:** https://note-management-system-tawny.vercel.app
- **Usuario demo:** `admin`
- **Contraseña demo:** `Demo-Admin-2026!`

La demo pública está sembrada con datos ficticios (5 estudiantes y 15 notas).
La contraseña es intencionalmente pública y dedicada a la demo: no ingreses
datos personales ni reutilices credenciales reales, porque cualquier visitante
con acceso puede crear, editar o eliminar registros. La API corre en Railway
con un volumen persistente montado en `/data`; en el plan gratuito el servicio
puede dormir tras unos minutos sin tráfico, por lo que la primera petición
puede tardar unos segundos.

En local, tras `pnpm seed` (o con Docker Compose y `SEED_ON_START=true`), la
base demo contiene el administrador definido por `ADMIN_USER`, `ADMIN_PASSWORD`
y `ADMIN_NAME`:

- Si **no** defines esas variables (por ejemplo, sin `backend/.env`), el
  fallback de desarrollo es `admin` / `admin123` y el seed solo está permitido
  fuera de producción.
- Si copias `backend/.env.example` o el `.env.example` raíz de Docker, el seed
  usa los valores de ese archivo (los ejemplos traen placeholders como
  `change-me` / `change-me-strong-password`; edítalos antes de sembrar).
- En `NODE_ENV=production` el seed exige `ADMIN_USER` y `ADMIN_PASSWORD` y no
  usa el fallback `admin123`.

Al desplegar tu propia copia, configura credenciales dedicadas y rotables en
el panel del proveedor; nunca publiques credenciales personales ni reutilices
las de desarrollo.

## Capturas

Capturas generadas con datos demo ficticios mediante
`pnpm capture:screenshots` (ver [`docs/README.md`](docs/README.md)). Las
capturas de la demo publicada están en
[`docs/capturas/produccion/`](docs/capturas/produccion/) y la evidencia de
verificación en [`docs/evidencia-despliegue.md`](docs/evidencia-despliegue.md):

| Vista                       | Captura                                                 |
| --------------------------- | ------------------------------------------------------- |
| Landing pública             | ![Landing](docs/capturas/landing.jpg)                   |
| Inicio de sesión            | ![Login](docs/capturas/login.jpg)                       |
| Dashboard                   | ![Dashboard](docs/capturas/dashboard.jpg)               |
| Estudiantes                 | ![Estudiantes](docs/capturas/estudiantes.jpg)           |
| Notas                       | ![Notas](docs/capturas/notas.jpg)                       |
| Reportes y estadísticas     | ![Reportes](docs/capturas/reportes.jpg)                 |
| Dashboard en tema oscuro    | ![Dashboard oscuro](docs/capturas/dashboard-oscuro.jpg) |
| Dashboard en móvil (390 px) | ![Dashboard móvil](docs/capturas/dashboard-movil.jpg)   |

## Funcionalidades

- **Landing pública** con presentación del sistema, sección de características
  y formulario de contacto (`POST /api/contactos` con rate limit).
- **Autenticación** con inicio/cierre de sesión, sesión persistida en el
  servidor, expiración configurable y rutas privadas protegidas.
- **Dashboard** con indicadores generales y accesos rápidos.
- **Estudiantes:** alta, edición, eliminación y listado con validación de
  `numeroIdentificacion` único, `anio` (1–5), `trimestre` (1–3) y correo.
- **Notas:** registro y edición por estudiante y materia, con calificación
  entre 0 y 100; al eliminar un estudiante se eliminan sus notas en cascada.
- **Reportes:** promedios por estudiante, ranking, gráfico por materia
  (Chart.js cargado de forma diferida), exportación CSV segura contra inyección
  de fórmulas y hoja de impresión institucional.
- **Mensajes de contacto:** bandeja privada para revisar y eliminar mensajes.
- **Tema claro/oscuro**, diseño responsive (320–1440 px), modo de impresión y
  metadatos SEO/Open Graph con `noindex` en vistas privadas.
- **Accesibilidad:** auditorías `axe-core` (WCAG 2.0/2.1/2.2 A y AA) sin
  violaciones; navegación por teclado, foco visible, menú móvil accesible.

## Stack

| Capa       | Tecnologías                                                                                                    |
| ---------- | -------------------------------------------------------------------------------------------------------------- |
| Frontend   | React 19, Vite 8, React Router 7, Axios, Chart.js / react-chartjs-2                                            |
| Backend    | Node.js 22+, Express 5, Sequelize 6, `sqlite3`, Zod                                                            |
| Lenguaje   | TypeScript estricto en ambos paquetes                                                                          |
| Monorepo   | pnpm workspaces (`pnpm-lock.yaml` único)                                                                       |
| Pruebas    | Vitest, Supertest, React Testing Library, Playwright + `@axe-core/playwright`                                  |
| Calidad    | ESLint 9, Prettier, `audit-bundle`, Lighthouse CI (`@lhci/cli`)                                                |
| Despliegue | Docker multi-stage (Node no root + nginx unprivileged), Docker Compose, Vercel + Railway (volumen persistente) |
| CI         | GitHub Actions (`validate` y `e2e`)                                                                            |

Versión de Node: `>=22.19.0` (`.nvmrc` fija 22). Versión de pnpm fijada en
`packageManager`: `pnpm@12.30.1`.

## Arquitectura

```text
note-management-system/
├── backend/          API REST Express + Sequelize + SQLite + Zod
│   ├── src/          app, server, config, middleware, routes, controllers,
│   │                 models, validation, services, scripts, tests
│   ├── Dockerfile    multi-stage; runtime no root con /data persistente
│   └── docker-entrypoint.sh
├── frontend/         SPA React + Vite (páginas, componentes, contexto, estilos)
│   ├── e2e/          Playwright: smoke, axe, responsive e impresión
│   ├── Dockerfile    build + nginx unprivileged con proxy /api
│   ├── nginx.conf
│   └── vercel.json
├── docs/             arquitectura, API, ADRs, seguridad, contribución,
│                     despliegue, auditoría y capturas
├── scripts/          audit-bundle.mjs
├── docker-compose.yml
├── render.yaml
└── .github/workflows/ci.yml
```

En desarrollo, Vite sirve el frontend en `http://localhost:5173` y reenvía
`/api` al backend en `http://localhost:5000`. En Docker Compose, nginx sirve el
build y reenvía `/api/` al servicio `backend`; SQLite vive en el volumen
`sqlite-data` montado en `/data`. En producción separada, el frontend estático
se sirve en Vercel y la API en un contenedor de Railway con volumen persistente
en `/data`.

Más detalle en [`docs/arquitectura.md`](docs/arquitectura.md) y
[`docs/adr/`](docs/adr/README.md).

## Requisitos

- Node.js 22.19 o superior (recomendado 22 LTS).
- pnpm 12+.
- Opcional: Docker y Docker Compose para el stack contenedorizado.
- Opcional: Chromium de Playwright para `pnpm smoke` y
  `pnpm audit:lighthouse`.

## Instalación y ejecución local

```bash
git clone https://github.com/14BryanEspinoza/note-management-system.git
cd note-management-system
pnpm install --frozen-lockfile
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Define ADMIN_USER/ADMIN_PASSWORD en backend/.env (o elimínalos para usar el
# fallback de desarrollo admin/admin123 antes de ejecutar el seed)
pnpm seed
pnpm dev
```

- Backend: `http://localhost:5000` (`GET /api/health`).
- Frontend: `http://localhost:5173` (proxy `/api` al backend).
- Login local: el usuario y la contraseña definidos en `backend/.env`. Si no
  defines `ADMIN_USER`/`ADMIN_PASSWORD`, el fallback de desarrollo es
  `admin` / `admin123`; si copiaste el ejemplo tal cual, la contraseña es
  `change-me` hasta que la edites.

También se pueden ejecutar por separado con `pnpm dev:backend` y
`pnpm dev:frontend`.

### Docker Compose

```bash
cp .env.example .env
# edita ADMIN_USER y ADMIN_PASSWORD
SEED_ON_START=true docker compose up -d --build
curl http://localhost:8080/api/health
docker compose down
```

- Frontend: `http://localhost:8080` (nginx unprivileged en el puerto 8080).
- Backend: solo en la red interna, puerto 5000.
- Volumen `sqlite-data` en `/data` con `DATABASE_PATH=/data/database.sqlite`.
- `SEED_ON_START=true` ejecuta el seed idempotente; `SEED_FORCE=true` solo debe
  usarse de forma explícita para recrear datos demo.
- `docker compose down -v` borra el volumen y los datos.

## Scripts

Todos se ejecutan desde la raíz:

| Script                     | Descripción                                                           |
| -------------------------- | --------------------------------------------------------------------- |
| `pnpm dev`                 | Ejecuta backend y frontend en modo desarrollo                         |
| `pnpm dev:backend`         | Ejecuta solo el backend (`tsx watch`)                                 |
| `pnpm dev:frontend`        | Ejecuta solo el frontend (Vite)                                       |
| `pnpm build`               | Compila backend (`tsc`) y frontend (`vite build`)                     |
| `pnpm start`               | Inicia el backend compilado (`node dist/server.js`)                   |
| `pnpm lint`                | Ejecuta ESLint en ambos paquetes                                      |
| `pnpm format`              | Formatea con Prettier                                                 |
| `pnpm format:check`        | Verifica el formato sin escribir                                      |
| `pnpm typecheck`           | Verifica tipos de TypeScript en ambos paquetes                        |
| `pnpm check`               | Ejecuta `format:check`, `lint`, `typecheck` y `build`                 |
| `pnpm test`                | Ejecuta tests unitarios (Vitest)                                      |
| `pnpm test:coverage`       | Ejecuta tests con cobertura y exige umbrales                          |
| `pnpm smoke`               | Ejecuta los 11 tests E2E de Playwright/axe-core                       |
| `pnpm smoke:production`    | Smoke Playwright/axe contra la URL publicada (requiere `SMOKE_*`)     |
| `pnpm audit:bundle`        | Verifica presupuestos de bundle y ausencia de CDNs/fuentes externas   |
| `pnpm audit:lighthouse`    | Ejecuta Lighthouse CI sobre seis rutas clave (opcional)               |
| `pnpm capture:screenshots` | Regenera las capturas de `docs/capturas/` con datos demo              |
| `pnpm seed`                | Carga datos demo (`-- --force` recrea; usar solo en bases temporales) |
| `pnpm migrate:grado`       | Migra una base antigua con `grado` a `anio`/`trimestre`               |

`pnpm smoke:production` requiere `SMOKE_BASE_URL`, `SMOKE_ADMIN_USER` y
`SMOKE_ADMIN_PASSWORD`; `SMOKE_API_ORIGIN` y `SMOKE_SHOTS_DIR` son opcionales.
El ejemplo de uso y los resultados están en
[`docs/evidencia-despliegue.md`](docs/evidencia-despliegue.md).

Prettier ignora `odd/`, lockfile, archivos SQLite, `dist`, coberturas y
reportes.

## Variables de entorno

Los ejemplos están en `backend/.env.example`, `frontend/.env.example` y
`.env.example` (raíz, para Docker Compose). Nunca se versionan `.env` reales.

### Backend

| Variable         | Default                 | Notas                                                                |
| ---------------- | ----------------------- | -------------------------------------------------------------------- |
| `NODE_ENV`       | `development`           | `production` activa validaciones y exige credenciales de seed        |
| `PORT`           | `5000`                  | Puerto HTTP del backend                                              |
| `DATABASE_PATH`  | `./database.sqlite`     | Absoluta o relativa a `backend/`; la carpeta se crea automáticamente |
| `CORS_ORIGIN`    | `http://localhost:5173` | Orígenes permitidos separados por coma; `*` prohibido en producción  |
| `SESSION_HOURS`  | `8`                     | Duración de sesión en horas (1–168)                                  |
| `ADMIN_USER`     | —                       | Usuario del seed; obligatorio para sembrar en producción             |
| `ADMIN_PASSWORD` | —                       | Contraseña del seed; obligatoria en producción                       |
| `ADMIN_NAME`     | `Administrador`         | Nombre del administrador del seed                                    |

Alias heredados soportados: `SEED_ADMIN_USUARIO`, `SEED_ADMIN_PASSWORD`,
`SEED_ADMIN_NOMBRE`. En Compose se añaden `SEED_ON_START` y `SEED_FORCE` (ver
[`docs/despliegue.md`](docs/despliegue.md)).

### Frontend

| Variable        | Default | Notas                                                                |
| --------------- | ------- | -------------------------------------------------------------------- |
| `VITE_API_URL`  | `/api`  | URL base de la API; en Vercel debe ser absoluta y terminar en `/api` |
| `VITE_SITE_URL` | vacío   | Origen público del frontend para canonical, Open Graph y sitemap     |

`VITE_*` se incrusta en tiempo de build; si cambia, hay que reconstruir.

### Docker Compose

`FRONTEND_PORT` (8080), `CORS_ORIGIN`, `VITE_SITE_URL`, `SESSION_HOURS`,
`ADMIN_NAME`, `ADMIN_USER`, `ADMIN_PASSWORD`, `SEED_ON_START` y `SEED_FORCE`.
Detalle en [`docs/despliegue.md`](docs/despliegue.md).

## API

Base: `/api`. Autenticación con `Authorization: Bearer <token>` en endpoints
privados. Validación estricta con Zod (campos desconocidos → `400`), cuerpo
JSON limitado a `100kb`.

| Método | Endpoint                       | Acceso  | Descripción                                 |
| ------ | ------------------------------ | ------- | ------------------------------------------- |
| GET    | `/api/health`                  | Público | Estado del servicio y de SQLite             |
| POST   | `/api/auth/login`              | Público | Inicia sesión y devuelve token              |
| POST   | `/api/auth/logout`             | Sesión  | Cierra la sesión actual                     |
| GET    | `/api/auth/sesion`             | Sesión  | Usuario y expiración de la sesión           |
| POST   | `/api/contactos`               | Público | Envía mensaje de contacto                   |
| GET    | `/api/contactos`               | Sesión  | Lista mensajes                              |
| DELETE | `/api/contactos/:id`           | Sesión  | Elimina mensaje                             |
| GET    | `/api/estudiantes`             | Sesión  | Lista estudiantes                           |
| GET    | `/api/estudiantes/:id`         | Sesión  | Obtiene estudiante                          |
| POST   | `/api/estudiantes`             | Sesión  | Crea estudiante                             |
| PUT    | `/api/estudiantes/:id`         | Sesión  | Actualiza estudiante (parcial)              |
| DELETE | `/api/estudiantes/:id`         | Sesión  | Elimina estudiante y notas en cascada       |
| GET    | `/api/notas`                   | Sesión  | Lista notas con estudiante                  |
| GET    | `/api/notas/estudiante/:id`    | Sesión  | Notas de un estudiante                      |
| POST   | `/api/notas`                   | Sesión  | Registra nota                               |
| PUT    | `/api/notas/:id`               | Sesión  | Actualiza nota (parcial)                    |
| DELETE | `/api/notas/:id`               | Sesión  | Elimina nota                                |
| GET    | `/api/reportes/general`        | Sesión  | Promedio y cantidad de notas por estudiante |
| GET    | `/api/reportes/estadisticas`   | Sesión  | Indicadores generales                       |
| GET    | `/api/reportes/estudiante/:id` | Sesión  | Reporte individual con notas                |

Contrato completo, códigos de error y ejemplos `curl` en
[`docs/api.md`](docs/api.md).

## Modelo de datos

- **Estudiantes:** `id`, `nombre`, `apellido`, `numeroIdentificacion` (único),
  `anio` (1–5), `trimestre` (1–3), `correo` (opcional), timestamps.
- **Notas:** `id`, `estudianteId` (FK con `ON DELETE CASCADE`), `materia`,
  `calificacion` (0–100), timestamps.
- **Usuarios:** `id`, `nombre`, `usuario` (único), `passwordHash`, `salt`.
- **Sesiones:** `id`, `usuarioId` (FK), `token` (único), `expiraAt` indexado.
- **Contactos:** `id`, `nombre`, `correo`, `asunto`, `mensaje`, timestamps.

SQLite se abre con `PRAGMA foreign_keys = ON`. Al arrancar se ejecuta
`sequelize.sync()` sin `force` ni `alter`: solo crea tablas faltantes. Si una
base antigua usa la columna `grado`, el servidor se detiene y pide ejecutar
`pnpm migrate:grado` (script explícito que respalda los datos antes de migrar).

## Autenticación y seguridad

- Contraseñas con `scrypt` + salt aleatorio de 16 bytes y comparación con
  `crypto.timingSafeEqual`; tiempo de respuesta uniforme ante usuario
  inexistente.
- Tokens de sesión aleatorios de 32 bytes (64 hex) persistidos en SQLite con
  expiración (`SESSION_HOURS`); logout revoca en servidor y limpieza periódica
  de sesiones vencidas.
- Rate limit en login (10 intentos fallidos / 15 min / IP) y contacto (20 /
  15 min / IP). `trust proxy` de un salto para funcionar detrás de nginx,
  Render, Railway o Fly.
- `helmet` con CSP y cabeceras de seguridad, `X-Powered-By` desactivado, CORS
  por lista blanca, JSON limitado a `100kb`, validación Zod estricta sin mass
  assignment y errores `500` genéricos sin stack ni SQL.
- El backend no sirve archivos estáticos ni la base; el frontend SPA guarda el
  token en `localStorage`, sin CDNs ni fuentes externas, y neutraliza fórmulas
  en CSV.

Lista de verificación de producción y limitaciones conocidas en
[`docs/seguridad.md`](docs/seguridad.md).

## Pruebas y calidad

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm audit:bundle
pnpm test:coverage
pnpm smoke
```

- **Backend:** Vitest + Supertest contra SQLite temporal por archivo; cubre
  auth/sesiones, rate limits, CRUD, validaciones, cascada, contactos, reportes,
  seed, health y errores.
- **Frontend:** Vitest + React Testing Library con API mockeada; cubre auth,
  rutas protegidas, interceptor 401, formularios, tablas, CSV, tema y páginas.
- **Cobertura:** umbrales v8 de 85 % en líneas, funciones y statements; 80 % en
  ramas, en ambos paquetes.
- **E2E:** Playwright/Chromium levanta backend y frontend con base temporal
  sembrada y ejecuta 11 pruebas: smoke funcional, auditorías `axe-core`, menú
  móvil, responsive sin overflow (320/375/768/1024/1440 px), temas e impresión.
  Instalación del navegador:
  `pnpm --filter frontend exec playwright install chromium`.
- **Rendimiento y bundle:** `pnpm audit:bundle` aplica presupuestos de tamaño y
  exige 0 referencias a CDNs/Google Fonts. `pnpm audit:lighthouse` es opcional
  (6 rutas, accesibilidad, SEO, CLS y peso) y no está cableado en CI para evitar
  inestabilidad; los resultados locales están en
  [`docs/auditoria-accesibilidad-rendimiento-seo.md`](docs/auditoria-accesibilidad-rendimiento-seo.md).
- **CI (`.github/workflows/ci.yml`):** jobs `validate` (instalación con
  lockfile, format:check, lint, typecheck, build, `audit:bundle`, cobertura y
  artefactos) y `e2e` (smoke, reporte y trazas de Playwright), con
  `concurrency`, `permissions: contents: read` y timeouts. `main` exige ambos
  checks y revisión de administrador.

## Accesibilidad

La interfaz cumple WCAG 2.0/2.1/2.2 A y AA según `axe-core`: 0 violaciones en
páginas públicas y privadas, formularios, errores, diálogo de confirmación,
menú móvil y temas claro/oscuro. Incluye etiquetas asociadas, `aria-*`
apropiados, foco visible, contraste AA, jerarquía de encabezados correcta,
estado de carga anunciado y estilos de impresión. Resultados y excepciones
justificadas (SEO `noindex` en rutas privadas, medición Lighthouse local)
documentados en
[`docs/auditoria-accesibilidad-rendimiento-seo.md`](docs/auditoria-accesibilidad-rendimiento-seo.md).

## Deploy

- **Demo desplegada:** frontend en
  [Vercel](https://note-management-system-tawny.vercel.app) y API en Railway
  (`https://backend-production-43294e26.up.railway.app`) con volumen
  persistente en `/data`, seed idempotente y CORS restringido al origen de
  Vercel. Verificación en
  [`docs/evidencia-despliegue.md`](docs/evidencia-despliegue.md).
- **Frontend (Vercel):** `frontend/vercel.json` define build Vite, rewrites SPA
  y cabeceras de caché/seguridad. El proyecto usa Root Directory `frontend`
  (con archivos fuente fuera del root incluidos), Node 22.x,
  `VITE_API_URL=https://backend-production-43294e26.up.railway.app/api` y
  `VITE_SITE_URL=https://note-management-system-tawny.vercel.app`.
- **Backend (Railway):** `backend/Dockerfile` multi-stage con usuario final no
  root (`node`) y `/data` persistente; Railway usa
  `RAILWAY_DOCKERFILE_PATH=backend/Dockerfile`, volumen de 0.5 GB en `/data` y
  variables `NODE_ENV`, `PORT`, `DATABASE_PATH`, `CORS_ORIGIN`, `ADMIN_*`,
  `SESSION_HOURS`, `SEED_ON_START`. `render.yaml` queda como alternativa con
  disco persistente en Render.
- **Local/Compose:** `docker compose up -d --build` con volumen
  `sqlite-data`.

Guía paso a paso, variables, seed idempotente, persistencia, backups,
verificación y solución de problemas en
[`docs/despliegue.md`](docs/despliegue.md).

## Documentación

- [`docs/README.md`](docs/README.md) — índice de documentación.
- [`docs/arquitectura.md`](docs/arquitectura.md) — arquitectura, flujos y
  modelo.
- [`docs/api.md`](docs/api.md) — contrato REST y ejemplos.
- [`docs/seguridad.md`](docs/seguridad.md) — medidas y checklist de producción.
- [`docs/contribuir.md`](docs/contribuir.md) — entorno, ramas, commits y
  revisión.
- [`docs/despliegue.md`](docs/despliegue.md) — Docker, Vercel y Railway con
  volumen persistente.
- [`docs/evidencia-despliegue.md`](docs/evidencia-despliegue.md) — evidencia
  de verificación de la demo publicada y capturas de producción.
- [`docs/adr/`](docs/adr/README.md) — decisiones de arquitectura.
- [`docs/auditoria-accesibilidad-rendimiento-seo.md`](docs/auditoria-accesibilidad-rendimiento-seo.md)
  — auditoría de accesibilidad, rendimiento y SEO.

## Licencia y créditos

- Licencia **Apache 2.0**: ver [`LICENSE`](LICENSE).
- Proyecto desarrollado como trabajo académico y modernizado para portafolio
  por Bryan Espinoza (`14BryanEspinoza`).
- Los informes y entregables académicos históricos del proyecto donante
  (`proyecto-web`) no forman parte de esta aplicación ni se copian en este
  monorepo; se conservan en el repositorio donante, que no tiene una URL
  pública verificada al cierre de esta fase.
