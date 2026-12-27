# Seguridad

Este documento resume las medidas implementadas en la aplicación y la lista de
verificación para un despliegue público. Para el contrato de la API, consulta
[api.md](api.md).

## Autenticación y sesiones

- **Contraseñas:** se almacenan con `scrypt` (64 bytes) y un salt aleatorio de
  16 bytes por usuario (`Usuario.generateSalt()` / `hashPassword`). La
  verificación compara buffers con `crypto.timingSafeEqual`.
- **Tiempo de respuesta uniforme:** si el usuario no existe, el login ejecuta
  una verificación con salt/hash ficticios para no revelar si la cuenta existe.
- **Sesiones server-side:** `POST /api/auth/login` genera un token aleatorio de
  32 bytes (64 caracteres hex) y lo guarda en la tabla `Sesiones` con
  `expiraAt = ahora + SESSION_HOURS` (8 h por defecto, máximo 168 h). El token
  se envía como `Authorization: Bearer <token>`.
- **Expiración y limpieza:** `authMiddleware` rechaza y elimina sesiones
  vencidas; `server.ts` limpia sesiones expiradas al arrancar, el login limpia
  antes de crear una nueva y un intervalo horario (con `unref`) elimina las
  restantes.
- **Logout:** `POST /api/auth/logout` destruye la sesión en el servidor; el
  frontend limpia `localStorage` incluso si la petición falla.
- **Sin registro público:** el único usuario es el administrador creado por el
  seed desde variables de entorno; no hay rol ni auto-registro.
- **Credenciales de desarrollo:** el fallback `admin` / `admin123` solo existe
  fuera de producción. En `NODE_ENV=production`, el seed falla si faltan
  `ADMIN_USER` o `ADMIN_PASSWORD`. La pista de credenciales del login solo se
  renderiza con `import.meta.env.DEV`.

## Rate limiting

- `POST /api/auth/login`: 10 intentos fallidos por IP cada 15 minutos
  (`skipSuccessfulRequests: true`) con respuesta `429` en español.
- `POST /api/contactos`: 20 mensajes por IP cada 15 minutos.
- Se usa el store en memoria de `express-rate-limit`, adecuado para una sola
  instancia (el modelo SQLite también es de instancia única). Si se escala
  horizontalmente, habría que añadir un store compartido.
- `app.set("trust proxy", 1)` asume un único proxy inverso (nginx, Render,
  Railway o Fly) para obtener la IP real del cliente desde
  `X-Forwarded-For`. No expongas el backend directamente sin un proxy si usas
  este ajuste.

## Cabeceras, CORS y transporte

- `helmet()` aplica CSP, `X-Content-Type-Options: nosniff`,
  `X-Frame-Options`, `Referrer-Policy`, HSTS, `Cross-Origin-Opener-Policy`,
  `Cross-Origin-Resource-Policy`, etc.
- `X-Powered-By` está desactivado (`app.disable("x-powered-by")`).
- CORS usa una lista blanca desde `CORS_ORIGIN` (orígenes separados por comas).
  Las peticiones sin cabecera `Origin` se permiten; `*` se rechaza si
  `NODE_ENV=production`.
- El cuerpo JSON está limitado a `100kb`; los errores `413` se traducen a un
  mensaje genérico.
- Nginx (Docker) añade `X-Content-Type-Options`, `X-Frame-Options: DENY` y
  `Referrer-Policy`, y escucha en un puerto no privilegiado (8080) como usuario
  `nginx`. En Vercel las cabeceras están en `frontend/vercel.json`.
- En producción, sirve frontend y API por HTTPS (Vercel y Railway lo hacen por
  defecto). Configura `CORS_ORIGIN` con el origen HTTPS exacto del frontend.

## Validación y manejo de errores

- Todos los cuerpos y parámetros pasan por esquemas Zod `strictObject`: se
  rechazan campos desconocidos, tipos inválidos, longitudes excesivas, correos
  mal formados, rangos (`anio` 1–5, `trimestre` 1–3, calificación 0–100) e
  identificadores no numéricos.
- Los controladores hacen `create`/`update` solo con el resultado validado;
  nunca pasan `req.body` directo al modelo (sin mass assignment).
- `errorHandler` centraliza los errores: traduce errores de validación,
  unicidad (`409`) y clave foránea (`400`), y responde `Error interno del
servidor` (`500`) sin stack ni SQL. En desarrollo tampoco se envían trazas
  al cliente.
- `express.json` rechaza JSON inválido con `400`.
- `Contacto` público no devuelve el registro creado ni datos de otros mensajes;
  `GET`/`DELETE /api/contactos` requieren sesión.

## Base de datos y archivos

- SQLite se abre con `PRAGMA foreign_keys = ON`; `Nota.estudianteId` usa
  `ON DELETE CASCADE` y `Sesion.usuarioId` también.
- `initDatabase()` ejecuta `sync()` sin `force` ni `alter`: no borra datos al
  arrancar. El único borrado es `pnpm seed -- --force` o
  `SEED_ON_START=true` + `SEED_FORCE=true`, ambos explícitos.
- Express **no** sirve archivos estáticos ni la carpeta del proyecto: solo
  monta rutas `/api/*` y responde `404` JSON para el resto. La base SQLite,
  `.env` y los archivos internos no son accesibles por HTTP.
- En Docker, nginx sirve únicamente el contenido de `frontend/dist`; no hay
  listado de directorios ni acceso a `/data`. Las rutas desconocidas propias de
  la SPA caen al `index.html` (fallback de React Router); los dotfiles y las
  rutas internas (`/.env`, `*.sqlite`, `/backend/...`) se bloquean con `404`.
  El backend corre como usuario `node` (uid 1000) y el frontend como `nginx`
  (uid 101). En Vercel, un path inexistente también devuelve el `index.html`
  de la SPA, nunca un archivo del repositorio.
- Los archivos `.env`, `*.sqlite`, coberturas, reportes y `node_modules` están
  ignorados por Git y por `.dockerignore`.

## Frontend

- El token se guarda en `localStorage` (`note-management.auth.token`) y se
  envía como Bearer. Esto simplifica el despliegue cross-origin (Vercel +
  Railway) sin cookies; implica que la seguridad depende de evitar XSS en la
  SPA (React escapa el contenido por defecto y no se usa `dangerouslySetInnerHTML`
  ni recursos de terceros).
- Ante un `401` en cualquier endpoint distinto de login, el interceptor borra
  la sesión, emite `note-management:auth-expired` y redirige a `/login`.
- La redirección posterior al login solo acepta rutas protegidas conocidas
  (`/dashboard`, `/estudiantes`, `/notas`, `/reportes`, `/contactos`), evitando
  redirecciones abiertas mediante estado de navegación.
- No se cargan fuentes, scripts ni estilos desde CDNs externos; las imágenes
  son locales y las fuentes del sistema.
- La exportación CSV neutraliza celdas que empiezan con `=`, `+`, `-` o `@`
  para evitar inyección de fórmulas en hojas de cálculo.
- `frontend/vercel.json` define cabeceras de seguridad y caché; la CSP de la
  SPA no se fija en Vercel para no romper el script inline que evita el flash
  de tema (el backend sí envía CSP en `/api` vía Helmet).

## Variables sensibles

Nunca se versionan valores reales. Copia los `.env.example` y define en el
panel del proveedor:

| Variable                        | Sensible | Notas                                                   |
| ------------------------------- | -------- | ------------------------------------------------------- |
| `ADMIN_USER`, `ADMIN_PASSWORD`  | Sí       | Obligatorias para el seed en producción                 |
| `CORS_ORIGIN`                   | No       | Origen exacto del frontend; `*` prohibido en producción |
| `DATABASE_PATH`                 | No       | En contenedor: `/data/database.sqlite`                  |
| `SESSION_HOURS`                 | No       | 1–168; 8 por defecto                                    |
| `VITE_API_URL`, `VITE_SITE_URL` | No       | Build-time del frontend                                 |

No uses contraseñas de ejemplo ni placeholders (`change-me`) en producción.
Para una demo pública, configura una contraseña dedicada y rotable; no
reutilices credenciales personales.

## Lista de verificación para producción

- [ ] Secretos configurados solo en el panel del proveedor (no en Git).
- [ ] `NODE_ENV=production`, `CORS_ORIGIN` con el origen HTTPS exacto del
      frontend (sin `*`).
- [ ] Disco persistente montado en `/data` y `DATABASE_PATH=/data/database.sqlite`;
      verificar que los datos sobreviven a un reinicio.
- [ ] Seed ejecutado una sola vez de forma idempotente (`SEED_ON_START=true` o
      `node dist/scripts/seed.js`); `SEED_FORCE` debe permanecer en `false`.
- [ ] HTTPS activo en frontend y API; comprobar `/api/health`.
- [ ] `POST /api/auth/login`, CRUD y contacto funcionando; comprobar que
      `/api/estudiantes` sin token responde `401`.
- [ ] Cabeceras `Content-Security-Policy`, `X-Content-Type-Options`,
      `X-Frame-Options` y ausencia de `X-Powered-By` en la API.
- [ ] Rutas internas (`/.env`, `/database.sqlite`, `/backend/...`) no exponen
      archivos: nginx responde `404` y Vercel solo entrega el `index.html` de
      la SPA; ninguna respuesta contiene contenido interno o secretos.
- [ ] Backup del archivo SQLite (copia consistente con el servicio detenido o
      usando `sqlite3 .backup`) antes de cambios grandes.
- [ ] Rotar la contraseña del administrador si se compartió en una demo
      pública.

## Limitaciones conocidas

- Un solo administrador sin roles ni recuperación de contraseña.
- SQLite tiene un único escritor; es adecuado para demo y uso docente pequeño,
  no para alta concurrencia. Para escalar habría que migrar a PostgreSQL y
  ajustar el despliegue.
- El rate limit en memoria no se comparte entre instancias.
- El token en `localStorage` es vulnerable a XSS; la mitigación es mantener la
  superficie sin HTML no confiable y revisar dependencias.
- Los sourcemaps del build (`vite.config.ts`) se publican como parte de
  `dist`; no contienen secretos, solo código fuente del cliente.

## Reportar vulnerabilidades

Abre un aviso privado de seguridad en el repositorio de GitHub
(`Security → Report a vulnerability`) en lugar de crear un issue público con
detalles explotables. Incluye pasos de reproducción, impacto y versión/commit.
