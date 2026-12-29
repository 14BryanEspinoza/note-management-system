import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../app";

describe("Documentation endpoints", () => {
  it("serves the OpenAPI 3.1 document publicly", async () => {
    const response = await request(app).get("/api/openapi.json");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/application\/json/);
    expect(response.body.openapi).toBe("3.1.0");
    expect(response.body.info.title).toBeTruthy();
    expect(response.body.components.securitySchemes.bearerAuth).toMatchObject({
      type: "http",
      scheme: "bearer",
    });

    for (const path of [
      "/api/health",
      "/api/auth/login",
      "/api/auth/logout",
      "/api/auth/sesion",
      "/api/contactos",
      "/api/contactos/{id}",
      "/api/estudiantes",
      "/api/estudiantes/{id}",
      "/api/notas",
      "/api/notas/estudiante/{id}",
      "/api/notas/{id}",
      "/api/reportes/general",
      "/api/reportes/estadisticas",
      "/api/reportes/estudiante/{id}",
    ]) {
      expect(response.body.paths[path]).toBeDefined();
    }
  });

  it("serves a self-hosted Swagger UI page without inline scripts", async () => {
    const response = await request(app).get("/api/docs");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/text\/html/);
    expect(response.headers["content-security-policy"]).toContain(
      "script-src 'self'",
    );
    expect(response.text).toContain("/api/docs-assets/swagger-ui.css");
    expect(response.text).toContain("/api/docs-assets/swagger-ui-bundle.js");
    expect(response.text).toContain("/api/docs-assets/swagger-ui-init.js");
    expect(response.text).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i);
  });

  it("serves the Swagger UI initializer script", async () => {
    const response = await request(app).get(
      "/api/docs-assets/swagger-ui-init.js",
    );

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/javascript/);
    expect(response.text).toContain("/api/openapi.json");
    expect(response.text).toContain("SwaggerUIBundle");
  });

  it("serves Swagger UI static assets", async () => {
    const response = await request(app).get("/api/docs-assets/swagger-ui.css");

    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/text\/css/);
  });

  it("returns 404 for unknown documentation assets", async () => {
    const response = await request(app).get(
      "/api/docs-assets/does-not-exist.js",
    );

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Ruta no encontrada" });
  });
});
