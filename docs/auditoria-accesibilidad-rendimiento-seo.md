# Auditoría de accesibilidad, rendimiento y SEO

Fecha de ejecución: 2026-12-26. Entorno local: Linux, Node.js 26.15.1, pnpm
12.30.1 y Chromium 1260 de Playwright. La auditoría se ejecutó sobre el build de
producción del frontend (`VITE_API_URL=/api`) servido por `vite preview` contra un
backend Express con una SQLite temporal sembrada.

Índice general de la documentación: [`docs/README.md`](README.md). Arquitectura:
[`arquitectura.md`](arquitectura.md). Despliegue:
[`despliegue.md`](despliegue.md).

## Resumen ejecutivo

- `axe-core` (WCAG 2.0/2.1/2.2 A y AA): **0 violaciones** en páginas públicas,
  privadas, formularios, errores de validación, diálogo, 404, menú móvil y temas
  claro/oscuro.
- Lighthouse CI: **6/6 rutas cumplen todas las aserciones** de accesibilidad,
  best practices, CLS, SEO público y peso.
- Bundle: presupuestos cumplidos y **0 referencias a Google Fonts o CDNs** en
  `frontend/dist`.
- Responsive: **sin overflow horizontal** en 320, 375, 768, 1024 y 1440 px en
  ambos temas; impresión de reportes verificada.
- Suite E2E completa: **11/11 pruebas en verde** (`pnpm smoke`).

| Ruta           | Performance | Accesibilidad | Best practices | SEO |  FCP |  LCP |    TBT | CLS | Peso total |
| -------------- | ----------: | ------------: | -------------: | --: | ---: | ---: | -----: | --: | ---------: |
| `/`            |         100 |           100 |            100 | 100 | 0.8s | 0.8s |  80 ms |   0 |   167.2 kB |
| `/login`       |          99 |           100 |            100 |  66 | 0.8s | 2.1s |  80 ms |   0 |   133.1 kB |
| `/dashboard`   |          99 |           100 |            100 |  66 | 0.8s | 2.0s | 100 ms |   0 |   135.0 kB |
| `/estudiantes` |          99 |           100 |            100 |  66 | 0.8s | 2.1s |  70 ms |   0 |   142.9 kB |
| `/notas`       |          98 |           100 |            100 |  66 | 0.8s | 2.2s | 140 ms |   0 |   149.5 kB |
| `/reportes`    |          98 |           100 |            100 |  66 | 0.8s | 2.0s | 110 ms |   0 |   203.2 kB |

El `66` de SEO en rutas privadas y login es intencional y está justificado en la
sección de excepciones. En todas las rutas el peso de fuentes es 0 bytes y el de
terceros es 0 bytes.

## F7-1 — Accesibilidad con axe-core

`@axe-core/playwright` audita con las etiquetas `wcag2a`, `wcag2aa`, `wcag21a`,
`wcag21aa` y `wcag22aa` en `frontend/e2e/accessibility.spec.ts` y
`frontend/e2e/navigation.spec.ts`:

- Landing, login, error de validación del login, Contacto, errores de validación de
  Contacto, 404 y tema claro/oscuro.
- Dashboard, Estudiantes (listado y formulario), errores de validación, diálogo de
  confirmación, Notas, Reportes (incluido el gráfico ya renderizado) y Contactos.
- Tema oscuro en Dashboard, Estudiantes, Notas, Reportes y Contactos.
- Menú móvil a 375 px: apertura por teclado, foco en el primer enlace, `Escape`,
  navegación, cambio de tema y auditoría axe con el menú abierto.

Resultado: 0 violaciones. Correcciones aplicadas durante la auditoría:

- **Gráfico de Reportes:** `react-chartjs-2` aplicaba `role="img"` al `<canvas>`
  dentro de un contenedor que ya tenía `role="img"` y nombre accesible, provocando
  `role-img-alt`. El canvas ahora es `role="presentation"` con
  `aria-hidden="true"` y el nombre accesible queda en el contenedor. También se
  registró el plugin `Filler` de Chart.js para eliminar la advertencia de consola.
- **Jerarquía de encabezados en Dashboard:** Lighthouse detectó `heading-order`
  (`h1` seguido de `h3` en las tarjetas). Se añadió un `h2` visualmente oculto
  («Estadísticas generales») que titula la sección y mantiene el orden
  `h1 → h2 → h3`.
- **Estabilidad visual (CLS):** Dashboard muestra las tarjetas con valores
  provisionales `—` y un estado `role="status"` solo para lectores de pantalla;
  Estudiantes coloca el formulario antes del listado asíncrono, igual que Notas;
  Notas reserva el espacio de la advertencia «Primero debe registrar al menos un
  estudiante» cuando ya hay estudiantes. Con esto el CLS quedó en 0 en todas las
  rutas.
- **Overflow de tablas en Reportes:** la página importaba `Reportes.css` pero no
  `Table.css`, por lo que la tabla desbordaba 402 px a 320 px. Se añadió el import
  correspondiente.

## F7-2 — Lighthouse CI

Configuración: `frontend/lighthouserc.cjs`, con:

- URLs auditadas: `/`, `/login`, `/dashboard`, `/estudiantes`, `/notas` y
  `/reportes`.
- Autenticación: `frontend/scripts/lighthouse-auth.cjs` inicia sesión con el admin
  de la base temporal, escribe `note-management.auth.token` y
  `note-management.auth.user` en `localStorage` para rutas privadas y limpia la
  sesión en rutas públicas. `disableStorageReset: true` evita que Lighthouse borre
  esas claves. El script usa `robots.txt` como documento same-origin y limpia la
  caché del navegador antes de medir.
- Runner reproducible: `frontend/scripts/run-lighthouse.mjs` (expuesto como
  `pnpm audit:lighthouse`). Compila el frontend con `VITE_API_URL=/api`, siembra
  una SQLite temporal, inicia backend en el puerto 5055 y `vite preview` en el
  4173 con proxy `/api`, ejecuta `lhci autorun` y limpia procesos y base temporal.
  Los reportes se escriben en `frontend/.lighthouseci/` (ignorado por Git). Usa el
  Chromium de Playwright (`CHROME_PATH` permite sobrescribirlo).
- Presupuestos (`assertMatrix`):
  - accesibilidad ≥ 0.95 y best practices ≥ 0.95 en todas las rutas;
  - CLS ≤ 0.05 en todas las rutas;
  - peso total ≤ 550 000 B, JS ≤ 350 000 B, CSS ≤ 40 000 B e imágenes ≤ 80 000 B
    por ruta;
  - SEO ≥ 0.95 e `is-crawlable` = 1 solo en `/`; en el resto se exigen
    `document-title`, `meta-description`, `http-status-code`, `link-text`,
    `crawlable-anchors`, `robots-txt`, `image-alt` y `hreflang` al 100 %.

Resultado: **“All results processed!”**, 6/6 URLs sin fallos de aserciones. Los
valores de referencia de la tabla superior provienen de la última ejecución local.
Lighthouse móvil por defecto varía ±1–2 puntos entre corridas; por eso los
umbrales de aserción son algo más estrictos que los valores observados pero no
exigen un 100 literal de performance.

## F7-3 — Bundle, fuentes, imágenes y cache

`pnpm build && pnpm audit:bundle` analiza `frontend/dist` y exige:

| Concepto                        | Medido   | Presupuesto | Estado |
| ------------------------------- | -------- | ----------: | ------ |
| JS inicial (gzip)               | 109.4 kB |    130.0 kB | PASS   |
| CSS inicial (gzip)              | 4.3 kB   |      8.0 kB | PASS   |
| Mayor chunk JS lazy (gzip)      | 63.8 kB  |     80.0 kB | PASS   |
| JS total de todas las rutas     | 195.7 kB |    230.0 kB | PASS   |
| Imágenes totales                | 43.3 kB  |     60.0 kB | PASS   |
| Referencias a CDNs/Google Fonts | 0        |           0 | PASS   |

- **Code splitting:** las rutas ya se cargan con `React.lazy`/`Suspense` en
  `App.tsx`; se verificó que cada ruta genere su chunk. Además, `ReportesChart`
  (Chart.js + react-chartjs-2) pasó a cargarse de forma diferida dentro de
  `Reportes.tsx`: el chunk de la página bajó a 7.2 kB crudos / 2.4 kB gzip y el
  gráfico queda en un chunk lazy separado (`ReportesChart`, 184.3 kB crudos /
  63.8 kB gzip) con estado de carga accesible. El JS inicial quedó en 337.8 kB
  crudos / 109.4 kB gzip.
- **Fuentes:** `tokens.css` usa pilas de fuentes del sistema; no hay
  `@font-face`, `<link>` a Google Fonts ni descargas de fuentes (0 B en
  Lighthouse). Verificado también por el chequeo de referencias externas en
  `dist`.
- **Imágenes:** los tres recursos locales (logo PNG, campus JPG y biblioteca JPG)
  suman 43.3 kB, tienen `width`/`height` explícitos para evitar CLS y las
  fotografías usan `loading="lazy"` y `decoding="async"`. No se requiere
  conversión a WebP/AVIF para cumplir el presupuesto actual.
- **Cache:** Vite genera nombres con hash de contenido para JS/CSS, aptos para
  cache inmutable de largo plazo en el hosting de producción (Fase 8). El
  `vite preview` local no define cabeceras de producción; la política de caché se
  configurará al desplegar. `frontend/.env` no afecta la auditoría: el runner
  sobreescribe `VITE_API_URL=/api`.

## F7-4 — Responsive, menú móvil e impresión

`frontend/e2e/responsive.spec.ts` prueba 320, 375, 768, 1024 y 1440 px en tema
claro y oscuro sobre landing, login, Contacto, 404, Dashboard, Estudiantes,
Notas, Reportes y Contactos. Para cada combinación:

- espera a que la vista esté lista y las fuentes/resize se estabilicen;
- exige `documentElement.scrollWidth <= clientWidth + 1`, señalando elementos
  ofensores fuera de contenedores con scroll propio si falla;
- registra requests y falla ante cualquier petición externa a `localhost`/
  `127.0.0.1`, y falla ante errores de consola o `pageerror`.

También cubre:

- **Menú móvil:** a 320 px se abre sin overflow, muestra los enlaces, `Escape` lo
  cierra y a 1440 px el botón queda oculto y la navegación de escritorio visible.
- **Impresión:** con tema oscuro activo y `emulateMedia({ media: "print" })` en
  `/reportes`, oculta `header.site-header`, los botones Exportar CSV e Imprimir /
  PDF, muestra `.report-print-header`, mantiene visible la tabla y fuerza fondo
  blanco (`rgb(255, 255, 255)`) y texto negro (`rgb(0, 0, 0)`).

Resultado: la especificación responsive pasó **12/12** al ejecutarse con
`--repeat-each=2` (dos corridas completas de 6 pruebas) y la suite E2E completa
pasó **11/11**.

## F7-5 — Excepciones justificadas y pendientes

1. **SEO 66/100 en `/login`, `/dashboard`, `/estudiantes`, `/notas` y
   `/reportes`:** estas rutas llevan `meta robots noindex` (y `robots.txt`
   desautoriza las privadas) para no indexar pantallas de administración ni
   formularios de acceso. Lighthouse baja la categoría SEO porque
   `is-crawlable` falla por diseño. La aserción exige el 100 % de los demás
   audits SEO en todas las URLs y reserva la categoría SEO ≥ 0.95 y
   `is-crawlable` para la landing pública, que obtiene 100.
2. **Lighthouse CI fuera de GitHub Actions:** queda documentado como comando local
   (`pnpm audit:lighthouse`) y se mantiene opcional/diferido en CI para no añadir un
   job de navegador con servidores y base temporal que pueda volverse inestable. El
   job `validate` sí ejecuta en cada corrida el chequeo determinista de presupuestos
   de bundle (`pnpm audit:bundle`), y `e2e` ejecuta axe-core, responsive e impresión
   vía `pnpm smoke`.
3. **Medición local y de producción:** los resultados iniciales de Lighthouse
   corresponden a Chromium local con emulación móvil por defecto y backend
   local. El 2026-12-27 se repitió contra la demo publicada (Vercel + Railway):
   6/6 rutas cumplen aserciones, Performance 94–99, Accesibilidad 100, Best
   Practices 100, CLS 0, SEO 100 en la landing y 61 (`noindex` intencional) en
   login/privadas, con 132–200 KiB por página. Detalle en
   [`evidencia-despliegue.md`](evidencia-despliegue.md).
4. **Reportes generados:** `frontend/.lighthouseci/`, `coverage/`,
   `test-results/` y `playwright-report/` no se versionan; se regeneran con los
   comandos de abajo.

## Comandos de verificación

```bash
pnpm install --frozen-lockfile
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm audit:bundle
pnpm test:coverage
pnpm audit:lighthouse
pnpm smoke
```

`pnpm audit:lighthouse` requiere Chromium de Playwright instalado
(`pnpm --filter frontend exec playwright install chromium`) y Node.js 22.19+.
