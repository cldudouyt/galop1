import { expect, test, type Page } from "@playwright/test";

const playersKey = "mon-galop-1-joueurs";
const oldProfile = {
  id: "profil-lea-2026", name: "Léa",
  progress: { fers: 12, sound: false, best: { corps: { s: 6, t: 6 } }, pony: { robe: "bai", name: "Caramel" } },
};

function primary(page: Page) {
  return page.locator(".home-primary");
}

function mainMenu(page: Page) {
  return page.getByRole("navigation", { name: "Navigation principale" });
}

function newMission(page: Page) {
  return page.locator(".mission-card").getByRole("button", { name: "Commencer ma mission" });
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
  await expect(primary(page)).toHaveAttribute("aria-label", "Jouer · Le corps du cheval");
  await expect(page.getByRole("button", { name: /Caramel.*Mon poney/ })).toBeVisible();
  expect(await primary(page).evaluate(button => button.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
  await newMission(page).click();
  await page.getByRole("button", { name: "Le bouchon" }).click();
  await expect(page.locator(".mission-note")).toContainText("caoutchouc");

  const refreshed = await context.newPage();
  await refreshed.goto("/");
  await expect(primary(refreshed)).toHaveAttribute("aria-label", "Continuer ma mission");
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
  await mainMenu(refreshed).getByRole("button", { name: "Moi" }).click();
  await expect(refreshed.locator(".me-stats")).toContainText("2 / 9 rosettes");
  await mainMenu(refreshed).getByRole("button", { name: "Parcours" }).click();
  await refreshed.getByRole("button", { name: "Voir ma rosette" }).click();
  await expect(refreshed.locator("#fers-n")).toHaveText("13");
  await refreshed.getByRole("button", { name: "Apprendre à mener mon poney" }).click();
  await expect(refreshed.locator(".stage")).toContainText("À pied");
});

test("importe les profils dans un autre navigateur et ne remplace pas une partie", async ({ page, browser }) => {
  await begin(page);
  await newMission(page).click();
  await page.getByRole("button", { name: "L'étrille" }).click();
  await page.getByRole("button", { name: "Parcours", exact: true }).click();
  await mainMenu(page).getByRole("button", { name: "Moi" }).click();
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
    await expect(primary(tablet)).toHaveAttribute("aria-label", "Continuer ma mission");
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
  await newMission(page).click();
  await expect(page.getByRole("heading", { name: /Quelle brosse décolle la boue/ })).toBeVisible();
  await page.getByRole("button", { name: "L'étrille" }).click();
  await page.getByRole("button", { name: "Frotter en petits ronds" }).click();
  await expect(page.locator(".mission-note")).toContainText("parties charnues");
});

test("ouvre les fiches existantes et revient à la bonne leçon", async ({ page }) => {
  await begin(page);
  const progress = page.getByRole("progressbar", { name: "Thèmes réussis à 80 % ou plus" });
  await expect(progress).toHaveAttribute("aria-valuenow", "1");
  await expect(progress.locator("circle").last()).toHaveAttribute("stroke-dashoffset", "87.5");

  await mainMenu(page).getByRole("button", { name: "Fiches" }).click();
  await expect(mainMenu(page).getByRole("button", { name: "Fiches" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Fiches de révision" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Imprimer les fiches" })).toBeVisible();
  await expect(page.locator(".revision-sheet")).toHaveCount(8);
  await expect(page.getByRole("button", { name: "Revoir la leçon À pied" })).toBeVisible();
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
  await mainMenu(page).getByRole("button", { name: "Jeux" }).click();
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
        if (this.matches(".home-ready .ring circle:last-of-type, .stage h2")) this.setAttribute("data-test-animated", "");
        return Reflect.apply(animate, this, args);
      };
    });
    await begin(page);
    await expect(page.locator(".home-ready .ring circle:last-of-type")).toHaveAttribute("data-test-animated", "");
    await newMission(page).click();
    await expect(page.locator(".stage h2")).toHaveAttribute("data-test-animated", "");
  });

  test("affiche le poney en 3D et change d’allure et de caméra", async ({ page }) => {
    await begin(page);
    const webgl = await page.evaluate(() => !!document.createElement("canvas").getContext("webgl2"));
    test.skip(!webgl, "Ce navigateur de test ne fournit pas WebGL 2.");
    const errors: Error[] = [];
    page.on("pageerror", error => errors.push(error));
    await mainMenu(page).getByRole("button", { name: "Jeux" }).click();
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

test("retrouve la carte, le parcours alterné et les quatre onglets sur téléphone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByLabel(/choisis un pseudo/i).fill("Camille");
  await page.getByRole("button", { name: "En selle !" }).click();

  await expect(page.locator(".home-ready")).toHaveCSS("background-color", "rgb(31, 107, 76)");
  await expect(primary(page)).toHaveAttribute("aria-label", "Jouer · Le corps du cheval");
  await expect(page.locator(".duo-tiles button")).toHaveCount(2);
  await expect(page.locator(".route-stop").nth(1)).toHaveClass(/right/);
  await expect(mainMenu(page).getByRole("button")).toHaveText(["Parcours", "Jeux", "Fiches", "Moi"]);
  await expect(mainMenu(page)).toHaveCSS("position", "fixed");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("chasse aux étoiles sur petit écran avec reprise, indice et tour bonus", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await begin(page);
  await primary(page).click();
  const repere = (i: number) => page.getByRole("button", { name: new RegExp("Repère " + i) });
  const next = page.getByRole("button", { name: "Suivant" });
  await repere(2).click();
  await expect(page.getByRole("status").filter({hasText:"garrot"})).toBeVisible();
  await page.reload();
  await expect(primary(page)).toHaveAccessibleName("Continuer · Le corps du cheval");
  await primary(page).click();
  await expect(repere(2)).toBeDisabled();
  await repere(1).press("Enter");
  await next.click();
  await repere(3).click();
  await next.click();
  await repere(2).click();
  await page.getByRole("button",{name:"Tour bonus"}).click();
  await expect(page.getByRole("heading",{name:"Montre les oreilles."})).toBeVisible();
  await repere(1).click();
  await page.getByRole("button",{name:"Voir mes étoiles"}).click();
  await expect(page.locator(".hunt-prize")).toContainText("3 / 24 étoiles");
  await expect(page.getByRole("button", {name:"Je réessaie sans indice"})).toBeVisible();
  await page.getByRole("button",{name:"Les robes"}).click();
  await expect(page.locator(".picture-choices")).not.toContainText("Alezan");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole("button",{name:/Corps roux/}).click();
  await expect(page.locator(".picture-choices")).toContainText("Alezan");
});

test("chaque repère du club ouvre son rappel et revient à la même ligne", async ({ page }) => {
  await begin(page);
  await page.getByRole("button", {name:"Mes repères au club", exact:true}).click();
  const links = page.getByRole("button", {name:/^Revoir · /});
  await expect(links).toHaveCount(40);
  for (let i=0; i<40; i++) {
    await links.nth(i).click();
    await expect(page.getByRole("heading", {level:2})).toBeVisible();
    await page.getByRole("button", {name:"Mes repères", exact:true}).click();
    await expect(links.nth(i)).toBeFocused();
  }
  await expect(page.locator(".obj.ok")).toHaveCount(0);
});

test("la piste reprend au bon plot, accepte le clavier et inverse ses virages", async ({ page }) => {
  await page.setViewportSize({width:320,height:640});
  await page.emulateMedia({reducedMotion:"reduce"});
  await begin(page);
  await mainMenu(page).getByRole("button", {name:"Jeux"}).click();
  await page.getByRole("button", {name:/La piste aux plots/}).click();
  const move = (name:string) => page.getByRole("button", {name,exact:true}).press("Enter");
  await move("Arrêt");
  await expect(page.getByRole("status").filter({hasText:"Indice"})).toContainText("Tout droit");
  await move("Tout droit");
  await move("À droite");
  await expect(page.getByRole("heading", {name:/Vise le plot 3/})).toBeVisible();
  await page.reload();
  await expect(primary(page)).toHaveAccessibleName("Continuer · La piste aux plots");
  await primary(page).click();
  await expect(page.getByRole("heading", {name:/Vise le plot 3/})).toBeVisible();
  for (const action of ["Tout droit","À droite","À gauche","Arrêt"]) await move(action);
  await expect(page.getByRole("heading", {name:"Parcours terminé !"})).toBeVisible();
  await move("Essayer le parcours miroir");
  for (const action of ["Tout droit","À gauche","Tout droit","À gauche","À droite","Arrêt"]) await move(action);
  await expect(page.getByRole("heading", {name:"Parcours terminé !"})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("quatre profils et le bouton de départ restent visibles à 320 pixels", async ({ page }) => {
  await page.setViewportSize({width:320,height:640});
  await page.goto("/");
  for (const name of ["Iris","Lou","Pistou"]) {
    await page.getByPlaceholder("Ton pseudo").fill(name);
    await page.getByRole("button", {name:"En selle !"}).click();
    await mainMenu(page).getByRole("button",{name:"Moi"}).click();
    await page.getByRole("button",{name:/Changer de joueur/}).click();
  }
  await expect(page.locator(".player-card")).toHaveCount(4);
  for(const card of await page.locator(".player-card").all()) await expect(card).toBeInViewport({ratio:1});
  const submit=page.getByRole("button",{name:"En selle !"});
  await expect(submit).toBeInViewport({ratio:1});
  const input=page.getByPlaceholder("Ton pseudo");
  await input.fill("   ");
  await submit.click();
  await expect(input).toHaveAttribute("aria-invalid","true");
  await input.fill("pistou");
  await expect(page.locator("#player-error")).toBeEmpty();
  await input.press("Enter");
  await expect(page.getByRole("button",{name:/Pistou · Mon profil/})).toBeVisible();
});
