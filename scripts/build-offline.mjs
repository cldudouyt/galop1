import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { posix } from "node:path";

const excluded = new Set(["/sw.js", "/offline-assets.js", "/_headers"]);
const paths = (await readdir("dist", { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => posix.join(entry.parentPath, entry.name).replace(/^dist/, ""))
  .filter(path => !excluded.has(path))
  .sort();

const workerPath = "dist/sw.js";
const workerSource = await readFile(workerPath, "utf8");
const placeholder = "/* __GALOP_OFFLINE_MANIFEST__ */";
if (!workerSource.includes(placeholder)) throw new Error("Service Worker manifest placeholder missing");

const versionHash = createHash("sha256");
versionHash.update(workerSource);
for (const path of paths) {
  versionHash.update(path);
  versionHash.update(await readFile("dist" + path));
}
const version = versionHash.digest("hex").slice(0, 16);
const cacheName = "galop-1-" + version;
const manifest = `self.GALOP_CACHE = ${JSON.stringify(cacheName)};\nself.GALOP_ASSETS = ${JSON.stringify(paths)};`;

// Older deployed workers still import this manifest, so keep it for compatibility.
await writeFile("dist/offline-assets.js", manifest + "\n");
// New workers embed their manifest. A changed deployment always changes sw.js
// itself, without relying on a possibly stale imported script in the browser.
await writeFile(workerPath, workerSource.replace(placeholder, manifest));
