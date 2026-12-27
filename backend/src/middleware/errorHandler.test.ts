import type { Request, Response } from "express";
import {
  ForeignKeyConstraintError,
  UniqueConstraintError,
  ValidationError,
} from "sequelize";
import { describe, expect, it, vi } from "vitest";
import { errorHandler } from "./errorHandler";
import { AppError } from "../utils/errors";

const createResponse = () => {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
  };
  res.status.mockReturnValue(res);
  return res as unknown as Response & {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
  };
};

const req = {} as Request;
const next = vi.fn();

const uniqueError = (fields: Record<string, string>, paths: string[] = []) =>
  Object.assign(Object.create(UniqueConstraintError.prototype), {
    fields,
    errors: paths.map((path) => ({ path })),
  });

const validationError = (validatorKey?: string) =>
  Object.assign(Object.create(ValidationError.prototype), {
    errors: validatorKey ? [{ validatorKey }] : [],
  });

const foreignKeyError = () =>
  Object.create(ForeignKeyConstraintError.prototype) as Error;

describe("errorHandler", () => {
  it("returns safe generic errors for unexpected failures in production", () => {
    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const res = createResponse();

    errorHandler(
      new Error(
        "SQLITE_ERROR: no such table: Usuarios; SELECT * FROM Usuarios",
      ),
      req,
      res,
      next,
    );

    expect(consoleSpy).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error interno del servidor",
    });
    expect(JSON.stringify(res.json.mock.calls)).not.toContain("SQLITE");
    expect(JSON.stringify(res.json.mock.calls)).not.toContain("stack");

    consoleSpy.mockRestore();
  });

  it("serializes AppError messages and details", () => {
    const res = createResponse();

    errorHandler(
      new AppError(400, "Datos inválidos", [
        { path: "nombre", message: "El nombre es obligatorio" },
      ]),
      req,
      res,
      next,
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Datos inválidos",
      details: [{ path: "nombre", message: "El nombre es obligatorio" }],
    });
  });

  it("maps unique constraint errors by field", () => {
    const cases: Array<[unknown, string]> = [
      [
        uniqueError({ numeroIdentificacion: "x" }),
        "Ya existe un estudiante con ese número de identificación",
      ],
      [uniqueError({ usuario: "x" }), "El nombre de usuario ya está en uso"],
      [uniqueError({}, ["token"]), "La sesión ya existe"],
      [uniqueError({ otro: "x" }), "Ya existe un registro con esos datos"],
    ];

    for (const [error, expected] of cases) {
      const res = createResponse();
      errorHandler(error, req, res, next);
      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({ error: expected });
    }
  });

  it("maps foreign key errors", () => {
    const res = createResponse();
    errorHandler(foreignKeyError(), req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "El registro relacionado no existe",
    });
  });

  it("maps Sequelize validation errors", () => {
    const cases: Array<[string | undefined, string]> = [
      ["isEmail", "El correo electrónico no es válido"],
      ["notNull", "Faltan campos obligatorios"],
      ["notEmpty", "Faltan campos obligatorios"],
      ["min", "El valor está fuera del rango permitido"],
      ["max", "El valor está fuera del rango permitido"],
      ["unknown", "Datos inválidos"],
      [undefined, "Datos inválidos"],
    ];

    for (const [validatorKey, expected] of cases) {
      const res = createResponse();
      errorHandler(validationError(validatorKey), req, res, next);
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({ error: expected });
    }
  });

  it("handles client errors with status codes", () => {
    const res413 = createResponse();
    errorHandler(
      Object.assign(new Error("too large"), { status: 413 }),
      req,
      res413,
      next,
    );
    expect(res413.status).toHaveBeenCalledWith(413);
    expect(res413.json).toHaveBeenCalledWith({
      error: "El cuerpo de la solicitud es demasiado grande",
    });

    const res400 = createResponse();
    errorHandler(
      Object.assign(new Error("bad request"), { status: 400 }),
      req,
      res400,
      next,
    );
    expect(res400.status).toHaveBeenCalledWith(400);
    expect(res400.json).toHaveBeenCalledWith({
      error: "La solicitud no es válida",
    });
  });

  it("handles thrown non-object values safely", () => {
    const consoleSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const res = createResponse();

    errorHandler("boom", req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      error: "Error interno del servidor",
    });
    consoleSpy.mockRestore();
  });
});
