# Guía de contribución

Gracias por tu interés. El proyecto es un monorepo con **frontend React + Vite**
y **backend Express + Sequelize + SQLite**, ambos en TypeScript. La interfaz, la
documentación pública y los mensajes para usuarios están en español; el código,
la configuración, los identificadores nuevos y los commits están en inglés.

## Entorno

- Node.js 22.19 o superior (recomendado 22 LTS; ver `.nvmrc`).
- pnpm 12+ (la versión exacta está en `packageManager` de `package.json`).
- Opcional: Docker y Docker Compose para probar el contenedor.

```bash
git clone https://github.com/14BryanEspinoza/note-management-system.git
cd note-management-system
pnpm install --frozen-lockfile
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
pnpm seed
pnpm dev
```

- Backend: `http://localhost:5000` (`GET /api/health`).
- Frontend: `http://localhost:5173` (proxy `/api` al backend).

En desarrollo, si no defines `ADMIN_USER` ni `ADMIN_PASSWORD` (por ejemplo, sin
`backend/.env` o con esas variables comentadas), el seed usa el fallback
`admin` / `admin123`. Si copiaste `backend/.env.example` tal cual, usa el valor
de `ADMIN_PASSWORD` del archivo (`change-me`); edítalo antes de sembrar. En
producción esas variables son obligatorias y no existe el fallback. No subas
archivos `.env` ni bases `.sqlite`.

## Flujo de ramas y commits

1. Los cambios se integran en `develop`; `main` está protegida y requiere los
   checks `validate` y `e2e`.
2. Crea una rama corta desde `develop`, por ejemplo
   `feat/phase-8-docs-deploy`, `fix/auth-session-expiry` o `docs/api`.
3. Haz commits pequeños con **Conventional Commits** en inglés
   (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `refactor:`, `ci:`). No añadas
   atribución de IA ni `Co-Authored-By`.
4. Antes de abrir PR ejecuta la verificación local y describe el alcance, las
   pruebas y cualquier variable nueva.

## Comandos de verificación

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm audit:bundle
pnpm test:coverage
pnpm smoke          # requiere Chromium de Playwright
pnpm audit:lighthouse  # opcional, requiere build y navegador
```

- `pnpm check` agrupa `format:check`, `lint`, `typecheck` y `build`.
- `pnpm format` aplica Prettier a todo el repositorio; ejecútalo antes de
  commitear.
- `pnpm test:coverage` exige umbrales v8: 85 % de líneas, funciones y
  statements, 80 % de ramas en backend y frontend.
- `pnpm smoke` levanta backend y frontend con una SQLite temporal sembrada y
  ejecuta los 11 tests de Playwright (smoke, axe, navegación, responsive,
  impresión). Si falta Chromium:
  `pnpm --filter frontend exec playwright install chromium`.
- `pnpm audit:bundle` exige presupuestos de tamaño y 0 referencias a CDNs o
  Google Fonts. Se ejecuta en el job `validate` de CI.
- `pnpm audit:lighthouse` mide las seis rutas clave con Lighthouse CI; es
  opcional y no está cableado en CI para evitar inestabilidad. Los resultados
  locales están en
  [auditoria-accesibilidad-rendimiento-seo.md](auditoria-accesibilidad-rendimiento-seo.md).
- `pnpm capture:screenshots` regenera las capturas de `docs/capturas/` con
  datos demo en una base temporal y un build de producción.

## Pruebas

- **Backend** (`backend/src/**/*.test.ts`): Vitest + Supertest contra SQLite
  temporal (`DATABASE_PATH` por archivo, `NODE_ENV=test`). Cubre auth,
  sesiones, rate limits, CRUD, validaciones, cascada, contactos, reportes,
  seed, health y errores.
- **Frontend** (`frontend/src/**/*.test.tsx`): Vitest + React Testing Library
  con API mockeada. Cubre auth, rutas protegidas, interceptor 401, formularios,
  tablas, CSV, tema y páginas.
- **E2E** (`frontend/e2e/`): Playwright/Chromium. Cada flujo nuevo debe
  incluir un test o ampliar uno existente; las auditorías axe se ejecutan en
  estados clave y los tests de responsive comprueban overflow en 320, 375, 768,
  1024 y 1440 px.

Al añadir una ruta o endpoint, actualiza las pruebas, [api.md](api.md) y, si
cambia el modelo, los modelos y la documentación de arquitectura.

## Estilo y convenciones

- TypeScript estricto en ambos paquetes; sin `any` innecesario.
- Prettier: comillas dobles, punto y coma, ancho 80, trailing commas.
- Frontend: React 19 con React Compiler; componentes funcionales, hooks sin
  warnings, accesibilidad obligatoria (`label`, `aria-*`, foco visible, texto
  alternativo, contraste AA). No introduzcas CDNs, fuentes externas ni
  `window.confirm` (usa `ConfirmDialog`).
- Backend: validación Zod estricta en cada endpoint, respuestas de error en
  español sin filtrar SQL/stack, sin `sync({ force: true })` automático,
  variables nuevas en `backend/src/config/env.ts` y en los `.env.example`.
- UI y docs públicas en español; código, configuración, commits y nombres de
  archivos nuevos en inglés.
- No edites `odd/tasks/portfolio-consolidation.md` desde ramas de
  implementación; el plan lo actualiza quien coordina.
- Los entregables académicos originales viven en el repositorio donante
  `proyecto-web`; no copies sus archivos al monorepo ni lo presentes como la
  aplicación activa.

## Base de datos

- No versiones `*.sqlite` ni `.env`.
- El arranque usa `sync()` no destructivo. Si cambias el esquema, añade una
  migración explícita e idempotente (ver `backend/src/scripts/migrateGrado.ts`)
  y documenta el comando.
- Para pruebas manuales usa una base temporal:
  `DATABASE_PATH=/tmp/note-management-dev.sqlite pnpm seed -- --force` y luego
  `DATABASE_PATH=/tmp/note-management-dev.sqlite pnpm dev:backend`.
- `--force` solo debe ejecutarse en bases de desarrollo/temporales.

## Docker

```bash
cp .env.example .env
# edita ADMIN_USER y ADMIN_PASSWORD
SEED_ON_START=true docker compose up -d --build
docker compose ps
curl http://localhost:8080/api/health
docker compose down
```

`SEED_ON_START=true` ejecuta el seed idempotente (sin `--force`). No dejes
`SEED_FORCE=true` de forma permanente. El volumen `sqlite-data` conserva la
base entre reinicios; `docker compose down -v` lo elimina.

## Pull requests

- Título claro y Conventional Commits; descripción con qué, por qué y cómo se
  probó, incluyendo comandos y resultados.
- CI en verde (`validate` y `e2e`).
- Sin secretos, bases SQLite, coberturas, reportes ni artefactos generados en
  el diff.
- Cambios de UI: adjunta capturas o regenera `docs/capturas/` si afectan las
  vistas documentadas.
- Cambios de deploy: actualiza `docs/despliegue.md`, `render.yaml` o
  `frontend/vercel.json` y prueba el build de Docker si toca los Dockerfiles.
