# Sistema de Gestión Académica — Consolidación y modernización para portafolio

## Objetivo

Convertir `note-management-system` en el proyecto principal y completo del portafolio,
tomando lo mejor de `proyecto-web` (autenticación, contactos, reportes, tema,
accesibilidad, licencia y documentación) sin perder el stack moderno React + Vite ni
los entregables académicos existentes.

- **Base principal:** `note-management-system` (React 19 + Vite 8 + React Router 7 +
  Chart.js + Axios; Express 5 + Sequelize 6 + SQLite).
- **Donante:** `proyecto-web` (referencia de features, estilos, auth y docs; no se
  modifica salvo que se decida archivar/limpiar al final).
- **Idioma:** UI, README, documentación pública y entregables en español; código,
  configuración, identificadores nuevos y commits en inglés.
- **Forma de trabajo:** ODD con este archivo como fuente de verdad, GitHub Flow
  (rama feature → `develop` → PR final a `main`), Conventional Commits sin atribución
  de IA, verificación real por fase y aprobación explícita antes de implementar.
- **Objetivo de portafolio:** demo pública funcionando, README de nivel profesional
  con capturas, arquitectura, API, tests, CI, accesibilidad y despliegue reproducible.

## Estado actual resumido

### `note-management-system` (base)

- Frontend con 5 rutas: landing, dashboard, estudiantes, notas y reportes; gráficos
  con Chart.js; build Vite con React Compiler; ESLint configurado.
- Backend con estudiantes, notas y reportes; Sequelize + SQLite; sin autenticación,
  contactos, validación ni seed.
- Problemas detectados: `initDatabase()` no se espera y borra `Estudiantes_backup` en
  cada arranque; `database.js` hardcodea la ruta SQLite; `update(req.body)` permite
  mass assignment; errores filtran `error.message`/SQL; CORS abierto; sin 404/error
  handler; `index.html` tiene `lang="en"`, título genérico y favicon inexistente;
  Gráfico de reportes arma etiquetas con `e.apellido` cuando el backend solo devuelve
  `nombre` → labels `"Nombre Apellido undefined"`; formularios sin labels ni
  accesibilidad; imports sin usar y warnings de hooks que probablemente rompen lint.
- Modelo `Estudiante` con `grado` libre; falta migrar a `anio`/`trimestre` como en
  `proyecto-web`.
- Sin tests, CI, Docker, deploy, formatter ni scripts raíz; hay dos lockfiles
  (`package-lock.json` y `pnpm-lock.yaml` sin trackear); árbol sucio con 3 docs
  borrados (`development-steps.md`, `problem.md`, `project-guide.md`) y
  `frontend/src/style/Navbar.css` modificado.
- README desactualizado (dice Node 16+, Vite 8 requiere Node 20.19+/22.12+).

### `proyecto-web` (donante)

- Aporta: login con scrypt + sesiones de 8 h, guardia de rutas, contactos, reportes
  con estadísticas, CSV e impresión/PDF, tema claro/oscuro persistente, menú móvil,
  `prefers-reduced-motion`, tokens de diseño, seed, licencia Apache-2.0 y entregables
  académicos.
- No copiar tal cual: `express.static` sobre la raíz completa, `API_URL` hardcodeada,
  open redirect `?redir=`, escape insuficiente en atributos HTML, credenciales
  `admin/admin123` siempre visibles y `sync({force:true})` destructivo.
- Entregables y capturas deben preservarse; el repo donante puede quedar como archivo
  académico o fuente de assets/docs según decisión D7.

## Decisiones técnicas propuestas (confirmar antes de Fase 1)

| # | Decisión | Recomendación | Alternativa |
|---|---|---|---|
| D1 | Lenguaje | Migrar frontend y backend a **TypeScript** para portafolio | Mantener JavaScript actual |
| D2 | Workspace y gestor | **pnpm workspaces** con un solo `pnpm-lock.yaml` raíz; eliminar `package-lock.json` | npm workspaces con `package-lock.json` |
| D3 | Modelo de estudiante | Adoptar **`anio` (1–5) + `trimestre` (1–3)** y recrear/seedear DB; migrar datos locales existentes si se conservan | Mantener `grado` texto libre |
| D4 | Autenticación | Portar **sesiones server-side** (`Usuario` + `Sesion`, scrypt, token Bearer, expiración) endurecidas con rate limit y limpieza | JWT stateless; o cookie httpOnly si se elige single-origin |
| D5 | Estilos | Mantener **CSS con design tokens** portado de `proyecto-web` (tema oscuro, print, responsive) | Migrar a Tailwind CSS |
| D6 | Deploy | **Vercel (frontend) + Render/Railway/Fly con volumen persistente SQLite (backend)** | Un solo Docker en VPS; o single-service Express sirviendo build + API |
| D7 | Entregables y assets | Portar licencia Apache-2.0, tokens, imágenes, seed y documentación técnica; dejar informes académicos del donante en su repo y enlazarlos | Copiar/adaptar todos los entregables al nuevo repo |
| D8 | Repo y licencia | Repo público en GitHub **`14BryanEspinoza/note-management-system`**, Apache-2.0, `develop` + `main` protegida | Solo local / otra licencia |

> Decisiones confirmadas por el usuario: D1, D3–D8 con la recomendación marcada;
> D2 con **pnpm workspaces**. Repo destino autorizado:
> `https://github.com/14BryanEspinoza/note-management-system`.
> El nombre de la URL pública y la estrategia de deploy pueden ajustarse al crear el
> hosting. Si se elige single-origin para cookies httpOnly, cambiar D6/D4.

## Fases propuestas

### Fase 0 — Preservación, decisiones y baseline

**Objetivo:** no perder trabajo actual y dejar una base reproducible antes de refactorizar.

- [x] **F0-1** Confirmar D1–D8 y registrar la decisión en este archivo.
      **Evidencia:** D2 = pnpm workspaces; D1, D3–D8 confirmadas por el usuario.
- [x] **F0-2** Revisar y preservar el working tree de `note-management-system`: decidir
      si los 3 docs borrados se restauran y archivan en `docs/legacy/` o se eliminan
      en un commit explícito; revisar el diff de `Navbar.css`.
      **Evidencia:** `development-steps.md`, `problem.md` y `project-guide.md` se
      restauraron desde `HEAD` (contenido preservado); el cambio local de `Navbar.css`
      se conservó en el commit baseline `35a627d`.
- [x] **F0-3** Resolver lockfiles según D2 (conservar uno solo, borrar/ignorar el otro).
      **Evidencia:** se eliminaron `backend/package-lock.json` y
      `frontend/package-lock.json`; se conservó `frontend/pnpm-lock.yaml` hasta crear el
      workspace raíz en Fase 1.
- [x] **F0-4** Crear `develop` desde `main` y una rama feature para la primera fase;
      no tocar `main` directamente.
      **Evidencia:** ramas `develop` y `chore/phase-0-baseline` creadas y subidas a
      `origin`.
- [x] **F0-5** Ejecutar baseline: instalar dependencias, `lint`, `build`, `start` y
      health check; registrar fallos actuales sin arreglarlos todavía.
      **Evidencia:** `pnpm lint` en frontend falla con 17 errores (imports sin usar,
      hooks/react-compiler); `pnpm build` pasa; backend arranca en puerto 5055 y
      `GET /api/health` responde 200 (con `X-Powered-By` y CORS abierto, a corregir).
- [x] **F0-6** Revisar si se conserva la base de datos local `backend/database.sqlite`
      o se reconstruye con seed según D3.
      **Evidencia:** la DB local está vacía (0 estudiantes, 0 notas) y está ignorada
      por git; se reconstruirá con el seed canónico en Fase 2.
- [x] **F0-7** Crear/actualizar `README` inicial del nuevo enfoque y decidir si se crea
      remoto GitHub ahora o en Fase 8.
      **Evidencia:** repo público creado en
      `https://github.com/14BryanEspinoza/note-management-system`, remoto `origin`,
      descripción, topics y protección básica de `main` configurados; README completo
      queda para Fase 8.

**Salida:** working tree reconciliado, decisiones registradas, baseline ejecutado y
repo remoto inicializado.

### Fase 1 — Tooling, arquitectura y calidad base

**Objetivo:** tener comandos y estándares uniformes antes de tocar funcionalidad.

- [x] **F1-1** Crear `package.json` raíz con workspaces según D2 y scripts:
      `dev`, `dev:frontend`, `dev:backend`, `build`, `start`, `seed`, `test`,
      `test:coverage`, `lint`, `format`, `format:check`, `typecheck` (si D1),
      `smoke` y `check`.
      **Evidencia:** `package.json` raíz con `pnpm -r`; `seed` y `smoke` son
      placeholders explícitos para F3-6 y F6-3; `pnpm-workspace.yaml` incluye
      `backend` y `frontend`.
- [x] **F1-2** Fijar Node LTS compatible con Vite 8 (`.nvmrc`, `engines` y README).
      **Evidencia:** `.nvmrc` = `22`; `engines.node >=20.19.0`, `pnpm >=12`;
      README actualizado.
- [x] **F1-3** Configurar ESLint flat config (frontend con hooks/react-refresh y
      `jsx-a11y`; backend con reglas Node), Prettier, `.editorconfig` y `.prettierignore`.
      **Evidencia:** ESLint/TS flat configs en `frontend/eslint.config.js` y
      `backend/eslint.config.mjs`; Prettier raíz; `.editorconfig`; `.prettierignore`.
- [x] **F1-4** Configurar TypeScript según D1 (tsconfig frontend/backend, scripts de
      typecheck y build).
      **Evidencia:** frontend y backend migrados a TS (`tsconfig` propios, `tsx` en dev,
      `tsc` en build); `typescript@5.9.3` por compatibilidad con `typescript-eslint`.
- [x] **F1-5** Configurar Vite: proxy `/api` al backend en desarrollo,
      `VITE_API_URL`, build con sourcemaps, assets y variables de entorno.
      **Evidencia:** `frontend/vite.config.ts` con proxy a `http://localhost:5000`,
      `VITE_API_URL` con fallback `/api` y sourcemaps.
- [x] **F1-6** Crear `.env.example` de frontend y backend sin secretos; documentar
      variables reales (PORT, `DATABASE_PATH`, `NODE_ENV`, CORS, sesión/admin).
      **Evidencia:** `backend/.env.example` y `frontend/.env.example`; las variables de
      auth/CORS/seed se completan en Fases 2–3.
- [x] **F1-7** Agregar configuración base de Vitest y workflow inicial de GitHub Actions
      con lint, format:check, typecheck y build.
      **Evidencia:** `backend/vitest.config.mts` y `frontend/vitest.config.ts`; job
      `validate` en `.github/workflows/ci.yml` (Node 22, pnpm frozen, lint, format,
      typecheck, build).
- [x] **F1-8** Corregir errores base de lint/imports/hooks y el bug de etiquetas del
      gráfico de reportes.
      **Evidencia:** eliminados imports sin usar (`React`, `Bar`, `Op`), corregidos
      hooks/effects y labels del gráfico (`e.nombre`); `index.html` con `lang="es"`,
      title/description y favicon mínima.
- [x] **Verificación Fase 1:** `pnpm install --frozen-lockfile`, `pnpm lint`,
      `pnpm format:check`, `pnpm typecheck`, `pnpm build` y `pnpm start` +
      `GET /api/health` (HTTP 200) pasan en `feat/phase-1-tooling`. La verificación
      independiente delegada no pudo completarse por límite del proveedor; se ejecutó
      verificación del orquestador y se corrigió un cambio accidental en `main.tsx`
      antes de mergear.

**Salida:** `lint`, `format:check`, `typecheck` y `build` pasan sin errores; scripts
raíz documentados y CI inicial creado.

### Fase 2 — Backend: arquitectura, modelo de datos y validación base

**Objetivo:** backend determinista, seguro y con el modelo canónico consolidado.

- [x] **F2-1** Separar `app.js` (Express configurable/testeable) y `server.js`
      (bootstrap/`listen`), esperar `initDatabase()` y fallar rápido si la DB no inicia.
      **Evidencia:** `backend/src/app.ts` exporta la app; `server.ts` espera la
      inicialización, registra logging, valida entorno y cierra con señales; fallos de
      DB/puerto inválido terminan con código 1.
- [x] **F2-2** Configurar entorno validado: `DATABASE_PATH` absoluto, `NODE_ENV`,
      `PORT`, `CORS_ORIGIN`, `SESSION_HOURS`, credenciales de seed admin; eliminar
      ruta hardcodeada y el `DROP TABLE Estudiantes_backup` de `initDatabase`.
      **Evidencia:** `backend/src/config/env.ts` valida/parsea variables;
      `database.ts` respeta `DATABASE_PATH`; `initDatabase.ts` ya no dropea backup;
      `.env.example` documenta las variables actuales (CORS/sesión/seed se usan en Fase 3).
- [x] **F2-3** Activar `PRAGMA foreign_keys = ON`, revisar constraints/índices y definir
      estrategia de sync/migración no destructiva.
      **Evidencia:** PRAGMA activo en arranque; `initDatabase` usa `sync()` no
      destructivo y detecta esquema legacy; script `migrate:grado` con rebuild
      transaccional y tabla `Estudiantes_grado_backup`.
- [x] **F2-4** Implementar modelo canónico: `Estudiante` con `anio` (1–5), `trimestre`
      (1–3), `numeroIdentificacion` único, `correo` opcional validado; `Nota` con FK y
      rangos; modelos nuevos `Usuario`, `Sesion`, `Contacto`.
      **Evidencia:** modelos actualizados en `backend/src/models/`; `Reportes` y
      frontend actualizados a `anio`/`trimestre`; `Usuario` con `nombre`, `usuario`,
      `passwordHash` y `salt` (sin rol en el donor).
- [x] **F2-5** Escribir migración/rebuild para el `grado` existente (parseo o valor por
      defecto) o documentar que la DB se reconstruye desde seed si no hay datos que
      preservar.
      **Evidencia:** `backend/src/scripts/migrateGrado.ts` + `pnpm migrate:grado`;
      probado con filas legacy (`3`→`3/1`, `5°`→`5/1`, `sin grado`→`1/1`), backup
      preservado, segunda ejecución idempotente; DB local vacía reconstruida.
- [x] **F2-6** Validación de entrada con Zod o equivalente: schemas para auth,
      estudiantes, notas, contactos y params `:id`; whitelisting de campos en create/update;
      validaciones de rango, email, longitudes y duplicados.
      **Evidencia:** Zod en `backend/src/validation/` para estudiantes, notas,
      contactos y `:id`; campos desconocidos rechazados (p. ej. `grado`/`id`),
      rangos/email/duplicados/FK mapeados a 4xx en español.
- [x] **F2-7** Middleware central de errores y 404 JSON para `/api`: sin stack/SQL en
      producción, códigos HTTP correctos, mensajes en español; `express.json({ limit })`;
      desactivar `x-powered-by`.
      **Evidencia:** `errorHandler.ts` central y 404 JSON; límite `100kb`; header
      `X-Powered-By` ausente verificado por curl.
- [x] **F2-8** Health check con verificación de DB, logging básico de requests y cierre
      ordenado `SIGINT`/`SIGTERM` con `sequelize.close()`.
      **Evidencia:** `GET /api/health` devuelve `{status:"ok",database:"ok"}` (503 si
      DB falla); request logger; cierre ordenado con `sequelize.close()` y exit 0.
- [x] **Verificación Fase 2:** `pnpm lint`, `pnpm format:check`, `pnpm typecheck`,
      `pnpm build` y smoke API con SQLite temporal pasan: health 200, create válido 201,
      rango inválido 400, duplicado 409, 404 JSON, sin `X-Powered-By`. La verificación
      independiente quedó pendiente por límite del proveedor; se verificó desde el
      orquestador.

**Salida:** API base con modelo canónico, validación, errores seguros y arranque
determinista; `GET /api/health` verifica la DB.

### Fase 3 — Backend: seguridad, auth, contactos y reportes

**Objetivo:** portar las funcionalidades de `proyecto-web` y cerrar brechas críticas.

- [x] **F3-1** Portar auth: `Usuario` con scrypt + `timingSafeEqual`, `Sesion` con token
      aleatorio y expiración de 8 h (`SESSION_HOURS`), `authMiddleware`,
      `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/sesion`.
      **Evidencia:** `authController.ts`, `authRoutes.ts`, `authMiddleware.ts`,
      `sessionService.ts`; login devuelve token de 64 hex y usuario seguro; logout y
      `GET /api/auth/sesion` funcionan; sesión expirada devuelve 401 y se elimina.
- [x] **F3-2** Endurecer auth: rate limiting en login, limpieza periódica de sesiones
      expiradas, credenciales admin solo desde entorno/seed, sin `admin123` en
      producción, mensajes de error que no filtren detalles.
      **Evidencia:** rate limit de login responde 429 en español; limpieza de
      sesiones expiradas; seed de producción falla si faltan `ADMIN_USER`/`ADMIN_PASSWORD`;
      fallback `admin/admin123` solo en desarrollo; `ADMIN_NAME` y aliases legacy
      `SEED_ADMIN_*` soportados.
- [x] **F3-3** Portar contactos: `POST /api/contactos` público con validación;
      `GET`/`DELETE` protegidos por auth; el modelo incluye cuerpo del mensaje.
      **Evidencia:** `contactosController.ts`/`contactosRoutes.ts`; POST público 201
      solo devuelve mensaje; GET/DELETE requieren token; GET devuelve `mensaje`;
      DELETE 200/404/400 según caso; rate limit opcional en POST público.
- [x] **F3-4** Proteger rutas de estudiantes, notas, reportes y administración de
      contactos con `authMiddleware`; mantener `/api/health` y login públicos.
      **Evidencia:** `/api/estudiantes`, `/api/notas` y `/api/reportes` montadas con
      auth; `/api/health` y `/api/auth/login` públicos; sin token responde 401 JSON.
- [x] **F3-5** Portar reportes: general, estadísticas y detalle por estudiante con
      contrato JSON estable para el frontend (incluyendo `anio`/`trimestre`).
      **Evidencia:** reportes verificados con token y campos `anio`/`trimestre`.
- [x] **F3-6** Portar y endurecer seed: determinista, idempotente, `--force` explícito,
      datos de ejemplo realistas y admin desde entorno; documentar `mostrar-datos` si
      se conserva.
      **Evidencia:** `backend/src/scripts/seed.ts` + script raíz `pnpm seed`; con
      `--force` crea admin + 5 estudiantes + 15 notas; segunda ejecución sin `--force`
      reporta `0 new` y no duplica; README documenta uso.
- [x] **F3-7** Seguridad HTTP: `helmet`/headers, CORS allowlist, límites de body y
      rate limit; revisar que no se sirvan archivos internos desde Express.
      **Evidencia:** Helmet activo (CSP y headers de seguridad), CORS allowlist por
      `CORS_ORIGIN` (allowed origin presente, disallowed ausente, preflight 204),
      `X-Powered-By` ausente, body limit heredado y rate limits activos.
- [x] **Verificación Fase 3:** `pnpm install --frozen-lockfile`, `lint`,
      `format:check`, `typecheck`, `build` y smoke completo con SQLite temporal pasan
      (health, 401 sin token, login/logout/sesión expirada, contactos, reportes,
      headers y graceful shutdown). Verificación independiente no disponible por límite
      del proveedor; ejecutada por el orquestador.

**Salida:** login/sesión, contactos, reportes y CRUD protegidos; seed reproducible; sin
exposición de DB, `.env`, hashes ni sesiones.

### Fase 4 — Frontend: arquitectura, auth y módulos académicos

**Objetivo:** pasar de la app base a una SPA completa y consistente contra la API segura.

- [x] **F4-1** Refactorizar `App.jsx`: layout, rutas, ruta 404, error boundary y lazy
      loading por página.
      **Evidencia:** `App.tsx` con `React.lazy`/Suspense, rutas públicas y protegidas,
      `ErrorBoundary.tsx` y `NotFound.tsx`.
- [x] **F4-2** Crear cliente HTTP (axios) con `VITE_API_URL`, timeout, interceptor de
      token Bearer, normalización de errores y logout automático en 401.
      **Evidencia:** `services/api.ts` con timeout, fallback `/api`, `ApiError`
      normalizado, Bearer desde `authStorage` y evento de expiración en 401.
- [x] **F4-3** Implementar `AuthContext`/`useAuth`, `ProtectedRoute` y página de login;
      manejo de sesión expirada, logout y redirección segura sin `?redir=` abierto.
      **Evidencia:** `AuthProvider.tsx` revalida sesión con `/api/auth/sesion`, timer de
      expiración y logout; `ProtectedRoute.tsx`; `Login.tsx` con labels/validación y
      pista demo solo en `import.meta.env.DEV`.
- [x] **F4-4** Portar/reexplicar páginas: Landing institucional, Dashboard, Estudiantes,
      Notas, Reportes y Contactos; agregar formulario público de contacto desde la
      landing o página dedicada.
      **Evidencia:** páginas actualizadas + `Contacto.tsx` pública y `Contactos.tsx`
      administrativa; CTAs en landing y navbar.
- [x] **F4-5** Estudiantes: tabla con búsqueda/filtro, formulario crear/editar con
      labels, validación por campo, estado de envío y confirmación de borrado; no
      enviar `id`/timestamps al `PUT`; mostrar errores de duplicado.
      **Evidencia:** `Estudiantes.tsx`, `EstudiantesForm.tsx` y `EstudiantesTable.tsx`
      con búsqueda, validación `anio`/`trimestre`, payload limpio y estados.
- [x] **F4-6** Notas: CRUD con filtro por estudiante/materia, validación 0–100 y estados
      de carga/error/vacío.
      **Evidencia:** `Notas.tsx`, `NotasForm.tsx`, `NotasTable.tsx` con filtros,
      selects de estudiante/materia y validación 0–100.
- [x] **F4-7** Reportes: arreglar labels del gráfico, tabla de desempeño, indicadores,
      exportación CSV con protección contra fórmulas, impresión/PDF con estilos print.
      **Evidencia:** `Reportes.tsx`, `ReportesChart.tsx`, `utils/reportesCsv.ts` con
      BOM, quoting y prefijo seguro para celdas `= + - @`; estilos print básicos.
- [x] **F4-8** Contactos: listado autenticado con cuerpo del mensaje, eliminación con
      confirmación y estados de carga/error/vacío.
      **Evidencia:** `Contactos.tsx` muestra `mensaje`, confirma borrado y refresca la
      lista.
- [x] **F4-9** Manejo consistente de estados: loading, empty, error, success y bloqueo
      de doble envío en todos los formularios.
      **Evidencia:** alertas con `role="alert"`/`aria-live` y botones deshabilitados
      durante peticiones; hooks/effects sin warnings de lint.
- [x] **Verificación Fase 4:** `pnpm install --frozen-lockfile`, `lint`,
      `format:check`, `typecheck`, `build` pasan; smoke con backend temporal + Vite
      dev/preview por proxy verificó login, CRUD, contactos, reportes y CSV. Interacción
      visual en navegador real queda para Playwright/axe en Fase 6–7.

**Salida:** flujos completos login → CRUD → reportes → contacto funcionando de punta a
punta; sin errores de consola ni imports sin usar.

### Fase 5 — Frontend: design system, accesibilidad y pulido portfolio

**Objetivo:** interfaz profesional, accesible y lista para capturas de portafolio.

- [x] **F5-1** Portar tokens de diseño de `proyecto-web` a CSS del frontend: colores,
      tipografía, espaciado, radios, sombras, botones, formularios, tablas y tarjetas.
      **Evidencia:** capa de tokens en `frontend/src/App.css` y hojas de componentes;
      estilos consistentes de botones, forms, tablas, cards, alerts, navbar y auth.
- [x] **F5-2** Implementar tema claro/oscuro persistente con preferencia del sistema,
      `data-theme` antes del paint (sin flash), `aria-pressed` y persistencia.
      **Evidencia:** script inline en `index.html` aplica `data-theme` antes del paint;
      `localStorage` (`note-management.theme`), fallback del sistema y toggle accesible
      en Navbar con `aria-pressed`; gráfico adaptado al tema.
- [x] **F5-3** Responsive real 320–1440 px: navbar con menú móvil accesible
      (`aria-expanded`, Escape, retorno de foco), grillas y tablas con overflow.
      **Evidencia:** `Navbar.tsx` con menú móvil accesible (Escape, retorno de foco,
      cierre al navegar) y wrappers de tabla con scroll; sin overflow horizontal.
- [x] **F5-4** Accesibilidad: skip link, `aria-current` en navegación, labels/ids,
      `aria-invalid`/`aria-describedby`, `role="alert"`/`aria-live`, captions y
      `scope="col"` en tablas, foco visible, contraste AA, `prefers-reduced-motion` y
      diálogos con foco gestionado.
      **Evidencia:** skip link + `<main id="main-content">`, `aria-current`, labels/ids
      y `aria-invalid`/`aria-describedby` en formularios, captions/`scope="col"`, foco
      visible, `prefers-reduced-motion` y `ConfirmDialog` reutilizable (reemplaza
      `window.confirm` en Estudiantes/Notas/Contactos). Auditoría axe real en Fase 7.
- [x] **F5-5** Corregir metadata: `lang="es"`, `<title>` por ruta, descripción,
      favicon/logo optimizado, Open Graph/Twitter, `robots.txt` y `sitemap`.
      **Evidencia:** `usePageMeta` por ruta, `lang="es"`, OG/Twitter, favicon SVG,
      `public/robots.txt` (bloquea rutas privadas); sitemap/canonical configurables con
      `VITE_SITE_URL` (sin URLs falsas si no se define; verificado con
      `https://example.test`).
- [x] **F5-6** Auto-hospedar fuentes/iconos o usar alternativas locales; optimizar
      `logo.png` y las imágenes de la landing con WebP/AVIF, dimensiones, lazy loading y
      `decoding="async"`.
      **Evidencia:** sin CDNs externos (grep limpio), iconos SVG inline (`Icon.tsx`),
      fuentes locales/sistema, imágenes JPG/PNG pequeñas (11–20 KB) con dimensiones,
      `loading="lazy"` y `decoding="async"`; no hay codificadores WebP/AVIF disponibles.
- [x] **F5-7** Pulir landing y dashboard para portafolio: jerarquía visual clara,
      secciones institucionales, CTAs, estados vacíos atractivos y capturas listas.
      **Evidencia:** `LandingPage` y `Dashboard` pulidos con secciones institucionales,
      CTAs y estados empty/loading/error consistentes.
- [x] **F5-8** Revisar impresión/PDF y exportación CSV en ambos temas y en móvil.
      **Evidencia:** estilos print adaptados a tema/móvil y paleta clara al imprimir;
      exportación CSV con guard de fórmulas intacta.
- [x] **Verificación Fase 5:** `pnpm install --frozen-lockfile`, `lint`,
      `format:check`, `typecheck` y `build` pasan; backend temporal + Vite
      dev/preview verificó index, assets, login por proxy, robots y metadatos; grep sin
      CDNs externos ni `window.confirm`; `git status` limpio. Interacción visual real y
      axe quedan para Fases 6–7.

**Salida:** UI consistente, accesible, responsive, con tema claro/oscuro y sin recursos
externos críticos.

### Fase 6 — Tests, cobertura y smoke E2E

**Objetivo:** demostrar funcionamiento y evitar regresiones antes de publicar.

- [x] **F6-1** Backend: Vitest + Supertest contra SQLite temporal vía `DATABASE_PATH`;
      cubrir login/logout/sesión expirada/token inválido/rate limit, CRUD estudiantes y
      notas, validación, duplicados, cascada, contactos públicos/protegidos, reportes y
      respuestas 401/404/validación.
      **Evidencia:** 14 archivos / 56 tests pasan (`backend/src/**/*.test.ts`),
      incluyendo auth/sesiones, rate limits, CRUD, validación, cascada, contactos,
      reportes, seed, health, 404 y error handler con SQLite temporal por archivo.
- [x] **F6-2** Frontend: Vitest + React Testing Library + mocks de API; cubrir auth
      context, interceptor 401, ProtectedRoute, validaciones de formularios, tablas,
      utilidades de reportes/CSV/etiquetas y tema.
      **Evidencia:** 22 archivos / 93 tests pasan con jsdom y mocks de API; cubren
      AuthProvider/ProtectedRoute, interceptor 401, formularios, tablas, CSV con guard
      de fórmulas, tema, diálogo, navbar y páginas clave.
- [x] **F6-3** E2E smoke con Playwright/Chromium: login → crear estudiante → crear nota →
      reportes → CSV → contacto → logout; menú móvil, teclado y captura de errores de
      consola.
      **Evidencia:** 4 tests E2E pasan (`pnpm smoke`) con backend/Frontend levantados
      por `webServer`, SQLite temporal sembrada y navegador Chromium: smoke completo,
      menú móvil con teclado/Escape, tema oscuro y axe; sin errores de consola.
- [x] **F6-4** Definir y exigir umbrales de cobertura (referencia 85–90 % líneas/ramas/
      funciones según alcance real) y publicar reporte/artefacto en CI.
      **Evidencia:** umbrales v8 exigidos (85% statements/functions/lines, 80% branches):
      backend 96.62% statements / 85.13% branches / 97.36% functions / 97.3% lines;
      frontend 93.86% statements / 88.79% branches / 96.22% functions / 97.08% lines.
      CI `validate` ejecuta `pnpm test:coverage` y publica artefactos de ambos paquetes;
      job `e2e` instala Chromium y ejecuta `pnpm smoke` publicando reporte.
- [x] **F6-5** Añadir `axe-core` en los estados clave (login, listados, formularios,
      errores, modales, tema oscuro) como parte del smoke o de Fase 7.
      **Evidencia:** `@axe-core/playwright` en `accessibility.spec.ts` y
      `navigation.spec.ts` audita landing, login, error de login, dashboard, listados,
      formularios, errores de validación, diálogo, tema oscuro y menú móvil; sin
      violaciones tras corregir label del brand, solapamiento del nav a 1321–1600 px y
      redirección de logout.
- [x] **Verificación Fase 6:** `pnpm install --frozen-lockfile`, `pnpm format:check`,
      `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm test:coverage` y `pnpm smoke`
      pasan; revisión de CI con jobs `validate` + `e2e`. La verificación independiente
      delegada se cortó por límite del proveedor; el orquestador completó y corrigió los
      tests, la accesibilidad y el guardado de evidencia.

**Salida:** suite reproducible local y en CI, cobertura reportada y smoke E2E verde.

### Fase 7 — Accesibilidad, rendimiento y SEO (auditoría real)

**Objetivo:** auditar con herramientas y cumplir presupuestos medibles.

- [x] **F7-1** Ejecutar `axe-core` en páginas/estados clave y corregir hallazgos de
      teclado, nombres accesibles, contraste, landmarks y foco.
      **Evidencia:** 0 violaciones axe (WCAG 2.0/2.1/2.2 A/AA) en públicas, privadas,
      formularios, errores, diálogo, 404, menú móvil y ambos temas; corregidos rol
      duplicado del canvas del gráfico, jerarquía de encabezados del Dashboard y
      overflow de tabla en Reportes.
- [x] **F7-2** Configurar Lighthouse CI con presupuestos para landing, login, dashboard,
      estudiantes, notas y reportes (accesibilidad, SEO, best practices, CLS, peso).
      **Evidencia:** `frontend/lighthouserc.cjs` + `pnpm audit:lighthouse`; 6/6 rutas
      pasan aserciones (Performance 98–100, Accesibilidad 100, Best Practices 100,
      CLS 0, SEO 100 en landing; 66 intencional por `noindex` en login/privadas con
      resto de audits SEO al 100%). Presupuestos de peso y CLS cumplidos.
- [x] **F7-3** Analizar bundle, aplicar code splitting/lazy de rutas y dependencias,
      optimizar fuentes/imágenes y cache; verificar que no queden requests a Google
      Fonts/cdnjs.
      **Evidencia:** `pnpm build && pnpm audit:bundle` (también en CI `validate`):
      JS inicial 109.4 kB gzip (presupuesto 130), CSS inicial 4.3 kB, mayor chunk lazy
      63.8 kB, JS total 195.8 kB, imágenes 43.3 kB, 0 referencias a Google Fonts/CDNs;
      `ReportesChart`/Chart.js queda en chunk lazy separado.
- [x] **F7-4** Probar responsive y overflow en 320/375/768/1024/1440 px en ambos temas
      y revisar impresión.
      **Evidencia:** `frontend/e2e/responsive.spec.ts` sin overflow horizontal en
      320/375/768/1024/1440 px en claro/oscuro, menú móvil a 320 px y 1440 px, e
      impresión de Reportes (oculta nav/acciones, mantiene tabla y fondo blanco);
      suite E2E total 11/11 en verde.
- [x] **F7-5** Documentar resultados y excepciones justificadas si alguna auditoría no
      queda 100 % verde.
      **Evidencia:** `docs/auditoria-accesibilidad-rendimiento-seo.md` con métricas,
      presupuestos, comandos y excepciones (SEO `noindex`, Lighthouse CI en Actions
      diferido a Fase 8, medición local a repetir en producción).
- [x] **Verificación Fase 7:** `pnpm install --frozen-lockfile`, `format:check`,
      `lint`, `typecheck`, `build`, `audit:bundle`, `test:coverage` (backend 56 /
      frontend 93), `audit:lighthouse` (6/6 rutas) y `smoke` (11/11) pasan.

**Salida:** auditorías verdes o excepciones documentadas, presupuestos cumplidos y
evidencia adjunta.

### Fase 8 — Documentación, Docker, CI/CD, deploy y portafolio

**Objetivo:** proyecto reproducible desde cero y publicado para portafolio.

- [x] **F8-1** README completo en español: descripción, demo pública + credenciales
      demo seguras, features, stack real, capturas, arquitectura, requisitos, instalación,
      scripts, variables de entorno, API, modelo de datos, auth/seguridad, tests,
      accesibilidad, deploy y licencia/créditos.
      **Evidencia:** `README.md` reescrito con todas las secciones; demo pública marcada
      como pendiente (sin URL ni credenciales inventadas), credenciales demo locales y
      manejo de `ADMIN_*`, 8 capturas en `docs/capturas/`, enlaces internos verificados
      y aclaración sobre el proyecto donante.
- [x] **F8-2** Crear `docs/`: arquitectura, API (opcional OpenAPI), ADRs (modelo
      `anio`/`trimestre`, auth, deploy), capturas y guía de contribución/seguridad.
      **Evidencia:** `docs/arquitectura.md`, `docs/api.md`, `docs/seguridad.md`,
      `docs/contribuir.md`, `docs/despliegue.md`, `docs/README.md`, ADRs `0001`–`0004`
      y capturas demo generadas con `pnpm capture:screenshots` (script reproducible).
- [x] **F8-3** Dockerizar: `Dockerfile` multi-stage y `docker-compose.yml` con volumen
      persistente SQLite, variables de entorno, healthcheck, usuario no root y seed/init
      seguro; `.dockerignore`.
      **Evidencia:** `backend/Dockerfile` (node 22 trixie slim, usuario `node`, volumen
      `/data`), `frontend/Dockerfile` (nginx unprivileged con proxy `/api/`),
      `docker-compose.yml`, `backend/docker-entrypoint.sh`, `frontend/nginx.conf`,
      `.dockerignore` y `.env.example` raíz. Verificado con `docker compose build/up`:
      ambos servicios `healthy`, usuarios no root, headers de seguridad, CORS, fallback
      SPA, bloqueo de archivos internos, persistencia de datos tras reinicio y seed
      idempotente (`docker compose down -v` al finalizar).
- [x] **F8-4** GitHub Actions completo: install, lint, format:check, typecheck, tests +
      cobertura, build, smoke y artefactos; opcional Lighthouse CI.
      **Evidencia:** `.github/workflows/ci.yml` con jobs `validate` (install, lint,
      format:check, typecheck, build, bundle audit, coverage y artefactos) y `e2e`
      (Chromium + `pnpm smoke` + reporte), `permissions: contents: read`, `concurrency`,
      timeouts y retención de artefactos. Lighthouse CI queda documentado como comando
      local (`pnpm audit:lighthouse`) y opcional/diferido en Actions.
- [x] **F8-5** Crear repo GitHub (si no existe), subir `main`/`develop`, configurar
      descripción, topics, homepage y branch protection de `main` con checks requeridos.
      **Evidencia:** repo público `14BryanEspinoza/note-management-system` con
      descripción/topics, `main` y `develop` con protección (`enforce_admins`, sin force
      push/borrado, PR obligatorio, conversación resuelta) y checks requeridos `validate`
      + `e2e`. Homepage del repo actualizada con la URL pública en F8-6.
- [x] **F8-6** Deploy según D6: frontend en Vercel con `VITE_API_URL`; backend con
      volumen persistente y variables de entorno; seed de demo; verificar health, login,
      CRUD, contacto, persistencia tras reinicio, headers/CORS y bloqueo de archivos
      internos.
      **Evidencia:** demo publicada el 2026-12-27 con frontend en Vercel
      (`https://note-management-system-tawny.vercel.app`, Root Directory `frontend`,
      Node 22.x, `VITE_API_URL`/`VITE_SITE_URL` en Production y Preview) y backend en
      Railway (`https://backend-production-43294e26.up.railway.app`, servicio `backend`,
      volumen de 0.5 GB en `/data`, `SEED_ON_START=true` idempotente, CORS restringido
      al origen de Vercel). Railway rechaza `VOLUME` en el Dockerfile y monta `/data`
      como root, así que el entrypoint hace `chown` y baja a `node` con `setpriv`
      (`backend/Dockerfile`, `backend/docker-entrypoint.sh`; commit `2a06a6c`).
      Verificación de producción en `docs/evidencia-despliegue.md`: 56/56 checks de API
      (health, 401 sin token, login+CORS, 5 estudiantes/15 notas, contacto CRUD,
      estudiante/nota/reporte, bloqueo de archivos internos, SPA), persistencia de
      estudiante/nota/sesión tras `railway service restart`, logout invalida sesión y
      cabeceras de seguridad presentes sin `X-Powered-By`. Homepage del repo actualizada
      con la URL pública. Docker Compose local revalidado tras el cambio de entrypoint.
- [x] **F8-7** Ejecutar smoke contra la URL publicada y guardar evidencia/capturas.
      **Evidencia:** `pnpm smoke:production` (`frontend/scripts/smoke-production.mjs`,
      Playwright + axe-core) contra la URL publicada: 11/11 checks, 0 violaciones axe,
      0 errores de consola y 0 requests externos; capturas de producción en
      `docs/capturas/produccion/` (landing, dashboard, estudiantes, reportes,
      dashboard-móvil). Lighthouse de producción con `lhci autorun`: 6/6 rutas cumplen
      aserciones (Performance 94–99, Accesibilidad 100, Best Practices 100, CLS 0).
      Evidencia completa en `docs/evidencia-despliegue.md`; README y `docs/` actualizados
      con URL, credenciales demo y resultados reales.
- [ ] **F8-8** Integrar el proyecto en el portafolio: link al repo y demo, caso de
      estudio breve, capturas y stack; si el repo de portafolio está disponible, agregar
      la ficha o actualizar el proyecto existente.
      **Estado:** diferido por el usuario; requiere acceso al repo de portafolio y su
      URL pública verificada. No se tocó `proyecto-web` ni se inventaron enlaces.
- [x] **F8-9** Actualizar README/entregables del donante solo si D7 lo requiere; no
      dejar referencias confusas al proyecto viejo.
      **Evidencia:** README y docs distinguen este repo como app activa y aclaran que
      los entregables académicos quedan fuera del monorepo; no se modificó
      `proyecto-web` y no se inventó enlace público (sin remoto verificado).
- [x] **Verificación Fase 8:** `pnpm install --frozen-lockfile`, `format:check`, `lint`,
      `typecheck`, `build`, `audit:bundle`, `test:coverage` (backend 56 / frontend 93) y
      `smoke` (11/11) pasan; `capture:screenshots` regeneró las 8 capturas; Docker
      Compose build/up/health/persistencia verificado localmente. Sobre la demo publicada:
      56/56 checks de API, persistencia tras reinicio, `smoke:production` 11/11 y
      Lighthouse 6/6 (ver `docs/evidencia-despliegue.md`).

**Salida:** CI en verde, deploy verificado de punta a punta, documentación al día y
proyecto listo para mostrar.

### Fase 9 — Cierre, release y evidencia

**Objetivo:** cerrar con trazabilidad y dejar `main`/`develop` sincronizados.

- [x] **F9-1** Verificación integral final: format:check, lint, typecheck, tests +
      cobertura, build, smoke E2E, Lighthouse y smoke contra producción.
      **Evidencia:** CI de `main` (`dae66fb`, run `52141096467`) en verde con `validate`
      (install, lint, format:check, typecheck, build, bundle, coverage) y `e2e`
      (Playwright/axe, 11/11); sobre la demo publicada: 56/56 checks de API,
      `smoke:production` 11/11, Lighthouse 6/6 (Performance 97–99, Accesibilidad 100,
      Best Practices 100, CLS 0) y capturas de producción regeneradas tras el deploy
      final. Detalle en `docs/evidencia-despliegue.md`.
- [x] **F9-2** Limpiar ramas temporales y archivos de depuración.
      **Evidencia:** rama `chore/railway-vercel-deploy` y `chore/final-evidence`
      eliminadas tras merge; sin archivos temporales versionados (`.vercel`,
      `.lighthouseci`, `.env*` ignorados); datos de prueba de producción eliminados
      (5 estudiantes / 15 notas demo restaurados).
- [x] **F9-3** PR final `develop → main` con resumen de cambios y evidencia.
      **Evidencia:** PR #1 `develop → main` con resumen, evidencia de producción y
      checks `validate`/`e2e`/Vercel en verde; merge commit `dae66fb`. PR #2
      `chore/final-evidence → main` solo actualiza evidencia de cierre y documentación.
- [x] **F9-4** Tag firmado (por confirmar `v2.0.0`, dado que el base ya tiene commit
      v1.0.0) y GitHub Release opcional con notas/capturas.
      **Evidencia:** tag SSH firmado `v2.0.0` sobre `main` y GitHub Release
      `https://github.com/14BryanEspinoza/note-management-system/releases/tag/v2.0.0`
      con notas de cambios, demo y evidencia.
- [x] **F9-5** Actualizar este archivo con resultados reales, riesgos residuales y
      próximos pasos; sincronizar espejo en Engram.
      **Evidencia:** esta sección y «Resultados de cierre»; espejo de Engram
      `odd/note-management-system-portfolio/tasks` actualizado tras el merge final.
- [x] **F9-6** Reporte final al usuario con estado de cada fase y links de demo/repo.
      **Evidencia:** reporte final entregado al usuario con estado de fases 0–9, demo,
      API, repo, tag/release y pendientes (F8-8 y próximos pasos).

**Salida:** main/develop sincronizados, tag/release publicado y proyecto listo para
presentar.

### Resultados de cierre (2026-12-27)

- **Demo:** https://note-management-system-tawny.vercel.app (Vercel, deploy de `main`).
- **API:** https://backend-production-43294e26.up.railway.app (Railway, volumen
  persistente en `/data`; deploy `046bb35e-2c64-4db6-aae9-4f6a6047998d`).
- **Repo/Release:** https://github.com/14BryanEspinoza/note-management-system · tag
  `v2.0.0`.
- **Fases:** 0–7 y 9 completas; Fase 8 completa salvo **F8-8** (integración en el
  portafolio, diferida por el usuario). Fase 10 no iniciada por requerir aprobación.
- **Ramas:** `main` y `develop` sincronizadas en el merge final; ramas temporales
  eliminadas.
- **Riesgos residuales:** (1) Railway no dispara autodeploys en push hasta instalar la
  GitHub App de Railway en el repo; el deploy se hace con `railway up --service backend
  --ci`. (2) El plan Free de Railway puede dormir el servicio (cold start) y el volumen
  es de 0.5 GB. (3) Las credenciales demo son públicas por diseño y los datos se pueden
  modificar; no usar datos reales. (4) `proyecto-web` sigue sin remoto público
  verificado; no se enlazó ni se tocó. (5) RDD en OpenCode sigue `unassessable`; no se
  fabricó aprobación ni se desactivó RDD.
- **Próximos pasos:** F8-8 cuando el usuario dé acceso al repo del portafolio y su URL
  pública; opcionalmente instalar la GitHub App de Railway para autodeploys; Fase 10
  solo con selección explícita.

### Fase 10 — Opcional (solo con selección explícita posterior)

- Roles/permisos y multi-usuario real; auditoría de cambios; paginación/filtros
  server-side avanzados; importación CSV; respaldo/restauración de SQLite; PWA/offline;
  i18n; pruebas de carga; integración con dashboard de portafolio. No se implementa nada
  sin aprobación explícita.

## Riesgos y restricciones

- **Migración de datos:** `grado` → `anio`/`trimestre` es lossy y SQLite requiere
  rebuild de tabla; definir si se preservan datos locales o se recrea con seed.
- **Auth retrofit:** agregar autenticación cambia todas las llamadas del frontend;
  requiere interceptor, CORS/proxy y manejo de sesión expirada desde Fase 3–4.
- **Deploy SQLite:** requiere volumen persistente; no sirve un serverless efímero sin
  base externa. Verificar persistencia tras reinicio.
- **Seguridad del donante:** no copiar `express.static` de la raíz, `?redir=`, escapes
  inseguros, `admin123` ni `sync({force:true})` sin endurecer.
- **Entorno:** Vite 8/Node 20.19+; resolver lockfile dual y warnings de React Compiler/
  hooks antes de CI.
- **Árbol sucio:** preservar docs borrados, `Navbar.css`, `pnpm-lock.yaml` y datos
  locales antes de reescribir.
- **Entregables académicos:** si cambia stack/URL, los informes de `proyecto-web` pueden
  quedar desactualizados; decidir archivo vs actualización (D7).
- **Alcance:** proyecto grande (full-stack + tests + CI + deploy + documentación);
  ejecutar por fases, con ramas/PRs pequeños si crece demasiado (`chained-pr` si aplica).

**Previsión de esfuerzo:** 9 fases de implementación (0–9) + opcional; estimado amplio
de ~1 800–3 000 líneas añadidas/modificadas, sujeto a D1–D8 (especialmente TypeScript,
Tailwind y alcance de deploy).
