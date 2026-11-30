// PWA-001 (partie portable) — fonctionnement hors ligne après une première visite
const { test, freshPage, createPlayer, BASE_URL } = require("./harness.cjs");

test("après une première visite, le site s'ouvre hors ligne avec le profil intact", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser);
  await page.goto(BASE_URL); await createPlayer(page, "Léa");
  await page.waitForFunction(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.active); }, null, { timeout: 15000 });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });   // le service worker contrôle la page
  await page.waitForTimeout(500);
  await ctx.setOffline(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForSelector("nav >> text=Parcours", { timeout: 10000 });
  assert.match(await page.textContent("body"), /Léa/, "profil absent hors ligne");
  assert.equal(await page.isVisible("#offline-banner"), true, "le bandeau hors connexion ne s'affiche pas");
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await page.evaluate(() => document.fonts.check('700 18px "Baloo 2"') && document.fonts.check('400 18px "Andika"')), "les polices du site ne sont pas disponibles hors ligne");
  // une leçon et le jeu de pansage restent jouables hors ligne
  await page.click("[data-act=lesson] >> nth=0"); await page.waitForSelector(".stage h2");
  await page.click("[data-act=home] >> nth=0"); await page.click("[data-act=groom-mission]"); await page.waitForSelector(".mission-tools .tool");
  await ctx.setOffline(false); await page.waitForTimeout(300);
  assert.equal(await page.isVisible("#offline-banner"), false, "le bandeau reste affiché une fois la connexion revenue");
  assert.deepEqual(page.errors, []); await ctx.close();
});

test("aucune requête vers un service tiers (polices et ressources hébergées par le site)", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser);
  const external = [];
  page.on("request", r => { const u = new URL(r.url()); if (!["http:", "https:"].includes(u.protocol)) return; if (u.origin !== new URL(BASE_URL).origin) external.push(u.host); });
  await page.goto(BASE_URL); await createPlayer(page, "Léa");
  await page.click("[data-act=lesson] >> nth=0"); await page.waitForTimeout(500);
  assert.deepEqual([...new Set(external)], [], "requêtes externes : " + [...new Set(external)].join(", "));
  await ctx.close();
});
