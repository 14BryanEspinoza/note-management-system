const errorResponse = (description: string) => ({
  description,
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/Error" },
    },
  },
});

const jsonRequest = (schemaRef: string) => ({
  required: true,
  content: {
    "application/json": {
      schema: { $ref: schemaRef },
    },
  },
});

const jsonResponse = (description: string, schema: unknown) => ({
  description,
  content: {
    "application/json": {
      schema,
    },
  },
});

const arrayOf = (schemaRef: string) => ({
  type: "array",
  items: { $ref: schemaRef },
});

const idParameter = {
  name: "id",
  in: "path",
  required: true,
  description: "Positive integer resource identifier.",
  schema: { type: "integer", minimum: 1 },
};

const protectedResponses = {
  401: { $ref: "#/components/responses/Unauthorized" },
};

export const openapiDocument = {
  openapi: "3.1.0",
  info: {
    title: "Academic Management System API",
    version: "2.1.0",
    description:
      "REST API for managing students, grades, academic reports and contact messages. Protected endpoints require a server-side session token sent as `Authorization: Bearer <token>`. Request bodies are validated with strict Zod schemas: unknown fields and invalid values return `400`, and JSON bodies are limited to `100kb`. Error messages are returned in Spanish by the API.",
    license: {
      name: "Apache-2.0",
      url: "https://www.apache.org/licenses/LICENSE-2.0",
    },
  },
  tags: [
    { name: "Health", description: "Service and database health checks." },
    {
      name: "Auth",
      description: "Session-based authentication and current session lookup.",
    },
    {
      name: "Contactos",
      description: "Public contact form and message inbox.",
    },
    { name: "Estudiantes", description: "Student CRUD operations." },
    { name: "Notas", description: "Grade CRUD operations." },
    { name: "Reportes", description: "Academic reports and statistics." },
    {
      name: "Documentation",
      description: "OpenAPI document and self-hosted Swagger UI.",
    },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["Health"],
        summary: "Health check",
        description:
          "Checks database connectivity by authenticating the Sequelize connection and running `SELECT 1`.",
        operationId: "getHealth",
        security: [],
        responses: {
          200: jsonResponse("Service and database are healthy.", {
            $ref: "#/components/schemas/HealthOk",
          }),
          503: jsonResponse("Database is not available.", {
            $ref: "#/components/schemas/HealthError",
          }),
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Log in",
        description:
          "Validates credentials and creates a server-side session. Limited to 10 failed attempts per 15 minutes per IP; successful logins are not counted.",
        operationId: "login",
        security: [],
        requestBody: jsonRequest("#/components/schemas/LoginRequest"),
        responses: {
          200: jsonResponse("Authenticated session and public user data.", {
            $ref: "#/components/schemas/LoginResponse",
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          401: errorResponse("Invalid credentials (Credenciales incorrectas)."),
          413: { $ref: "#/components/responses/PayloadTooLarge" },
          429: errorResponse(
            "Too many failed login attempts (Demasiados intentos de inicio de sesión. Intente nuevamente más tarde.).",
          ),
        },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Log out",
        description:
          "Destroys the current session identified by the bearer token.",
        operationId: "logout",
        security: [{ bearerAuth: [] }],
        responses: {
          200: jsonResponse("Session closed.", {
            type: "object",
            required: ["message"],
            properties: {
              message: {
                type: "string",
                const: "Sesión cerrada correctamente",
              },
            },
          }),
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/api/auth/sesion": {
      get: {
        tags: ["Auth"],
        summary: "Get current session",
        description:
          "Returns the authenticated user and the session expiration timestamp.",
        operationId: "getSession",
        security: [{ bearerAuth: [] }],
        responses: {
          200: jsonResponse("Current user and session expiration.", {
            $ref: "#/components/schemas/SessionResponse",
          }),
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/api/contactos": {
      post: {
        tags: ["Contactos"],
        summary: "Send a contact message",
        description:
          "Public contact form endpoint. Limited to 20 requests per 15 minutes per IP.",
        operationId: "createContacto",
        security: [],
        requestBody: jsonRequest("#/components/schemas/CreateContactoRequest"),
        responses: {
          201: jsonResponse("Contact message stored.", {
            type: "object",
            required: ["message"],
            properties: {
              message: {
                type: "string",
                const: "Mensaje de contacto registrado correctamente",
              },
            },
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          413: { $ref: "#/components/responses/PayloadTooLarge" },
          429: errorResponse(
            "Too many contact messages (Demasiados mensajes enviados. Intente nuevamente más tarde.).",
          ),
        },
      },
      get: {
        tags: ["Contactos"],
        summary: "List contact messages",
        description:
          "Returns all contact messages ordered by newest first (`createdAt` descending, then `id` descending).",
        operationId: "listContactos",
        security: [{ bearerAuth: [] }],
        responses: {
          200: jsonResponse(
            "Contact messages.",
            arrayOf("#/components/schemas/Contacto"),
          ),
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/api/contactos/{id}": {
      delete: {
        tags: ["Contactos"],
        summary: "Delete a contact message",
        operationId: "deleteContacto",
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        responses: {
          200: jsonResponse("Contact message deleted.", {
            type: "object",
            required: ["message"],
            properties: {
              message: {
                type: "string",
                const: "Mensaje de contacto eliminado correctamente",
              },
            },
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          ...protectedResponses,
          404: errorResponse(
            "Contact message not found (Mensaje de contacto no encontrado).",
          ),
        },
      },
    },
    "/api/estudiantes": {
      get: {
        tags: ["Estudiantes"],
        summary: "List students",
        operationId: "listEstudiantes",
        security: [{ bearerAuth: [] }],
        responses: {
          200: jsonResponse(
            "Students.",
            arrayOf("#/components/schemas/Estudiante"),
          ),
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
      post: {
        tags: ["Estudiantes"],
        summary: "Create a student",
        description:
          "`anio` (1-5) and `trimestre` (1-3) are coerced from numeric strings. An empty `correo` string is stored as `null`.",
        operationId: "createEstudiante",
        security: [{ bearerAuth: [] }],
        requestBody: jsonRequest(
          "#/components/schemas/CreateEstudianteRequest",
        ),
        responses: {
          201: jsonResponse("Student created.", {
            $ref: "#/components/schemas/Estudiante",
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          ...protectedResponses,
          409: errorResponse(
            "Duplicate identification number (Ya existe un estudiante con ese número de identificación).",
          ),
          413: { $ref: "#/components/responses/PayloadTooLarge" },
        },
      },
    },
    "/api/estudiantes/{id}": {
      get: {
        tags: ["Estudiantes"],
        summary: "Get a student",
        operationId: "getEstudiante",
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        responses: {
          200: jsonResponse("Student.", {
            $ref: "#/components/schemas/Estudiante",
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          ...protectedResponses,
          404: errorResponse("Student not found (Estudiante no encontrado)."),
        },
      },
      put: {
        tags: ["Estudiantes"],
        summary: "Update a student",
        description:
          "Partial update: at least one field is required. An empty `correo` string clears the email to `null`.",
        operationId: "updateEstudiante",
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        requestBody: jsonRequest(
          "#/components/schemas/UpdateEstudianteRequest",
        ),
        responses: {
          200: jsonResponse("Student updated.", {
            $ref: "#/components/schemas/Estudiante",
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          ...protectedResponses,
          404: errorResponse("Student not found (Estudiante no encontrado)."),
          409: errorResponse(
            "Duplicate identification number (Ya existe un estudiante con ese número de identificación).",
          ),
          413: { $ref: "#/components/responses/PayloadTooLarge" },
        },
      },
      delete: {
        tags: ["Estudiantes"],
        summary: "Delete a student",
        description: "Deletes the student and cascades deletion to its grades.",
        operationId: "deleteEstudiante",
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        responses: {
          200: jsonResponse("Student deleted.", {
            type: "object",
            required: ["message"],
            properties: {
              message: {
                type: "string",
                const: "Estudiante eliminado correctamente",
              },
            },
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          ...protectedResponses,
          404: errorResponse("Student not found (Estudiante no encontrado)."),
        },
      },
    },
    "/api/notas": {
      get: {
        tags: ["Notas"],
        summary: "List grades",
        description:
          "Returns every grade including its associated `Estudiante`.",
        operationId: "listNotas",
        security: [{ bearerAuth: [] }],
        responses: {
          200: jsonResponse(
            "Grades with their student.",
            arrayOf("#/components/schemas/NotaConEstudiante"),
          ),
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
      post: {
        tags: ["Notas"],
        summary: "Create a grade",
        description:
          "`estudianteId` and `calificacion` are coerced from numeric strings. A missing student triggers a foreign key error with status `400`.",
        operationId: "createNota",
        security: [{ bearerAuth: [] }],
        requestBody: jsonRequest("#/components/schemas/CreateNotaRequest"),
        responses: {
          201: jsonResponse("Grade created.", {
            $ref: "#/components/schemas/Nota",
          }),
          400: errorResponse(
            "Validation error or missing related student (El registro relacionado no existe).",
          ),
          ...protectedResponses,
          413: { $ref: "#/components/responses/PayloadTooLarge" },
        },
      },
    },
    "/api/notas/estudiante/{id}": {
      get: {
        tags: ["Notas"],
        summary: "List grades for a student",
        description:
          "Returns grades for the given student identifier, or an empty array when the student has no grades.",
        operationId: "listNotasByEstudiante",
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        responses: {
          200: jsonResponse(
            "Grades with their student.",
            arrayOf("#/components/schemas/NotaConEstudiante"),
          ),
          400: { $ref: "#/components/responses/BadRequest" },
          ...protectedResponses,
        },
      },
    },
    "/api/notas/{id}": {
      put: {
        tags: ["Notas"],
        summary: "Update a grade",
        description: "Partial update: at least one field is required.",
        operationId: "updateNota",
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        requestBody: jsonRequest("#/components/schemas/UpdateNotaRequest"),
        responses: {
          200: jsonResponse("Grade updated.", {
            $ref: "#/components/schemas/Nota",
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          ...protectedResponses,
          404: errorResponse("Grade not found (Nota no encontrada)."),
          413: { $ref: "#/components/responses/PayloadTooLarge" },
        },
      },
      delete: {
        tags: ["Notas"],
        summary: "Delete a grade",
        operationId: "deleteNota",
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        responses: {
          200: jsonResponse("Grade deleted.", {
            type: "object",
            required: ["message"],
            properties: {
              message: {
                type: "string",
                const: "Nota eliminada correctamente",
              },
            },
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          ...protectedResponses,
          404: errorResponse("Grade not found (Nota no encontrada)."),
        },
      },
    },
    "/api/reportes/general": {
      get: {
        tags: ["Reportes"],
        summary: "General report",
        description:
          "Returns each student with their rounded average grade (two decimals) and grade count.",
        operationId: "getReporteGeneral",
        security: [{ bearerAuth: [] }],
        responses: {
          200: jsonResponse(
            "General report per student.",
            arrayOf("#/components/schemas/ReporteGeneralItem"),
          ),
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/api/reportes/estadisticas": {
      get: {
        tags: ["Reportes"],
        summary: "General statistics",
        description:
          "Returns aggregate counts, average, best/worst grade and number of students with an average below 60.",
        operationId: "getEstadisticas",
        security: [{ bearerAuth: [] }],
        responses: {
          200: jsonResponse("General statistics.", {
            $ref: "#/components/schemas/Estadisticas",
          }),
          401: { $ref: "#/components/responses/Unauthorized" },
        },
      },
    },
    "/api/reportes/estudiante/{id}": {
      get: {
        tags: ["Reportes"],
        summary: "Student report",
        description:
          "Returns an individual report with the student data, rounded average and grade list.",
        operationId: "getReporteByEstudiante",
        security: [{ bearerAuth: [] }],
        parameters: [idParameter],
        responses: {
          200: jsonResponse("Individual student report.", {
            $ref: "#/components/schemas/ReporteEstudiante",
          }),
          400: { $ref: "#/components/responses/BadRequest" },
          ...protectedResponses,
          404: errorResponse("Student not found (Estudiante no encontrado)."),
        },
      },
    },
    "/api/openapi.json": {
      get: {
        tags: ["Documentation"],
        summary: "OpenAPI 3.1 specification",
        description: "Returns this OpenAPI 3.1.0 document as JSON.",
        operationId: "getOpenApiDocument",
        security: [],
        responses: {
          200: jsonResponse("OpenAPI document.", {
            type: "object",
            description: "OpenAPI 3.1.0 document.",
          }),
        },
      },
    },
    "/api/docs": {
      get: {
        tags: ["Documentation"],
        summary: "Swagger UI",
        description:
          "Serves a self-hosted Swagger UI page that loads `/api/openapi.json` and assets from `/api/docs-assets`.",
        operationId: "getApiDocs",
        security: [],
        responses: {
          200: {
            description: "Swagger UI HTML page.",
            content: {
              "text/html": {
                schema: { type: "string" },
              },
            },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        description:
          "Server-side session token returned by `POST /api/auth/login`. Send as `Authorization: Bearer <token>`.",
      },
    },
    parameters: {
      Id: idParameter,
    },
    responses: {
      BadRequest: errorResponse(
        "Invalid request body, unknown fields, empty update payload, malformed JSON or invalid identifier.",
      ),
      Unauthorized: errorResponse(
        "Missing, malformed, unknown or expired bearer token.",
      ),
      PayloadTooLarge: errorResponse(
        "JSON body exceeds the 100kb limit (El cuerpo de la solicitud es demasiado grande).",
      ),
    },
    schemas: {
      Error: {
        type: "object",
        required: ["error"],
        properties: {
          error: { type: "string" },
          details: {
            type: "array",
            items: { $ref: "#/components/schemas/ValidationIssue" },
          },
        },
        additionalProperties: false,
      },
      ValidationIssue: {
        type: "object",
        required: ["path", "message"],
        properties: {
          path: { type: "string" },
          message: { type: "string" },
        },
        additionalProperties: false,
      },
      HealthOk: {
        type: "object",
        required: ["status", "database"],
        properties: {
          status: { type: "string", const: "ok" },
          database: { type: "string", const: "ok" },
        },
        additionalProperties: false,
      },
      HealthError: {
        type: "object",
        required: ["status", "error"],
        properties: {
          status: { type: "string", const: "error" },
          error: { type: "string" },
        },
        additionalProperties: false,
      },
      PublicUsuario: {
        type: "object",
        required: ["id", "nombre", "usuario"],
        properties: {
          id: { type: "integer" },
          nombre: { type: "string" },
          usuario: { type: "string" },
        },
        additionalProperties: false,
      },
      LoginRequest: {
        type: "object",
        required: ["usuario", "password"],
        properties: {
          usuario: { type: "string", minLength: 1, maxLength: 50 },
          password: { type: "string", minLength: 1, maxLength: 200 },
        },
        additionalProperties: false,
      },
      LoginResponse: {
        type: "object",
        required: ["token", "usuario"],
        properties: {
          token: {
            type: "string",
            pattern: "^[a-f0-9]{64}$",
            description:
              "Random 32-byte session token encoded as 64 hex chars.",
          },
          usuario: { $ref: "#/components/schemas/PublicUsuario" },
        },
        additionalProperties: false,
      },
      SessionResponse: {
        type: "object",
        required: ["usuario", "sesion"],
        properties: {
          usuario: { $ref: "#/components/schemas/PublicUsuario" },
          sesion: {
            type: "object",
            required: ["expiraAt"],
            properties: {
              expiraAt: { type: "string", format: "date-time" },
            },
            additionalProperties: false,
          },
        },
        additionalProperties: false,
      },
      Contacto: {
        type: "object",
        required: [
          "id",
          "nombre",
          "correo",
          "asunto",
          "mensaje",
          "createdAt",
          "updatedAt",
        ],
        properties: {
          id: { type: "integer" },
          nombre: { type: "string" },
          correo: { type: "string", format: "email" },
          asunto: { type: "string" },
          mensaje: { type: "string" },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
        additionalProperties: false,
      },
      CreateContactoRequest: {
        type: "object",
        required: ["nombre", "correo", "asunto", "mensaje"],
        properties: {
          nombre: { type: "string", minLength: 1, maxLength: 100 },
          correo: {
            type: "string",
            format: "email",
            minLength: 1,
            maxLength: 100,
          },
          asunto: { type: "string", minLength: 1, maxLength: 150 },
          mensaje: { type: "string", minLength: 1, maxLength: 5000 },
        },
        additionalProperties: false,
      },
      Estudiante: {
        type: "object",
        required: [
          "id",
          "nombre",
          "apellido",
          "numeroIdentificacion",
          "anio",
          "trimestre",
          "correo",
          "createdAt",
          "updatedAt",
        ],
        properties: {
          id: { type: "integer" },
          nombre: { type: "string" },
          apellido: { type: "string" },
          numeroIdentificacion: { type: "string" },
          anio: { type: "integer", minimum: 1, maximum: 5 },
          trimestre: { type: "integer", minimum: 1, maximum: 3 },
          correo: {
            anyOf: [
              { type: "string", format: "email", maxLength: 100 },
              { type: "null" },
            ],
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
        additionalProperties: false,
      },
      CreateEstudianteRequest: {
        type: "object",
        required: [
          "nombre",
          "apellido",
          "numeroIdentificacion",
          "anio",
          "trimestre",
        ],
        properties: {
          nombre: { type: "string", minLength: 1, maxLength: 100 },
          apellido: { type: "string", minLength: 1, maxLength: 100 },
          numeroIdentificacion: { type: "string", minLength: 1, maxLength: 20 },
          anio: {
            type: "integer",
            minimum: 1,
            maximum: 5,
            description:
              "Academic year, coerced from a numeric string or number.",
          },
          trimestre: {
            type: "integer",
            minimum: 1,
            maximum: 3,
            description: "Trimester, coerced from a numeric string or number.",
          },
          correo: {
            anyOf: [
              { type: "string", format: "email", maxLength: 100 },
              { type: "null" },
            ],
            description:
              "Optional email. An empty or whitespace-only string is stored as null.",
          },
        },
        additionalProperties: false,
      },
      UpdateEstudianteRequest: {
        type: "object",
        minProperties: 1,
        properties: {
          nombre: { type: "string", minLength: 1, maxLength: 100 },
          apellido: { type: "string", minLength: 1, maxLength: 100 },
          numeroIdentificacion: { type: "string", minLength: 1, maxLength: 20 },
          anio: { type: "integer", minimum: 1, maximum: 5 },
          trimestre: { type: "integer", minimum: 1, maximum: 3 },
          correo: {
            anyOf: [
              { type: "string", format: "email", maxLength: 100 },
              { type: "null" },
            ],
          },
        },
        additionalProperties: false,
      },
      Nota: {
        type: "object",
        required: [
          "id",
          "estudianteId",
          "materia",
          "calificacion",
          "createdAt",
          "updatedAt",
        ],
        properties: {
          id: { type: "integer" },
          estudianteId: { type: "integer" },
          materia: { type: "string" },
          calificacion: { type: "number", minimum: 0, maximum: 100 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
        additionalProperties: false,
      },
      NotaConEstudiante: {
        type: "object",
        required: [
          "id",
          "estudianteId",
          "materia",
          "calificacion",
          "createdAt",
          "updatedAt",
          "Estudiante",
        ],
        properties: {
          id: { type: "integer" },
          estudianteId: { type: "integer" },
          materia: { type: "string" },
          calificacion: { type: "number", minimum: 0, maximum: 100 },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
          Estudiante: { $ref: "#/components/schemas/Estudiante" },
        },
        additionalProperties: false,
      },
      CreateNotaRequest: {
        type: "object",
        required: ["estudianteId", "materia", "calificacion"],
        properties: {
          estudianteId: {
            type: "integer",
            minimum: 1,
            description: "Coerced from a numeric string or number.",
          },
          materia: { type: "string", minLength: 1, maxLength: 100 },
          calificacion: {
            type: "number",
            minimum: 0,
            maximum: 100,
            description: "Coerced from a numeric string or number.",
          },
        },
        additionalProperties: false,
      },
      UpdateNotaRequest: {
        type: "object",
        minProperties: 1,
        properties: {
          estudianteId: { type: "integer", minimum: 1 },
          materia: { type: "string", minLength: 1, maxLength: 100 },
          calificacion: { type: "number", minimum: 0, maximum: 100 },
        },
        additionalProperties: false,
      },
      ReporteGeneralItem: {
        type: "object",
        required: [
          "id",
          "nombre",
          "numeroIdentificacion",
          "anio",
          "trimestre",
          "promedio",
          "cantidadNotas",
        ],
        properties: {
          id: { type: "integer" },
          nombre: {
            type: "string",
            description: "Full name: nombre + apellido.",
          },
          numeroIdentificacion: { type: "string" },
          anio: { type: "integer", minimum: 1, maximum: 5 },
          trimestre: { type: "integer", minimum: 1, maximum: 3 },
          promedio: {
            type: "number",
            minimum: 0,
            maximum: 100,
            description:
              "Average grade rounded to two decimals (0 when no grades).",
          },
          cantidadNotas: { type: "integer", minimum: 0 },
        },
        additionalProperties: false,
      },
      Estadisticas: {
        type: "object",
        required: [
          "totalEstudiantes",
          "totalNotas",
          "promedioGeneral",
          "mejorCalificacion",
          "peorCalificacion",
          "estudiantesPorDebajo60",
        ],
        properties: {
          totalEstudiantes: { type: "integer", minimum: 0 },
          totalNotas: { type: "integer", minimum: 0 },
          promedioGeneral: { type: "number", minimum: 0, maximum: 100 },
          mejorCalificacion: { type: "number", minimum: 0, maximum: 100 },
          peorCalificacion: { type: "number", minimum: 0, maximum: 100 },
          estudiantesPorDebajo60: { type: "integer", minimum: 0 },
        },
        additionalProperties: false,
      },
      ReporteEstudiante: {
        type: "object",
        required: ["estudiante", "promedio", "totalNotas", "notas"],
        properties: {
          estudiante: {
            type: "object",
            required: [
              "id",
              "nombre",
              "numeroIdentificacion",
              "anio",
              "trimestre",
              "correo",
            ],
            properties: {
              id: { type: "integer" },
              nombre: { type: "string" },
              numeroIdentificacion: { type: "string" },
              anio: { type: "integer", minimum: 1, maximum: 5 },
              trimestre: { type: "integer", minimum: 1, maximum: 3 },
              correo: {
                anyOf: [{ type: "string", format: "email" }, { type: "null" }],
              },
            },
            additionalProperties: false,
          },
          promedio: { type: "number", minimum: 0, maximum: 100 },
          totalNotas: { type: "integer", minimum: 0 },
          notas: {
            type: "array",
            items: {
              type: "object",
              required: ["id", "materia", "calificacion", "fecha"],
              properties: {
                id: { type: "integer" },
                materia: { type: "string" },
                calificacion: { type: "number", minimum: 0, maximum: 100 },
                fecha: { type: "string", format: "date-time" },
              },
              additionalProperties: false,
            },
          },
        },
        additionalProperties: false,
      },
    },
  },
} as const;

export default openapiDocument;
