// Mini-harnais de tests bout en bout (dépend uniquement de `playwright`).
// Usage : BASE_URL=https://… node tests/e2e/run.cjs [filtre]
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

const BASE_URL = process.env.BASE_URL || "http://localhost:8787/";
const tests = [];
const test = (name, fn) => tests.push({ name, fn });

// Ouvre une page neuve (stockage vide), avec des options de contexte facultatives
async function freshPage(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, acceptDownloads: true, ...opts });
  const page = await ctx.newPage();
  page.errors = [];
  page.on("pageerror", e => page.errors.push(e.message));
  return { ctx, page };
}

// Crée un profil depuis l'écran « Qui joue ? »
async function createPlayer(page, name) {
  await page.fill("input[name=firstName], #first-name, input", name);
  await page.click("text=En selle !");
  await page.waitForSelector("nav >> text=Parcours");
}

async function run(filter = "") {
  const browser = await chromium.launch();
  let ok = 0, ko = 0;
  for (const t of tests.filter(t => t.name.includes(filter))) {
    const t0 = Date.now();
    try { await t.fn({ browser, assert }); ok++; console.log(`  ✓ ${t.name} (${Date.now() - t0} ms)`); }
    catch (e) { ko++; console.log(`  ✗ ${t.name}\n      ${String(e && e.message || e).split("\n").slice(0, 4).join("\n      ")}`); }
  }
  await browser.close();
  console.log(`\n${ok} réussi(s), ${ko} échec(s) — ${BASE_URL}`);
  return ko;
}

module.exports = { test, run, freshPage, createPlayer, BASE_URL, assert };
