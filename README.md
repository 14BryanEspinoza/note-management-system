# Sistema de Gestión Académica

Sistema web para la gestión de estudiantes, notas y reportes académicos. Desarrollado
con TypeScript en frontend y backend: React + Vite (frontend) y Node.js + Express +
Sequelize + SQLite (backend).

> **Estado:** proyecto en consolidación y modernización para portafolio. El plan de
> trabajo por fases está en
> [`odd/tasks/portfolio-consolidation.md`](odd/tasks/portfolio-consolidation.md).

- **Repositorio:** https://github.com/14BryanEspinoza/note-management-system
- **Licencia:** Apache 2.0 (ver [`LICENSE`](LICENSE))
- **Idioma:** UI y documentación en español; código y commits en inglés.

## Requisitos

- Node.js 22.19+ (recomendado 22 LTS; ver `.nvmrc`)
- pnpm 12+

## Instalación y ejecución

Instalar dependencias del workspace desde la raíz:

```bash
pnpm install
```

Ejecutar backend y frontend en desarrollo:

```bash
pnpm dev
# Backend: http://localhost:5000
# Frontend: http://localhost:5173 (proxy /api -> backend)
```

También se pueden ejecutar por separado:

```bash
pnpm dev:backend
pnpm dev:frontend
```

> El frontend usa `VITE_API_URL` si está definido; en su defecto usa `/api`, que en
> desarrollo pasa por el proxy de Vite. Copiar `frontend/.env.example` y
> `backend/.env.example` si se necesitan variables locales.

## Scripts raíz

| Script                  | Descripción                                             |
| ----------------------- | ------------------------------------------------------- |
| `pnpm dev`              | Ejecuta backend y frontend en modo desarrollo           |
| `pnpm dev:backend`      | Ejecuta solo el backend (`tsx watch`)                   |
| `pnpm dev:frontend`     | Ejecuta solo el frontend (Vite)                         |
| `pnpm build`            | Compila backend (`tsc`) y frontend (`vite build`)       |
| `pnpm start`            | Inicia el backend compilado (`node dist/server.js`)     |
| `pnpm lint`             | Ejecuta ESLint en todos los paquetes                    |
| `pnpm format`           | Formatea el código con Prettier                         |
| `pnpm format:check`     | Verifica el formato sin escribir                        |
| `pnpm typecheck`        | Verifica tipos de TypeScript en ambos paquetes          |
| `pnpm check`            | Ejecuta format:check, lint, typecheck y build           |
| `pnpm test`             | Ejecuta tests unitarios (Vitest) en ambos paquetes      |
| `pnpm test:coverage`    | Ejecuta tests con cobertura y exige umbrales            |
| `pnpm smoke`            | Ejecuta el smoke E2E con Playwright y axe-core          |
| `pnpm audit:bundle`     | Verifica presupuestos de bundle y ausencia de CDNs      |
| `pnpm audit:lighthouse` | Ejecuta Lighthouse CI sobre las seis rutas clave        |
| `pnpm migrate:grado`    | Migra una base antigua con `grado` a `anio`/`trimestre` |
| `pnpm seed`             | Carga datos demo deterministas (admin desde entorno)    |

## Pruebas

- Backend: Vitest + Supertest contra una SQLite temporal por archivo de test, con
  `NODE_ENV=test` y `DATABASE_PATH` aislado. Cubre auth/sesiones, rate limits,
  estudiantes, notas, contactos, reportes, seed y manejo de errores.
- Frontend: Vitest + React Testing Library con API mockeada. Cubre auth, rutas
  protegidas, interceptor 401, formularios, tablas, CSV, tema y páginas.
- Cobertura (v8): backend y frontend exigen al menos 85 % de líneas/funciones/
  statements y 80 % de ramas. Los reportes se generan en `backend/coverage` y
  `frontend/coverage`; CI los publica como artefactos.
- Smoke E2E: Playwright/Chromium levanta backend y frontend con una base temporal
  sembrada y recorre login, alta de estudiante y nota, reportes, descarga CSV,
  contacto público, mensajes de contacto, logout, menú móvil, teclado, tema y
  auditorías axe-core en estados clave. También verifica responsive/overflow en
  320/375/768/1024/1440 px con tema claro y oscuro, y la hoja de impresión de
  reportes. La primera vez instalar el navegador:

```bash
pnpm --filter frontend exec playwright install chromium
pnpm smoke
```

- Auditorías de rendimiento y bundle: `pnpm build && pnpm audit:bundle` verifica
  presupuestos de tamaño y ausencia de CDNs/fuentes externas;
  `pnpm audit:lighthouse` levanta un backend temporal sembrado, compila el frontend
  con `/api`, ejecuta Lighthouse CI sobre landing, login, dashboard, estudiantes,
  notas y reportes, y valida accesibilidad, SEO, best practices, CLS y peso. El
  detalle de resultados, presupuestos y excepciones está en
  [`docs/auditoria-accesibilidad-rendimiento-seo.md`](docs/auditoria-accesibilidad-rendimiento-seo.md).

## Estructura

- `backend/` — API REST con Express, Sequelize ORM y SQLite (TypeScript).
- `frontend/` — Aplicación React con Vite, React Router, Axios y Chart.js (TypeScript).
- `odd/tasks/` — Plan de trabajo y evidencia por fase.

## Base de datos y migración de `grado`

El backend valida las variables de entorno (`PORT`, `NODE_ENV`, `DATABASE_PATH`,
`CORS_ORIGIN`, `SESSION_HOURS`, `ADMIN_USER`, `ADMIN_PASSWORD` y `ADMIN_NAME`) al
arrancar. `DATABASE_PATH` puede ser absoluta o relativa al directorio `backend/`; la
carpeta se crea si no existe. `CORS_ORIGIN` acepta orígenes separados por coma
(por defecto `http://localhost:5173`); `*` solo se permite fuera de producción. El
arranque ejecuta `sequelize.sync()` sin `force` ni `alter`, por lo que es no
destructivo y mantiene los datos existentes.

Si una base local anterior todavía tiene la columna `Estudiantes.grado`, el servidor
no la modifica automáticamente. Detener el servidor y ejecutar una sola vez:

```bash
pnpm migrate:grado
```

El script conserva las filas, mapea `grado` a `anio` (número entero 1–5 o `1` por
defecto) y `trimestre` (`1` por defecto), reconstruye la tabla de forma transaccional
y deja una copia de la tabla original en `Estudiantes_grado_backup`. Si la base local
no tiene datos que preservar, también se puede eliminar el archivo SQLite y dejar que
el arranque cree el esquema canónico.

## Seed de datos demo

El seed es determinista e idempotente: crea 5 estudiantes con notas fijas y el usuario
administrador configurado por entorno (`ADMIN_USER`, `ADMIN_PASSWORD`, `ADMIN_NAME`).
Se puede ejecutar varias veces sin duplicar registros:

```bash
pnpm seed
# Recrea las tablas y vuelve a cargar los datos demo (acción destructiva explícita)
pnpm seed -- --force
```

En producción `ADMIN_USER` y `ADMIN_PASSWORD` son obligatorias para ejecutar el seed.
En desarrollo, si no se definen, se usa el usuario `admin` con la contraseña
`admin123` (solo para desarrollo local). Para usar una base temporal:

```bash
DATABASE_PATH=/tmp/note-management.sqlite pnpm seed -- --force
```

## Autenticación y seguridad

- Las contraseñas se almacenan con `scrypt` y salt aleatorio; la verificación usa
  `timingSafeEqual`.
- `POST /api/auth/login` devuelve un token Bearer de 64 caracteres hexadecimales; la
  sesión se guarda en SQLite con expiración configurable con `SESSION_HOURS` (8 h por
  defecto). Los endpoints protegidos requieren `Authorization: Bearer <token>`.
- El login tiene rate limit (10 intentos fallidos cada 15 minutos por IP) y los
  mensajes de contacto público tienen su propio límite.
- Se aplican headers de seguridad con `helmet`, CORS por lista blanca y límite de
  cuerpo JSON de `100kb`. Las sesiones expiradas se limpian al iniciar, al iniciar
  sesión y periódicamente.

## Endpoints API

| Método | Endpoint                       | Acceso  | Descripción           |
| ------ | ------------------------------ | ------- | --------------------- |
| GET    | `/api/health`                  | Público | Health check          |
| POST   | `/api/auth/login`              | Público | Iniciar sesión        |
| POST   | `/api/auth/logout`             | Sesión  | Cerrar sesión         |
| GET    | `/api/auth/sesion`             | Sesión  | Usuario de la sesión  |
| POST   | `/api/contactos`               | Público | Enviar mensaje        |
| GET    | `/api/contactos`               | Sesión  | Listar mensajes       |
| DELETE | `/api/contactos/:id`           | Sesión  | Eliminar mensaje      |
| GET    | `/api/estudiantes`             | Sesión  | Listar estudiantes    |
| POST   | `/api/estudiantes`             | Sesión  | Crear estudiante      |
| PUT    | `/api/estudiantes/:id`         | Sesión  | Actualizar estudiante |
| DELETE | `/api/estudiantes/:id`         | Sesión  | Eliminar estudiante   |
| GET    | `/api/notas`                   | Sesión  | Listar notas          |
| POST   | `/api/notas`                   | Sesión  | Registrar nota        |
| PUT    | `/api/notas/:id`               | Sesión  | Actualizar nota       |
| DELETE | `/api/notas/:id`               | Sesión  | Eliminar nota         |
| GET    | `/api/reportes/general`        | Sesión  | Reporte general       |
| GET    | `/api/reportes/estadisticas`   | Sesión  | Estadísticas          |
| GET    | `/api/reportes/estudiante/:id` | Sesión  | Reporte individual    |
