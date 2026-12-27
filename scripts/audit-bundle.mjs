import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const distDir = join(rootDir, "frontend", "dist");
const assetsDir = join(distDir, "assets");

const BUDGETS = {
  initialJsGzip: 130_000,
  initialCssGzip: 8_000,
  largestChunkGzip: 80_000,
  totalJsGzip: 230_000,
  totalImagesBytes: 60_000,
};

if (!existsSync(join(distDir, "index.html"))) {
  console.error("frontend/dist not found. Run `pnpm build` first.");
  process.exit(1);
}

const assets = readdirSync(assetsDir)
  .filter((file) => !file.endsWith(".map"))
  .map((file) => {
    const content = readFileSync(join(assetsDir, file));
    const ext = file.slice(file.lastIndexOf("."));
    return {
      file,
      ext,
      bytes: content.length,
      gzipBytes:
        ext === ".js" || ext === ".css" || ext === ".svg"
          ? gzipSync(content).length
          : content.length,
    };
  })
  .sort((a, b) => b.gzipBytes - a.gzipBytes);

const indexHtml = readFileSync(join(distDir, "index.html"), "utf8");
const localAssetPaths = Array.from(
  indexHtml.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g),
  (match) => match[1].replace(/^\/assets\//, ""),
);
const initialAssets = assets.filter((asset) =>
  localAssetPaths.includes(asset.file),
);

const sum = (items, key) => items.reduce((total, item) => total + item[key], 0);
const initialJs = initialAssets.filter((asset) => asset.ext === ".js");
const initialCss = initialAssets.filter((asset) => asset.ext === ".css");
const jsAssets = assets.filter((asset) => asset.ext === ".js");
const imageAssets = assets.filter((asset) =>
  [".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif", ".svg"].includes(
    asset.ext,
  ),
);
const lazyJsAssets = jsAssets.filter(
  (asset) => !initialAssets.some((initial) => initial.file === asset.file),
);
const largestLazyJs = lazyJsAssets[0];

const checks = [
  {
    name: "initial JS (gzip)",
    actual: sum(initialJs, "gzipBytes"),
    budget: BUDGETS.initialJsGzip,
  },
  {
    name: "initial CSS (gzip)",
    actual: sum(initialCss, "gzipBytes"),
    budget: BUDGETS.initialCssGzip,
  },
  {
    name: "largest lazy JS chunk (gzip)",
    actual: largestLazyJs?.gzipBytes ?? 0,
    budget: BUDGETS.largestChunkGzip,
  },
  {
    name: "total JS across routes (gzip)",
    actual: sum(jsAssets, "gzipBytes"),
    budget: BUDGETS.totalJsGzip,
  },
  {
    name: "total images",
    actual: sum(imageAssets, "bytes"),
    budget: BUDGETS.totalImagesBytes,
  },
];

const forbiddenExternal =
  /fonts\.googleapis|fonts\.gstatic|cdnjs|unpkg|jsdelivr/i;
const textAssets = assets.filter((asset) =>
  [".js", ".css", ".svg"].includes(asset.ext),
);
const externalReferences = textAssets.filter((asset) =>
  forbiddenExternal.test(readFileSync(join(assetsDir, asset.file), "utf8")),
);
const externalIndexReferences = forbiddenExternal.test(indexHtml);

const formatBytes = (bytes) => `${(bytes / 1000).toFixed(1)} kB`;
console.log("Frontend bundle assets (gzip for JS/CSS/SVG):");
for (const asset of assets) {
  console.log(
    `  ${asset.file.padEnd(36)} ${formatBytes(asset.bytes).padStart(10)} raw  ${formatBytes(asset.gzipBytes).padStart(10)} gzip`,
  );
}

console.log("\nBudgets:");
let failed = false;
for (const check of checks) {
  const ok = check.actual <= check.budget;
  if (!ok) failed = true;
  console.log(
    `  ${ok ? "PASS" : "FAIL"} ${check.name.padEnd(34)} ${formatBytes(check.actual).padStart(10)} / ${formatBytes(check.budget).padStart(10)}`,
  );
}

if (externalReferences.length > 0 || externalIndexReferences) {
  failed = true;
  console.error(
    `\nExternal CDN/font references found in build output: ${[
      externalIndexReferences ? "index.html" : "",
      ...externalReferences.map((asset) => asset.file),
    ]
      .filter(Boolean)
      .join(", ")}`,
  );
} else {
  console.log("\nPASS no Google Fonts/CDN references in dist");
}

if (failed) {
  console.error("\nBundle budget check failed.");
  process.exit(1);
}

console.log("\nBundle budget check passed.");
