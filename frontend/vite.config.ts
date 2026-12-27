import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

const normalizeSiteUrl = (value: string | undefined): string | null => {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
};

const escapeHtmlAttribute = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const siteMetadataPlugin = (siteUrl: string | null): Plugin => {
  let outDir = "dist";
  let root = process.cwd();

  return {
    name: "site-metadata",
    apply: "build",
    configResolved(config) {
      root = config.root;
      outDir = config.build.outDir;
    },
    transformIndexHtml(html) {
      if (!siteUrl) return html;
      const safeUrl = escapeHtmlAttribute(siteUrl);
      const tags = [
        `<link rel="canonical" href="${safeUrl}/" />`,
        `<meta property="og:url" content="${safeUrl}/" />`,
      ].join("\n    ");
      return html.replace("</head>", `    ${tags}\n  </head>`);
    },
    async closeBundle() {
      if (!siteUrl) return;
      const resolvedOutDir = resolve(root, outDir);
      await mkdir(resolvedOutDir, { recursive: true });

      const sitemap = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        "  <url>",
        `    <loc>${escapeHtmlAttribute(`${siteUrl}/`)}</loc>`,
        "    <changefreq>monthly</changefreq>",
        "    <priority>1.0</priority>",
        "  </url>",
        "  <url>",
        `    <loc>${escapeHtmlAttribute(`${siteUrl}/contacto`)}</loc>`,
        "    <changefreq>yearly</changefreq>",
        "    <priority>0.5</priority>",
        "  </url>",
        "</urlset>",
        "",
      ].join("\n");
      await writeFile(resolve(resolvedOutDir, "sitemap.xml"), sitemap, "utf8");

      const robotsPath = resolve(resolvedOutDir, "robots.txt");
      const robots =
        (await readFile(robotsPath, "utf8").catch(() => null)) ??
        "User-agent: *\nAllow: /\n";
      if (!robots.includes("Sitemap:")) {
        await writeFile(
          robotsPath,
          `${robots.trimEnd()}\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
          "utf8",
        );
      }
    },
  };
};

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const siteUrl = normalizeSiteUrl(
    env.VITE_SITE_URL ?? process.env.VITE_SITE_URL,
  );
  const proxyTarget =
    process.env.VITE_PROXY_TARGET ||
    env.VITE_PROXY_TARGET ||
    "http://localhost:5000";
  const proxy = {
    "/api": {
      target: proxyTarget,
      changeOrigin: true,
    },
  };

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      siteMetadataPlugin(siteUrl),
    ],
    server: {
      proxy,
    },
    preview: {
      proxy,
    },
    build: {
      sourcemap: true,
    },
  };
});
