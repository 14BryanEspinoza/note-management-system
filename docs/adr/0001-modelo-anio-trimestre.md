# ADR-0001: modelo académico con `anio` y `trimestre`

- Estado: Aceptado
- Fecha: 2026-12

## Contexto

El proyecto donante (`proyecto-web`) guardaba la información académica con un
campo de texto libre `grado`. Para reportes, filtros y validación estricta se
necesitaba un dato normalizado que representara el nivel y el período lectivo
sin ambigüedades de escritura.

## Decisión

Reemplazar `grado` por dos enteros validados:

- `anio`: nivel académico entre 1 y 5.
- `trimestre`: período entre 1 y 3.

El cambio se aplica en el modelo `Estudiante`, los esquemas Zod (`strictObject`),
la interfaz (selectores), el seed, los reportes y las pruebas. Para bases
existentes se añadió un script explícito e idempotente
`backend/src/scripts/migrateGrado.ts`; `initDatabase()` detecta tablas con el
esquema antiguo y se niega a continuar pidiendo ejecutar la migración.

## Alternativas consideradas

1. **Mantener `grado` como texto**: simple, pero impide validar rangos y mostrar
   reportes consistentes.
2. **Tablas normalizadas de años/trimestres**: más purista, pero añade joins y
   complejidad sin beneficio para un catálogo fijo de 5 × 3 valores.
3. **Un solo campo `grado` numérico**: pierde el trimestre y obliga a combinar
   valores en la UI.

## Consecuencias

- Validación fuerte en API y base de datos (rangos 1–5 y 1–3).
- Datos existentes requieren migración explícita; no hay conversión automática
  de texto libre a números.
- Esquema más simple para reportes y formularios.
