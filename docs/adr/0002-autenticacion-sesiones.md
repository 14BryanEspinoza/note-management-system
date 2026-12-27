# ADR-0002: autenticación con sesiones server-side y Bearer token

- Estado: Aceptado
- Fecha: 2026-12

## Contexto

La aplicación tiene un único administrador y necesita proteger las rutas de
gestión (`/dashboard`, `/estudiantes`, `/notas`, `/reportes`, `/contactos`) y
la API. El frontend se despliega de forma estática (Vercel o nginx) y la API en
otro origen (Render/Railway/Fly o contenedor).

## Decisión

- Contraseñas con `scrypt` y salt aleatorio, comparadas con `timingSafeEqual`.
- Sesiones persistidas en la tabla `Sesiones` con token aleatorio de 32 bytes
  (64 hex), `usuarioId` y `expiraAt = ahora + SESSION_HOURS` (8 h por defecto,
  máximo 168 h).
- El cliente envía `Authorization: Bearer <token>`.
- `POST /api/auth/logout` elimina la sesión en el servidor; `GET
/api/auth/sesion` valida token y expiración al recargar la SPA.
- Un `401` en cualquier petición distinta del login limpia `localStorage` y
  redirige a `/login`.

## Alternativas consideradas

1. **JWT autocontenido**: no requiere tabla de sesiones, pero no permite revocar
   un token antes de su expiración sin una lista negra; exigiría gestionar una
   clave secreta adicional.
2. **Cookies `HttpOnly` con `SameSite`**: mejora la resistencia a XSS, pero
   complica CORS entre dominios distintos (Vercel + Render) al requerir
   `credentials: include`, `SameSite=None; Secure` y configuración de cookies en
   el proxy.
3. **Sesión en memoria**: se pierde al reiniciar el proceso y no sobrevive a
   despliegues.

## Consecuencias

- Revocación inmediata en logout y limpieza automática de sesiones vencidas.
- El token vive en `localStorage`, por lo que la seguridad depende de evitar
  XSS: no se usa HTML no confiable ni recursos externos.
- El rate limit en memoria y las sesiones en SQLite asumen una sola instancia;
  escalar horizontalmente requeriría un almacén compartido.
