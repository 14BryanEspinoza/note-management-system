<p align="center">
  <strong>Español</strong> · <a href="./README.en.md">English</a>
</p>

# Sistema de Gestión Académica

[![CI](https://github.com/14BryanEspinoza/note-management-system/actions/workflows/ci.yml/badge.svg)](https://github.com/14BryanEspinoza/note-management-system/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/Demo-Vercel-black?logo=vercel)](https://note-management-system-tawny.vercel.app/)
[![API](https://img.shields.io/badge/API-Railway-0B0D0E?logo=railway)](https://backend-production-43294e26.up.railway.app/api/health)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

> Aplicación web full-stack para gestionar estudiantes, notas y reportes académicos de una institución educativa. Frontend con **React 19 + Vite 8** y backend con **Node.js + Express 5 + Sequelize 6 + SQLite**, escrito en **TypeScript** estricto, con autenticación por sesiones en servidor, pruebas automatizadas, auditorías de accesibilidad y despliegue en **Vercel + Railway**.

![Vista previa del dashboard](docs/capturas/produccion/dashboard.jpg)

---

## Demo

- **Aplicación:** <https://note-management-system-tawny.vercel.app/>
- **API:** <https://backend-production-43294e26.up.railway.app/api>
- **Usuario demo:** `admin`
- **Contraseña demo:** `Demo-Admin-2026!`

La demo pública está sembrada con datos ficticios: 5 estudiantes y 15 notas. La contraseña es intencionalmente pública y dedicada a la demo; **no ingreses datos personales ni reutilices credenciales reales**, porque cualquier visitante puede crear, editar o eliminar registros.

La API corre en Railway con un volumen SQLite persistente en `/data`. En el plan gratuito el servicio puede dormir tras varios minutos sin tráfico, por lo que la primera petición puede tardar unos segundos.

---

## Inicio rápido

### Requisitos

- **Node.js:** `>=22.19.0` (`.nvmrc` fija Node 22).
- **pnpm:** `12.30.1` (versión declarada en `packageManager`).
- **Opcional:** Docker y Docker Compose para el stack contenedorizado.
- **Opcional:** Chromium de Playwright para `pnpm smoke` y `pnpm audit:lighthouse`.

### Instalación y desarrollo

```bash
git clone https://github.com/14BryanEspinoza/note-management-system.git
cd note-management-system
pnpm install --frozen-lockfile
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Define ADMIN_USER/ADMIN_PASSWORD en backend/.env antes del seed
# (o elimínalos para usar el fallback de desarrollo admin/admin123)
pnpm seed
pnpm dev
```

- Backend: <http://localhost:5000> (`GET /api/health`).
- Frontend: <http://localhost:5173> (proxy `/api` al backend).
- Login local: credenciales definidas en `backend/.env`; sin `ADMIN_USER`/`ADMIN_PASSWORD` el fallback de desarrollo es `admin` / `admin123`.

Los dos paquetes también se pueden ejecutar por separado con `pnpm dev:backend` y `pnpm dev:frontend`.

### Verificaciones y build

```bash
pnpm check             # format:check + lint + typecheck + build
pnpm audit:bundle      # Presupuestos de bundle y 0 CDNs/fuentes externas
pnpm test:coverage     # Tests unitarios con umbrales de cobertura
pnpm smoke             # 11 tests E2E de Playwright + axe-core
```

Instalación del navegador para E2E:

```bash
pnpm --filter frontend exec playwright install chromium
```

### Docker Compose

```bash
cp .env.example .env
# Edita ADMIN_USER y ADMIN_PASSWORD
SEED_ON_START=true docker compose up -d --build
curl http://localhost:8080/api/health
docker compose down
```

- Frontend: <http://localhost:8080> (nginx unprivileged con proxy `/api/`).
- Backend: solo en la red interna, puerto 5000.
- Volumen `sqlite-data` montado en `/data` con `DATABASE_PATH=/data/database.sqlite`.
- `SEED_ON_START=true` ejecuta el seed idempotente; `SEED_FORCE=true` recrea los datos demo y solo debe usarse de forma explícita.
- `docker compose down -v` elimina el volumen y los datos.

---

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

---

## Scripts

Todos se ejecutan desde la raíz:

| Script                     | Descripción                                                         |
| -------------------------- | ------------------------------------------------------------------- |
| `pnpm dev`                 | Ejecuta backend y frontend en modo desarrollo                       |
| `pnpm dev:backend`         | Ejecuta solo el backend (`tsx watch`)                               |
| `pnpm dev:frontend`        | Ejecuta solo el frontend (Vite)                                     |
| `pnpm build`               | Compila backend (`tsc`) y frontend (`vite build`)                   |
| `pnpm start`               | Inicia el backend compilado (`node dist/server.js`)                 |
| `pnpm lint`                | Ejecuta ESLint en ambos paquetes                                    |
| `pnpm format`              | Formatea con Prettier                                               |
| `pnpm format:check`        | Verifica el formato sin escribir                                    |
| `pnpm typecheck`           | Verifica tipos de TypeScript en ambos paquetes                      |
| `pnpm check`               | Ejecuta `format:check`, `lint`, `typecheck` y `build`               |
| `pnpm test`                | Ejecuta tests unitarios (Vitest)                                    |
| `pnpm test:coverage`       | Ejecuta tests con cobertura y exige umbrales                        |
| `pnpm smoke`               | Ejecuta los 11 tests E2E de Playwright/axe-core                     |
| `pnpm smoke:production`    | Smoke Playwright/axe contra la URL publicada (`SMOKE_*`)            |
| `pnpm audit:bundle`        | Verifica presupuestos de bundle y ausencia de CDNs/fuentes externas |
| `pnpm audit:lighthouse`    | Ejecuta Lighthouse CI sobre seis rutas clave (opcional)             |
| `pnpm capture:screenshots` | Regenera las capturas de `docs/capturas/` con datos demo            |
| `pnpm seed`                | Carga datos demo (`-- --force` recrea; solo en bases temporales)    |
| `pnpm migrate:grado`       | Migra una base antigua con `grado` a `anio`/`trimestre`             |

`pnpm smoke:production` requiere `SMOKE_BASE_URL`, `SMOKE_ADMIN_USER` y `SMOKE_ADMIN_PASSWORD`; `SMOKE_API_ORIGIN` y `SMOKE_SHOTS_DIR` son opcionales.

---

## Estructura del proyecto

```text
note-management-system/
├── backend/                  API REST Express + Sequelize + SQLite + Zod
│   ├── src/                  app, server, config, middleware, routes, controllers,
│   │                         models, validation, services, scripts y tests
│   ├── Dockerfile            multi-stage; runtime no root con /data persistente
│   └── docker-entrypoint.sh
├── frontend/                 SPA React + Vite (páginas, componentes, contexto, estilos)
│   ├── e2e/                  Playwright: smoke, axe, responsive e impresión
│   ├── Dockerfile            build + nginx unprivileged con proxy /api
│   ├── nginx.conf
│   └── vercel.json
├── docs/capturas/            capturas de la interfaz (demo y producción)
├── scripts/                  audit-bundle.mjs
├── docker-compose.yml
├── render.yaml               alternativa de deploy con disco persistente
└── .github/workflows/ci.yml
```

En desarrollo, Vite sirve el frontend en `http://localhost:5173` y reenvía `/api` al backend en `http://localhost:5000`. En Docker Compose, nginx sirve el build y reenvía `/api/` al servicio `backend`; SQLite vive en el volumen `sqlite-data` montado en `/data`. En producción separada, el frontend estático se sirve en Vercel y la API en un contenedor de Railway con volumen persistente en `/data`.

---

## Funcionalidades

- **Landing pública** con presentación del sistema, características y formulario de contacto (`POST /api/contactos` con rate limit).
- **Autenticación** con inicio/cierre de sesión, sesión persistida en el servidor, expiración configurable y rutas privadas protegidas.
- **Dashboard** con indicadores generales y accesos rápidos.
- **Estudiantes:** alta, edición, eliminación, búsqueda y listado con validación de `numeroIdentificacion` único, `anio` (1–5), `trimestre` (1–3) y correo.
- **Notas:** registro y edición por estudiante y materia, con calificación entre 0 y 100; al eliminar un estudiante se eliminan sus notas en cascada.
- **Reportes:** promedios por estudiante, ranking, gráfico por materia (Chart.js cargado de forma diferida), exportación CSV segura contra inyección de fórmulas y hoja de impresión institucional.
- **Mensajes de contacto:** bandeja privada para revisar y eliminar mensajes.
- **Tema claro/oscuro**, diseño responsive (320–1440 px), modo de impresión y metadatos SEO/Open Graph con `noindex` en vistas privadas.
- **Accesibilidad:** auditorías `axe-core` (WCAG 2.0/2.1/2.2 A y AA) sin violaciones; navegación por teclado, foco visible y menú móvil accesible.

---

## API

Base: `/api`. Autenticación con `Authorization: Bearer <token>` en endpoints privados. Validación estricta con Zod (campos desconocidos → `400`), cuerpo JSON limitado a `100kb`.

**Documentación de la API:** Swagger UI self-hosted en [`/api/docs`](https://backend-production-43294e26.up.railway.app/api/docs) y especificación OpenAPI 3.1 en [`/api/openapi.json`](https://backend-production-43294e26.up.railway.app/api/openapi.json) (en local: `http://localhost:5000/api/docs`).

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

### Modelo de datos

- **Estudiantes:** `id`, `nombre`, `apellido`, `numeroIdentificacion` (único), `anio` (1–5), `trimestre` (1–3), `correo` (opcional), timestamps.
- **Notas:** `id`, `estudianteId` (FK con `ON DELETE CASCADE`), `materia`, `calificacion` (0–100), timestamps.
- **Usuarios:** `id`, `nombre`, `usuario` (único), `passwordHash`, `salt`.
- **Sesiones:** `id`, `usuarioId` (FK), `token` (único), `expiraAt` indexado.
- **Contactos:** `id`, `nombre`, `correo`, `asunto`, `mensaje`, timestamps.

SQLite se abre con `PRAGMA foreign_keys = ON`. Al arrancar se ejecuta `sequelize.sync()` sin `force` ni `alter`: solo crea tablas faltantes. Si una base antigua usa la columna `grado`, el servidor se detiene y pide ejecutar `pnpm migrate:grado` (script explícito que respalda los datos antes de migrar).

---

## Variables de entorno

Los ejemplos están en `backend/.env.example`, `frontend/.env.example` y `.env.example` (raíz, para Docker Compose). Nunca se versionan `.env` reales.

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

Alias heredados soportados: `SEED_ADMIN_USUARIO`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NOMBRE`.

### Frontend

| Variable        | Default | Notas                                                                |
| --------------- | ------- | -------------------------------------------------------------------- |
| `VITE_API_URL`  | `/api`  | URL base de la API; en Vercel debe ser absoluta y terminar en `/api` |
| `VITE_SITE_URL` | vacío   | Origen público del frontend para canonical, Open Graph y sitemap     |

`VITE_*` se incrusta en tiempo de build; si cambia, hay que reconstruir.

### Docker Compose

`FRONTEND_PORT` (8080), `CORS_ORIGIN`, `VITE_SITE_URL`, `SESSION_HOURS`, `ADMIN_NAME`, `ADMIN_USER`, `ADMIN_PASSWORD`, `SEED_ON_START` y `SEED_FORCE`.

---

## Accesibilidad y rendimiento

- **axe-core (WCAG 2.0/2.1/2.2 A y AA):** 0 violaciones en páginas públicas y privadas, formularios, errores, diálogo de confirmación, 404, menú móvil y temas claro/oscuro.
- **Teclado y foco:** menú móvil operable por teclado con `Escape`, foco visible, etiquetas asociadas y jerarquía de encabezados correcta.
- **Lighthouse de producción (2026-12-27):** 6/6 rutas cumplen todas las aserciones; Performance 97–99, Accesibilidad 100, Best Practices 100, CLS 0 y SEO 100 en la landing (`61` intencional por `noindex` en login y rutas privadas).
- **Bundle:** presupuestos cumplidos y 0 referencias a Google Fonts o CDNs externos (`pnpm audit:bundle`).
- **Responsive:** sin overflow horizontal de 320 a 1440 px y modo de impresión verificado.
- **Smoke de producción:** 11/11 comprobaciones con Playwright + axe-core, 0 errores de consola y 0 requests externos inesperados.

---

## Calidad y CI/CD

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

- **Backend:** Vitest + Supertest contra SQLite temporal por archivo; cubre auth/sesiones, rate limits, CRUD, validaciones, cascada, contactos, reportes, seed, health y errores.
- **Frontend:** Vitest + React Testing Library con API mockeada; cubre auth, rutas protegidas, interceptor 401, formularios, tablas, CSV, tema y páginas.
- **Cobertura:** umbrales v8 de 85 % en líneas, funciones y statements; 80 % en ramas, en ambos paquetes.
- **E2E:** Playwright/Chromium levanta backend y frontend con base temporal sembrada y ejecuta 11 pruebas: smoke funcional, auditorías `axe-core`, menú móvil, responsive sin overflow e impresión.
- **CI (`.github/workflows/ci.yml`):** jobs `validate` (instalación con lockfile, lint, format:check, typecheck, build, `audit:bundle`, cobertura y artefactos) y `e2e` (Chromium, `pnpm smoke` y reportes), con `concurrency`, `permissions: contents: read` y timeouts. `main` exige ambos checks y PR obligatorio.

---

## Seguridad

- Contraseñas con `scrypt` + salt aleatorio de 16 bytes y comparación con `crypto.timingSafeEqual`; tiempo de respuesta uniforme ante usuario inexistente.
- Tokens de sesión aleatorios de 32 bytes (64 hex) persistidos en SQLite con expiración (`SESSION_HOURS`); logout revoca en servidor y limpia sesiones vencidas.
- Rate limit en login (10 intentos fallidos / 15 min / IP) y contacto (20 / 15 min / IP). `trust proxy` de un salto para funcionar detrás de nginx, Vercel, Railway o Render.
- `helmet` con CSP y cabeceras de seguridad, `X-Powered-By` desactivado, CORS por lista blanca, JSON limitado a `100kb`, validación Zod estricta sin mass assignment y errores `500` genéricos sin stack ni SQL.
- El backend solo sirve la API y los assets locales de Swagger UI (no la base ni archivos de usuario); la SPA guarda el token en `localStorage`, no carga CDNs ni fuentes externas y neutraliza fórmulas en CSV.

---

## Despliegue y CI

- **Demo desplegada:** frontend en [Vercel](https://note-management-system-tawny.vercel.app/) y API en [Railway](https://backend-production-43294e26.up.railway.app) con volumen persistente en `/data`, seed idempotente (`SEED_ON_START=true`, `SEED_FORCE=false`) y CORS restringido al origen de Vercel.
- **Frontend (Vercel):** `frontend/vercel.json` define build Vite, rewrites SPA y cabeceras de caché/seguridad. El proyecto usa Root Directory `frontend`, Node 22.x, `VITE_API_URL=https://backend-production-43294e26.up.railway.app/api` y `VITE_SITE_URL=https://note-management-system-tawny.vercel.app`; Vercel publica automáticamente desde `main`.
- **Backend (Railway):** `backend/Dockerfile` multi-stage con usuario final no root (`node`); Railway usa `RAILWAY_DOCKERFILE_PATH=backend/Dockerfile`, volumen de 0.5 GB en `/data` y variables `NODE_ENV`, `PORT`, `DATABASE_PATH`, `CORS_ORIGIN`, `ADMIN_*`, `SESSION_HOURS`, `SEED_ON_START`. Railway rechaza `VOLUME` en el Dockerfile y monta `/data` como root, así que el entrypoint hace `chown` del directorio de datos y baja privilegios a `node` con `setpriv`.
- **Autodeploys de Railway:** el servicio quedó vinculado al repo y rama `main`, pero los push no disparan builds hasta instalar la GitHub App de Railway; mientras tanto se despliega con `railway up --service backend --ci`.
- **Local/Compose:** `docker compose up -d --build` con volumen `sqlite-data`.
- **Verificación de producción:** 56/56 comprobaciones de API (health, 401 sin token, login + CORS, CRUD, contacto, reportes, bloqueo de archivos internos, cabeceras y persistencia tras reinicio), smoke de navegador 11/11 y Lighthouse 6/6.

---

## Capturas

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

Las capturas de la demo publicada están en `docs/capturas/produccion/`.

---

## Decisiones de diseño

- **TypeScript estricto + pnpm workspaces:** un solo lockfile y tipos compartidos entre frontend y backend.
- **`anio` (1–5) + `trimestre` (1–3):** modelo estructurado en lugar de `grado` libre, con migración explícita (`pnpm migrate:grado`).
- **Sesiones en servidor:** token Bearer persistido en SQLite con expiración y revocación en logout, sin cookies cross-site.
- **SQLite con volumen persistente:** simple y reproducible para portafolio; una sola réplica y backups por copia del archivo.
- **CSS con design tokens:** tema claro/oscuro, impresión y responsive sin framework de estilos.
- **Idioma:** interfaz y documentación principal en español, con README en inglés; código, configuración y commits en inglés.

---

## Licencia y créditos

- Licencia **Apache 2.0**: ver [`LICENSE`](LICENSE).
- Proyecto académico modernizado para portafolio por Bryan Espinoza ([`14BryanEspinoza`](https://github.com/14BryanEspinoza)).
- Repositorio: <https://github.com/14BryanEspinoza/note-management-system>
