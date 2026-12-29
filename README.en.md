<p align="center">
  <a href="./README.md">Español</a> · <strong>English</strong>
</p>

# Academic Management System

[![CI](https://github.com/14BryanEspinoza/note-management-system/actions/workflows/ci.yml/badge.svg)](https://github.com/14BryanEspinoza/note-management-system/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/Demo-Vercel-black?logo=vercel)](https://note-management-system-tawny.vercel.app/)
[![API](https://img.shields.io/badge/API-Railway-0B0D0E?logo=railway)](https://backend-production-43294e26.up.railway.app/api/health)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

> Full-stack web application to manage students, grades and academic reports for an educational institution. Frontend with **React 19 + Vite 8** and backend with **Node.js + Express 5 + Sequelize 6 + SQLite**, written in strict **TypeScript**, with server-side session authentication, automated tests, accessibility audits and deployment on **Vercel + Railway**.

![Dashboard preview](docs/capturas/produccion/dashboard.jpg)

---

## Demo

- **Application:** <https://note-management-system-tawny.vercel.app/>
- **API:** <https://backend-production-43294e26.up.railway.app/api>
- **Demo user:** `admin`
- **Demo password:** `Demo-Admin-2026!`

The public demo is seeded with fictional data: 5 students and 15 grades. The password is intentionally public and dedicated to the demo; **do not enter personal data or reuse real credentials**, because any visitor can create, edit or delete records.

The API runs on Railway with a persistent SQLite volume at `/data`. On the free plan the service may sleep after several minutes without traffic, so the first request may take a few seconds.

---

## Quick start

### Requirements

- **Node.js:** `>=22.19.0` (`.nvmrc` pins Node 22).
- **pnpm:** `12.30.1` (version declared in `packageManager`).
- **Optional:** Docker and Docker Compose for the containerized stack.
- **Optional:** Playwright Chromium for `pnpm smoke` and `pnpm audit:lighthouse`.

### Installation and development

```bash
git clone https://github.com/14BryanEspinoza/note-management-system.git
cd note-management-system
pnpm install --frozen-lockfile
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Set ADMIN_USER/ADMIN_PASSWORD in backend/.env before seeding
# (or remove them to use the development fallback admin/admin123)
pnpm seed
pnpm dev
```

- Backend: <http://localhost:5000> (`GET /api/health`).
- Frontend: <http://localhost:5173> (proxy `/api` to the backend).
- Local login: credentials defined in `backend/.env`; without `ADMIN_USER`/`ADMIN_PASSWORD` the development fallback is `admin` / `admin123`.

Both packages can also be run separately with `pnpm dev:backend` and `pnpm dev:frontend`.

### Checks and build

```bash
pnpm check             # format:check + lint + typecheck + build
pnpm audit:bundle      # Bundle budgets and 0 external CDNs/fonts
pnpm test:coverage     # Unit tests with coverage thresholds
pnpm smoke             # 11 Playwright E2E tests + axe-core
```

Browser installation for E2E:

```bash
pnpm --filter frontend exec playwright install chromium
```

### Docker Compose

```bash
cp .env.example .env
# Edit ADMIN_USER and ADMIN_PASSWORD
SEED_ON_START=true docker compose up -d --build
curl http://localhost:8080/api/health
docker compose down
```

- Frontend: <http://localhost:8080> (unprivileged nginx with `/api/` proxy).
- Backend: internal network only, port 5000.
- Volume `sqlite-data` mounted at `/data` with `DATABASE_PATH=/data/database.sqlite`.
- `SEED_ON_START=true` runs the idempotent seed; `SEED_FORCE=true` recreates the demo data and should only be used explicitly.
- `docker compose down -v` removes the volume and the data.

---

## Stack

| Layer      | Technologies                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------- |
| Frontend   | React 19, Vite 8, React Router 7, Axios, Chart.js / react-chartjs-2                                           |
| Backend    | Node.js 22+, Express 5, Sequelize 6, `sqlite3`, Zod                                                           |
| Language   | Strict TypeScript in both packages                                                                            |
| Monorepo   | pnpm workspaces (single `pnpm-lock.yaml`)                                                                     |
| Testing    | Vitest, Supertest, React Testing Library, Playwright + `@axe-core/playwright`                                 |
| Quality    | ESLint 9, Prettier, `audit-bundle`, Lighthouse CI (`@lhci/cli`)                                               |
| Deployment | Multi-stage Docker (non-root Node + unprivileged nginx), Docker Compose, Vercel + Railway (persistent volume) |
| CI         | GitHub Actions (`validate` and `e2e`)                                                                         |

---

## Scripts

All run from the root:

| Script                     | Description                                                        |
| -------------------------- | ------------------------------------------------------------------ |
| `pnpm dev`                 | Runs backend and frontend in development mode                      |
| `pnpm dev:backend`         | Runs only the backend (`tsx watch`)                                |
| `pnpm dev:frontend`        | Runs only the frontend (Vite)                                      |
| `pnpm build`               | Builds backend (`tsc`) and frontend (`vite build`)                 |
| `pnpm start`               | Starts the compiled backend (`node dist/server.js`)                |
| `pnpm lint`                | Runs ESLint in both packages                                       |
| `pnpm format`              | Formats with Prettier                                              |
| `pnpm format:check`        | Checks formatting without writing                                  |
| `pnpm typecheck`           | Checks TypeScript types in both packages                           |
| `pnpm check`               | Runs `format:check`, `lint`, `typecheck` and `build`               |
| `pnpm test`                | Runs unit tests (Vitest)                                           |
| `pnpm test:coverage`       | Runs tests with coverage and enforces thresholds                   |
| `pnpm smoke`               | Runs the 11 Playwright/axe-core E2E tests                          |
| `pnpm smoke:production`    | Playwright/axe smoke against the published URL (`SMOKE_*`)         |
| `pnpm audit:bundle`        | Checks bundle budgets and absence of external CDNs/fonts           |
| `pnpm audit:lighthouse`    | Runs Lighthouse CI on six key routes (optional)                    |
| `pnpm capture:screenshots` | Regenerates screenshots in `docs/capturas/` with demo data         |
| `pnpm seed`                | Loads demo data (`-- --force` recreates; temporary databases only) |
| `pnpm migrate:grado`       | Migrates an old database with `grado` to `anio`/`trimestre`        |

`pnpm smoke:production` requires `SMOKE_BASE_URL`, `SMOKE_ADMIN_USER` and `SMOKE_ADMIN_PASSWORD`; `SMOKE_API_ORIGIN` and `SMOKE_SHOTS_DIR` are optional.

---

## Project structure

```text
note-management-system/
├── backend/                  REST API Express + Sequelize + SQLite + Zod
│   ├── src/                  app, server, config, middleware, routes, controllers,
│   │                         models, validation, services, scripts and tests
│   ├── Dockerfile            multi-stage; non-root runtime with persistent /data
│   └── docker-entrypoint.sh
├── frontend/                 React + Vite SPA (pages, components, context, styles)
│   ├── e2e/                  Playwright: smoke, axe, responsive and print
│   ├── Dockerfile            build + unprivileged nginx with /api proxy
│   ├── nginx.conf
│   └── vercel.json
├── docs/capturas/            UI screenshots (demo and production)
├── scripts/                  audit-bundle.mjs
├── docker-compose.yml
├── render.yaml               deploy alternative with persistent disk
└── .github/workflows/ci.yml
```

In development, Vite serves the frontend at `http://localhost:5173` and forwards `/api` to the backend at `http://localhost:5000`. In Docker Compose, nginx serves the build and forwards `/api/` to the `backend` service; SQLite lives in the `sqlite-data` volume mounted at `/data`. In the separate production deployment, the static frontend is served on Vercel and the API runs in a Railway container with a persistent volume at `/data`.

---

## Features

- **Public landing page** with system overview, features and contact form (`POST /api/contactos` with rate limit).
- **Authentication** with login/logout, server-persisted session, configurable expiration and protected private routes.
- **Dashboard** with general indicators and quick actions.
- **Students:** create, edit, delete, search and list with validation for unique `numeroIdentificacion`, `anio` (1–5), `trimestre` (1–3) and email.
- **Grades:** creation and editing per student and subject, with grade between 0 and 100; deleting a student cascades deletion of their grades.
- **Reports:** averages per student, ranking, chart by subject (Chart.js loaded lazily), CSV export safe against formula injection and institutional print sheet.
- **Contact messages:** private inbox to review and delete messages.
- **Light/dark theme**, responsive design (320–1440 px), print mode and SEO/Open Graph metadata with `noindex` on private views.
- **Accessibility:** `axe-core` audits (WCAG 2.0/2.1/2.2 A and AA) with no violations; keyboard navigation, visible focus and accessible mobile menu.

---

## API

Base: `/api`. Authentication with `Authorization: Bearer <token>` on private endpoints. Strict validation with Zod (unknown fields → `400`), JSON body limited to `100kb`.

**API documentation:** self-hosted Swagger UI at [`/api/docs`](https://backend-production-43294e26.up.railway.app/api/docs) and OpenAPI 3.1 specification at [`/api/openapi.json`](https://backend-production-43294e26.up.railway.app/api/openapi.json) (locally: `http://localhost:5000/api/docs`).

| Method | Endpoint                       | Access  | Description                           |
| ------ | ------------------------------ | ------- | ------------------------------------- |
| GET    | `/api/health`                  | Public  | Service and SQLite status             |
| POST   | `/api/auth/login`              | Public  | Logs in and returns a token           |
| POST   | `/api/auth/logout`             | Session | Closes the current session            |
| GET    | `/api/auth/sesion`             | Session | Current user and session expiration   |
| POST   | `/api/contactos`               | Public  | Sends a contact message               |
| GET    | `/api/contactos`               | Session | Lists messages                        |
| DELETE | `/api/contactos/:id`           | Session | Deletes a message                     |
| GET    | `/api/estudiantes`             | Session | Lists students                        |
| GET    | `/api/estudiantes/:id`         | Session | Gets a student                        |
| POST   | `/api/estudiantes`             | Session | Creates a student                     |
| PUT    | `/api/estudiantes/:id`         | Session | Updates a student (partial)           |
| DELETE | `/api/estudiantes/:id`         | Session | Deletes a student and cascades grades |
| GET    | `/api/notas`                   | Session | Lists grades with their student       |
| GET    | `/api/notas/estudiante/:id`    | Session | Grades for a student                  |
| POST   | `/api/notas`                   | Session | Records a grade                       |
| PUT    | `/api/notas/:id`               | Session | Updates a grade (partial)             |
| DELETE | `/api/notas/:id`               | Session | Deletes a grade                       |
| GET    | `/api/reportes/general`        | Session | Average and grade count per student   |
| GET    | `/api/reportes/estadisticas`   | Session | General indicators                    |
| GET    | `/api/reportes/estudiante/:id` | Session | Individual report with grades         |

### Data model

- **Students:** `id`, `nombre`, `apellido`, `numeroIdentificacion` (unique), `anio` (1–5), `trimestre` (1–3), `correo` (optional), timestamps.
- **Grades:** `id`, `estudianteId` (FK with `ON DELETE CASCADE`), `materia`, `calificacion` (0–100), timestamps.
- **Users:** `id`, `nombre`, `usuario` (unique), `passwordHash`, `salt`.
- **Sessions:** `id`, `usuarioId` (FK), `token` (unique), indexed `expiraAt`.
- **Contacts:** `id`, `nombre`, `correo`, `asunto`, `mensaje`, timestamps.

SQLite is opened with `PRAGMA foreign_keys = ON`. On startup `sequelize.sync()` runs without `force` or `alter`: it only creates missing tables. If an old database uses the `grado` column, the server stops and asks to run `pnpm migrate:grado` (an explicit script that backs up the data before migrating).

---

## Environment variables

Examples are in `backend/.env.example`, `frontend/.env.example` and `.env.example` (root, for Docker Compose). Real `.env` files are never committed.

### Backend

| Variable         | Default                 | Notes                                                                      |
| ---------------- | ----------------------- | -------------------------------------------------------------------------- |
| `NODE_ENV`       | `development`           | `production` enables validations and requires seed credentials             |
| `PORT`           | `5000`                  | Backend HTTP port                                                          |
| `DATABASE_PATH`  | `./database.sqlite`     | Absolute or relative to `backend/`; the directory is created automatically |
| `CORS_ORIGIN`    | `http://localhost:5173` | Allowed origins separated by commas; `*` forbidden in production           |
| `SESSION_HOURS`  | `8`                     | Session duration in hours (1–168)                                          |
| `ADMIN_USER`     | —                       | Seed user; required to seed in production                                  |
| `ADMIN_PASSWORD` | —                       | Seed password; required in production                                      |
| `ADMIN_NAME`     | `Administrador`         | Seed administrator name                                                    |

Legacy aliases supported: `SEED_ADMIN_USUARIO`, `SEED_ADMIN_PASSWORD`, `SEED_ADMIN_NOMBRE`.

### Frontend

| Variable        | Default | Notes                                                           |
| --------------- | ------- | --------------------------------------------------------------- |
| `VITE_API_URL`  | `/api`  | API base URL; on Vercel it must be absolute and end with `/api` |
| `VITE_SITE_URL` | empty   | Public frontend origin for canonical, Open Graph and sitemap    |

`VITE_*` is embedded at build time; if it changes, a rebuild is required.

### Docker Compose

`FRONTEND_PORT` (8080), `CORS_ORIGIN`, `VITE_SITE_URL`, `SESSION_HOURS`, `ADMIN_NAME`, `ADMIN_USER`, `ADMIN_PASSWORD`, `SEED_ON_START` and `SEED_FORCE`.

---

## Accessibility and performance

- **axe-core (WCAG 2.0/2.1/2.2 A and AA):** 0 violations on public and private pages, forms, errors, confirmation dialog, 404, mobile menu and light/dark themes.
- **Keyboard and focus:** mobile menu operable by keyboard with `Escape`, visible focus, associated labels and correct heading hierarchy.
- **Production Lighthouse (2026-12-27):** 6/6 routes pass all assertions; Performance 97–99, Accessibility 100, Best Practices 100, CLS 0 and SEO 100 on the landing page (`61` intentional due to `noindex` on login and private routes).
- **Bundle:** budgets met and 0 references to Google Fonts or external CDNs (`pnpm audit:bundle`).
- **Responsive:** no horizontal overflow from 320 to 1440 px and verified print mode.
- **Production smoke:** 11/11 Playwright + axe-core checks, 0 console errors and 0 unexpected external requests.

---

## Quality and CI/CD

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

- **Backend:** Vitest + Supertest against temporary file-based SQLite; covers auth/sessions, rate limits, CRUD, validations, cascade, contacts, reports, seed, health and errors.
- **Frontend:** Vitest + React Testing Library with mocked API; covers auth, protected routes, 401 interceptor, forms, tables, CSV, theme and pages.
- **Coverage:** v8 thresholds of 85% for lines, functions and statements; 80% for branches, in both packages.
- **E2E:** Playwright/Chromium starts backend and frontend with a seeded temporary database and runs 11 tests: functional smoke, `axe-core` audits, mobile menu, responsive without overflow and print.
- **CI (`.github/workflows/ci.yml`):** `validate` job (lockfile install, lint, format:check, typecheck, build, `audit:bundle`, coverage and artifacts) and `e2e` job (Chromium, `pnpm smoke` and reports), with `concurrency`, `permissions: contents: read` and timeouts. `main` requires both checks and a mandatory PR.

---

## Security

- Passwords with `scrypt` + random 16-byte salt and comparison with `crypto.timingSafeEqual`; uniform response time for nonexistent users.
- Random 32-byte session tokens (64 hex) persisted in SQLite with expiration (`SESSION_HOURS`); logout revokes on the server and clears expired sessions.
- Rate limit on login (10 failed attempts / 15 min / IP) and contact (20 / 15 min / IP). `trust proxy` of one hop to work behind nginx, Vercel, Railway or Render.
- `helmet` with CSP and security headers, `X-Powered-By` disabled, whitelist CORS, JSON limited to `100kb`, strict Zod validation without mass assignment and generic `500` errors without stack or SQL.
- The backend only serves the API and local Swagger UI assets (not the database or user files); the SPA stores the token in `localStorage`, loads no CDNs or external fonts and neutralizes formulas in CSV.

---

## Deployment and CI

- **Deployed demo:** frontend on [Vercel](https://note-management-system-tawny.vercel.app/) and API on [Railway](https://backend-production-43294e26.up.railway.app) with persistent volume at `/data`, idempotent seed (`SEED_ON_START=true`, `SEED_FORCE=false`) and CORS restricted to the Vercel origin.
- **Frontend (Vercel):** `frontend/vercel.json` defines the Vite build, SPA rewrites and cache/security headers. The project uses Root Directory `frontend`, Node 22.x, `VITE_API_URL=https://backend-production-43294e26.up.railway.app/api` and `VITE_SITE_URL=https://note-management-system-tawny.vercel.app`; Vercel deploys automatically from `main`.
- **Backend (Railway):** `backend/Dockerfile` multi-stage with non-root final user (`node`); Railway uses `RAILWAY_DOCKERFILE_PATH=backend/Dockerfile`, a 0.5 GB volume at `/data` and variables `NODE_ENV`, `PORT`, `DATABASE_PATH`, `CORS_ORIGIN`, `ADMIN_*`, `SESSION_HOURS`, `SEED_ON_START`. Railway rejects `VOLUME` in the Dockerfile and mounts `/data` as root, so the entrypoint `chown`s the data directory and drops privileges to `node` with `setpriv`.
- **Railway autodeploys:** the service was linked to the repo and `main` branch, but pushes do not trigger builds until the Railway GitHub App is installed; meanwhile deployment is done with `railway up --service backend --ci`.
- **Local/Compose:** `docker compose up -d --build` with volume `sqlite-data`.
- **Production verification:** 56/56 API checks (health, 401 without token, login + CORS, CRUD, contact, reports, blocking internal files, headers and persistence after restart), 11/11 browser smoke and 6/6 Lighthouse.

---

## Screenshots

| View                         | Screenshot                                             |
| ---------------------------- | ------------------------------------------------------ |
| Public landing page          | ![Landing](docs/capturas/landing.jpg)                  |
| Login                        | ![Login](docs/capturas/login.jpg)                      |
| Dashboard                    | ![Dashboard](docs/capturas/dashboard.jpg)              |
| Students                     | ![Students](docs/capturas/estudiantes.jpg)             |
| Grades                       | ![Grades](docs/capturas/notas.jpg)                     |
| Reports and statistics       | ![Reports](docs/capturas/reportes.jpg)                 |
| Dashboard in dark theme      | ![Dark dashboard](docs/capturas/dashboard-oscuro.jpg)  |
| Dashboard on mobile (390 px) | ![Mobile dashboard](docs/capturas/dashboard-movil.jpg) |

Screenshots of the published demo are in `docs/capturas/produccion/`.

---

## Design decisions

- **Strict TypeScript + pnpm workspaces:** a single lockfile and shared types between frontend and backend.
- **`anio` (1–5) + `trimestre` (1–3):** structured model instead of free-form `grado`, with explicit migration (`pnpm migrate:grado`).
- **Server-side sessions:** Bearer token persisted in SQLite with expiration and revocation on logout, without cross-site cookies.
- **SQLite with persistent volume:** simple and reproducible for a portfolio; a single replica and backups by copying the file.
- **CSS with design tokens:** light/dark theme, print and responsive without a styling framework.
- **Language:** Spanish UI and main documentation with an English README; code, configuration and commits in English.

---

## License and credits

- **Apache 2.0 License:** see [`LICENSE`](LICENSE).
- Academic project modernized for portfolio by Bryan Espinoza ([`14BryanEspinoza`](https://github.com/14BryanEspinoza)).
- Repository: <https://github.com/14BryanEspinoza/note-management-system>
