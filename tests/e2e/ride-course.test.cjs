const { test, freshPage, createPlayer, BASE_URL } = require("./harness.cjs");

test("la balade valide les deux parcours avec le dessin de secours", async ({ browser, assert }) => {
  const { ctx, page } = await freshPage(browser, {
    viewport: { width: 320, height: 680 },
    reducedMotion: "reduce",
    serviceWorkers: "block"
  });
  try {
    await page.route("**/assets/ride-scene-*.js", route => route.abort());
    await page.goto(BASE_URL);
    await createPlayer(page, "Léa");
    await page.getByRole("button", { name: "Jeux", exact: true }).click();
    await page.getByRole("button", { name: /Balade en 3D/ }).click();
    await page.getByText("La 3D est indisponible", { exact: false }).waitFor();
    await page.locator(".gait-player .visual > svg").waitFor();

    const course = page.getByRole("region", { name: "Les défis d’allure" });
    const panel = page.locator(".ride-course");
    const gait = name => panel.getByRole("button", { name, exact: true });
    const status = panel.getByRole("status");
    const progress = panel.getByRole("progressbar");
    await course.getByRole("button", { name: "Jouer au premier parcours" }).press("Enter");
    assert.equal(await progress.getAttribute("value"), "0");
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Pas");
    await gait("Trot").press("Enter");
    assert.match(await status.textContent(), /diagonale.*Réessaie/);
    assert.equal(await progress.getAttribute("value"), "0");

    for (const [index, name] of ["Arrêt", "Pas", "Trot", "Pas", "Arrêt"].entries()) {
      await gait(name).press("Enter");
      assert.equal(await progress.getAttribute("value"), String(index + 1));
      assert.ok(await gait(name).isDisabled());
      if (index < 4) await panel.getByRole("button", { name: "Repère suivant" }).press("Enter");
    }

    assert.match(await status.textContent(), /4 repères sur 5 du premier coup/);
    await panel.getByRole("button", { name: "Jouer au défi des sabots" }).click();
    assert.equal(await progress.getAttribute("value"), "0");
    for (const [index, name] of ["Pas", "Trot", "Galop", "Trot", "Pas", "Arrêt"].entries()) {
      await gait(name).click();
      if (index < 5) await panel.getByRole("button", { name: "Repère suivant" }).click();
    }

    assert.match(await status.textContent(), /6 repères sur 6 du premier coup/);
    await panel.getByRole("button", { name: "Balade libre" }).click();
    assert.equal(await progress.isVisible(), false);
    await gait("Galop").click();
    assert.equal(await gait("Galop").getAttribute("aria-pressed"), "true");
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(page.errors, []);
  } finally {
    await ctx.close();
  }
});
