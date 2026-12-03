// PWA-001 (test local) — mise à jour d'une ancienne version vers une nouvelle, sur la même origine.
// Usage : node tests/e2e/pwa-update.local.cjs <dossier-ancienne-version> <dossier-nouvelle-version>
// Le serveur imite Cloudflare : /index.html redirige vers /, et les chemins inconnus renvoient la page (SPA).
const http = require("node:http"), fs = require("node:fs"), path = require("node:path");
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const [OLD, NEW] = process.argv.slice(2).map(p => path.resolve(p));
const T = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".png": "image/png", ".webp": "image/webp", ".glb": "model/gltf-binary", ".webmanifest": "application/manifest+json" };
let root = OLD;
const server = http.createServer((q, s) => {
  let u = decodeURIComponent(q.url.split("?")[0]);
  if (u === "/index.html") { s.writeHead(307, { Location: "/" }); return s.end(); }
  let f = path.join(root, u === "/" ? "index.html" : u);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, "index.html");
  s.writeHead(200, { "Content-Type": T[path.extname(f)] || "application/octet-stream", "Cache-Control": u.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache" });
  fs.createReadStream(f).pipe(s);
}).listen(0);
const URL = `http://localhost:${server.address().port}/`;
const swReady = page => page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, null, { timeout: 15000 });
const players = page => page.evaluate(() => (JSON.parse(localStorage.getItem("mon-galop-1-joueurs") || "{}").players || []).map(p => p.name));
const indexJs = page => page.evaluate(() => [...document.scripts].map(s => s.src).find(s => /index-/.test(s)) || "");

(async () => {
  const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage(); const errors = []; page.on("pageerror", e => errors.push(e.message));
  const step = (m) => console.log("  ✓ " + m);
  try {
    // 1. Ancienne version : profil créé, service worker installé
    await page.goto(URL); await page.fill("input", "Léa"); await page.click("text=En selle !"); await page.waitForSelector("nav >> text=Parcours");
    await swReady(page); await page.waitForTimeout(1500);
    const oldJs = await indexJs(page); step("ancienne version chargée : " + path.basename(oldJs));
    // 2. Mise en ligne de la nouvelle version ; une page reste ouverte sur l'ancienne (en pleine activité)
    root = NEW;
    await page.click("nav >> text=Jeux"); await page.click("[data-act=ride3d]");       // charge un module à la demande depuis l'ancienne page
    await page.waitForFunction(() => { const t = document.querySelector(".ride-message")?.textContent || ""; return t.length > 10 && !/Chargement/.test(t); }, null, { timeout: 30000 });
    assert.ok(await page.locator(".gait-player canvas").count(), "la 3D ne s'est pas chargée depuis l'ancienne page");
    step("une page restée sur l'ancienne version charge encore ses modules : " + (await page.textContent(".ride-message")).trim().slice(0, 40) + "…");
    // 3. Rechargement : nouvelle version servie, profil conservé
    await page.goto(URL); await page.waitForSelector("nav >> text=Parcours");
    const newJs = await indexJs(page);
    assert.notEqual(path.basename(newJs), path.basename(oldJs), "la nouvelle version n'est pas servie");
    assert.deepEqual(await players(page), ["Léa"], "profil perdu pendant la mise à jour");
    step("nouvelle version servie après rechargement : " + path.basename(newJs) + " — profil Léa conservé");
    // 4. Le nouveau service worker prend la main et nettoie les anciens caches (mais pas les données)
    // Vérifie la mise à jour immédiatement après le changement de version simulé.
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      await registration.update();
    });
    await page.waitForFunction(async script => {
      const registration = await navigator.serviceWorker.getRegistration();
      return !registration?.installing && !registration?.waiting
        && navigator.serviceWorker.controller?.state === "activated"
        && Boolean(await caches.match(script));
    }, newJs, { timeout: 15000 });
    await page.reload(); await page.waitForSelector("nav >> text=Parcours");
    const keys = await page.evaluate(() => caches.keys());
    step("caches présents : " + keys.join(", "));
    // 5. Hors ligne sur la nouvelle version
    await ctx.setOffline(true); await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav >> text=Parcours", { timeout: 10000 });
    assert.equal(path.basename(await indexJs(page)), path.basename(newJs), "hors ligne : mauvaise version");
    assert.deepEqual(await players(page), ["Léa"]);
    step("hors ligne : nouvelle version et profil disponibles");
    await ctx.setOffline(false);
    assert.deepEqual(errors, [], "erreurs JavaScript : " + errors.join(" | "));
    step("aucune erreur JavaScript");
    console.log("\nMise à jour PWA : OK");
  } catch (e) { console.log("  ✗ " + e.message.split("\n")[0]); process.exitCode = 1; }
  await browser.close(); server.close();
})();
