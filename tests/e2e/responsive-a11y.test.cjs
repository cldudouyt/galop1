// UX-001 — cartes de réponses responsives, clavier, cibles tactiles, réduction du mouvement
const { test, freshPage, createPlayer, BASE_URL } = require("./harness.cjs");
const WIDTHS = [320, 360, 375, 390, 414, 768, 1280];

test("mission de pansage : 3 cartes lisibles à toutes les largeurs, sans débordement ni mot coupé", async ({ browser, assert }) => {
  for (const w of WIDTHS) {
    const { ctx, page } = await freshPage(browser, { viewport: { width: w, height: 800 } });
    await page.goto(BASE_URL); await createPlayer(page, "Léa"); await page.click("[data-act=groom-mission]"); await page.waitForSelector(".mission-tools .tool");
    const r = await page.evaluate(() => {
      const bs = [...document.querySelectorAll(".mission-tools .tool")];
      const inside = (a, b) => a.left >= b.left - .5 && a.right <= b.right + .5 && a.top >= b.top - .5 && a.bottom <= b.bottom + .5;
      // un mot coupé = un mot affiché sur plusieurs lignes (mesuré sur le texte réellement rendu)
      const splitWords = bs.flatMap(b => { const sp = b.querySelector("span:last-child"), bad = [];
        const walker = document.createTreeWalker(sp, NodeFilter.SHOW_TEXT); let node;
        while ((node = walker.nextNode())) for (const m of node.textContent.matchAll(/\S+/g)) {
          const r = document.createRange(); r.setStart(node, m.index); r.setEnd(node, m.index + m[0].length);
          if (new Set([...r.getClientRects()].map(x => Math.round(x.top))).size > 1) bad.push(m[0]); }
        return bad; });
      const overlap = bs.some((a, i) => bs.some((c, j) => { if (i >= j) return false; const A = a.getBoundingClientRect(), B = c.getBoundingClientRect(); return A.left < B.right - 1 && B.left < A.right - 1 && A.top < B.bottom - 1 && B.top < A.bottom - 1; }));
      return { n: bs.length, scroll: document.documentElement.scrollWidth > innerWidth, imgs: bs.every(b => inside(b.querySelector("svg").getBoundingClientRect(), b.getBoundingClientRect())), splitWords, overlap,
        minSide: Math.min(...bs.map(b => Math.min(b.getBoundingClientRect().width, b.getBoundingClientRect().height))) };
    });
    assert.equal(r.n, 3, `${w}px : nombre de cartes`); assert.equal(r.scroll, false, `${w}px : défilement horizontal`);
    assert.ok(r.imgs, `${w}px : image hors de sa carte`); assert.deepEqual(r.splitWords, [], `${w}px : mots coupés`);
    assert.equal(r.overlap, false, `${w}px : cartes qui se chevauchent`); assert.ok(r.minSide >= 44, `${w}px : cible ${r.minSide}px < 44px`);
    await ctx.close();
  }
});

test("mission de pansage jouable au clavier, avec un focus visible", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser);
  await page.goto(BASE_URL); await createPlayer(page, "Léa"); await page.click("[data-act=groom-mission]"); await page.waitForSelector(".mission-tools .tool");
  let found = null;
  for (let i = 0; i < 40 && !found; i++) { await page.keyboard.press("Tab"); found = await page.evaluate(() => document.activeElement?.matches(".mission-tools .tool") ? document.activeElement.dataset.id : null); }
  assert.ok(found, "les cartes de réponse ne sont pas atteignables au clavier");
  const outline = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2 || s.boxShadow !== "none"; });
  assert.ok(outline, "focus clavier invisible");
  await page.keyboard.press("Enter"); await page.waitForTimeout(300);
  const reacted = await page.evaluate(() => !!document.querySelector(".mission-retry, .mission-note:not([hidden]), [data-act=groom-mission-practice], .mission-target"));
  assert.ok(reacted, "Entrée ne valide pas la réponse");
  await ctx.close();
});

test("cibles tactiles d'au moins 44 px sur les écrans principaux (390 px)", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser);
  await page.goto(BASE_URL); await createPlayer(page, "Léa");
  const small = [];
  for (const tab of ["Parcours", "Jeux", "Fiches", "Moi"]) {
    await page.click(`nav >> text=${tab}`); await page.waitForTimeout(250);
    small.push(...await page.evaluate(t => [...document.querySelectorAll("button, a[href], input, summary")].filter(e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e);
      return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && !e.closest(".sr-only") && (r.width < 44 || r.height < 44) && !(e.tagName === "A" && getComputedStyle(e).display === "inline"); })
      .map(e => `${t}: ${(e.dataset.act || e.tagName.toLowerCase())} « ${(e.getAttribute("aria-label") || e.textContent).trim().slice(0, 30)} » ${Math.round(e.getBoundingClientRect().width)}×${Math.round(e.getBoundingClientRect().height)}`), tab));
  }
  assert.deepEqual(small, [], "cibles trop petites :\n" + small.join("\n"));
  await ctx.close();
});

test("balade 3D : se charge sans erreur avec « réduire les animations » activé", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser, { reducedMotion: "reduce" });
  await page.goto(BASE_URL); await createPlayer(page, "Léa"); await page.click("nav >> text=Jeux"); await page.click("[data-act=ride3d]");
  await page.waitForFunction(() => !/Chargement/.test(document.querySelector(".ride-message")?.textContent || "Chargement"), null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  const a = await page.screenshot({ clip: { x: 0, y: 0, width: 10, height: 10 } });   // garde la page active
  assert.ok(a.length > 0);
  assert.deepEqual(page.errors, []); await ctx.close();
});
