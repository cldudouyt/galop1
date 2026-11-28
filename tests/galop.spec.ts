import { expect, test, type Page } from "@playwright/test";

const playersKey = "mon-galop-1-joueurs";
const oldProfile = {
  id: "profil-lea-2026", name: "Léa",
  progress: { fers: 12, sound: false, best: { corps: { s: 6, t: 6 } }, pony: { robe: "bai", name: "Caramel" } },
};

function primary(page: Page) {
  return page.locator(".home-primary");
}

async function begin(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /Léa.*12 fers/ }).click();
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-11-28T10:40:00Z"));
  await page.addInitScript(({ key, profile }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ players: [profile], legacyClaimed: false }));
  }, { key: playersKey, profile: oldProfile });
});

test("reprend chaque étape et accorde la rosette une seule fois", async ({ page, context }) => {
  await begin(page);
  await expect(primary(page)).toHaveText("Commencer ma mission");
  await expect(page.getByRole("button", { name: /Caramel.*Mon poney/ })).toBeVisible();
  await expect(page.getByText("1 / 9 rosettes")).toBeVisible();
  expect(await primary(page).evaluate(button => button.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
  await primary(page).click();
  await page.getByRole("button", { name: "Le bouchon" }).click();
  await expect(page.locator(".mission-note")).toContainText("caoutchouc");

  const refreshed = await context.newPage();
  await refreshed.goto("/");
  await expect(primary(refreshed)).toHaveText("Continuer ma mission");
  await primary(refreshed).click();
  await expect(refreshed.locator(".mission-note")).toContainText("caoutchouc");
  await refreshed.getByRole("button", { name: "L'étrille" }).click();
  await refreshed.getByText("Voir le pansage à l’étrille").click();
  await expect(refreshed.locator(".mission-example img")).toHaveCount(2);
  await expect.poll(() => refreshed.locator(".mission-example img").evaluateAll(images =>
    images.every(image => (image as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await refreshed.reload();
  await primary(refreshed).click();
  await expect(refreshed.getByRole("heading", { name: "Fais de petits ronds sur l’épaule." })).toBeVisible();
  await refreshed.getByRole("button", { name: "Frotter en petits ronds" }).press("Enter");
  await expect(refreshed.locator(".mission-note")).toContainText("parties charnues");
  await refreshed.getByRole("button", { name: "Outil suivant" }).click();

  for (const action of [
    { tool: "Le bouchon", move: "Brosser dans le sens du poil" },
    { tool: "La brosse douce", move: "Brosser doucement la joue" },
    { tool: "Le cure-pied", move: "Nettoyer le sabot sur le dessin" },
  ]) {
    await refreshed.getByRole("button", { name: action.tool }).click();
    await refreshed.getByRole("button", { name: action.move }).click();
    await refreshed.getByRole("button", { name: action.tool === "Le cure-pied" ? "Voir ma rosette" : "Outil suivant" }).click();
  }

  await refreshed.reload();
  await primary(refreshed).click();
  await expect(refreshed.getByRole("heading", { name: "Tu as gagné la rosette de pansage !" })).toBeVisible();
  await refreshed.getByRole("button", { name: "Retour à l’accueil" }).click();
  await expect(refreshed.getByText("2 / 9 rosettes")).toBeVisible();
  await refreshed.getByRole("button", { name: "Voir ma rosette" }).click();
  await expect(refreshed.locator("#fers-n")).toHaveText("13");
  await refreshed.getByRole("button", { name: "Apprendre à mener mon poney" }).click();
  await expect(refreshed.locator(".stage")).toContainText("À pied");
});

test("importe les profils dans un autre navigateur et ne remplace pas une partie", async ({ page, browser }) => {
  await begin(page);
  await primary(page).click();
  await page.getByRole("button", { name: "L'étrille" }).click();
  await page.getByRole("button", { name: /Changer de joueur/ }).click();
  await page.getByText("Sauvegardes et changement d’appareil").click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Télécharger mes profils" }).click();
  const path = await (await downloadPromise).path();

  const destination = await browser.newContext();
  try {
    const tablet = await destination.newPage();
    await tablet.goto(new URL("/", page.url()).href);
    await tablet.getByText("Sauvegardes et changement d’appareil").click();
    const file = tablet.getByLabel("Importer une sauvegarde");
    await file.setInputFiles(path!);
    await expect(tablet.getByRole("status").filter({ hasText: "Un profil a été importé." })).toBeVisible();
    await file.setInputFiles(path!);
    await expect(tablet.getByRole("status").filter({ hasText: "Ces profils sont déjà présents." })).toBeVisible();
    await tablet.getByRole("button", { name: /Léa.*12 fers/ }).click();
    await expect(primary(tablet)).toHaveText("Continuer ma mission");
    await primary(tablet).click();
    await expect(tablet.getByRole("heading", { name: "Fais de petits ronds sur l’épaule." })).toBeVisible();
  } finally {
    await destination.close();
  }
});

test("le jeu reste utilisable hors connexion après le premier chargement", async ({ page, context }) => {
  await begin(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(primary(page)).toBeVisible();
  await primary(page).click();
  await expect(page.getByRole("heading", { name: /Quelle brosse décolle la boue/ })).toBeVisible();
  await page.getByRole("button", { name: "L'étrille" }).click();
  await page.getByRole("button", { name: "Frotter en petits ronds" }).click();
  await expect(page.locator(".mission-note")).toContainText("parties charnues");
});

test("ouvre les fiches existantes et revient à la bonne leçon", async ({ page }) => {
  await begin(page);
  const progress = page.getByRole("progressbar", { name: "Rosettes gagnées" });
  await expect(progress).toHaveAttribute("aria-valuenow", "1");
  await expect(progress.locator("span")).toHaveCSS("transform", "matrix(0.111111, 0, 0, 1, 0, 0)");

  await page.getByRole("button", { name: "Fiches de révision" }).click();
  await expect(page.getByRole("heading", { name: "Fiches de révision" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Imprimer les fiches" })).toBeVisible();
  await page.getByRole("button", { name: "Revoir la leçon Le pansage" }).click();
  await expect(page.locator(".theme-name")).toContainText("Le pansage");
});

test("la balade garde ses contrôles pédagogiques sans WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const openContext = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      configurable: true,
      value(this: HTMLCanvasElement, type: string, options: unknown) {
        if (type === "webgl2") return null;
        return Reflect.apply(openContext, this, [type, options]);
      },
    });
  });
  await begin(page);
  await page.getByRole("button", { name: /Balade en 3D/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "La 3D est indisponible" })).toBeVisible();
  await page.getByRole("button", { name: "Trot", exact: true }).click();
  await expect(page.getByRole("button", { name: "Trot", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "Animation désactivée" })).toBeDisabled();
  await expect(page.locator(".three-box > svg")).toBeVisible();
});

test.describe("animations activées", () => {
  test.use({ reducedMotion: "no-preference" });

  test("anime la progression et les nouvelles consignes", async ({ page }) => {
    await page.addInitScript(() => {
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (...args) {
        if (this.matches(".hero-meter > span, .stage h2")) this.setAttribute("data-test-animated", "");
        return Reflect.apply(animate, this, args);
      };
    });
    await begin(page);
    await expect(page.locator(".hero-meter > span")).toHaveAttribute("data-test-animated", "");
    await primary(page).click();
    await expect(page.locator(".stage h2")).toHaveAttribute("data-test-animated", "");
  });

  test("affiche le poney en 3D et change d’allure et de caméra", async ({ page }) => {
    await begin(page);
    const webgl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
    test.skip(!webgl, "Ce navigateur de test ne fournit pas WebGL 2.");
    const errors: Error[] = [];
    page.on("pageerror", error => errors.push(error));
    await page.getByRole("button", { name: /Balade en 3D/ }).click();
    await expect(page.getByRole("img", { name: "Une cavalière et son poney dans la carrière" })).toBeVisible();
    await page.getByRole("button", { name: "Galop", exact: true }).click();
    await page.getByRole("button", { name: "Devant", exact: true }).click();
    await expect(page.getByRole("button", { name: "Devant", exact: true })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Au ralenti" }).click();
    await expect(page.getByRole("button", { name: "Au ralenti" })).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await expect(page.getByRole("button", { name: "Lire l’animation" })).toBeVisible();
    await page.getByRole("button", { name: "Retour au parcours", exact: true }).click();
    await expect(page.locator(".three-box canvas")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
