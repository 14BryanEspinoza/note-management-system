# Sistema de Gestión de Notas

Sistema web para gestión de estudiantes y notas académicas. Desarrollado con React + Vite (Frontend) y Node.js + Express + SQLite (Backend).

## Requisitos

- Node.js 16+
- npm

## Instalación y Ejecución

### Backend

```bash
cd backend
npm install
npm start
# Servidor en http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App en http://localhost:5173
```

## Estructura

- `backend/` — API REST con Express, Sequelize ORM y SQLite
- `frontend/` — Aplicación React con Vite, React Router, Axios, Chart.js

## Endpoints API

| Método | Endpoint | Descripción |
|--------|----------|-------------|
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
