// DATA-001 — profils, progression, export et import des sauvegardes
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test, freshPage, createPlayer, BASE_URL } = require("./harness.cjs");

const tmp = name => path.join(fs.mkdtempSync(path.join(os.tmpdir(), "galop-")), name);
const toHub = async page => { if (!(await page.locator("nav >> text=Moi").count())) await page.click("[data-act=home] >> nth=0"); await page.waitForSelector("nav >> text=Moi"); };
const goObjectives = async page => { await toHub(page); await page.click("nav >> text=Moi"); await page.click("[data-act=obj]"); await page.waitForSelector("[data-act=objtoggle]"); };
const firstObjective = page => page.locator("[data-act=objtoggle]").first();
const objectiveKey = async page => firstObjective(page).getAttribute("data-k");
const pressed = async (page, key) => page.locator(`[data-act=objtoggle][data-k="${key}"]`).getAttribute("aria-pressed");
const backToPlayers = async page => { await toHub(page); await page.click("nav >> text=Moi"); await page.click("[data-act=players]"); await page.waitForSelector("#player-title"); };
const importFile = async (page, file) => { await page.locator(".backup-controls summary").click(); await page.setInputFiles("#backup-file", file); await page.waitForFunction(() => document.querySelector(".backup-status")?.textContent.trim()); return (await page.textContent(".backup-status")).trim(); };

test("le profil et la progression survivent au rechargement", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser);
  await page.goto(BASE_URL); await createPlayer(page, "Léa");
  await goObjectives(page); const key = await objectiveKey(page); await firstObjective(page).click();
  assert.equal(await pressed(page, key), "true");
  await page.reload(); await page.waitForSelector("nav >> text=Parcours");
  assert.match(await page.textContent("body"), /Léa/);
  await goObjectives(page); assert.equal(await pressed(page, key), "true", "objectif coché perdu après rechargement");
  assert.deepEqual(page.errors, []); await ctx.close();
});

test("deux profils ont des progressions indépendantes et le dernier joueur est retenu", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser);
  await page.goto(BASE_URL); await createPlayer(page, "Léa");
  await goObjectives(page); const key = await objectiveKey(page); await firstObjective(page).click();
  await backToPlayers(page); await createPlayer(page, "Tom");
  await goObjectives(page); assert.equal(await pressed(page, key), "false", "Tom hérite de la progression de Léa");
  await backToPlayers(page); await page.click("[data-act=select-player] >> text=Léa"); await page.waitForSelector("nav >> text=Parcours");
  await goObjectives(page); assert.equal(await pressed(page, key), "true");
  await page.reload(); await page.waitForSelector("nav >> text=Parcours");
  assert.match(await page.textContent("header, .top, body"), /Léa/, "le dernier joueur n'est pas repris");
  assert.deepEqual(page.errors, []); await ctx.close();
});

test("export puis import sur un autre appareil restaure la progression", async ({ browser, assert }) => {
  const a = await freshPage(browser);
  await a.page.goto(BASE_URL); await createPlayer(a.page, "Léa");
  await goObjectives(a.page); const key = await objectiveKey(a.page); await firstObjective(a.page).click();
  await backToPlayers(a.page); await a.page.locator(".backup-controls summary").click();
  const [dl] = await Promise.all([a.page.waitForEvent("download"), a.page.click("[data-act=export-profiles]")]);
  const file = tmp("mes-profils.json"); await dl.saveAs(file);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  assert.equal(data.format, "mon-galop-1"); assert.equal(data.version, 1); assert.equal(data.players.length, 1);
  await a.ctx.close();
  const b = await freshPage(browser);                       // « autre appareil » : stockage vide
  await b.page.goto(BASE_URL);
  assert.match(await importFile(b.page, file), /importé/);
  await b.page.click("[data-act=select-player] >> text=Léa"); await b.page.waitForSelector("nav >> text=Parcours");
  await goObjectives(b.page); assert.equal(await pressed(b.page, key), "true", "progression non restaurée");
  // ré-importer le même fichier ne crée pas de doublon
  await backToPlayers(b.page); assert.match(await importFile(b.page, file), /déjà présents/);
  assert.equal(await b.page.locator("[data-act=select-player]").count(), 1);
  assert.deepEqual(b.page.errors, []); await b.ctx.close();
});

test("un fichier corrompu ou d'un autre format est refusé sans toucher aux profils", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser);
  await page.goto(BASE_URL); await createPlayer(page, "Léa"); await backToPlayers(page);
  const bad = tmp("bad.json"); fs.writeFileSync(bad, "{ ceci n'est pas du JSON");
  assert.match(await importFile(page, bad), /Impossible|n’est pas|incorrect/i);
  const other = tmp("other.json"); fs.writeFileSync(other, JSON.stringify({ format: "mon-galop-1", version: 99, players: [{ id: "x", name: "X", progress: { fers: 1 } }] }));
  await page.fill("#backup-file", "").catch(() => {}); await page.setInputFiles("#backup-file", other); await page.waitForTimeout(300);
  assert.match(await page.textContent(".backup-status"), /Impossible|n’est pas|incorrect/i);
  assert.equal(await page.locator("[data-act=select-player]").count(), 1, "un profil a été ajouté ou supprimé");
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("mon-galop-1-joueurs")).players.map(p => p.name));
  assert.deepEqual(stored, ["Léa"]);
  await ctx.close();
});

test("un import malveillant n'exécute aucun code et les valeurs non conformes sont rejetées", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser);
  await page.goto(BASE_URL);
  await page.evaluate(() => { window.__pwned = false; });
  const evil = tmp("evil.json");
  fs.writeFileSync(evil, JSON.stringify({ format: "mon-galop-1", version: 1, players: [
    { id: "evil-1", name: "<b onclick=x>Eve</b>", progress: { fers: 3, pxBest: "<img src=x onerror=window.__pwned=true>", jourj: { date: "<b>x</b>", ok: { "t-casque": "<img>" } } } }] }));
  await importFile(page, evil);
  const listed = await page.locator("[data-act=select-player]").count();
  console.log("      (profil piégé accepté à l'import : " + (listed > 0) + ")");
  if (listed) { await page.click("[data-act=select-player]"); await page.waitForSelector("nav >> text=Parcours"); await page.click("nav >> text=Jeux"); await page.waitForTimeout(300); }
  assert.equal(await page.evaluate(() => window.__pwned), false, "du code a été exécuté");
  if (listed) {
    const p = await page.evaluate(() => JSON.parse(localStorage.getItem("mon-galop-1-joueurs")).players[0].progress);
    assert.ok(p.pxBest === undefined || Number.isSafeInteger(p.pxBest), "pxBest non numérique accepté");
    assert.ok(!p.jourj || /^(\d{4}-\d{2}-\d{2})?$/.test(p.jourj.date || ""), "date de jour J non conforme acceptée");
  }
  await ctx.close();
});

test("l'ancienne progression (clé mon-galop-1) peut être récupérée", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser);
  await page.goto(BASE_URL);
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("mon-galop-1", JSON.stringify({ onboarded: true, rider: "Léa", fers: 42, obj: {} })); });
  await page.reload(); await page.waitForSelector("#player-title");
  assert.ok(await page.locator("input[name=restore]").count(), "l'option de récupération n'apparaît pas");
  await page.check("input[name=restore]"); await createPlayer(page, "Léa");
  const fers = await page.evaluate(() => JSON.parse(localStorage.getItem("mon-galop-1-joueurs")).players[0].progress.fers);
  assert.equal(fers, 42); await ctx.close();
});

test("une sauvegarde réelle avec check-list du jour J et record d'examen pratique s'importe", async ({ browser, assert }) => {
  const a = await freshPage(browser);
  await a.page.goto(BASE_URL); await createPlayer(a.page, "Léa");
  await a.page.click("nav >> text=Parcours"); await a.page.click(".exam [data-act=jj-open]");
  await a.page.fill("#jj-date", "2027-03-14"); await a.page.dispatchEvent("#jj-date", "change");
  for (const k of ["t-casque", "p-attacher", "k-materiel"]) await a.page.click(`[data-act=jj-tick][data-k="${k}"]`);
  await a.page.evaluate(() => { const s = JSON.parse(localStorage.getItem("mon-galop-1-joueurs")); s.players[0].progress.pxBest = 6; localStorage.setItem("mon-galop-1-joueurs", JSON.stringify(s)); });
  await a.page.reload(); await a.page.waitForSelector("nav >> text=Moi"); await a.page.click("nav >> text=Moi"); await a.page.click("[data-act=players]");
  await a.page.locator(".backup-controls summary").click();
  const [dl] = await Promise.all([a.page.waitForEvent("download"), a.page.click("[data-act=export-profiles]")]);
  const file = tmp("jourj.json"); await dl.saveAs(file); await a.ctx.close();
  const b = await freshPage(browser); await b.page.goto(BASE_URL);
  assert.match(await importFile(b.page, file), /importé/, "la sauvegarde réelle est refusée");
  const p = await b.page.evaluate(() => JSON.parse(localStorage.getItem("mon-galop-1-joueurs")).players[0].progress);
  assert.equal(p.jourj.date, "2027-03-14"); assert.equal(p.jourj.ok["k-materiel"], true); assert.equal(p.pxBest, 6);
  await b.ctx.close();
});
