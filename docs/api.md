# API REST

La API vive bajo `/api` en el backend Express. En desarrollo, Vite reenvía
`/api` a `http://localhost:5000`. En el contenedor Docker, nginx reenvía `/api/`
al servicio `backend`. En un despliegue separado usa la URL pública del backend
con el sufijo `/api` (por ejemplo `https://api.example.com/api`).

- Formato: JSON UTF-8 (`Content-Type: application/json`).
- Límite de cuerpo: `100kb`.
- Autenticación: `Authorization: Bearer <token>` en los endpoints marcados como
  **Sesión**. El token se obtiene con `POST /api/auth/login` y dura
  `SESSION_HOURS` horas (8 por defecto).
- CORS: solo se envían cabeceras `Access-Control-Allow-Origin` para los
  orígenes de `CORS_ORIGIN` (lista separada por comas). Las peticiones sin
  cabecera `Origin` (por ejemplo `curl`) se permiten.
- Cabeceras de seguridad: `helmet` añade CSP, `X-Content-Type-Options`,
  `X-Frame-Options`, HSTS, etc.; `X-Powered-By` está desactivado.

## Errores

Todos los errores usan un objeto JSON con `error` y, en errores de validación,
`details`:

```json
{
  "error": "El año debe estar entre 1 y 5",
  "details": [{ "path": "anio", "message": "El año debe estar entre 1 y 5" }]
}
```

| Código | Significado                                                             |
| ------ | ----------------------------------------------------------------------- |
| `400`  | Validación fallida, campos desconocidos, JSON inválido o FK inexistente |
| `401`  | Sin token, token inválido o sesión expirada                             |
| `404`  | Recurso o ruta inexistente (`{"error":"Ruta no encontrada"}`)           |
| `409`  | Conflicto de unicidad (p. ej. `numeroIdentificacion` duplicado)         |
| `413`  | Cuerpo mayor a `100kb`                                                  |
| `429`  | Rate limit excedido (login o envío de contacto)                         |
| `500`  | Error interno; nunca devuelve stack, SQL ni detalles de implementación  |

## Resumen de endpoints

| Método | Endpoint                       | Acceso  | Descripción                                 |
| ------ | ------------------------------ | ------- | ------------------------------------------- |
| GET    | `/api/health`                  | Público | Estado del servicio y de la base            |
| POST   | `/api/auth/login`              | Público | Iniciar sesión                              |
| POST   | `/api/auth/logout`             | Sesión  | Cerrar la sesión actual                     |
| GET    | `/api/auth/sesion`             | Sesión  | Usuario y expiración de la sesión           |
| POST   | `/api/contactos`               | Público | Enviar mensaje de contacto                  |
| GET    | `/api/contactos`               | Sesión  | Listar mensajes (más recientes primero)     |
| DELETE | `/api/contactos/:id`           | Sesión  | Eliminar mensaje                            |
| GET    | `/api/estudiantes`             | Sesión  | Listar estudiantes                          |
| GET    | `/api/estudiantes/:id`         | Sesión  | Obtener estudiante                          |
| POST   | `/api/estudiantes`             | Sesión  | Crear estudiante                            |
| PUT    | `/api/estudiantes/:id`         | Sesión  | Actualizar estudiante (parcial)             |
| DELETE | `/api/estudiantes/:id`         | Sesión  | Eliminar estudiante y sus notas             |
| GET    | `/api/notas`                   | Sesión  | Listar notas con su estudiante              |
| GET    | `/api/notas/estudiante/:id`    | Sesión  | Notas de un estudiante                      |
| POST   | `/api/notas`                   | Sesión  | Registrar nota                              |
| PUT    | `/api/notas/:id`               | Sesión  | Actualizar nota (parcial)                   |
| DELETE | `/api/notas/:id`               | Sesión  | Eliminar nota                               |
| GET    | `/api/reportes/general`        | Sesión  | Promedio y cantidad de notas por estudiante |
| GET    | `/api/reportes/estadisticas`   | Sesión  | Indicadores generales                       |
| GET    | `/api/reportes/estudiante/:id` | Sesión  | Reporte individual con notas                |

## Salud

### `GET /api/health` (público)

Verifica la conexión a SQLite con `authenticate()` y `SELECT 1`.

```json
{ "status": "ok", "database": "ok" }
```

Si la base falla responde `503`:

```json
{ "status": "error", "error": "Base de datos no disponible" }
```

## Autenticación

### `POST /api/auth/login` (público)

Cuerpo estricto: `{"usuario": string, "password": string}` (sin campos extra).
Rate limit: 10 intentos fallidos cada 15 minutos por IP; los inicios de sesión
exitosos no cuentan para el límite.

```bash
curl -sS -X POST http://localhost:5000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"usuario":"admin","password":"admin123"}'
```

Respuesta `200` (los ejemplos usan el fallback de desarrollo `admin` /
`admin123`; ajusta las credenciales si tu `backend/.env` define otras):

```json
{
  "token": "64-caracteres-hexadecimales",
  "usuario": { "id": 1, "nombre": "Administrador", "usuario": "admin" }
}
```

`401` con `{"error":"Credenciales incorrectas"}` para usuario inexistente o
contraseña incorrecta (mismo mensaje y tiempo de respuesta). `429` si se excede
el límite. El objeto `usuario` nunca incluye `passwordHash` ni `salt`.

### `POST /api/auth/logout` (sesión)

Destruye la sesión asociada al token. Respuesta `200`:

```json
{ "message": "Sesión cerrada correctamente" }
```

### `GET /api/auth/sesion` (sesión)

Devuelve el usuario autenticado y la expiración de la sesión:

```json
{
  "usuario": { "id": 1, "nombre": "Administrador", "usuario": "admin" },
  "sesion": { "expiraAt": "2026-12-27T08:40:00.000Z" }
}
```

Errores `401`: `No autorizado: debe iniciar sesión` (sin token),
`Sesión inválida` (token desconocido) o `Sesión expirada` (la sesión vencida se
elimina).

## Contactos

### `POST /api/contactos` (público)

Cuerpo estricto con `nombre` (1–100), `correo` (email, máx. 100), `asunto`
(1–150) y `mensaje` (1–5000). Rate limit: 20 mensajes cada 15 minutos por IP.

```json
{
  "nombre": "Visitante",
  "correo": "visitante@example.test",
  "asunto": "Consulta",
  "mensaje": "Mensaje de prueba"
}
```

Respuesta `201`:

```json
{ "message": "Mensaje de contacto registrado correctamente" }
```

Por privacidad, la respuesta pública no devuelve el registro creado.

### `GET /api/contactos` (sesión)

Lista todos los mensajes ordenados por `createdAt` descendente y luego `id`
descendente. Cada elemento incluye `id`, `nombre`, `correo`, `asunto`,
`mensaje`, `createdAt` y `updatedAt`.

### `DELETE /api/contactos/:id` (sesión)

`200` con `{"message":"Mensaje de contacto eliminado correctamente"}`; `404`
si no existe; `400` si `:id` no es un entero positivo.

## Estudiantes

Campos del modelo: `id`, `nombre` (máx. 100), `apellido` (máx. 100),
`numeroIdentificacion` (máx. 20, único), `anio` (entero 1–5), `trimestre`
(entero 1–3), `correo` (email opcional o `null`), `createdAt`, `updatedAt`.

### `GET /api/estudiantes` y `GET /api/estudiantes/:id` (sesión)

Lista todos los estudiantes o devuelve uno. `404`:
`{"error":"Estudiante no encontrado"}`.

### `POST /api/estudiantes` (sesión)

Cuerpo estricto (todos obligatorios salvo `correo`):

```json
{
  "nombre": "Ana",
  "apellido": "Martínez",
  "numeroIdentificacion": "001-250101-1001A",
  "anio": 5,
  "trimestre": 3,
  "correo": "ana.martinez@example.test"
}
```

Respuesta `201` con el estudiante creado. `409`:
`{"error":"Ya existe un estudiante con ese número de identificación"}`.

### `PUT /api/estudiantes/:id` (sesión)

Acepta un subconjunto no vacío de los campos anteriores (sin `id` ni
timestamps); los campos desconocidos devuelven `400`. Respuesta `200` con el
estudiante actualizado.

### `DELETE /api/estudiantes/:id` (sesión)

Elimina el estudiante y, por cascada, sus notas. Respuesta `200`:
`{"message":"Estudiante eliminado correctamente"}`.

## Notas

Campos del modelo: `id`, `estudianteId` (FK a `Estudiantes`, `ON DELETE
CASCADE`), `materia` (máx. 100), `calificacion` (número 0–100), `createdAt`,
`updatedAt`. `GET /api/notas` incluye la asociación `Estudiante`.

### `GET /api/notas` y `GET /api/notas/estudiante/:id` (sesión)

Devuelven todas las notas (con `Estudiante`) o las de un estudiante. El filtro
por estudiante no valida que el estudiante exista: devuelve `[]` si no tiene
notas.

### `POST /api/notas` (sesión)

Cuerpo estricto:

```json
{ "estudianteId": 1, "materia": "Bases de Datos", "calificacion": 95 }
```

Respuesta `201` con la nota creada. `400` si `estudianteId` no existe (error
de clave foránea) o si la calificación está fuera de 0–100.

### `PUT /api/notas/:id` (sesión)

Acepta un subconjunto no vacío de `estudianteId`, `materia` y `calificacion`;
`200` con la nota actualizada o `404` `{"error":"Nota no encontrada"}`.

### `DELETE /api/notas/:id` (sesión)

`200` con `{"message":"Nota eliminada correctamente"}` o `404`.

## Reportes

### `GET /api/reportes/general` (sesión)

Devuelve un arreglo con un elemento por estudiante (incluidos los que no tienen
notas, con promedio `0`):

```json
[
  {
    "id": 1,
    "nombre": "Ana Martínez",
    "numeroIdentificacion": "001-250101-1001A",
    "anio": 5,
    "trimestre": 3,
    "promedio": 91.67,
    "cantidadNotas": 3
  }
]
```

Los promedios se redondean a dos decimales.

### `GET /api/reportes/estadisticas` (sesión)

```json
{
  "totalEstudiantes": 5,
  "totalNotas": 15,
  "promedioGeneral": 75.87,
  "mejorCalificacion": 95,
  "peorCalificacion": 48,
  "estudiantesPorDebajo60": 1
}
```

`estudiantesPorDebajo60` cuenta estudiantes con al menos una nota y promedio
menor a 60.

### `GET /api/reportes/estudiante/:id` (sesión)

```json
{
  "estudiante": {
    "id": 1,
    "nombre": "Ana Martínez",
    "numeroIdentificacion": "001-250101-1001A",
    "anio": 5,
    "trimestre": 3,
    "correo": "ana.martinez@unm.edu.ni"
  },
  "promedio": 91.67,
  "totalNotas": 3,
  "notas": [
    {
      "id": 1,
      "materia": "Programación I",
      "calificacion": 92,
      "fecha": "2026-12-27T00:00:00.000Z"
    }
  ]
}
```

`404` si el estudiante no existe.

## Flujo de ejemplo con `curl`

```bash
BASE=http://localhost:5000/api

# 1. Login
TOKEN=$(curl -sS -X POST "$BASE/auth/login" \
  -H 'Content-Type: application/json' \
  -d '{"usuario":"admin","password":"admin123"}' |
  node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>console.log(JSON.parse(d).token))')

# 2. Crear estudiante
curl -sS -X POST "$BASE/estudiantes" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"nombre":"Docker","apellido":"Prueba","numeroIdentificacion":"DEMO-001","anio":2,"trimestre":1}'

# 3. Consultar reportes
curl -sS "$BASE/reportes/estadisticas" \
  -H "Authorization: Bearer $TOKEN"

# 4. Logout
curl -sS -X POST "$BASE/auth/logout" \
  -H "Authorization: Bearer $TOKEN"
```

## Modelo de datos y validación

- `Estudiantes.numeroIdentificacion` es `UNIQUE`; `anio` ∈ [1, 5]; `trimestre`
  ∈ [1, 3]; `correo` admite cadena vacía y la normaliza a `null`.
- `Notas.calificacion` es `DECIMAL(5, 2)` con rango 0–100; `estudianteId`
  referencia a `Estudiantes` con `ON DELETE CASCADE`.
- `Usuarios.usuario` es `UNIQUE`; `passwordHash` se calcula con `scrypt` y
  `salt` aleatorio de 16 bytes. La API nunca expone estos campos.
- `Sesiones.token` es `UNIQUE` (64 hex) y `expiraAt` está indexado. Las
  sesiones vencidas se eliminan al consultar, al hacer login y cada hora.
- `Contactos` guarda `nombre`, `correo`, `asunto`, `mensaje` y timestamps.
- Los esquemas Zod son estrictos (`strictObject`): cualquier campo adicional
  devuelve `400` con `La solicitud contiene campos no permitidos`.
