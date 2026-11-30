import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { posix } from "node:path";
import { execFileSync } from "node:child_process";

const commit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const modified = execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim().length > 0;
await writeFile("dist/release.json", JSON.stringify({ commit, sourceState: modified ? "modified" : "clean" }) + "\n");

const paths = (await readdir("dist", { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile())
  .map(entry => posix.join(entry.parentPath, entry.name).replace(/^dist/, ""))
  .map(path => path === "/index.html" ? "/" : path)
  .filter(path => path !== "/sw.js" && path !== "/offline-assets.js")
  .filter(path => !path.endsWith(".woff"))   // anciens formats de police : jamais utilisés par les navigateurs actuels (woff2)
  .sort();

const versionHash = createHash("sha256");
for (const path of ["/sw.js", ...paths]) {
  versionHash.update(path);
  versionHash.update(await readFile(path === "/" ? "dist/index.html" : "dist" + path));
}
const version = versionHash.digest("hex").slice(0, 16);
await writeFile("dist/offline-assets.js", `self.GALOP_CACHE = ${JSON.stringify("galop-1-" + version)};
self.GALOP_ASSETS = ${JSON.stringify(paths)};\n`);
