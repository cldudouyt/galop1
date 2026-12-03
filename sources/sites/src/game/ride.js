import { $, esc } from "./illustrations.js";
import { flag, hush, myColors, myName, resetActivity, shell } from "./app.js";
import { gaitPlayer, updateGaitPlayer } from "./gaits.js";
import { mountRideCourse, rideCoursePanel } from "./ride-course.js";

let ride3D = null;
let chooseRideGait = null;

function stopRide() {
  chooseRideGait = null;
  if (!ride3D) return;
  ride3D.stop();
  ride3D = null;
}

async function render3D() {
  hush(); resetActivity(); flag("ride");
  shell("Balade en 3D", `
    <h2 class="prompt">En balade avec ${esc(myName())} !</h2>
    ${gaitPlayer("pas", "ride", rideCoursePanel)}
    <div class="chips cam-ctl" role="group" aria-label="Angle de vue" hidden>
      <span class="hint">Vue</span>${[["cote", "Côté"], ["derriere", "Derrière"], ["devant", "Devant"]].map(([key, name]) => `<button class="chip ${key === "cote" ? "on" : ""}" data-act="cam3" data-v="${key}" aria-pressed="${key === "cote"}">${name}</button>`).join("")}
    </div>
    <p class="hint">Observe ses jambes. Au trot, la cavalière se lève et se rassoit en rythme. Au galop, elle se met en équilibre sur ses étriers.</p>
    <div class="row-end"><button class="btn" data-act="lesson" data-id="acheval" data-resume>Revoir la leçon</button><button class="btn main" data-act="home">Retour au parcours</button></div>`,
    "En balade avec ton poney. Choisis une allure pour observer ses jambes.");
  const player = $(".gait-player");
  chooseRideGait = mountRideCourse(player.querySelector(".ride-course"));
  const message = player.querySelector(".ride-message");
  try {
    const modulePath = "/assets/ride-scene-cl1fx13l.js";
    const { mount3D } = await import(/* @vite-ignore */ modulePath);
    if (!player.isConnected) return;
    ride3D = mount3D(player.querySelector(".visual"), myColors(), player.dataset.gait);
  } catch {
    if (!player.isConnected) return;
  }
  if (ride3D) {
    ride3D.setMotion(player.dataset.paused === "true", Number(player.dataset.speed));
    $("#app .cam-ctl").hidden = false;
    message.textContent = "Glisse sur l’image ou choisis une vue pour tourner autour de ton poney.";
  } else {
    if (!player.querySelector(".visual > svg")) updateGaitPlayer(player, player.dataset.gait);
    message.textContent = "La 3D est indisponible sur cet appareil. Tu peux observer les allures dans le dessin.";
  }
}

export { chooseRideGait, render3D, ride3D, stopRide };
