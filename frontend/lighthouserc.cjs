const path = require("node:path");
const { chromium } = require("@playwright/test");

const chromePath = process.env.CHROME_PATH || chromium.executablePath();
process.env.CHROME_PATH = chromePath;

const baseUrl = process.env.LIGHTHOUSE_BASE_URL || "http://127.0.0.1:4173";
const paths = [
  "/",
  "/login",
  "/dashboard",
  "/estudiantes",
  "/notas",
  "/reportes",
];

module.exports = {
  ci: {
    collect: {
      url: paths.map((route) => `${baseUrl}${route}`),
      numberOfRuns: Number(process.env.LIGHTHOUSE_RUNS || 1),
      chromePath,
      puppeteerScript: path.join("scripts", "lighthouse-auth.cjs"),
      puppeteerLaunchOptions: {
        executablePath: chromePath,
        args: ["--no-sandbox", "--disable-dev-shm-usage"],
      },
      settings: {
        disableStorageReset: true,
      },
    },
    assert: {
      assertMatrix: [
        {
          matchingUrlPattern: ".*",
          assertions: {
            "categories:accessibility": ["error", { minScore: 0.95 }],
            "categories:best-practices": ["error", { minScore: 0.95 }],
            "cumulative-layout-shift": ["error", { maxNumericValue: 0.05 }],
            "total-byte-weight": ["error", { maxNumericValue: 550000 }],
            "resource-summary:script:size": [
              "error",
              { maxNumericValue: 350000 },
            ],
            "resource-summary:stylesheet:size": [
              "error",
              { maxNumericValue: 40000 },
            ],
            "resource-summary:image:size": [
              "error",
              { maxNumericValue: 80000 },
            ],
            // Private and login routes intentionally use noindex, so the SEO
            // category score is reserved for the public landing page while
            // every other SEO audit is asserted across all URLs.
            "document-title": ["error", { minScore: 1 }],
            "meta-description": ["error", { minScore: 1 }],
            "http-status-code": ["error", { minScore: 1 }],
            "link-text": ["error", { minScore: 1 }],
            "crawlable-anchors": ["error", { minScore: 1 }],
            "robots-txt": ["error", { minScore: 1 }],
            "image-alt": ["error", { minScore: 1 }],
            hreflang: ["error", { minScore: 1 }],
          },
        },
        {
          matchingUrlPattern: "/$",
          assertions: {
            "categories:seo": ["error", { minScore: 0.95 }],
            "is-crawlable": ["error", { minScore: 1 }],
          },
        },
      ],
    },
    upload: {
      target: "filesystem",
      outputDir: "./.lighthouseci",
    },
  },
};
