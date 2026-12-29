import path from "node:path";
import express, { Router } from "express";
import { openapiDocument } from "../docs/openapi";

const swaggerUiDistPath = path.dirname(
  require.resolve("swagger-ui-dist/package.json"),
);

const docsHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Academic Management System API — Docs</title>
    <link rel="stylesheet" href="/api/docs-assets/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <noscript>JavaScript is required to view the API documentation.</noscript>
    <script src="/api/docs-assets/swagger-ui-bundle.js"></script>
    <script src="/api/docs-assets/swagger-ui-standalone-preset.js"></script>
    <script src="/api/docs-assets/swagger-ui-init.js"></script>
  </body>
</html>
`;

const initializerScript = `window.ui = SwaggerUIBundle({
  url: "/api/openapi.json",
  dom_id: "#swagger-ui",
  deepLinking: true,
  validatorUrl: null,
  presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
  plugins: [SwaggerUIBundle.plugins.DownloadUrl],
  layout: "StandaloneLayout",
});
`;

const router = Router();

router.get("/openapi.json", (_req, res) => {
  res.json(openapiDocument);
});

router.get("/docs", (_req, res) => {
  res.type("html").send(docsHtml);
});

router.get("/docs-assets/swagger-ui-init.js", (_req, res) => {
  res.type("application/javascript").send(initializerScript);
});

router.use(
  "/docs-assets",
  express.static(swaggerUiDistPath, { index: false, dotfiles: "ignore" }),
);

export default router;
