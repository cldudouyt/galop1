import assert from "node:assert/strict";
import { test } from "node:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = readFileSync(join(root, "public/sw.js"), "utf8");
const builder = join(root, "scripts/build-offline.mjs");

function loadWorker(network) {
  const handlers = new Map();
  const stored = new Map();
  const cacheFor = name => {
    if (!stored.has(name)) stored.set(name, new Map());
    return stored.get(name);
  };
  const mockCaches = {
    async open(name) {
      const values = cacheFor(name);
      return {
        async match(path) { return values.get(path); },
        async addAll(paths) { for (const path of paths) values.set(path, new Response(path)); },
      };
    },
    async keys() { return [...stored.keys()]; },
    async delete(name) { return stored.delete(name); },
    async match(path) {
      for (const values of stored.values()) if (values.has(path)) return values.get(path);
    },
  };
  const self = {
    location: { origin: "https://example.test" },
    GALOP_CACHE: "galop-1-new",
    GALOP_ASSETS: ["/index.html", "/assets/current.js"],
    clients: { async claim() {} },
    async skipWaiting() {},
    addEventListener(type, handler) { handlers.set(type, handler); },
  };
  runInNewContext(source, { self, caches: mockCaches, fetch: network, URL, Response });
  async function dispatch(request) {
    let result;
    handlers.get("fetch")({ request, respondWith(promise) { result = promise; } });
    return result ? await result : undefined;
  }
  return { dispatch, cacheFor };
}

test("online navigation bypasses old HTML in Cache Storage", async () => {
  const calls = [];
  const app = loadWorker(async request => {
    calls.push(request.url);
    return new Response("new version", { status: 200 });
  });
  app.cacheFor("galop-1-new").set("/index.html", new Response("old version"));
  const response = await app.dispatch({ url: "https://example.test/", mode: "navigate", method: "GET" });
  assert.equal(await response.text(), "new version");
  assert.deepEqual(calls, ["https://example.test/"]);
});

test("offline navigation falls back to cached HTML", async () => {
  const app = loadWorker(async () => { throw new TypeError("Network error"); });
  app.cacheFor("galop-1-new").set("/index.html", new Response("cached offline shell"));
  const response = await app.dispatch({ url: "https://example.test/", mode: "navigate", method: "GET" });
  assert.equal(await response.text(), "cached offline shell");
});

test("a previous hashed chunk stays available for an old open tab", async () => {
  const app = loadWorker(async () => { throw new Error("Old asset not on server"); });
  app.cacheFor("galop-1-previous").set("/assets/old.js", new Response("old bundle"));
  const response = await app.dispatch({ url: "https://example.test/assets/old.js", mode: "cors", method: "GET" });
  assert.equal(await response.text(), "old bundle");
});

test("build embeds distinct versions and does not cache _headers", () => {
  const folder = mkdtempSync(join(tmpdir(), "galop-worker-"));
  try {
    mkdirSync(join(folder, "dist/assets"), { recursive: true });
    writeFileSync(join(folder, "dist/sw.js"), source);
    writeFileSync(join(folder, "dist/_headers"), "/\n  Cache-Control: no-cache\n");
    writeFileSync(join(folder, "dist/index.html"), "version one");
    writeFileSync(join(folder, "dist/assets/app.js"), "first bundle");
    const build = () => {
      const proc = spawnSync(process.execPath, [builder], { cwd: folder, encoding: "utf8" });
      assert.equal(proc.status, 0, proc.stderr);
      return readFileSync(join(folder, "dist/sw.js"), "utf8");
    };
    const first = build();
    assert.match(first, /self\.GALOP_CACHE = "galop-1-[a-f0-9]{16}"/);
    assert.doesNotMatch(first, /__GALOP_OFFLINE_MANIFEST__/);
    assert.doesNotMatch(first, /"\/_headers"/);
    assert.match(first, /"\/index.html"/);
    assert.match(first, /"\/assets\/app.js"/);
    writeFileSync(join(folder, "dist/sw.js"), source);
    writeFileSync(join(folder, "dist/index.html"), "version two");
    const second = build();
    assert.notEqual(second.match(/galop-1-[a-f0-9]{16}/)[0], first.match(/galop-1-[a-f0-9]{16}/)[0]);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
});
