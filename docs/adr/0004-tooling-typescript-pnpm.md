# ADR-0004: TypeScript estricto y pnpm workspaces

- Estado: Aceptado
- Fecha: 2026-12

## Contexto

El proyecto original tenía frontend y backend con configuraciones y gestores de
paquetes separados. Se buscaba una única instalación reproducible, chequeo de
tipos compartido y comandos uniformes para desarrollo, pruebas y CI.

## Decisión

- Un monorepo con **pnpm workspaces** (`pnpm-workspace.yaml`), un
  `pnpm-lock.yaml` en la raíz y `packageManager` fijado en `package.json`.
- **TypeScript estricto** en ambos paquetes (`strict`, sin `any` implícito),
  con `typecheck` en la raíz que ejecuta ambos filtros.
- **Configuración y código en inglés**, interfaz y documentación pública en
  español.
- **Herramientas**:
  - Vite 8 + React 19 + React Compiler (frontend); ESLint 9 y Vitest + React
    Testing Library.
  - Express 5 + Sequelize 6 + Zod + Vitest + Supertest (backend).
  - Playwright/Chromium para smoke, accesibilidad (`@axe-core/playwright`) y
    responsive; Lighthouse CI y `audit-bundle.mjs` para rendimiento y peso.
  - Prettier como único formateador (se ejecuta con `pnpm format`).
- **CI** con dos jobs obligatorios en `main`: `validate` (instalación con
  lockfile, format, lint, typecheck, build, audit de bundle y cobertura) y `e2e`
  (Playwright). Los chequeos de Docker y Lighthouse quedan opcionales.
- **Entorno Docker**: los paquetes se instalan con
  `pnpm install --frozen-lockfile --filter <pkg>...` y el backend se empaqueta
  con `pnpm deploy --prod`, evitando incluir dependencias de desarrollo o
  configuraciones de test en la imagen final.

## Alternativas consideradas

1. **npm/yarn workspaces**: válidos, pero pnpm ofrece instalaciones más
   eficientes por content-addressable store, filtros estrictos y `pnpm deploy`
   para imágenes mínimas.
2. **JavaScript sin tipos**: menor configuración inicial, pero menos seguridad
   en un modelo con validación y contratos de API.
3. **Turborepo/Nx**: añade caché y orquestación que no son necesarios para dos
   paquetes pequeños.

## Consecuencias

- Un solo `pnpm install --frozen-lockfile` prepara el workspace; CI verifica
  que el lockfile no cambie.
- Los comandos raíz delegan en filtros, evitando duplicar scripts.
- La versión de pnpm en Docker se fija explícitamente para que coincida con el
  lockfile.
