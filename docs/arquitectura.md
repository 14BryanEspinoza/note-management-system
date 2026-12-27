# Arquitectura

## Visión general

El proyecto es un monorepo con dos paquetes gestionados por pnpm workspaces:

- **`frontend/`** — SPA con React 19, Vite 8, React Router 7, Axios y Chart.js.
  Consume la API REST con un token Bearer y sirve la interfaz en español con
  tema claro/oscuro, diseño responsive y estilos de impresión.
- **`backend/`** — API REST con Express 5, Sequelize 6, SQLite (paquete
  `sqlite3`) y validación con Zod. Expone `/api/*`, autentica con sesiones
  server-side y no sirve archivos estáticos del frontend.

```mermaid
flowchart LR
  U[Usuario / navegador] -->|HTTPS| FE[Frontend React SPA]
  FE -->|JSON + Bearer token| API[API Express /api]
  API --> MW[Helmet, CORS, JSON 100kb, rate limit]
  MW --> RT[Routes]
  RT --> AU[Auth middleware]
  AU --> CT[Controllers + Zod]
  CT --> MD[Modelos Sequelize]
  MD --> DB[(SQLite\nDATABASE_PATH)]
  API --> HC[GET /api/health]
  HC --> DB
```

En desarrollo, Vite sirve el frontend en `http://localhost:5173` y reenvía
`/api` al backend en `http://localhost:5000`. En producción el frontend se
despliega como build estático (Vercel o nginx) y el backend se ejecuta en un
contenedor con un volumen persistente para SQLite. En el `docker-compose.yml`
incluido, nginx sirve el build del frontend y reenvía `/api/` al servicio
`backend` por la red interna.

## Estructura del workspace

```text
note-management-system/
├── backend/
│   ├── src/
│   │   ├── app.ts                 # App Express configurable (tests y server)
│   │   ├── server.ts              # Arranque, señales y cierre ordenado
│   │   ├── config/                # env validado, Sequelize, initDatabase
│   │   ├── middleware/            # auth, errores, request logger
│   │   ├── routes/                # /api/auth, /contactos, /estudiantes...
│   │   ├── controllers/           # lógica HTTP y respuestas JSON
│   │   ├── models/                # Estudiante, Nota, Usuario, Sesion, Contacto
│   │   ├── validation/            # schemas Zod estrictos
│   │   ├── services/              # sesiones (tokens, expiración, limpieza)
│   │   ├── scripts/               # seed y migrate:grado
│   │   └── test/                  # helpers y setup de Vitest
│   ├── Dockerfile                 # multi-stage: build + runtime no root
│   └── docker-entrypoint.sh       # seed explícito y arranque
├── frontend/
│   ├── src/
│   │   ├── pages/                 # Landing, Login, Dashboard, Estudiantes...
│   │   ├── components/            # Navbar, tablas, formularios, diálogo
│   │   ├── context/               # AuthProvider, ThemeProvider
│   │   ├── services/              # api.ts (Axios) y authStorage.ts
│   │   ├── style/                 # tokens.css y hojas por vista
│   │   └── utils/                 # reportesCsv.ts (escape de fórmulas)
│   ├── e2e/                       # Playwright: smoke, axe, responsive
│   ├── scripts/                   # Lighthouse y capturas
│   ├── Dockerfile                 # build + nginx no root
│   ├── nginx.conf                 # SPA fallback y proxy /api
│   └── vercel.json                # rewrites, caché y cabeceras
├── docs/                          # documentación, ADRs y capturas
├── scripts/audit-bundle.mjs       # presupuestos de bundle y CDNs
├── docker-compose.yml             # frontend + backend + volumen SQLite
├── render.yaml                    # blueprint de API con disco persistente
└── .github/workflows/ci.yml       # jobs validate y e2e
```

## Frontend

- **Rutas**: `/`, `/login` y `/contacto` son públicas; `/dashboard`,
  `/estudiantes`, `/notas`, `/reportes` y `/contactos` están protegidas por
  `ProtectedRoute`. Cada página se carga con `React.lazy`/`Suspense`; `App.tsx`
  incluye `ErrorBoundary` y una ruta 404.
- **Autenticación**: `AuthProvider` guarda el token y el usuario en
  `localStorage` (`note-management.auth.token` y
  `note-management.auth.user`), revalida con `GET /api/auth/sesion`, programa
  la expiración local y reacciona al evento `note-management:auth-expired`.
  `api.ts` añade `Authorization: Bearer <token>` en cada petición, normaliza
  errores como `ApiError` y limpia la sesión ante un `401`.
- **Tema**: `ThemeProvider` alterna `data-theme="light|dark"` en `<html>`,
  persiste la preferencia en `localStorage` (`note-management.theme`) y el
  script inline de `index.html` aplica el tema antes del primer pintado.
- **Reportes**: el gráfico (`Chart.js` + `react-chartjs-2`) se carga de forma
  diferida; la exportación CSV antepone BOM UTF-8, entrecomilla celdas y
  neutraliza fórmulas (`=`, `+`, `-`, `@`). La impresión usa una hoja de
  estilos `@media print` con cabecera institucional.
- **SEO y recursos**: `usePageMeta` actualiza título, descripción, Open
  Graph/Twitter y `noindex` en vistas privadas; las fuentes son del sistema y
  los iconos son SVG inline. `VITE_SITE_URL` genera `sitemap.xml` y canonical.

## Backend

- **Arranque determinista**: `server.ts` espera `initDatabase()`, verifica la
  conexión, elimina sesiones expiradas, inicia la limpieza periódica y escucha
  en `PORT`. Ante `SIGINT`/`SIGTERM` cierra el servidor y `sequelize.close()`
  con un tiempo máximo de 10 s.
- **Base de datos**: `database.ts` crea la carpeta de `DATABASE_PATH` si no
  existe y abre SQLite con `PRAGMA foreign_keys = ON`. `initDatabase()` usa
  `sequelize.sync()` sin `force` ni `alter`, de modo que solo crea tablas
  faltantes y conserva los datos; rechaza tablas `Estudiantes` con el esquema
  antiguo `grado` y pide ejecutar `pnpm migrate:grado`.
- **Middleware**: `helmet`, CORS por lista blanca (`CORS_ORIGIN`), JSON
  limitado a `100kb`, `trust proxy` de un salto (nginx/Render/Railway/Fly),
  logger de peticiones y manejador central de errores que no filtra stacks ni
  SQL. `notFoundHandler` responde JSON 404.
- **Validación**: Zod con `strictObject` rechaza campos desconocidos, aplica
  longitudes, rangos (`anio` 1–5, `trimestre` 1–3, calificación 0–100), correo
  y `:id` entero positivo. Los controladores solo usan datos validados, por lo
  que no hay mass assignment.
- **Autenticación**: login con `scrypt` + salt aleatorio y comparación con
  `timingSafeEqual`; token de sesión aleatorio de 32 bytes (64 hex) guardado en
  `Sesiones` con `expiraAt` (`SESSION_HOURS`, 8 h por defecto, máximo 168). El
  login y el formulario público de contacto tienen rate limit por IP.
- **Seed**: `src/scripts/seed.ts` crea el administrador desde variables de
  entorno y 5 estudiantes con 15 notas usando `findOrCreate` (idempotente). En
  producción exige `ADMIN_USER` y `ADMIN_PASSWORD`; `--force` es la única vía
  destructiva y debe pedirse explícitamente.

## Modelo de datos

```mermaid
erDiagram
  ESTUDIANTES ||--o{ NOTAS : tiene
  USUARIOS ||--o{ SESIONES : abre
  ESTUDIANTES {
    int id PK
    string nombre
    string apellido
    string numeroIdentificacion UK
    int anio
    int trimestre
    string correo
  }
  NOTAS {
    int id PK
    int estudianteId FK
    string materia
    decimal calificacion
  }
  USUARIOS {
    int id PK
    string nombre
    string usuario UK
    string passwordHash
    string salt
  }
  SESIONES {
    int id PK
    int usuarioId FK
    string token UK
    date expiraAt
  }
  CONTACTOS {
    int id PK
    string nombre
    string correo
    string asunto
    text mensaje
  }
```

`Nota.estudianteId` tiene clave foránea con `ON DELETE CASCADE`: al eliminar un
estudiante se eliminan sus notas. `Sesiones.usuarioId` también usa cascada. Los
detalles de campos y restricciones están en [api.md](api.md) y en los modelos
de `backend/src/models/`.

## Flujo de una petición autenticada

1. El usuario inicia sesión en `/login`; `POST /api/auth/login` valida con Zod
   y devuelve `{ token, usuario }`.
2. El frontend guarda el token y lo envía como `Authorization: Bearer <token>`.
3. Express aplica Helmet, CORS, límite JSON y logger; `authMiddleware` busca la
   sesión por token, comprueba `expiraAt` y adjunta `req.usuario`/`req.sesion`.
4. El controlador valida la entrada con Zod, consulta o modifica Sequelize y
   responde JSON. Los errores se normalizan en `errorHandler` con mensajes en
   español.
5. Si la sesión expira o es revocada, la API responde `401`; el interceptor del
   frontend limpia `localStorage` y redirige al login.

## Despliegue

- **Local/Docker**: `docker-compose.yml` levanta `backend` (Node 22 no root,
  volumen `sqlite-data` montado en `/data`, `DATABASE_PATH=/data/database.sqlite`)
  y `frontend` (nginx unprivileged en el puerto 8080, proxy `/api` al backend).
- **Portafolio (D6)**: demo publicada con frontend estático en Vercel
  (`https://note-management-system-tawny.vercel.app`) y backend en Railway
  (`https://backend-production-43294e26.up.railway.app`) con volumen de 0.5 GB
  montado en `/data`, `CORS_ORIGIN` restringido al origen del frontend y seed
  explícito idempotente. Como Railway monta el volumen como root, el entrypoint
  ajusta permisos y baja privilegios a `node`. Render/Fly quedan como
  alternativas. El detalle operativo está en [despliegue.md](despliegue.md) y
  la verificación en [evidencia-despliegue.md](evidencia-despliegue.md).

## Decisiones relacionadas

- [ADR-0001: modelo `anio`/`trimestre`](adr/0001-modelo-anio-trimestre.md)
- [ADR-0002: autenticación por sesiones](adr/0002-autenticacion-sesiones.md)
- [ADR-0003: despliegue con SQLite y volumen persistente](adr/0003-despliegue-sqlite-volumen.md)
- [ADR-0004: TypeScript y pnpm workspaces](adr/0004-tooling-typescript-pnpm.md)
