# Documentación

Índice de la documentación técnica y de producto del **Sistema de Gestión
Académica**. La interfaz, el README y esta documentación están en español; el
código, la configuración y los commits están en inglés.

- [Arquitectura](arquitectura.md) — capas del frontend y backend, modelo de
  datos, flujo de una petición y topología de despliegue.
- [API](api.md) — endpoints, autenticación, validación, códigos de error y
  ejemplos con `curl`.
- [Despliegue](despliegue.md) — Docker Compose local, Vercel para el frontend y
  Railway (u otra plataforma con volumen persistente) para la API.
- [Evidencia del despliegue](evidencia-despliegue.md) — URLs publicadas,
  comprobaciones API/navegador/Lighthouse y capturas de producción.
- [Seguridad](seguridad.md) — autenticación, sesiones, cabeceras, límites,
  variables sensibles y lista de verificación de producción.
- [Contribuir](contribuir.md) — entorno local, ramas, commits, pruebas y
  revisión.
- [ADR](adr/README.md) — decisiones de arquitectura registradas.
- [Auditoría de accesibilidad, rendimiento y SEO](auditoria-accesibilidad-rendimiento-seo.md)
  — resultados de `axe-core`, Lighthouse CI, presupuestos de bundle,
  responsive e impresión.

## Capturas

Todas las capturas se generan con datos demo ficticios sobre una base SQLite
temporal usando `pnpm capture:screenshots`. Las capturas de la demo publicada
están en [`capturas/produccion/`](capturas/produccion/) y se generan con
`pnpm smoke:production`:

| Vista                       | Captura                                            |
| --------------------------- | -------------------------------------------------- |
| Landing pública             | ![Landing](capturas/landing.jpg)                   |
| Inicio de sesión            | ![Login](capturas/login.jpg)                       |
| Dashboard                   | ![Dashboard](capturas/dashboard.jpg)               |
| Estudiantes                 | ![Estudiantes](capturas/estudiantes.jpg)           |
| Notas                       | ![Notas](capturas/notas.jpg)                       |
| Reportes y estadísticas     | ![Reportes](capturas/reportes.jpg)                 |
| Dashboard en tema oscuro    | ![Dashboard oscuro](capturas/dashboard-oscuro.jpg) |
| Dashboard en móvil (390 px) | ![Dashboard móvil](capturas/dashboard-movil.jpg)   |

## Entregables académicos del proyecto donante

La aplicación activa es este monorepo (`note-management-system`). Los informes,
PDF y capturas históricas del proyecto académico anterior se conservan sin
modificaciones en el repositorio donante `proyecto-web`, fuera de este monorepo
y sin URL pública verificada al cierre de esta fase; no se copian aquí ni se
presentan como la aplicación activa.
