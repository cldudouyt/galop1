import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { posix } from "node:path";

const paths = (await readdir("dist", { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => posix.join(entry.parentPath, entry.name).replace(/^dist/, ""))
  .filter(path => path !== "/sw.js" && path !== "/offline-assets.js")
  .sort();

const versionHash = createHash("sha256");
for (const path of ["/sw.js", ...paths]) {
  versionHash.update(path);
  versionHash.update(await readFile("dist" + path));
}
const version = versionHash.digest("hex").slice(0, 16);
await writeFile("dist/offline-assets.js", `self.GALOP_CACHE = ${JSON.stringify("galop-1-" + version)};
self.GALOP_ASSETS = ${JSON.stringify(paths)};\n`);
