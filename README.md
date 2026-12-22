# Sistema de Gestión Académica

Sistema web para la gestión de estudiantes, notas y reportes académicos. Desarrollado
con React + Vite (frontend) y Node.js + Express + Sequelize + SQLite (backend).

> **Estado:** proyecto en consolidación y modernización para portafolio. El plan de
> trabajo por fases está en
> [`odd/tasks/portfolio-consolidation.md`](odd/tasks/portfolio-consolidation.md).

- **Repositorio:** https://github.com/14BryanEspinoza/note-management-system
- **Licencia:** Apache 2.0 (ver [`LICENSE`](LICENSE))
- **Idioma:** UI y documentación en español; código y commits en inglés.

## Requisitos

- Node.js 20.19+ (recomendado 22 LTS)
- pnpm 12+

## Instalación y ejecución

### Backend

```bash
pnpm --dir backend install
pnpm --dir backend start
# API en http://localhost:5000
```

### Frontend

```bash
pnpm --dir frontend install
pnpm --dir frontend dev
# App en http://localhost:5173
```

> En Fase 1 se unifican ambos paquetes en un workspace pnpm raíz con scripts
> `dev`, `build`, `lint`, `test` y `seed`.

## Estructura

- `backend/` — API REST con Express, Sequelize ORM y SQLite.
- `frontend/` — Aplicación React con Vite, React Router, Axios y Chart.js.
- `odd/tasks/` — Plan de trabajo y evidencia por fase.

## Endpoints API

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/estudiantes` | Listar estudiantes |
| POST | `/api/estudiantes` | Crear estudiante |
| PUT | `/api/estudiantes/:id` | Actualizar estudiante |
| DELETE | `/api/estudiantes/:id` | Eliminar estudiante |
| GET | `/api/notas` | Listar notas |
| POST | `/api/notas` | Registrar nota |
| PUT | `/api/notas/:id` | Actualizar nota |
| DELETE | `/api/notas/:id` | Eliminar nota |
| GET | `/api/reportes/general` | Reporte general |
| GET | `/api/reportes/estadisticas` | Estadísticas |
| GET | `/api/reportes/estudiante/:id` | Reporte individual |

> En Fase 3 se agregan autenticación, contactos y protección de endpoints.
