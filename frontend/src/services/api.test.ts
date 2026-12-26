import {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import api, {
  ApiError,
  authService,
  contactosService,
  estudiantesService,
  getApiErrorMessage,
  notasService,
  reportesService,
} from "./api";
import {
  AUTH_EXPIRED_EVENT,
  clearAuthSession,
  saveAuthSession,
} from "./authStorage";

let lastConfig: InternalAxiosRequestConfig | undefined;

const successResponse = <T>(data: T, config: InternalAxiosRequestConfig) =>
  ({
    data,
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  }) as AxiosResponse<T>;

const setAdapter = (
  handler: (config: InternalAxiosRequestConfig) => Promise<AxiosResponse>,
) => {
  api.defaults.adapter = async (config) => {
    lastConfig = config;
    return handler(config);
  };
};

const rejectWithStatus = (
  config: InternalAxiosRequestConfig,
  status: number,
  data: unknown,
  code = "ERR_BAD_REQUEST",
) =>
  Promise.reject(
    new AxiosError("Request failed", code, config, undefined, {
      data,
      status,
      statusText: "Error",
      headers: {},
      config,
    } as AxiosResponse),
  );

const storedUser = { id: 1, nombre: "Admin", usuario: "admin" };

describe("api client", () => {
  beforeEach(() => {
    clearAuthSession();
    lastConfig = undefined;
    setAdapter((config) => Promise.resolve(successResponse("ok", config)));
  });

  afterEach(() => {
    clearAuthSession();
    vi.restoreAllMocks();
  });

  it("configures base URL, timeout and JSON headers", () => {
    expect(api.defaults.baseURL).toMatch(/\/api$/);
    expect(api.defaults.timeout).toBe(15_000);
    expect(api.defaults.headers["Content-Type"]).toContain("application/json");
  });

  it("wires all service endpoints", async () => {
    const calls: unknown[] = [];
    setAdapter((config) => {
      calls.push([config.method, config.url, config.data]);
      return Promise.resolve(successResponse({}, config));
    });

    await authService.login({ usuario: "admin", password: "x" });
    await authService.logout();
    await authService.getSesion();
    await estudiantesService.getAll();
    await estudiantesService.getById(1);
    await estudiantesService.create({
      nombre: "Ana",
      apellido: "Pérez",
      numeroIdentificacion: "1",
      anio: 1,
      trimestre: 1,
    });
    await estudiantesService.update(1, {
      nombre: "Ana",
      apellido: "Pérez",
      numeroIdentificacion: "1",
      anio: 1,
      trimestre: 1,
    });
    await estudiantesService.delete(1);
    await notasService.getAll();
    await notasService.getByEstudiante(2);
    await notasService.create({
      estudianteId: 2,
      materia: "Web",
      calificacion: 80,
    });
    await notasService.update(3, {
      estudianteId: 2,
      materia: "Web",
      calificacion: 90,
    });
    await notasService.delete(3);
    await reportesService.getReporteGeneral();
    await reportesService.getEstadisticas();
    await reportesService.getReporteEstudiante(4);
    await contactosService.create({
      nombre: "A",
      correo: "a@b.co",
      asunto: "S",
      mensaje: "M",
    });
    await contactosService.getAll();
    await contactosService.delete(5);

    expect(calls).toEqual(
      expect.arrayContaining([
        [
          "post",
          "/auth/login",
          JSON.stringify({ usuario: "admin", password: "x" }),
        ],
        ["post", "/auth/logout", undefined],
        ["get", "/auth/sesion", undefined],
        ["get", "/estudiantes", undefined],
        ["get", "/estudiantes/1", undefined],
        ["post", "/estudiantes", expect.any(String)],
        ["put", "/estudiantes/1", expect.any(String)],
        ["delete", "/estudiantes/1", undefined],
        ["get", "/notas", undefined],
        ["get", "/notas/estudiante/2", undefined],
        ["post", "/notas", expect.any(String)],
        ["put", "/notas/3", expect.any(String)],
        ["delete", "/notas/3", undefined],
        ["get", "/reportes/general", undefined],
        ["get", "/reportes/estadisticas", undefined],
        ["get", "/reportes/estudiante/4", undefined],
        ["post", "/contactos", expect.any(String)],
        ["get", "/contactos", undefined],
        ["delete", "/contactos/5", undefined],
      ]),
    );
    expect(calls).toHaveLength(19);
  });

  it("attaches the Bearer token when one is stored", async () => {
    await estudiantesService.getAll();
    expect(lastConfig?.headers.get("Authorization")).toBeFalsy();

    saveAuthSession("stored-token", storedUser);
    await estudiantesService.getAll();
    expect(lastConfig?.headers.get("Authorization")).toBe(
      "Bearer stored-token",
    );
  });

  it("clears the session and notifies on 401 responses", async () => {
    saveAuthSession("stored-token", storedUser);
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);
    setAdapter((config) =>
      rejectWithStatus(config, 401, {
        error: "Sesión expirada",
        details: { field: "x" },
      }),
    );

    await expect(estudiantesService.getAll()).rejects.toMatchObject({
      name: "ApiError",
      message: "Sesión expirada",
      status: 401,
      details: { field: "x" },
    });
    expect(listener).toHaveBeenCalledTimes(1);
    expect(
      window.localStorage.getItem("note-management.auth.token"),
    ).toBeNull();
    window.removeEventListener(AUTH_EXPIRED_EVENT, listener);
  });

  it("does not clear the session on failed login requests", async () => {
    saveAuthSession("stored-token", storedUser);
    const listener = vi.fn();
    window.addEventListener(AUTH_EXPIRED_EVENT, listener);
    setAdapter((config) =>
      rejectWithStatus(config, 401, { error: "Credenciales incorrectas" }),
    );

    await expect(
      authService.login({ usuario: "admin", password: "mal" }),
    ).rejects.toMatchObject({
      message: "Credenciales incorrectas",
      status: 401,
    });
    expect(listener).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("note-management.auth.token")).toBe(
      "stored-token",
    );

    expect(
      getApiErrorMessage(
        new ApiError("Credenciales incorrectas", 401),
        "fallback",
      ),
    ).toBe("Credenciales incorrectas");
    expect(getApiErrorMessage(new Error("plain"), "fallback")).toBe("fallback");
  });

  it("normalizes status, timeout and network errors", async () => {
    await expect(
      (() => {
        setAdapter((config) => rejectWithStatus(config, 400, {}));
        return estudiantesService.getAll();
      })(),
    ).rejects.toMatchObject({
      message: "La solicitud no es válida.",
      status: 400,
    });

    const statusCases: Array<[number, string]> = [
      [401, "La sesión ha expirado. Inicie sesión nuevamente."],
      [403, "No tiene permiso para realizar esta acción."],
      [404, "El recurso solicitado no existe."],
      [409, "Ya existe un registro con esos datos."],
      [429, "Demasiadas solicitudes. Intente nuevamente más tarde."],
      [500, "Error interno del servidor. Intente nuevamente más tarde."],
      [418, "Ocurrió un error al procesar la solicitud."],
    ];

    for (const [status, message] of statusCases) {
      setAdapter((config) => rejectWithStatus(config, status, {}));
      await expect(estudiantesService.getAll()).rejects.toMatchObject({
        message,
        status,
      });
    }

    setAdapter((config) =>
      rejectWithStatus(config, 500, { error: "   " }, "ECONNABORTED"),
    );
    await expect(estudiantesService.getAll()).rejects.toMatchObject({
      message: "La solicitud tardó demasiado tiempo. Intente nuevamente.",
    });

    setAdapter((config) =>
      rejectWithStatus(config, 500, { error: "   " }, "ECONNABORTED"),
    );
    setAdapter(() =>
      Promise.reject(new AxiosError("Network Error", "ERR_NETWORK")),
    );
    await expect(estudiantesService.getAll()).rejects.toMatchObject({
      message:
        "No se pudo conectar con el servidor. Verifique su conexión e intente nuevamente.",
    });
  });

  it("passes through non-axios errors and wraps non-error rejections", async () => {
    setAdapter(() => Promise.reject(new Error("plain error")));
    await expect(estudiantesService.getAll()).rejects.toThrow("plain error");

    setAdapter(() => Promise.reject("weird"));
    await expect(estudiantesService.getAll()).rejects.toMatchObject({
      name: "ApiError",
      message: "Ocurrió un error inesperado.",
    });
  });

  it("returns successful responses unchanged", async () => {
    setAdapter((config) =>
      Promise.resolve(successResponse({ id: 1, nombre: "Ana" }, config)),
    );

    const response = await estudiantesService.getById(1);
    expect(response.data).toEqual({ id: 1, nombre: "Ana" });
    expect(response.status).toBe(200);
  });
});
