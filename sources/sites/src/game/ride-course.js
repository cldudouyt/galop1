import { GAITS } from "./gaits.js";

const courses = [
  {
    name: "Les repères du manège",
    steps: [
      ["arret", "Le montoir", "Attends, immobile, que tout le monde soit prêt."],
      ["pas", "La piste", "Pars à l’allure la plus lente."],
      ["trot", "La grande ligne droite", "Prends l’allure intermédiaire, entre le pas et le galop."],
      ["pas", "Le retour au club", "Ralentis pour rentrer tranquillement."],
      ["arret", "La fin de la reprise", "Immobilise ton poney pour terminer."]
    ]
  },
  {
    name: "Le rythme des sabots",
    steps: [
      ["pas", "Le départ", "Les sabots se posent un par un, en quatre temps."],
      ["trot", "La piste", "Les sabots se posent par paires diagonales, en deux temps."],
      ["galop", "La ligne droite", "Compte trois temps, puis un instant où les quatre sabots sont en l’air."],
      ["trot", "Le retour", "Retrouve les deux temps avant de repasser au pas."],
      ["pas", "La dernière longueur", "Retrouve les quatre temps pour rentrer calmement."],
      ["arret", "La fin du parcours", "Les quatre sabots restent posés au sol."]
    ]
  }
];

export function rideCoursePanel(controls) {
  return `<section class="ride-course" aria-labelledby="ride-course-title">
    <h3 id="ride-course-title">Les défis d’allure</h3>
    <p id="ride-course-clue">Choisis l’allure demandée à chaque repère.</p>
    <progress data-course-progress aria-label="Repères validés" hidden></progress>
    ${controls}
    <p class="ride-course-status" data-course-status role="status" hidden></p>
    <div class="ride-course-actions">
      <button class="btn main" type="button" data-course-next>Jouer au premier parcours</button>
      <button class="btn" type="button" data-course-free hidden>Balade libre</button>
    </div>
  </section>`;
}

export function mountRideCourse(panel) {
  const title = panel.querySelector("h3");
  const prompt = panel.querySelector("#ride-course-clue");
  const progress = panel.querySelector("[data-course-progress]");
  const status = panel.querySelector("[data-course-status]");
  const next = panel.querySelector("[data-course-next]");
  const free = panel.querySelector("[data-course-free]");
  const controls = panel.querySelector(".gait-ctl");
  const gaitButtons = controls.querySelectorAll("button");
  let courseIndex = 0;
  let stepIndex = 0;
  let phase = "free";
  let missed = false;
  let firstTries = 0;

  function showStep() {
    const { name, steps } = courses[courseIndex];
    const [, marker, clue] = steps[stepIndex];
    phase = "answer";
    missed = false;
    title.textContent = name;
    prompt.textContent = `Repère ${stepIndex + 1} sur ${steps.length} · ${marker}. ${clue}`;
    progress.hidden = false;
    progress.max = steps.length;
    progress.value = stepIndex;
    status.textContent = "";
    status.hidden = false;
    next.hidden = true;
    free.hidden = false;
    controls.setAttribute("aria-describedby", "ride-course-clue");
    gaitButtons.forEach(button => { button.disabled = false; });
    controls.querySelector("[aria-pressed=true]").focus();
  }

  next.addEventListener("click", () => {
    if (phase === "complete") {
      courseIndex = (courseIndex + 1) % courses.length;
      stepIndex = 0;
      firstTries = 0;
    } else if (phase === "validated") {
      stepIndex++;
    }
    showStep();
  });

  free.addEventListener("click", () => {
    phase = "free";
    courseIndex = stepIndex = firstTries = 0;
    title.textContent = "Les défis d’allure";
    prompt.textContent = "Choisis l’allure demandée à chaque repère.";
    progress.hidden = true;
    status.textContent = "";
    status.hidden = true;
    free.hidden = true;
    next.textContent = "Jouer au premier parcours";
    next.hidden = false;
    controls.removeAttribute("aria-describedby");
    gaitButtons.forEach(button => { button.disabled = false; });
    next.focus();
  });

  return gait => {
    if (phase === "validated" || phase === "complete") return false;
    if (phase === "free") return true;
    const { steps } = courses[courseIndex];
    const [target] = steps[stepIndex];
    if (gait !== target) {
      missed = true;
      status.textContent = `${GAITS[gait].name} · ${GAITS[gait].beats} Réessaie avec l’indice.`;
      return true;
    }

    if (!missed) firstTries++;
    progress.value = stepIndex + 1;
    const finished = progress.value === steps.length;
    phase = finished ? "complete" : "validated";
    controls.removeAttribute("aria-describedby");
    status.textContent = finished
      ? `Parcours terminé ! ${firstTries} repère${firstTries === 1 ? "" : "s"} sur ${steps.length} du premier coup.`
      : `Repère validé ! ${GAITS[gait].beats}`;
    next.textContent = finished
      ? courseIndex === 0 ? "Jouer au défi des sabots" : "Rejouer les repères du manège"
      : "Repère suivant";
    next.hidden = false;
    next.focus();
    gaitButtons.forEach(button => { button.disabled = true; });
    return true;
  };
}
