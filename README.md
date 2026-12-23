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

- Node.js 20.19+ o 22 LTS (recomendado 22; ver `.nvmrc`)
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

| Script               | Descripción                                             |
| -------------------- | ------------------------------------------------------- |
| `pnpm dev`           | Ejecuta backend y frontend en modo desarrollo           |
| `pnpm dev:backend`   | Ejecuta solo el backend (`tsx watch`)                   |
| `pnpm dev:frontend`  | Ejecuta solo el frontend (Vite)                         |
| `pnpm build`         | Compila backend (`tsc`) y frontend (`vite build`)       |
| `pnpm start`         | Inicia el backend compilado (`node dist/server.js`)     |
| `pnpm lint`          | Ejecuta ESLint en todos los paquetes                    |
| `pnpm format`        | Formatea el código con Prettier                         |
| `pnpm format:check`  | Verifica el formato sin escribir                        |
| `pnpm typecheck`     | Verifica tipos de TypeScript en ambos paquetes          |
| `pnpm check`         | Ejecuta format:check, lint, typecheck y build           |
| `pnpm test`          | Ejecuta Vitest (sin tests todavía; ver Fase 6)          |
| `pnpm test:coverage` | Ejecuta Vitest con cobertura                            |
| `pnpm migrate:grado` | Migra una base antigua con `grado` a `anio`/`trimestre` |
| `pnpm seed`          | Placeholder; el seed se implementa en Fase 3            |
| `pnpm smoke`         | Placeholder; el smoke E2E se implementa en Fase 6       |

## Estructura

- `backend/` — API REST con Express, Sequelize ORM y SQLite (TypeScript).
- `frontend/` — Aplicación React con Vite, React Router, Axios y Chart.js (TypeScript).
- `odd/tasks/` — Plan de trabajo y evidencia por fase.

## Base de datos y migración de `grado`

El backend valida las variables de entorno (`PORT`, `NODE_ENV`, `DATABASE_PATH`,
`CORS_ORIGIN` y `SESSION_HOURS`) al arrancar. `DATABASE_PATH` puede ser absoluta o
relativa al directorio `backend/`; la carpeta se crea si no existe. El arranque
ejecuta `sequelize.sync()` sin `force` ni `alter`, por lo que es no destructivo y
mantiene los datos existentes.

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

## Endpoints API

| Método | Endpoint                       | Descripción           |
| ------ | ------------------------------ | --------------------- |
| GET    | `/api/health`                  | Health check          |
| GET    | `/api/estudiantes`             | Listar estudiantes    |
| POST   | `/api/estudiantes`             | Crear estudiante      |
| PUT    | `/api/estudiantes/:id`         | Actualizar estudiante |
| DELETE | `/api/estudiantes/:id`         | Eliminar estudiante   |
| GET    | `/api/notas`                   | Listar notas          |
| POST   | `/api/notas`                   | Registrar nota        |
| PUT    | `/api/notas/:id`               | Actualizar nota       |
| DELETE | `/api/notas/:id`               | Eliminar nota         |
| GET    | `/api/reportes/general`        | Reporte general       |
| GET    | `/api/reportes/estadisticas`   | Estadísticas          |
| GET    | `/api/reportes/estudiante/:id` | Reporte individual    |

> En Fase 3 se agregan autenticación, contactos y protección de endpoints.
