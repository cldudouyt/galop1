import { examReport, remember, forget } from "./review-model.js";
import { trailSize } from "./trail-model.js";
import { OBJ } from "./objectives.js";
import { club } from "./club-content.js";
import { huntAction, nextHunt, starIcon, starStrip, startHunt, totalStars } from "./hunt.js";
import { starCount } from "./hunt-model.js";
import { welcome, logotype, introSpeech } from "./welcome.js";
import { jjDays, jjLabel, jjOpen, jjTick, pxStart, pxPick, pxNext } from "./club-exam.js";
import { animateFeedback, animateHorseshoe, animateHub, animateScreen, bumpCounter, reducedMotion } from "../animations";
import { mountClubNavigation, mountHome, mountRevisionSheets, unmountScreen } from "../ui";
import { gaitQ, gaitQuestionVisual, pauseGait, scene, seekFootfall, showFootfall, startHooves, stopHooves, updateGaitPlayer } from "./gaits.js";
import { LEGACY_KEY, activePlayer, backupControls, choosePlayer, exportProfiles, importProfiles, openPlayer, prog, readStorage, refreshPlayers, saveProg, sessionPlayer } from "./progress.js";
import { $, ALL_ROBES, ART, BASIC_ROBES, BOXES, MATERIEL, PARTS, ROBES, TOOL, TRUNK, UID, art, cap, esc, horse, pick, resumeDrawingIds, rnd, shuffle } from "./illustrations.js";
import { chooseRideGait, render3D, ride3D, stopRide } from "./ride.js";
import { questionInfo, ACHEVAL, ACHEVAL_PLUS, AIDES, CLUB, CLUB_SCENES, DIAGRAMS, LESSONS, MENER, MENER_PLUS, PANSAGE_ORDRE, PANSAGE_QCM, PIED_SCENES, POSTURES, SECURITE, SECU_CHEVAL, SELLE_SCENES, THEMES, VIE, diagramQ, qcm, robeQ, tip, toolQ, vf } from "./lessons.js";
import { dailyAnswer, dailyNext, dailyStatus, reviewDailyQuestion, startDaily } from "./daily.js";
import { closeGroomMission, finishGroomStep, groomMissionCard, practiceGroomMission, selectMissionTool, showGroomDemo, startGroomMission } from "./mission.js";
import { answerEntry, answerGroup, renderSavedAnswers } from "./answers.js";

/* =========================================================
   Progression
   ========================================================= */
const reduced = reducedMotion;

/* =========================================================
   Voix et sons
   ========================================================= */
const canSpeak = "speechSynthesis" in window;
function speak(text) { if (!canSpeak) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = "fr-FR"; u.rate = .92; speechSynthesis.speak(u); } catch (e) {} }
function hush() { if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {} stopHooves(); }
const plain = html => { const d = document.createElement("div"); d.innerHTML = html.replace(/<\/(li|p)>/g, " "); return d.textContent.replace(/\s+/g, " ").trim(); };

let AC = null;
function audio() {
  if (!prog.sound) return null;
  try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; }
  return AC;
}
function clop(t, v = 1) {
  const a = audio(); if (!a) return;
  const len = .08, buf = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 5);
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 700 + Math.random() * 350; f.Q.value = 1.4;
  const g = a.createGain(); g.gain.value = .9 * v;
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(Math.max(t, a.currentTime));
}
function tone(freqs, type, gap, dur, vol) {
  const a = audio(); if (!a) return;
  freqs.forEach((fr, i) => {
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * gap;
    o.type = type; o.frequency.value = fr;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
  });
}
const sfx = {
  good: () => tone([659, 880, 1175], "sine", .08, .35, .16),
  bad: () => tone([392, 330], "triangle", .14, .3, .1),
  win: () => tone([523, 659, 784, 1047, 1319, 1568], "sine", .09, .5, .16),
  pop: () => tone([988], "sine", 0, .1, .08)
};

/* =========================================================
   Effets de jeu
   ========================================================= */
function confetti(n = 90) {
  if (reduced()) return;
  const c = document.createElement("canvas"); c.className = "confetti"; document.body.appendChild(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext("2d");
  const cols = ["#f0b429", "#d93b3b", "#2c7a56", "#3b7dd8", "#ffffff", "#ff8ac2"];
  const P = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * W * .4, y: H * .5, vx: (Math.random() - .5) * 16, vy: -Math.random() * 15 - 5,
    r: Math.random() * 6.28, vr: (Math.random() - .5) * .3, s: 7 + Math.random() * 7, c: cols[Math.floor(Math.random() * cols.length)], shoe: Math.random() < .22 }));
  let f = 0;
  (function loop() {
    if (!c.isConnected) return;
    x.clearRect(0, 0, W, H);
    P.forEach(p => {
      p.vy += .42; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx *= .99;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r);
      if (p.shoe) { x.strokeStyle = "#7a5a30"; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.arc(0, 0, 9, Math.PI * .8, Math.PI * .2); x.stroke(); }
      else { x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      x.restore();
    });
    if (++f < 120) requestAnimationFrame(loop); else c.remove();
  })();
}
function flyFer(from) {
  const to = $("#fers"); if (!from || !to || reduced()) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  const el = document.createElement("div"); el.className = "flyfer"; el.innerHTML = ICON_FER; document.body.appendChild(el);
  const sx = a.left + a.width / 2 - 18, sy = a.top + a.height / 2 - 18, ex = b.left + 8, ey = b.top + 2;
  el.style.left = sx + "px"; el.style.top = sy + "px";
  el.setAttribute("aria-hidden", "true");
  animateHorseshoe(el, ex - sx, ey - sy);
  setTimeout(() => { const counter = $("#fers"); if (counter) bumpCounter(counter); }, 640);
}
const mascot = ok => `<div class="mascot ${ok ? "nod" : "tilt"}">${horse({ viewBox: "30 -2 160 172", colors: myColors(), ears: ok ? "avant" : null, label: myName() })}</div>`;

const ICON_FER = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 28 C3 20 3 9 9 5 C12 3 20 3 23 5 C29 9 29 20 24 28" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="7.5" cy="18" r="1.3" fill="var(--accent)"/><circle cx="24.5" cy="18" r="1.3" fill="var(--accent)"/><circle cx="10" cy="9" r="1.3" fill="var(--accent)"/><circle cx="22" cy="9" r="1.3" fill="var(--accent)"/></svg>`;
const ICON_SPEAK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const ICON_NOTE = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/>${on ? "" : `<path d="M3 3l18 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`}</svg>`;
function rosette(on, cls = "rosette") {
  const c = on ? "#d93b3b" : "var(--line)", c2 = on ? "#f0b429" : "var(--surface-2)";
  return `<svg class="${cls}" viewBox="0 0 40 48" aria-hidden="true"><path d="M13 26 L7 46 L14 42 L18 47 L20 28 Z M27 26 L33 46 L26 42 L22 47 L20 28 Z" fill="${c}"/><circle cx="20" cy="17" r="15" fill="${c}"/><circle cx="20" cy="17" r="10" fill="${c2}"/><circle cx="20" cy="17" r="5" fill="${c}"/></svg>`;
}
function earned(id) { const b = prog.best[id]; return !!b && b.s / b.t >= 0.8; }

/* =========================================================
   Écrans
   ========================================================= */
let S = null, L = null;
const current = { speak: "" };

function resetActivity() {
  S = L = BZ = null;
}

function playerEffect(callback, delay) {
  const player = activePlayer;
  setTimeout(() => { if (activePlayer === player && !$("#new-player")) callback(); }, delay);
}

function renderPlayers() {
  hush();
  stopRide();
  S = L = BZ = null;
  document.querySelectorAll(".toast, .flyfer, .confetti").forEach(effect => effect.remove());
  const { players, legacyClaimed } = refreshPlayers();
  const previous = !legacyClaimed && readStorage(LEGACY_KEY);
  unmountScreen();
  $("#app").classList.remove("has-tabs");
  current.speak = introSpeech;
  $("#app").innerHTML = welcome({ players, previous, back: !!activePlayer,
    readIcon: canSpeak ? ICON_SPEAK : "", backups: backupControls() });
  $("#player-title").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function soundButton() {
  return `<button class="btn round" data-act="sound" aria-label="${prog.sound ? "Couper les sons" : "Remettre les sons"}" title="Sons">${ICON_NOTE(prog.sound)}</button>`;
}

function clubHeader() {
  return `<header class="top club-top">
    <button class="logo" data-act="home" aria-label="Mon Galop 1 · parcours">${logotype}</button>
    <div class="top-r">${soundButton()}
      <span class="fers" id="fers" title="Tes fers à cheval">${ICON_FER}<span id="fers-n">${prog.fers}</span></span>
      <button class="player-link" data-act="profile" aria-label="${esc(activePlayer.name)} · Mon profil"><span class="avatar">${miniPony()}</span><span>${esc(activePlayer.name)}</span></button>
    </div>
  </header>`;
}
function header(compact = false) {
  return `<div class="top">
    <button class="logo" data-act="home" aria-label="Mon Galop 1 · parcours"><span class="avatar">${miniPony()}</span><span class="logo-title"><small>Bonjour ${esc(activePlayer.name)}</small>Mon Galop 1</span></button>
    <div class="top-r">
      ${compact ? "" : soundButton()}
      <span class="fers" id="fers" title="Tes fers à cheval">${ICON_FER}<span id="fers-n">${prog.fers}</span></span>
    </div></div>`;
}
function shell(title, inner, speakText, dotsHtml, color) {
  const previousHeading = $(".stage h2")?.textContent;
  const oldBar = $(".bar progress"), previousProgress = oldBar ? { value: oldBar.value, max: oldBar.max } : null;
  stopRide();
  $("#app").style.setProperty("--tc", color || "#2c7a56");
  $("#app").classList.remove("has-tabs");
  unmountScreen();
  $("#app").innerHTML = `${header()}
    <div class="bar">
      <button class="btn" data-act="home">Parcours</button>
      <div class="dots">${dotsHtml || ""}</div>
      ${canSpeak ? `<button class="btn speak" data-act="speak" aria-label="Lire à voix haute">${ICON_SPEAK}</button>` : ""}
    </div>
    <section class="stage" aria-label="${esc(title)}"><h1 class="theme-name">${esc(title)}</h1>${inner}</section>`;
  current.speak = speakText;
  const gait = $(".gait-player");
  if (gait) showFootfall(gait);
  const heading = $(".stage h2");
  if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  animateScreen($("#app"), previousHeading, previousProgress);
  window.scrollTo(0, 0);
}

const MAP_ICON = {
  corps: () => horse({ viewBox: "36 -2 150 165", colors: ROBES.alezan.colors }),
  // Les 3 robes du Galop 1 : alezan, bai (crins noirs), noir
  robes: () => `<svg viewBox="0 0 48 48" role="img" aria-label="Alezan, bai et noir"><circle cx="16" cy="19" r="11" fill="${ROBES.alezan.colors.body}" stroke="#fff" stroke-width="2"/><path d="M10 12c3-3 8-4 12-2" stroke="${ROBES.alezan.colors.mane}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="32" cy="19" r="11" fill="${ROBES.bai.colors.body}" stroke="#fff" stroke-width="2"/><path d="M26 12c3-3 8-4 12-2" stroke="${ROBES.bai.colors.mane}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="32" r="11" fill="${ROBES.noir.colors.body}" stroke="#fff" stroke-width="2"/><path d="M18 25c3-3 8-4 12-2" stroke="#5a524c" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,
  materiel: () => art("selle"),
  pansage: () => art("etrille"),
  securite: () => horse({ viewBox: "36 -2 150 165", colors: ROBES.bai.colors, ears: "arriere" }),
  apied: () => art("licol"),
  acheval: () => art("etriers"),
  // L'écurie du club
  vie: () => `<svg viewBox="-5 -3 58 58" role="img" aria-label="L'écurie du club"><path d="M5 22L24 8l19 14v19H5z" fill="#c0463c" stroke="#7d2a23" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 23L24 7l21 16" fill="none" stroke="#f4ead7" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="16" y="25" width="16" height="16" fill="#f4ead7"/><path d="M16 25l16 16M32 25L16 41" stroke="#c0463c" stroke-width="2"/><rect x="16" y="25" width="16" height="16" fill="none" stroke="#7d2a23" stroke-width="1.5"/><circle cx="24" cy="17" r="3" fill="#f4ead7" stroke="#7d2a23"/><path d="M2 41h44" stroke="#6b8f3e" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  examen: () => rosette(true, "map-rosette")
};

const FFE_GUIDE = "https://www.ffe.com/system/files/presse/guides-federaux/GALOP_1_GUIDE_FEDERAL_EXTRAITS.pdf";

function stepProgress(label, step, total) {
  return `<div class="step-progress" aria-label="${label} ${step} sur ${total}">
    <span>${label} ${step} / ${total}</span>
    <progress max="${total}" value="${step}" aria-hidden="true"></progress>
  </div>`;
}

function mountNavigation(active) {
  mountClubNavigation($("#galop-tabs"), active);
}

const navigationSlot = '<div id="galop-tabs"></div>';
const ICON_FLAME = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-6 1-9.5z" fill="#ff7a2f"/><path d="M12 12c.6 1.8 2.5 2.6 2.5 4.6a2.5 2.5 0 0 1-5 0c0-1.3.8-2 1.5-2.6.1 1 .5 1.4 1 1.4 0-1.2-.4-2.2 0-3.4z" fill="#ffd34d"/></svg>`;
// Icônes des jeux : un dessin par activité (obstacle = épreuves, flèche de reprise = erreurs, chemin = balade)
const ICON_JUMP = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="2.4" height="15" rx="1" fill="#2f6b4f"/><rect x="18.6" y="6" width="2.4" height="15" rx="1" fill="#2f6b4f"/><rect x="2" y="12" width="20" height="2.6" rx="1.3" fill="#fff" stroke="#b8322a" stroke-width=".8"/><path d="M5.5 12h3v2.6h-3zM11 12h3v2.6h-3zM16.5 12h2v2.6h-2z" fill="#d9473d"/><path d="M1.5 21h21" stroke="#8a6a3a" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const ICON_RETRY = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#efe4f7"/><path d="M17.6 9.2A6.2 6.2 0 1 0 18 14" fill="none" stroke="#7b3fa0" stroke-width="2.2" stroke-linecap="round"/><path d="M18.6 4.8l-.6 4.8-4.7-.9z" fill="#7b3fa0"/><path d="M10.6 10.2a1.6 1.6 0 1 1 2.2 1.5c-.6.3-.8.6-.8 1.2" fill="none" stroke="#7b3fa0" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="15.2" r=".95" fill="#7b3fa0"/></svg>`;
const ICON_TRAIL = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="17.5" cy="6" r="2.6" fill="#f2b33d"/><path d="M1 15.5c3-4 6-5 9-2.5 2.5-3 6.5-4.5 13 0V22H1z" fill="#7fb069"/><path d="M1 18c4-3 8-2.5 11-1 3 1.5 6.5 1 11-1.5V22H1z" fill="#4f8a3c"/><path d="M12 22c-.6-2 .4-3.4 2.6-4.4" fill="none" stroke="#e8d3a3" stroke-width="2.2" stroke-linecap="round"/><path d="M5 11.5v-3M5 8.5l-1.6 2M5 8.5l1.6 2" stroke="#2f5d2a" stroke-width="1.2" stroke-linecap="round"/></svg>`;
const ICON_CHECKLIST = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="19" rx="2.5" fill="#fff" stroke="#2c7a56" stroke-width="1.6"/><rect x="8.5" y="1.6" width="7" height="3.4" rx="1.2" fill="#2c7a56"/><path d="M7 10l1.5 1.5L11 9M7 16l1.5 1.5L11 15" fill="none" stroke="#2c7a56" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 10.5h4M13 16.5h4" stroke="#9fc6b2" stroke-width="1.6" stroke-linecap="round"/></svg>`;
const ICON_NOTEBOOK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H18a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 19.5z" fill="#efe4f7" stroke="#7b3fa0" stroke-width="1.5"/><path d="M8 2v20" stroke="#7b3fa0" stroke-width="1.5"/><path d="M11 8h6M11 12h6M11 16h4" stroke="#7b3fa0" stroke-width="1.5" stroke-linecap="round"/></svg>`;
const ICON_BOOK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5.5c3.5-1.6 6.8-1.4 10 .8v15c-3.2-2.2-6.5-2.4-10-.8z" fill="#e3effb" stroke="#2e6fb5" stroke-width="1.4" stroke-linejoin="round"/><path d="M22 5.5c-3.5-1.6-6.8-1.4-10 .8v15c3.2-2.2 6.5-2.4 10-.8z" fill="#fff" stroke="#2e6fb5" stroke-width="1.4" stroke-linejoin="round"/><text x="7" y="15.5" font-size="7" font-weight="700" text-anchor="middle" fill="#2e6fb5" font-family="sans-serif">A</text><path d="M14.5 10h5M14.5 13h5M14.5 16h3.5" stroke="#8fb5de" stroke-width="1.3" stroke-linecap="round"/></svg>`;
const ICON_PLAYERS = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.5" cy="7.5" r="3.4" fill="#557063"/><path d="M2 20c0-4 2.9-6.5 6.5-6.5S15 16 15 20z" fill="#557063"/><circle cx="16.5" cy="8.5" r="3" fill="#a8bdb2"/><path d="M13.6 14.3c.9-.5 1.9-.8 2.9-.8 3.2 0 5.5 2.3 5.5 6.5h-5.2" fill="#a8bdb2"/></svg>`;
const ICON_STICKER = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" fill="#fde7e4" stroke="#c4524b" stroke-width="1.5" stroke-linejoin="round"/><path d="M16 3v3.5A1.5 1.5 0 0 0 17.5 8H21" fill="#f7c3bd" stroke="#c4524b" stroke-width="1.5" stroke-linejoin="round"/><path d="M11 7.5l1.4 2.9 3.2.4-2.3 2.2.6 3.1-2.9-1.5-2.9 1.5.6-3.1-2.3-2.2 3.2-.4z" fill="#f2b33d" stroke="#a86f00" stroke-width=".8" stroke-linejoin="round"/></svg>`;
const ICON_BOLT = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2L4 14h6l-1 8 9-12h-6z" fill="#f2b33d" stroke="#8a5a00" stroke-width="1.2" stroke-linejoin="round"/></svg>`;

function dailyTiles(status) {
  const detail = { new: "3 questions", resume: "Partie en cours", done: "Fait aujourd’hui" }[status];
  return `<div class="duo-tiles">
    <button class="fun-tile daily" data-act="daily" style="--tc:#ff7a2f"><span class="fun-ico">${ICON_FLAME}</span><b>Défi du jour</b><small>${detail}</small></button>
    <button class="fun-tile" data-act="blitz" style="--tc:#e9a100"><span class="fun-ico">${ICON_BOLT}</span><b>Défi éclair</b><small>${prog.blitzBest ? "Record · " + prog.blitzBest : "60 secondes"}</small></button>
  </div>`;
}

function scoreFraction(id) {
  const best = prog.best[id];
  return best?.t > 0 ? Math.min(1, Math.max(0, best.s / best.t)) : 0;
}

function objectiveCounts() {
  const keys = OBJ.flatMap(([, list]) => list.map(([key]) => key));
  return { total: keys.length, done: keys.filter(key => prog.obj[key]).length };
}

function continuation(topics, exam, daily) {
  const mission = prog.groomMission;
  const saved = prog.activity;
  const currentTopic = THEMES.find(topic => topic.id === saved?.id);
  const tasks = {
    trail: prog.trail && {action:"trail",title:"La piste aux plots",subtitle:"À pied",lesson:"apied",
      tip:`Étape ${prog.trail.step + 1} sur ${trailSize} avec ${myName()}`,resume:true},
    hunt: prog.hunt && { action:"hunt", title:topics.find(t => t.id === prog.hunt.topic).name,
      subtitle:"Chasse aux étoiles", lesson:prog.hunt.topic,
      tip:prog.hunt.index >= 3 ? "À toi de jouer le tour bonus !" : `Défi ${prog.hunt.index+1} sur 3 · À toi de jouer !`, resume:true },
    "groom-mission": mission && (!mission.finished || !mission.seen) && {action:"groom-mission",title:"Mission pansage",subtitle:"Ma mission",tip:mission.finished ? "Ta rosette t’attend !" : `Outil ${mission.step+1} sur 4`,resume:true},
    daily: daily === "resume" && { action:"daily",title:"Défi du jour",subtitle:"Ma partie",resume:true },
    express: prog.attempts.express && {action:"express",title:"Révision express",subtitle:"Ma partie",resume:true},
    mistakes: prog.attempts.erreurs && {action:"mistakes",title:"Mes questions à revoir",subtitle:"Ma partie",resume:true},
    theme: currentTopic && { action:saved.action, title:currentTopic.name, lesson:currentTopic.id,
      subtitle:saved.action === "lesson" ? "Ma leçon" : "Mon entraînement", resume:true }
  };
  const last = Object.hasOwn(tasks,prog.lastGame) && tasks[prog.lastGame];
  const pending = last || Object.values(tasks).find(Boolean);
  if (pending) return pending;
  if (prog.mistakes?.length) {
    const n = Math.min(5, prog.mistakes.length);
    return {action:"mistakes", title:"Je réessaie sans indice", subtitle:"Mes révisions",
      tip:n === 1 ? "Une question à retrouver" : `${n} questions à retrouver`};
  }
  if (topics.every(topic => earned(topic.id)) && !earned(exam.id)) {
    return {action:"start",title:exam.name,subtitle:"Dernière étape",lesson:exam.id,tip:"10 questions pour la grande rosette."};
  }
  const hunt = nextHunt();
  if (hunt) return { action:"hunt",title:hunt.name,subtitle:"Chasse aux étoiles",lesson:hunt.id,
    tip:`Étape ${topics.indexOf(hunt)+1} sur 8 · 3 étoiles à trouver` };
  const next = topics.find(topic => !prog.lu[topic.id]) || topics.reduce((a,b) => scoreFraction(b.id) < scoreFraction(a.id) ? b : a);
  const lesson = !prog.lu[next.id];
  return { action:lesson ? "lesson" : "start", title:next.name, subtitle:lesson ? "Ma leçon" : "Mon entraînement", lesson:next.id };
}

function renderHome() {
  stopRide();
  resetActivity();
  hush();
  const topics = THEMES.filter(topic => !topic.exam);
  const exam = THEMES.find(topic => topic.exam);
  const daily = dailyStatus();
  const primary = continuation(topics, exam, daily);
  const activeTopic = primary.lesson || topics.find(topic => !earned(topic.id))?.id || exam.id;
  unmountScreen();
  const app = $("#app");
  app.classList.add("has-tabs");
  app.style.setProperty("--tc", "#216347");
  app.innerHTML = `<div class="pasture">${clubHeader()}
      <div id="galop-home"></div>
    </div>
    <div class="quick-play">
      ${groomMissionCard(true)}
      ${dailyTiles(daily)}
    </div>
    ${primary.action !== "mistakes" && prog.mistakes?.length ? `<button class="review-link" data-act="mistakes">Je révise mes questions difficiles (${prog.mistakes.length})</button>` : ""}
    <section class="route" aria-labelledby="route-title">
      <div id="route-progress"></div>
      <div class="club-route">
        ${THEMES.map((topic, index) => topicCard(topic, index, topic.id === activeTopic)).join("")}
      </div>
    </section>
    <footer class="parent">Ta progression est enregistrée dans ce navigateur. Ton moniteur t’accompagne pour les exercices avec un cheval. <a class="source-link" href="${FFE_GUIDE}">Programme de la FFE</a></footer>
    ${navigationSlot}`;
  mountHome($("#galop-home"), {
    pony: myName(), stars:totalStars(), completed: topics.filter(topic => earned(topic.id)).length,
    total: topics.length, lessonsRead: topics.filter(topic => prog.lu[topic.id]).length, examPassed: earned("examen"), primary
  });
  mountNavigation("home");
  window.scrollTo(0, 0);
  playerEffect(checkStickers, 600);
}

function topicCard(topic, index, active) {
  const best = prog.best[topic.id];
  const won = earned(topic.id);
  const attempt = prog.attempts[topic.id];
  const lessonRead = prog.lu[topic.id];
  const pendingLesson = !lessonRead && prog.pages[topic.id] > 0;
  const status = attempt ? "En cours" : best ? `${won ? "Rosette gagnée" : "Record"} · ${best.s} / ${best.t}` : "Rosette à 80 % de réussite";
  const stars = starCount(prog.flags,topic.id);
  const lessonLabel = pendingLesson ? "Reprendre la leçon" : "J’apprends";
  const gameLabel = attempt ? (topic.exam ? "Reprendre l’examen" : "Reprendre le jeu")
    : (topic.exam ? "Je passe l’examen" : "Je m’entraîne");
  const reverse = index % 2 === 1;
  return `<article class="route-stop ${reverse ? "right" : ""} ${topic.exam ? "exam" : ""}" style="--tc:${THEME_COLOR[topic.id]}">
    <div class="route-medal ${won ? "won" : ""} ${active ? "next" : ""}" aria-hidden="true">
      <div class="route-illustration">${MAP_ICON[topic.id]()}</div>${active ? '<span class="route-here">À toi !</span>' : ""}
    </div>
    <div class="stop-card">
      <div class="stop-title"><span class="step">${topic.exam ? "Dernière étape" : `Étape ${index + 1}`}</span>
      ${topic.exam ? "" : starStrip(stars)}</div>
      <h3>${esc(topic.name)}</h3><p>${esc(topic.desc)}</p>${topic.exam && jjDays() !== null && jjDays() >= 0 ? `<p class="jj-mini">Mon examen : ${esc(jjLabel())}</p>` : ""}
      <div class="route-state">${rosette(won)}<span>${status}</span>${lessonRead ? '<span class="route-read">✓ Leçon lue</span>' : ""}</div>
      <div class="meter mini" aria-hidden="true"><span style="width:${Math.round(scoreFraction(topic.id) * 100)}%"></span></div>
      <div class="acts">
        ${!topic.exam && (!prog.hunt || prog.hunt.topic === topic.id) ? `<button class="btn hunt-link" data-act="hunt" data-id="${topic.id}" aria-label="${stars === 3 ? 'Rejouer · ' : ''}Chasse aux étoiles · ${esc(topic.name)}">${stars === 3 ? 'Rejouer' : 'Les étoiles'}</button>` : ""}
        ${topic.exam ? '<button class="btn" data-act="guide">Comment ça se passe ?</button><button class="btn" data-act="jj-open">Le jour J</button><button class="btn" data-act="px-start">Examen pratique</button>'
          : `<button class="btn" data-act="lesson" data-id="${topic.id}" ${pendingLesson ? "data-resume" : ""} aria-label="${lessonLabel} · ${esc(topic.name)}">${lessonLabel}</button>`}
        <button class="btn main" data-act="start" data-id="${topic.id}" aria-label="${gameLabel} · ${esc(topic.name)}">${gameLabel}</button>
      </div>
    </div>
  </article>${topic.exam ? "" : `<svg class="route-link" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="${reverse ? "M80 0 C80 26 20 14 20 40" : "M20 0 C20 26 80 14 80 40"}" fill="none" stroke="var(--brand)" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`}`;
}

function hubShell(title, inner, active) {
  hush();
  resetActivity();
  stopRide();
  unmountScreen();
  const app = $("#app");
  app.classList.add("has-tabs");
  app.style.setProperty("--tc", "#216347");
  app.innerHTML = `${header(true)}<h1 class="hub-title" tabindex="-1">${esc(title)}</h1>${inner}${navigationSlot}`;
  current.speak = title;
  mountNavigation(active);
  $(".hub-title").focus({ preventScroll: true });
  animateHub(app);
  window.scrollTo(0, 0);
}

function clubTile(action, icon, title, detail, color) {
  return `<button class="fun-tile" data-act="${action}" style="--tc:${color}"><span class="fun-ico" aria-hidden="true">${icon}</span><b>${esc(title)}</b><small>${esc(detail)}</small></button>`;
}

function renderGames() {
  const mistakes = (prog.mistakes || []).length;
  hubShell("Jeux", `
    <button class="hunt-launch" data-act="hunt">${starIcon}<span>Chasse aux étoiles<small>${prog.hunt ? 'Continuer' : nextHunt() ? 'Jouer' : 'Rejouer'} · ${totalStars()} / 24 étoiles</small></span></button>
    ${dailyTiles(dailyStatus())}
    <div class="hub-grid">
      ${clubTile("express", rosette(true), "Révision express", prog.attempts.express ? "Reprendre la série" : "5 questions, à ton rythme", "#b58218")}
      ${clubTile("trail", art("licol"), "La piste aux plots", prog.trail ? "Continuer à pied" : "Guide ton poney à pied", "#168177")}
      ${clubTile("px-start", ICON_JUMP, "Examen pratique", prog.pxBest ? `Record : ${prog.pxBest} / 7` : "7 épreuves comme au club", "#216347")}
      ${clubTile("mistakes", ICON_RETRY, "Mes erreurs", mistakes ? `${mistakes} à revoir` : "Aucune erreur à revoir", "#9b59b6")}
      ${clubTile("ride3d", ICON_TRAIL, "Balade en 3D", "Deux parcours pour jouer avec les allures", "#e0484a")}
    </div>
    ${groomMissionCard()}
    <h2 class="section-title">S’entraîner par thème</h2>
    <div class="theme-list">${THEMES.map((topic, index) => {
      const best = prog.best[topic.id];
      return `<button class="theme-row" data-act="start" data-id="${topic.id}" style="--tc:${THEME_COLOR[topic.id]}">
        <span class="theme-dot" aria-hidden="true">${earned(topic.id) ? "✓" : index + 1}</span>
        <span>${esc(topic.name)}</span>${best ? `<small>${best.s} / ${best.t}</small>` : ""}
      </button>`;
    }).join("")}</div>`, "games");
}

function renderProfile() {
  const topics = THEMES.filter(topic => !topic.exam);
  const rosettes = topics.filter(topic => earned(topic.id)).length + Number(!!prog.groomMission?.finished);
  const objectives = objectiveCounts();
  const rank = level();
  hubShell("Moi", `
    <section class="me-card">
      <div class="pony-big">${miniPony()}</div>
      <div class="me-txt"><b>${esc(activePlayer.name)}</b><span>${esc(myName())} · ${rank.name}</span>
        ${rank.next ? `<div class="meter" aria-hidden="true"><span style="width:${rank.pct}%"></span></div><small>Encore ${rank.next.at - prog.fers} fers pour le niveau suivant</small>` : "<small>Niveau maximum !</small>"}</div>
    </section>
    <div class="me-stats"><span>${rosette(rosettes > 0)}<b>${rosettes} / ${topics.length + 1}</b> rosettes</span><span>${ICON_FER}<b>${prog.fers}</b> fers</span></div>
    <p class="hint prize-key">Une rosette par thème réussi et une pour la mission pansage. ${earned("examen") ? "Tu as aussi la grande rosette de l’examen blanc !" : "L’examen blanc a sa propre grande rosette."}</p>
    <div class="hub-grid">
      ${clubTile("hunt", starIcon, "Mes étoiles", `${totalStars()} / 24 étoiles`, "#e9a100")}
      ${clubTile("pony", miniPony(), "Mon poney", "Sa robe et son nom", "#b5652f")}
      ${clubTile("album", ICON_STICKER, "Mon album", `${STICKERS.filter(sticker => sticker.ok()).length} / ${STICKERS.length} autocollants`, "#d26b66")}
      ${clubTile("obj", ICON_CHECKLIST, "Mes objectifs", `${objectives.done} / ${objectives.total} cochés`, "#2c7a56")}
      ${clubTile("saved-answers", ICON_NOTEBOOK, "Mes réponses", "Retrouver mes essais", "#9b59b6")}
      ${clubTile("dico", ICON_BOOK, "Mon petit dico", `${DICO.length} mots du Galop 1`, "#2e86de")}
      ${clubTile("players", ICON_PLAYERS, "Changer de joueur", "Profils et sauvegardes", "#557063")}
    </div>
    <div class="row-start"><span class="profile-sound">Sons du jeu ${soundButton()}</span></div>
    ${factCard()}`, "profile");
}

function renderRevisionSheets() {
  hubShell("Fiches de révision", `
    <div class="row-start revision-actions"><button class="btn" data-act="print-sheets">Imprimer les fiches</button></div>
    <div id="galop-revision"></div>`, "revision-sheets");
  mountRevisionSheets($("#galop-revision"), speak, canSpeak, MAP_ICON);
}

/* ---------- Objectifs ---------- */
function renderObj(focusKey) {
  hush(); S = null; L = null;
  const nObj = OBJ.reduce((n, [, l]) => n + l.length, 0), okObj = OBJ.reduce((n, [, l]) => n + l.filter(([k]) => prog.obj[k]).length, 0);
  shell("Mes repères au club", `
    <h2 class="prompt">Quels gestes ai-je travaillés au club ?</h2>
    <p class="hint">Coche ces repères avec ton moniteur. Il vérifie tes gestes au club et valide ton Galop 1.</p>
    <div class="meter" role="img" aria-label="${okObj} objectifs sur ${nObj}"><span style="width:${Math.round(okObj / nObj * 100)}%"></span></div>
    <p><b>${okObj} sur ${nObj}</b> ${okObj === nObj ? "— Tout est coché, bravo !" : ""}</p>
    ${OBJ.map(([g, list]) => `<h3 class="section-title" style="font-size:22px">${g}</h3>
      <div class="obj-list">${list.map(([k, label, th]) => `<div class="obj ${prog.obj[k] ? "ok" : ""}">
        <button class="obj-box" data-act="objtoggle" data-k="${k}" aria-pressed="${!!prog.obj[k]}"><span class="tick">${prog.obj[k] ? "✓" : ""}</span>${esc(label)}</button>
        <button class="btn small" data-act="club-preview" data-k="${k}" aria-label="Revoir · ${esc(label)}">${th === "dico" ? "Dico" : "Revoir"}</button></div>`).join("")}</div>`).join("")}
    <p class="hint">Ton moniteur valide les gestes que tu as appris au club. <a class="source-link" href="${FFE_GUIDE}">Voir le programme FFE</a>.</p>`,
    "Mes repères au club. Coche avec ton moniteur ce que tu as travaillé au club.");
  if (focusKey) document.querySelector(`[data-act="club-preview"][data-k="${focusKey}"]`)?.focus();
}

// A quick look at a skill must not change the reading bookmark or mark a whole lesson read.
function previewObjective(key) {
  const skill = OBJ.flatMap(([, skills]) => skills).find(([id]) => id === key);
  if (!skill) return;
  const [, label, topic, index] = skill;
  if (topic === "dico") return renderDico(key);
  hush(); resetActivity();
  const page = LESSONS[topic][index];
  shell("Mes repères au club", `
    <h2 class="prompt">${esc(page.title)}</h2>
    <p class="hint">Au club avec mon moniteur · ${esc(label)}</p>
    ${page.visual?.() || ""}
    ${page.extra?.() || ""}
    <div class="lesson-text">${page.text}</div>
    <div class="row-start">
      <button class="btn main" data-act="obj" data-k="${key}">Mes repères</button>
      <button class="btn" data-act="lesson" data-id="${topic}">Toute la leçon</button>
    </div>`, page.title + ". " + plain(page.text), "", THEME_COLOR[topic]);
  page.onShow?.();
}
function renderGuide() {
  hush(); S = null; L = null;
  shell("L'examen du Galop 1", `
    <h2 class="prompt">Comment se passe le Galop 1 ?</h2>
    <div class="visual">${scene("trot", ROBES.gris.colors)}</div>
    <div class="lesson-text">
      <p>${club.exam}</p>
      <p>Le Galop 1 montre que tu sais t'occuper d'un cheval <b>à pied</b>, monter <b>à cheval</b> au pas et au trot, galoper quelques foulées, et que tu connais les <b>bases</b> sur le cheval.</p>
      <p>Souvent, il n'y a pas un grand jour d'examen : ton <b>moniteur t'observe pendant les cours</b>. Dans certains clubs, il y a une petite séance d'examen. Quand tout est bon, il valide ton galop, et il apparaît sur ta <b>licence FFE</b>.</p>
      <p>Ton moniteur regarde comment tu t'occupes de ton poney, comment tu le mènes à pied et comment tu te débrouilles en selle. Il peut aussi te poser des questions sur le cheval, le matériel et la sécurité.</p>
    </div>
    <h3 class="section-title" style="font-size:22px">Pour bien me préparer</h3>
    <div class="lesson-text"><ul>
      <li>Fais toutes les étapes du parcours, puis l'<b>examen blanc</b> sur ce site.</li>
      <li>Coche tes <b>objectifs</b> avec ton moniteur.</li>
      <li>Le jour J : casque, bottes, et surtout… <b>pas de panique</b> ! Tu fais ce que tu fais à chaque cours.</li>
    </ul></div>
    ${tip("Après le Galop 1, il y a le Galop 2, puis le 3… jusqu'au Galop 7 !")}
    <div class="row-end"><button class="btn" data-act="obj">Mes repères au club</button><button class="btn" data-act="jj-open">Ma check-list du jour J</button><button class="btn" data-act="px-start">Examen pratique</button><button class="btn main big" data-act="start" data-id="examen">Examen blanc</button></div>`,
    "Comment se passe le Galop 1 ? Souvent, ton moniteur t'observe pendant les cours. Quand tout est bon, il valide ton galop sur ta licence.");
}

/* ---------- Leçon ---------- */
function startLesson(id, resume = false) {
  prog.lastGame = "theme";
  hush(); S = null;
  const i = resume ? Math.max(0, Math.min(prog.pages[id] || 0, LESSONS[id].length - 1)) : 0;
  L = { id, i };
  renderLesson();
}
function renderLesson() {
  hush();
  const pages = LESSONS[L.id], p = pages[L.i], t = THEMES.find(x => x.id === L.id);
  const last = L.i === pages.length - 1;
  prog.pages[L.id] = L.i;
  if (last) {
    prog.lu[L.id] = true;
    if (prog.activity?.id === L.id && prog.activity.action === "lesson") delete prog.activity;
  } else {
    prog.activity = { id: L.id, action: "lesson" };
  }
  saveProg();
  const dots = stepProgress("Page", L.i + 1, pages.length);
  shell(t.name + " · J'apprends", `
    <h2 class="prompt">${esc(p.title)}</h2>
    ${p.visual ? p.visual() : ""}
    ${p.extra ? p.extra() : ""}
    <div class="lesson-text">${p.text}</div>
    ${p.tip ? tip(p.tip) : ""}
    ${last && lessonPool(L.id).length ? miniCheck(L.id) : ""}
    <div class="lesson-nav">
      <button class="btn" data-act="lprev" ${L.i === 0 ? "disabled" : ""}>Avant</button>
      ${last ? `<button class="btn main big" data-act="start" data-id="${L.id}">Je m'entraîne !</button>`
             : `<button class="btn main big" data-act="lnext">Suite</button>`}
    </div>`, p.speak || (p.title + ". " + plain(p.text) + (p.tip ? " Le savais-tu ? " + p.tip : "")), dots, THEME_COLOR[L.id]);
  if (p.onShow) p.onShow();
}
function learnPart(btn) {
  const id = btn.dataset.id;
  document.querySelectorAll("[data-act=learnpart]").forEach(b => b.classList.toggle("on", b === btn));
  document.querySelector(".stage .visual").innerHTML = horse({ highlight: id, colors: ROBES.alezan.colors });
  sfx.pop(); speak(PARTS[id].name + ". " + PARTS[id].desc);
}

/* ---------- Entraînement ---------- */
function startTheme(id) {
  const theme = THEMES.find(t => t.id === id);
  beginAttempt(theme, theme.build);
}

function beginAttempt(t, build) {
  hush(); L = null;
  prog.lastGame = t.custom ? (t.id === "express" ? "express" : "mistakes") : "theme";
  const saved = prog.attempts[t.id] || {
    rounds: build(), i: 0, score: 0, total: 0, streak: 0, credited: 0, uid: UID
  };
  resumeDrawingIds(saved.uid);
  const { rounds, i, score, total, streak, credited } = saved;
  S = { t, rounds: JSON.parse(JSON.stringify(rounds)), i, score, total, streak, credited, roundScore: 0, roundEarned: 0 };
  saved.answers ||= [];
  prog.attempts[t.id] = saved;
  if (!t.custom) prog.activity = { id: t.id, action: "start" };
  saveProg();
  renderRound();
}

function saveRound(complete = false) {
  const saved = prog.attempts[S.t.id];
  saved.i = S.i + Number(complete);
  saved.score = S.score - (complete ? 0 : S.roundScore);
  saved.total = S.total + (complete ? pointsOf(S.rounds[S.i]) : 0);
  saved.streak = S.streak;
  saved.credited = complete ? 0 : Math.max(S.credited, S.roundScore);
  saveProg();
}
function pointsOf(r) { return r.type === "sort" ? MATERIEL.length : r.type === "order" ? PANSAGE_ORDRE.length : r.type === "groom" ? GROOM.length : r.type === "tackup" ? 3 : r.type === "knot" ? 5 : r.type === "memory" ? 6 : r.type === "labels" ? Object.keys(DIAGRAMS[r.kind || r.kindFixed]).length : 1; }
function stageShell(inner, speakText) {
  const dots = S.i < S.rounds.length ? stepProgress(S.t.short ? "Question" : "Activité", S.i + 1, S.rounds.length) : "";
  shell(S.t.name + (S.t.exam || S.t.custom ? "" : " · Je m'entraîne"), inner, speakText, dots, THEME_COLOR[S.t.id] || "#9b59b6");
}
function renderRound() {
  hush();
  if (S.i >= S.rounds.length) return renderEnd();
  const r = S.rounds[S.i];
  ({ choice: roundChoice, tap: roundTap, sort: roundSort, order: roundOrder, groom: roundGroom, tackup: roundTack, memory: roundMemory, labels: roundLabels, knot: roundKnot })[r.type](r);
}
function gain(n = 1, from) {
  const lv0 = level().i;
  S.score += n;
  // A game left mid-activity resumes at that activity without paying for the same progress twice.
  const earned = Math.max(0, n - Math.max(0, S.credited - S.roundScore));
  S.roundScore += n;
  S.roundEarned += earned;
  prog.fers += earned;
  saveRound();
  if (!earned) return;
  if (level().i > lv0) playerEffect(levelUp, 900);
  flyFer(from);
  playerEffect(() => {
    const f = $("#fers"), nEl = $("#fers-n");
    if (nEl) nEl.textContent = prog.fers;
    if (f) { f.classList.remove("pop"); void f.offsetWidth; f.classList.add("pop"); }
  }, reduced() ? 0 : 640);
}
function showFeedback(...response) {
  const container = $("#fb");
  container.innerHTML = feedback(...response);
  animateFeedback(container.firstElementChild);
}

function feedback(ok, explain, fer = true) {
  saveRound(true);
  const praise = ["Bravo !", "Super !", "Génial !", "Bien joué !", "Trop fort !"][Math.floor(Math.random() * 5)];
  const streak = ok && S && S.streak >= 3 ? `<span class="streak">Série de ${S.streak} !</span>` : "";
  // Erreur : un mot qui encourage, puis la bonne réponse écrite en toutes lettres (pas seulement en couleur)
  const retry = ["Pas tout à fait…", "Pas encore !", "Observe bien :", "On apprend en se trompant !"][Math.floor(Math.random() * 4)];
  const round = S && S.rounds && S.rounds[S.i];
  const answer = !ok && round && round.type === "choice" && typeof round.answer === "string" ? `<b class="fb-answer">La bonne réponse : ${esc(round.answer)}.</b> ` : "";
  return `<div class="feedback ${ok ? "good" : "bad"}" role="status">
    <div class="fb-row">${mascot(ok)}<div class="fb-txt">
      <strong>${ok ? praise + (fer && S.roundEarned ? " +1 fer" : "") : retry}</strong> ${streak}
      <p>${esc(explain)}</p></div></div>
    <div class="row-end"><button class="btn main big" data-act="next">Suivant →</button></div></div>`;
}
function next() {
  S.total += pointsOf(S.rounds[S.i]);
  S.i++;
  S.credited = S.roundScore = S.roundEarned = 0;
  renderRound();
}
function result(ok, from) {
  S.streak = ok ? S.streak + 1 : 0;
  if (ok) { gain(1, from); sfx.good(); if (S.streak === 3 || S.streak === 5 || S.streak === 8) confetti(60); }
  else sfx.bad();
}

function roundChoice(r) {
  const ch = r.keep ? r.choices : shuffle(r.choices);
  const visual = r.gait ? gaitQuestionVisual(r.gait) : r.visual;
  stageShell(`<h2 class="prompt">${esc(r.prompt)}</h2>
    ${visual ? `<div class="visual">${visual}</div>` : ""}
    <div class="choices ${ch.some(c => c.length > 26) ? "long" : ""}">${ch.map((c, k) => `<button class="choice ${r.vf ? "vf" : ""}" data-act="answer" data-v="${esc(c)}">${r.vf ? "" : `<span class="ltr">${"ABCD"[k]}</span>`}${esc(c)}</button>`).join("")}</div>
    <div id="fb"></div>`, r.prompt + " " + ch.join(" ? ") + " ?");
  if (r.gait && !reduced()) startHooves(r.gait);
}
function answer(btn) {
  const r = S.rounds[S.i], ok = btn.dataset.v === r.answer;
  hush();
  prog.attempts[S.t.id].answers[S.i] = answerEntry(r, btn.dataset.v);
  document.querySelectorAll(".choice").forEach(b => { b.disabled = true; if (b.dataset.v === r.answer) b.classList.add("good"); });
  if (!ok) btn.classList.add("bad");
  result(ok, btn);
  if (!ok) recordMistake(r); else forgetMistake(r);
  const explanation = ok ? r.explain : `La bonne réponse est « ${r.answer} ». ${r.explain}`;
  showFeedback(ok, explanation);
  current.speak = (ok ? "Bravo ! " : "Presque ! ") + explanation;
  $("#fb button")?.focus({preventScroll:true});
  $("#fb").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
}

function roundTap(r) {
  stageShell(`<h2 class="prompt">${esc(cap(r.prompt))}</h2>
    <div class="visual" id="vis">${horse({ id: "h", tappable: true, colors: r.colors || (r.colors = pick(Object.values(ROBES), 1)[0].colors), label: "Touche le cheval" })}</div>
    <p class="hint" id="hint">Touche le dessin à l'endroit qui correspond.</p><div id="fb"></div>`, r.prompt);
  $("#h").addEventListener("click", e => onTap(e, r));
}
function onTap(e, r) {
  if (r.done) return;
  const svg = $("#h"), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  let best = null, bd = 1e9;
  for (const [id, q] of Object.entries(PARTS)) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = id; } }
  if (bd > 55) { $("#hint").textContent = "Touche bien sur le cheval !"; return; }
  r.done = true;
  const ok = best === r.part, target = PARTS[r.part];
  prog.attempts[S.t.id].answers[S.i] = answerEntry(
    { prompt: cap(r.prompt), answer: cap(target.name), explain: target.desc }, cap(PARTS[best].name));
  const marks = [{ x: target.x, y: target.y, color: "#23935a" }];
  if (!ok) marks.push({ x: PARTS[best].x, y: PARTS[best].y, color: "#c9472f" });
  $("#vis").innerHTML = horse({ marks, highlight: r.part, colors: r.colors });
  $("#hint").textContent = ok ? "" : `Là, c'est ${PARTS[best].name}.`;
  result(ok, $("#vis"));
  if (!ok) recordMistake(r); else forgetMistake(r);
  showFeedback(ok, target.desc);
  current.speak = (ok ? "Bravo ! " : `Là, c'est ${PARTS[best].name}. `) + target.desc;
  $("#fb").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
}

function roundSort(r) {
  r.items = r.items || shuffle(MATERIEL).map(m => ({ ...m, placed: false, tries: 0 }));
  r.sel = null;
  stageShell(`<h2 class="prompt">Range le matériel !</h2>
    <p class="hint" id="hint">Touche un objet, puis touche la bonne caisse.</p>
    <div class="chips">${r.items.map((m, i) => `<button class="chip tool" data-act="sel" data-i="${i}">${art(m.id)}<span>${esc(m.name)}</span></button>`).join("")}</div>
    <div class="boxes">${Object.entries(BOXES).map(([k, [h, s]]) => `<button class="box" data-act="drop" data-box="${k}"><h3>${h}</h3><small>${s}</small><ul id="b-${k}"></ul></button>`).join("")}</div>
    <div id="fb"></div>`, "Range le matériel. Touche un objet, puis touche la bonne caisse : pour le pansage, pour monter, ou pour attacher et mener.");
}
function sortSel(btn) {
  const r = S.rounds[S.i]; r.sel = +btn.dataset.i;
  document.querySelectorAll("[data-act=sel]").forEach(b => b.classList.toggle("on", b === btn));
  const m = r.items[r.sel]; $("#hint").textContent = `${m.name} : ${m.desc}. Dans quelle caisse ?`;
  sfx.pop();
}
function sortDrop(box) {
  const r = S.rounds[S.i];
  if (r.sel === null) { $("#hint").textContent = "Touche d'abord un objet."; return; }
  const m = r.items[r.sel], chip = document.querySelector(`[data-act=sel][data-i="${r.sel}"]`);
  if (m.box === box.dataset.box) {
    m.placed = true;
    if (m.tries === 0) { gain(1, box); sfx.good(); } else sfx.pop();
    chip.classList.remove("on"); chip.classList.add("placed");
    $("#b-" + m.box).insertAdjacentHTML("beforeend", `<li>${esc(m.name)}</li>`);
    box.classList.remove("hit"); void box.offsetWidth; box.classList.add("hit");
    $("#hint").textContent = m.tries === 0 ? `Bravo ! ${m.name}, c'est bien ${BOXES[m.box][0].toLowerCase()}.` : "Voilà, c'est rangé !";
    r.sel = null;
    if (r.items.every(x => x.placed)) {
      const s = r.items.filter(x => x.tries === 0).length;
      showFeedback(true, `Tout est rangé ! Tu as trouvé ${s} objets sur ${r.items.length} du premier coup.`, false);
      $("#fb").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
    }
  } else {
    m.tries++; sfx.bad(); chip.classList.remove("wrong"); void chip.offsetWidth; chip.classList.add("wrong");
    $("#hint").textContent = `Pas cette caisse ! Rappel : ${m.name.toLowerCase()}, ${m.desc}.`;
  }
}

function roundOrder(r) {
  r.step = 0; r.miss = false;
  stageShell(`<h2 class="prompt">Dans quel ordre passe-t-on les brosses ?</h2>
    <p class="hint" id="hint">Touche la brosse qu'on utilise en premier.</p>
    <div class="slots">${PANSAGE_ORDRE.map((_, i) => `<div class="slot" id="slot${i}"><b>${i + 1}</b><span></span></div>`).join("")}</div>
    <div class="chips">${shuffle(PANSAGE_ORDRE).map(t => `<button class="chip tool" data-act="ord" data-n="${esc(t.name)}">${art(t.id)}<span>${esc(t.name)}</span></button>`).join("")}</div>
    <div id="fb"></div>`, "Dans quel ordre passe-t-on les brosses ? Touche celle qu'on utilise en premier.");
}
function orderTap(btn) {
  const r = S.rounds[S.i], want = PANSAGE_ORDRE[r.step];
  if (btn.dataset.n === want.name) {
    if (!r.miss) { gain(1, btn); sfx.good(); } else sfx.pop();
    r.miss = false;
    btn.classList.add("placed");
    const slot = $("#slot" + r.step); slot.classList.add("filled"); slot.querySelector("span").textContent = want.name;
    $("#hint").textContent = want.desc;
    r.step++;
    if (r.step === PANSAGE_ORDRE.length)
      showFeedback(true, "Étrille, bouchon, brosse douce : c'est le bon ordre ! Et n'oublie pas de curer les pieds avec le cure-pied.", false);
    else $("#hint").textContent += " Et ensuite ?";
  } else {
    r.miss = true; sfx.bad(); btn.classList.remove("wrong"); void btn.offsetWidth; btn.classList.add("wrong");
    $("#hint").textContent = r.step === 0 ? "Pas encore ! On commence par la brosse en caoutchouc qui décolle la poussière, en faisant des ronds." : "Essaie une autre brosse !";
  }
}

/* ---------- Jeu : faire le pansage en frottant ---------- */
const GROOM = [
  { tool: "etrille", zone: "corps", dust: "mud", msg: "L'étrille : frotte en faisant des petits ronds sur le corps pour décoller la boue !",
    clue: "On commence par la brosse en caoutchouc qui décolle la boue." },
  { tool: "bouchon", zone: "corps", dust: "dust", msg: "Le bouchon : frotte dans le sens du poil pour chasser la poussière.",
    clue: "Maintenant, il faut une brosse à poils durs pour chasser la poussière." },
  { tool: "douce", zone: "tete", dust: "dust", msg: "La brosse douce : tout doucement sur la tête.",
    clue: "Pour la tête, il faut la brosse la plus douce." },
  { tool: "curepied", zone: "sabots", dust: "mud", msg: "Le cure-pied : nettoie les sabots, du talon vers la pince.",
    clue: "Il reste les pieds ! Il faut le crochet." }
];
const GROOM_TOOLS = ["etrille", "bouchon", "douce", "curepied", "peigne"];
const ZONE_CORPS = "M150 56 C190 64 230 100 250 118 C300 140 400 110 476 150 C492 190 478 214 470 224 C430 254 300 262 214 254 C190 252 176 236 168 214 C160 190 150 160 140 126 Z";
const VB = { x: 30, y: -6, w: 500, h: 440 };

function roundGroom(r) {
  r.step = 0; r.miss = false; r.sel = null;
  stageShell(`<h2 class="prompt">Fais le pansage de ${esc(myName())} !</h2>
    <p class="hint" id="hint">Choisis la bonne brosse, puis frotte le cheval avec ton doigt.</p>
    <div class="visual groom-wrap" id="gw">${horse({ colors: myColors(), tack: ["licol"], longe: false, label: myName() + ", ton poney à brosser" })}
      <canvas id="gc" aria-hidden="true"></canvas><div class="gcur" id="gcur" hidden></div></div>
    <div class="meter"><span id="gm" style="width:0%"></span></div>
    <div class="chips">${GROOM_TOOLS.map(id => `<button class="chip tool" data-act="gtool" data-id="${id}">${art(id)}<span>${esc(TOOL[id].name)}</span></button>`).join("")}</div>
    <div id="fb"></div>`, "Fais le pansage de " + myName() + ". Choisis la bonne brosse, puis frotte le cheval avec ton doigt.");
  requestAnimationFrame(() => { if (S?.rounds[S.i] === r) groomSetup(r); });
}
function groomSetup(r) {
  const wrap = $("#gw"), svg = wrap && wrap.querySelector("svg"), cv = $("#gc"); if (!svg || !cv) return;
  const rect = svg.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.style.left = (rect.left - wr.left) + "px"; cv.style.top = (rect.top - wr.top) + "px";
  cv.style.width = rect.width + "px"; cv.style.height = rect.height + "px";
  cv.width = Math.round(rect.width * dpr); cv.height = Math.round(rect.height * dpr);
  r.k = rect.width / VB.w; r.ctx = cv.getContext("2d"); r.dpr = dpr;
  groomDraw(r);
  let moves = 0, last = 0, down = false;
  const at = e => ({ x: e.offsetX / r.k + VB.x, y: e.offsetY / r.k + VB.y });
  const rub = e => {
    const cur = $("#gcur");
    if (cur && r.sel) { cur.hidden = false; cur.style.transform = `translate(${e.offsetX + cv.offsetLeft - 40}px, ${e.offsetY + cv.offsetTop - 34}px)`; }
    if (!down || r.done) return;
    const g = GROOM[r.step];
    if (r.sel !== g.tool) { $("#hint").textContent = r.sel ? "Cette brosse n'est pas la bonne pour cette étape. " + g.clue : "Choisis d'abord une brosse en dessous !"; return; }
    const p = at(e), c = r.ctx;
    c.save(); c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(p.x, p.y, g.zone === "sabots" ? 14 : 22, 0, Math.PI * 2); c.fill(); c.restore();
    const now = performance.now(); if (now - last > 110) { swish(); last = now; }
    if (++moves % 8 === 0) groomCheck(r);
  };
  cv.addEventListener("pointerdown", e => { down = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} rub(e); });
  cv.addEventListener("pointermove", rub);
  cv.addEventListener("pointerup", () => { down = false; groomCheck(r); });
  cv.addEventListener("pointerleave", () => { const cur = $("#gcur"); if (cur) cur.hidden = true; });
}
function groomDraw(r) {
  const c = r.ctx, g = GROOM[r.step], k = r.k * r.dpr;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
  c.setTransform(k, 0, 0, k, -VB.x * k, -VB.y * k);
  c.save();
  if (g.zone === "corps") { c.clip(new Path2D(TRUNK)); c.clip(new Path2D(ZONE_CORPS)); }
  else if (g.zone === "tete") { c.clip(new Path2D(TRUNK)); const pz = new Path2D(); pz.ellipse(100, 98, 30, 64, 44 * Math.PI / 180, 0, Math.PI * 2); c.clip(pz); }
  else { const pz = new Path2D(); pz.arc(192, 408, 20, 0, Math.PI * 2); pz.moveTo(456, 408); pz.arc(436, 408, 20, 0, Math.PI * 2); c.clip(pz); }
  const box = g.zone === "corps" ? [140, 50, 345, 215] : g.zone === "tete" ? [44, 30, 120, 140] : [168, 384, 290, 48];
  if (g.dust === "dust") { c.fillStyle = "rgba(196,170,120,.55)"; c.fillRect(box[0], box[1], box[2], box[3]); }
  let seed = r.step * 1000;
  const n = g.dust === "mud" ? (g.zone === "sabots" ? 40 : 70) : 700;
  for (let i = 0; i < n; i++) {
    const x = box[0] + rnd(seed++) * box[2], y = box[1] + rnd(seed++) * box[3];
    const rad = g.dust === "mud" ? 6 + rnd(seed++) * 13 : 1.2 + rnd(seed++) * 2.4;
    c.fillStyle = g.dust === "mud" ? `rgba(${100 + rnd(seed) * 30 | 0},${72 + rnd(seed + 1) * 20 | 0},44,.9)` : "rgba(170,140,95,.9)";
    c.beginPath(); c.arc(x, y, rad, 0, Math.PI * 2); c.fill();
  }
  c.restore();
  r.base = groomAlpha(r) || 1;
  $("#gm").style.width = "0%";
}
function groomAlpha(r) {
  const c = r.ctx, w = c.canvas.width, h = c.canvas.height;
  const d = c.getImageData(0, 0, w, h).data; let s = 0;
  for (let i = 3; i < d.length; i += 4 * 7) s += d[i];
  return s;
}
function groomCheck(r) {
  if (r.done || !r.ctx) return;
  const left = groomAlpha(r) / r.base, pct = Math.min(100, Math.round((1 - left) / .82 * 100));
  $("#gm").style.width = pct + "%";
  if (left < .18) {
    sparkle(); sfx.good();
    r.step++; r.sel = null; r.miss = false;
    document.querySelectorAll("[data-act=gtool]").forEach(b => b.classList.remove("on"));
    const cur = $("#gcur"); if (cur) cur.hidden = true;
    if (r.step >= GROOM.length) {
      r.done = true; r.ctx.setTransform(1, 0, 0, 1, 0, 0); r.ctx.clearRect(0, 0, r.ctx.canvas.width, r.ctx.canvas.height);
      $("#hint").textContent = myName() + " est tout propre !";
      confetti(70);
      showFeedback(true, "Bravo ! Étrille, bouchon, brosse douce, puis les pieds avec le cure-pied : c'est un pansage complet.", false);
      $("#fb").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
    } else { groomDraw(r); $("#hint").textContent = "Super ! Étape suivante : quelle brosse maintenant ?"; }
  }
}
function groomTool(btn) {
  const r = S.rounds[S.i]; if (r.done) return;
  const id = btn.dataset.id, g = GROOM[r.step];
  if (id === g.tool) {
    r.sel = id;
    document.querySelectorAll("[data-act=gtool]").forEach(b => b.classList.toggle("on", b === btn));
    if (!r.miss) gain(1, btn); r.miss = true;
    sfx.pop(); $("#hint").textContent = g.msg + " Frotte avec ton doigt !";
    const cur = $("#gcur"); if (cur) cur.innerHTML = art(id);
  } else {
    if (r.sel !== g.tool) r.miss = true;
    sfx.bad(); btn.classList.remove("wrong"); void btn.offsetWidth; btn.classList.add("wrong");
    $("#hint").textContent = (id === "etrille" && g.zone === "tete" ? "Pas l'étrille sur la tête : c'est trop dur ! " : "Pas encore celle-là ! ") + g.clue;
  }
}
function sparkle() {
  const w = $("#gw"); if (!w || reduced()) return;
  for (let i = 0; i < 14; i++) {
    const s = document.createElement("span"); s.className = "spark"; s.textContent = "✦";
    s.style.left = (15 + Math.random() * 70) + "%"; s.style.top = (15 + Math.random() * 60) + "%"; s.style.animationDelay = (Math.random() * .3) + "s";
    w.appendChild(s); setTimeout(() => s.remove(), 1200);
  }
}
function swish() {
  const a = audio(); if (!a) return;
  const len = .09, buf = a.createBuffer(1, Math.floor(a.sampleRate * len), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
  const s = a.createBufferSource(); s.buffer = buf;
  const f = a.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 2500;
  const g = a.createGain(); g.gain.value = .12;
  s.connect(f); f.connect(g); g.connect(a.destination); s.start();
}

/* ---------- Jeu : seller le cheval ---------- */
const TACK_ITEMS = [
  { id: "tapis", ok: true }, { id: "selle", ok: true }, { id: "filet", ok: true },
  { id: "licol", wrong: "Le licol sert à attacher le cheval et à le mener à pied. Pour monter, on met le filet." },
  { id: "etrille", wrong: "L'étrille sert au pansage. Elle reste dans la caisse !" }
];
function roundTack(r) {
  r.on = []; r.missed = {};
  stageShell(`<h2 class="prompt">Prépare ${esc(myName())} pour monter !</h2>
    <p class="hint" id="hint">Touche le matériel dans le bon ordre pour l'équiper.</p>
    <div class="visual" id="tv">${horse({ colors: myColors(), label: myName() + " sans matériel" })}</div>
    <div class="chips">${shuffle(TACK_ITEMS).map(t => `<button class="chip tool" data-act="tack" data-id="${t.id}">${art(t.id)}<span>${esc(TOOL[t.id].name)}</span></button>`).join("")}</div>
    <div id="fb"></div>`, "Prépare " + myName() + " pour monter. Touche le matériel dans le bon ordre pour l'équiper.");
}
function tackTap(btn) {
  const r = S.rounds[S.i], id = btn.dataset.id, item = TACK_ITEMS.find(t => t.id === id);
  if (r.on.length === 3) return;
  const no = msg => { sfx.bad(); btn.classList.remove("wrong"); void btn.offsetWidth; btn.classList.add("wrong"); $("#hint").textContent = msg; };
  if (!item.ok) { r.missed.any = true; return no(item.wrong); }
  if (id === "selle" && !r.on.includes("tapis")) { r.missed.selle = true; return no("D'abord le tapis ! Il protège le dos du cheval sous la selle."); }
  r.on.push(id); btn.classList.add("placed");
  if (!r.missed[id]) gain(1, btn); sfx.good();
  $("#tv").innerHTML = horse({ colors: myColors(), tack: r.on.slice(), newTack: id, label: myName() + " avec son matériel" });
  const say = { tapis: "Le tapis est posé sur le dos.", selle: "La selle est sur le tapis, la sangle passe sous le ventre.", filet: "Le filet est sur la tête, avec le mors dans la bouche et les rênes." };
  $("#hint").textContent = say[id] + (r.on.length < 3 ? " Et ensuite ?" : "");
  if (r.on.length === 3) {
    confetti(60);
    showFeedback(true, myName() + " est équipé ! Avant de monter, fais vérifier ton casque, ta sangle et tes étriers par ton moniteur.", false);
    $("#fb").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
  }
}

function renderEnd() {
  const { t, score, total } = S;
  const prev = prog.best[t.id];
  if (!t.custom && (!prev || score / total > prev.s / prev.t)) prog.best[t.id] = { s: score, t: total };
  const entries = prog.attempts[t.id].answers;
  const report = t.exam ? examReport(S.rounds, entries, questionInfo) : null;
  const answers = entries.filter(Boolean);
  if (answers.length) prog.answers[t.id] = answers;
  delete prog.attempts[t.id];
  if (prog.activity?.id === t.id) delete prog.activity;
  saveProg();
  const win = score / total >= 0.8;
  const remaining = (prog.mistakes || []).length;
  const msg = t.id === "erreurs"
    ? remaining ? `Tu as encore ${remaining} question${remaining > 1 ? "s" : ""} dans « À revoir ».` : "Tu as corrigé toutes les questions à revoir !"
    : t.id === "express" ? "Tu peux refaire une série ou revoir les questions qui t’ont fait hésiter."
    : win ? t.exam ? "Tu as gagné la grande rosette de l’examen blanc !" : "Tu as gagné la rosette de ce thème !"
    : `Pour gagner la rosette, il faut au moins ${Math.ceil(total * 0.8)} bonnes réponses.`;
  const priority = report?.retry[0];
  const recommendation = priority ? (priority.safety ? "Sécurité à revoir avec ton moniteur" : "Ton prochain défi") : "";
  const reminders = report?.reminders || [];
  const topics = report?.topics.map(id => THEMES.find(theme => theme.id === id)) || [];
  const stars = score / total >= .95 ? 3 : score / total >= .8 ? 2 : score / total >= .5 ? 1 : 0;
  stageShell(`<div class="end ${win ? "victory" : ""}">
      <div class="end-hero"><div class="pony-big ${win ? "nod" : ""}">${miniPony()}</div><div class="${win ? "motion-rosette" : ""}">${rosette(win, "big-rosette")}</div></div>
      <div class="stars" aria-label="${stars} étoiles sur 3">${[0, 1, 2].map(i => `<span class="star ${i < stars ? "on" : ""}" style="animation-delay:${.3 + i * .25}s">★</span>`).join("")}</div>
      <div class="score">${score} / ${total}</div>
      <h2 class="prompt">${win ? "Bravo !" : "Bien essayé !"}</h2>
      <p>${esc(msg)}</p>
      ${priority ? `<div class="exam-tip">
        <h3>${recommendation}</h3>
        ${reminders.map(text => `<p>${esc(text)}</p>`).join("")}
        <div class="actions">
          ${topics.map(topic => `<button class="btn" data-act="lesson" data-id="${topic.id}">Revoir · ${esc(topic.name)}</button>`).join("")}
        </div></div>` : ""}
      ${t.exam ? `<p class="exam-club">${club.exam}</p>` : ""}
      ${answerGroup("Mes réponses", answers)}
      <div class="actions">
        ${LESSONS[t.id] && !win ? `<button class="btn big" data-act="lesson" data-id="${t.id}">Revoir la leçon</button>` : ""}
        ${t.id === "erreurs"
          ? remaining ? '<button class="btn big" data-act="mistakes">Continuer à réviser</button>' : ''
          : `<button class="btn big" data-act="${t.id === "express" ? "express" : "start"}" data-id="${t.id}">Rejouer</button>`}
        ${t.id !== "erreurs" && remaining ? '<button class="btn big" data-act="mistakes">Revoir mes erreurs</button>' : ''}
        <button class="btn main big" data-act="home">Suite du parcours</button></div>
    </div>`, `${score} sur ${total}. ${msg} ${recommendation} ${reminders.join(" ")} ${t.exam ? club.exam : ""}`);
  if (win) { confetti(170); sfx.win(); }
  playerEffect(checkStickers, 1500);
}


/* =========================================================
   Design enfant : couleurs d'étapes, mascotte
   ========================================================= */
const THEME_COLOR = { corps: "#e8743b", robes: "#9b59b6", materiel: "#2e86de", pansage: "#13a389", securite: "#e0484a", apied: "#b27249", acheval: "#e9a100", vie: "#3aa756", examen: "#2c7a56" };
function miniPony() { return horse({ viewBox: "36 -2 150 165", colors: myColors(), ears: "avant", label: myName() }); }

/* =========================================================
   Jeu : Memory du matériel
   ========================================================= */
function roundMemory(r) {
  if (!r.cards) {
    const ids = pick(MATERIEL.map(m => m.id), 6);
    r.cards = shuffle([...ids.map(id => ({ id, kind: "img" })), ...ids.map(id => ({ id, kind: "txt" }))]);
    r.found = []; r.open = []; r.bad = {}; r.pairs = ids.length;
  }
  stageShell(`<h2 class="prompt">Memory du matériel</h2>
    <p class="hint" id="hint">Retourne deux cartes : trouve chaque objet et son nom !</p>
    <div class="memory">${r.cards.map((c, i) => `<button class="mem" data-act="mem" data-i="${i}" aria-label="Carte ${i + 1}">
      <span class="mem-in"><span class="mem-back">?</span><span class="mem-front">${c.kind === "img" ? art(c.id) : `<b>${esc(TOOL[c.id].name)}</b>`}</span></span></button>`).join("")}</div>
    <div id="fb"></div>`, "Memory du matériel. Retourne deux cartes pour trouver chaque objet et son nom.");
}
function memTap(btn) {
  const r = S.rounds[S.i], i = +btn.dataset.i, c = r.cards[i];
  if (r.lock || r.found.includes(i) || r.open.includes(i)) return;
  btn.classList.add("flip"); sfx.pop(); r.open.push(i);
  if (r.open.length < 2) { speak(c.kind === "txt" ? TOOL[c.id].name : ""); return; }
  const [a, b] = r.open, A = r.cards[a], B = r.cards[b];
  if (A.id === B.id && A.kind !== B.kind) {
    r.found.push(a, b); r.open = [];
    document.querySelectorAll(`[data-act=mem][data-i="${a}"],[data-act=mem][data-i="${b}"]`).forEach(x => x.classList.add("ok"));
    if (!r.bad[A.id]) gain(1, btn); sfx.good();
    $("#hint").textContent = `Bravo ! ${TOOL[A.id].name} : ${TOOL[A.id].desc}.`;
    speak(TOOL[A.id].name);
    if (r.found.length === r.cards.length) {
      confetti(80);
      showFeedback(true, "Tu as trouvé toutes les paires ! Tu connais bien ton matériel.", false);
      $("#fb").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
    }
  } else {
    r.bad[A.id] = r.bad[B.id] = true; r.lock = true; sfx.bad();
    setTimeout(() => {
      if (S?.rounds[S.i] !== r) return;
      document.querySelectorAll(`[data-act=mem][data-i="${a}"],[data-act=mem][data-i="${b}"]`).forEach(x => x.classList.remove("flip"));
      r.open = []; r.lock = false;
    }, 900);
  }
}

/* =========================================================
   Jeu : place les étiquettes (selle, filet, licol)
   ========================================================= */
function labelSvg(kind, placed) {
  const parts = DIAGRAMS[kind];
  const dots = Object.entries(parts).map(([k, p], n) => placed[k]
    ? `<g><circle cx="${p.x}" cy="${p.y}" r="5" fill="#23935a" stroke="#fff" stroke-width="1.5"/><text class="part-label" x="${p.x + 7}" y="${p.y + 3}" text-anchor="start" style="font-size:${kind === "selle" ? 10 : 7.5}px;stroke-width:2.5px">${esc(p.name)}</text></g>`
    : `<g class="lab-pt" data-act="labpt" data-k="${k}" role="button" aria-label="Point ${n + 1}"><circle cx="${p.x}" cy="${p.y}" r="16" fill="transparent"/><circle class="lab-dot" cx="${p.x}" cy="${p.y}" r="9" fill="#f0b429" stroke="#1d3a2b" stroke-width="2.5"/><text x="${p.x}" y="${p.y + 4}" text-anchor="middle" style="font: 800 11px var(--f-display); fill:#1d3a2b; pointer-events:none">${n + 1}</text></g>`).join("");
  if (kind === "selle") return `<svg viewBox="-20 -6 240 200" role="img" aria-label="Selle à légender">${ART.selle}${dots}</svg>`;
  const svg = horse({ viewBox: "30 -4 200 220", colors: kind === "filet" ? ROBES.bai.colors : ROBES.alezan.colors, tack: [kind], longe: false, label: "Tête à légender" });
  return svg.replace(/<\/svg>$/, dots + "</svg>");
}
function roundLabels(r) {
  if (!r.kind) { r.kind = r.kindFixed || pick(["selle", "filet", "licol"], 1)[0]; r.placed = {}; r.sel = null; r.miss = {}; }
  const parts = DIAGRAMS[r.kind], nom = { selle: "la selle", filet: "le filet", licol: "le licol" }[r.kind];
  stageShell(`<h2 class="prompt">Place les étiquettes sur ${nom} !</h2>
    <p class="hint" id="hint">Touche un nom, puis touche le bon point jaune.</p>
    <div class="visual" id="labv">${labelSvg(r.kind, r.placed)}</div>
    <div class="chips" id="labchips">${shuffle(Object.keys(parts)).map(k => `<button class="chip ${r.placed[k] ? "placed" : ""}" data-act="labchip" data-k="${k}">${esc(parts[k].name)}</button>`).join("")}</div>
    <div id="fb"></div>`, `Place les étiquettes sur ${nom}. Touche un nom, puis le bon point.`);
}
function labChip(btn) {
  const r = S.rounds[S.i]; r.sel = btn.dataset.k;
  document.querySelectorAll("[data-act=labchip]").forEach(b => b.classList.toggle("on", b === btn));
  sfx.pop(); speak(DIAGRAMS[r.kind][r.sel].name);
  $("#hint").textContent = `Où est ${DIAGRAMS[r.kind][r.sel].name.toLowerCase()} ?`;
}
function labPoint(el) {
  const r = S.rounds[S.i], k = el.dataset.k, parts = DIAGRAMS[r.kind];
  if (!r.sel) { $("#hint").textContent = "Touche d'abord un nom en dessous !"; return; }
  if (k === r.sel) {
    r.placed[k] = true; if (!r.miss[k]) gain(1, el); sfx.good();
    $("#labv").innerHTML = labelSvg(r.kind, r.placed);
    const chip = document.querySelector(`[data-act=labchip][data-k="${k}"]`); if (chip) { chip.classList.remove("on"); chip.classList.add("placed"); }
    $("#hint").textContent = parts[k].desc; r.sel = null;
    if (Object.keys(parts).every(x => r.placed[x])) {
      confetti(70);
      showFeedback(true, "Toutes les étiquettes sont à la bonne place. Bravo !", false);
      $("#fb").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
    }
  } else {
    r.miss[r.sel] = true; sfx.bad();
    const dot = el.querySelector(".lab-dot"); if (dot) { dot.classList.remove("wrongdot"); void dot.getBBox(); dot.classList.add("wrongdot"); }
    $("#hint").textContent = `Ce n'est pas ici. Indice : ${parts[r.sel].desc}`;
  }
}

/* =========================================================
   Mon petit dico
   ========================================================= */
const DICO = [
  ["Aides", "Les moyens de parler au cheval : jambes, mains, assiette et voix (aides naturelles), cravache et éperons (aides artificielles)."],
  ["Alezan", "Robe rousse, avec la crinière et la queue de la même couleur ou plus claires."],
  ["Allures", "Les façons d'avancer du cheval : le pas, le trot et le galop."],
  ["Antérieurs", "Les deux jambes de devant du cheval."],
  ["Arrêt", "Le moment où le poney s’immobilise."],
  ["Assiette", "Ta façon d'être assise sur le cheval, et le poids de ton corps."],
  ["Bai", "Robe marron avec la crinière, la queue et le bas des jambes noirs."],
  ["Bouchon", "Brosse à poils durs qu'on passe dans le sens du poil."],
  ["Box", "La « chambre » du cheval à l'écurie."],
  ["Brosse douce", "Brosse aux poils fins pour finir le pansage et brosser la tête."],
  ["Carrière", "Grand terrain extérieur où l'on monte à cheval."],
  ["Crins", "Les longs poils de la crinière et de la queue."],
  ["Croupe", "Le haut de l'arrière du cheval, entre le dos et la queue."],
  ["Cure-pied", "Crochet pour nettoyer le dessous des sabots."],
  ["Croupe", "Le haut de l’arrière du poney, juste avant la queue."],
  ["Encolure", "Le cou du cheval."],
  ["Étalon", "Un mâle reproducteur."],
  ["Étrille", "Brosse en caoutchouc qu'on passe en petits ronds pour décoller la poussière."],
  ["Étrier", "L'anneau de métal où tu poses ton pied."],
  ["Étrille", "Brosse en caoutchouc qu'on passe en petits ronds pour décoller la poussière."],
  ["Étrivière", "La courroie de cuir qui tient l'étrier."],
  ["FFE", "La Fédération Française d'Équitation, qui organise l'équitation et les galops."],
  ["Filet", "Ce qu'on met sur la tête du cheval pour le diriger, avec le mors et les rênes."],
  ["Fourchette", "La partie en forme de V sous le sabot. Elle est sensible."],
  ["Garrot", "La bosse au bout de la crinière. On mesure le cheval à cet endroit."],
  ["Herbivore", "Qui mange des plantes. Le cheval mange surtout de l'herbe et du foin."],
  ["Hongre", "Un cheval mâle castré."],
  ["Jarret", "L'articulation pointue au milieu des jambes de derrière."],
  ["Jument", "La femelle adulte du cheval."],
  ["Licence", "Elle permet à ton club d’enregistrer tes Galops auprès de la FFE."],
  ["Licol", "Ce qu'on met sur la tête pour attacher le cheval ou le mener à pied."],
  ["Longe", "La corde qu'on accroche au licol."],
  ["Manège", "Grande salle couverte où l'on monte à cheval."],
  ["Montant", "Sur le filet ou le licol, la lanière qui longe la joue."],
  ["Montoir", "Petit escalier qui aide à monter à cheval."],
  ["Mors", "La barre de métal dans la bouche du cheval, attachée aux rênes."],
  ["Muserolle", "La partie du licol ou du filet qui entoure le nez."],
  ["Naseaux", "Les trous du nez du cheval."],
  ["Noir", "Robe noire partout : les poils, la crinière et la queue."],
  ["Nœud de sécurité", "Nœud pour attacher le cheval. On tire sur le bout libre et il se défait d'un coup."],
  ["Paddock", "Enclos où les chevaux se détendent dehors."],
  ["Pansage", "Le moment où l'on brosse et soigne son cheval."],
  ["Pince", "L'avant du sabot. On cure le pied du talon vers la pince."],
  ["Pommeau", "L'avant de la selle, qui remonte devant toi."],
  ["Postérieurs", "Les deux jambes de derrière du cheval."],
  ["Poulain", "Le bébé du cheval (pouliche si c'est une fille)."],
  ["Pré", "Grand champ d'herbe où les chevaux mangent et se détendent."],
  ["Quartier", "Le grand rabat de cuir de la selle, sous ta jambe."],
  ["Rênes", "Les longues lanières qui vont du mors à tes mains."],
  ["Ressangler", "Resserrer la sangle."],
  ["Robe", "La couleur des poils et des crins du cheval."],
  ["Sangle", "La large bande qui tient la selle en passant sous le ventre."],
  ["Sellerie", "La pièce où l'on range les selles et les filets."],
  ["Tapis de selle", "Le tapis qu'on pose sous la selle pour protéger le dos du cheval."],
  ["Têtière", "La partie du licol ou du filet qui passe derrière les oreilles."],
  ["Transition", "Le passage d'une allure à une autre, par exemple du pas au trot."],
  ["Trot enlevé", "Au trot, se lever et s'asseoir en rythme."],
  ["Troussequin", "L'arrière de la selle, qui remonte derrière toi."]
];
function renderDico(fromObjective = "") {
  hush(); S = null; L = null; flag("dico");
  shell("Mon petit dico", `
    <h2 class="prompt">Mon petit dico du cheval</h2>
    <p class="hint">Tous les mots du Galop 1. Touche un mot pour l'entendre.</p>
    ${fromObjective ? `<button class="btn small" data-act="obj" data-k="${esc(fromObjective)}">Mes repères</button>` : ""}
    <label class="hint" for="dico-q">Chercher un mot</label>
    <input id="dico-q" class="pony-input" placeholder="Essaie le mot garrot" autocomplete="off">
    <div class="dico" id="dico-list"></div>`, "Mon petit dico du cheval. Touche un mot pour l'entendre.");
  const list = $("#dico-list"), inp = $("#dico-q");
  const norm = x => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const draw = () => {
    const v = norm(inp.value.trim());
    const rows = DICO.filter(([m, d]) => !v || norm(m).includes(v) || norm(d).includes(v));
    let lastL = "";
    list.innerHTML = rows.length ? rows.map(([m, d]) => {
      const l = norm(m)[0].toUpperCase(), head = l !== lastL ? `<span class="dico-letter">${l}</span>` : ""; lastL = l;
      return `${head}<button class="dico-row" data-act="dicoword" data-m="${esc(m)}"><b>${esc(m)}</b><span>${esc(d)}</span></button>`;
    }).join("") : `<p class="hint">Aucun mot trouvé.</p>`;
  };
  inp.addEventListener("input", draw); draw();
}

/* =========================================================
   Le savais-tu ? (anecdotes)
   ========================================================= */
const FACTS = [
  "Un cheval ne peut pas vomir.",
  "Les yeux du cheval sont parmi les plus grands de tous les animaux terrestres.",
  "Un poulain se met debout et marche peu de temps après sa naissance, souvent en moins d'une heure.",
  "Un cheval peut somnoler debout. Il se couche aussi pour dormir.",
  "On peut deviner l'âge d'un cheval en regardant ses dents.",
  "Le cheval respire seulement par le nez, jamais par la bouche.",
  "Un cheval boit souvent entre 20 et 50 litres d'eau par jour.",
  "Les sabots poussent tout le temps, environ 1 cm par mois. Le maréchal-ferrant les taille.",
  "Au pré, un cheval peut passer plus de 12 heures par jour à manger de l'herbe.",
  "Les chevaux se parlent avec leurs oreilles, leur queue, leur tête et des hennissements.",
  "La fourchette, sous le sabot, aide le sang à circuler quand le cheval marche.",
  "Un poney reste petit même quand il est adulte. Le petit d’une jument s’appelle un poulain.",
  "Les chevaux ont une très bonne mémoire : ils reconnaissent les personnes qui s'occupent d'eux."
];
function factCard() {
  const f = FACTS[prog.fact % FACTS.length];
  return `<div class="fact-card"><div class="fact-pony">${miniPony()}</div><div class="fact-txt"><span class="step">${esc(myName())} te raconte</span><p id="fact">${esc(f)}</p>
    <div class="row-start"><button class="btn small" data-act="factnext">Une autre !</button><button class="btn small" data-act="factsay">Écouter</button></div></div></div>`;
}

/* =========================================================
   Mon album d'autocollants
   ========================================================= */
function flag(k) { prog.flags = prog.flags || {}; if (!prog.flags[k]) { prog.flags[k] = true; saveProg(); } }
const shoeSticker = c => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 28 C3 20 3 9 9 5 C12 3 20 3 23 5 C29 9 29 20 24 28" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/></svg>`;
const STICKERS = [
  { id: "hunt3", name: "Premières étoiles", how: "Trouve 3 étoiles dans la chasse", icon: () => starIcon, ok: () => totalStars() >= 3 },
  { id: "hunt24", name: "Poney des étoiles", how: "Trouve les 24 étoiles", icon: () => miniPony(), ok: () => totalStars() === 24 },
  ...THEMES.filter(t => !t.exam).map(t => ({ id: "r-" + t.id, name: "Rosette : " + t.name, how: "Gagne la rosette de l'étape « " + t.name + " »", icon: () => MAP_ICON[t.id](), ok: () => earned(t.id) })),
  { id: "exam", name: "Grande rosette", how: "Réussis l'examen blanc", icon: () => rosette(true, "map-rosette"), ok: () => earned("examen") },
  { id: "lv1", name: "En selle", how: "Gagne 20 fers", icon: () => shoeSticker("#b07a3c"), ok: () => prog.fers >= 20 },
  { id: "lv2", name: "Au trot", how: "Gagne 60 fers", icon: () => shoeSticker("#9aa1a8"), ok: () => prog.fers >= 60 },
  { id: "lv3", name: "Championne du club", how: "Gagne 120 fers", icon: () => shoeSticker("#f0b429"), ok: () => prog.fers >= 120 },
  { id: "lu", name: "Grande lectrice", how: "Lis toutes les leçons", icon: () => art("selle"), ok: () => Object.keys(LESSONS).every(k => prog.lu[k]) },
  { id: "pony", name: "Mon poney", how: "Choisis la robe et le nom de ton poney", icon: () => miniPony(), ok: () => prog.flags && prog.flags.pony },
  { id: "trail", name: "Guide de la piste", how: "Termine la piste aux plots à pied", icon: () => art("licol"), ok: () => !!prog.flags.trail },
  { id: "ride", name: "Balade en 3D", how: "Fais une balade en 3D", icon: () => art("etriers"), ok: () => prog.flags && prog.flags.ride },
  { id: "dico", name: "Petite curieuse", how: "Ouvre ton petit dico", icon: () => art("peigne"), ok: () => prog.flags && prog.flags.dico },
  { id: "obj", name: "Presque prête", how: "Coche la moitié de tes objectifs", icon: () => art("curepied"), ok: () => OBJ.reduce((n, [, l]) => n + l.filter(([k]) => prog.obj[k]).length, 0) >= Math.ceil(objectiveCounts().total / 2) }
];
export function checkStickers() {
  prog.stickers = prog.stickers || [];
  const fresh = STICKERS.filter(s => s.ok() && !prog.stickers.includes(s.id));
  if (!fresh.length) return;
  fresh.forEach(s => prog.stickers.push(s.id)); saveProg();
  const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status");
  t.innerHTML = `<div class="toast-ico">${fresh[0].icon()}</div><div><small>Nouvel autocollant !</small><b>${esc(fresh[0].name)}</b></div>`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3200); sfx.win();
}
function renderAlbum() {
  hush(); S = null; L = null; checkStickers();
  const n = STICKERS.filter(s => s.ok()).length;
  shell("Mon album", `
    <h2 class="prompt">Mon album d'autocollants</h2>
    <p class="hint">${n} sur ${STICKERS.length} autocollants. Touche un autocollant caché pour savoir comment le gagner.</p>
    <div class="meter"><span style="width:${Math.round(n / STICKERS.length * 100)}%"></span></div>
    <div class="album">${STICKERS.map(s => s.ok()
      ? `<button class="sticker got" data-act="stick" data-id="${s.id}"><span class="st-ico">${s.icon()}</span><b>${esc(s.name)}</b></button>`
      : `<button class="sticker" data-act="stick" data-id="${s.id}"><span class="st-ico">?</span><b>Caché</b></button>`).join("")}</div>
    <p class="hint" id="sthint"> </p>
    <div class="row-end"><button class="btn main big" data-act="home">Retour au parcours</button></div>`, `Mon album. ${n} autocollants sur ${STICKERS.length}.`);
}

/* =========================================================
   Le nœud de sécurité (nœud d'attache)
   ========================================================= */
const KNOT_STEPS = [
  { t: "Je passe la longe dans l'anneau", d: "Je passe le bout de la longe dans l'anneau, ou dans la ficelle accrochée à l'anneau." },
  { t: "Je fais une boucle", d: "Avec le bout libre, je fais une boucle que je pose sur la partie de la longe qui va au cheval." },
  { t: "Je passe une 2e boucle dedans", d: "Je replie encore le bout libre pour faire une deuxième boucle, et je la passe dans la première." },
  { t: "Je serre le nœud", d: "Je serre en tirant sur la deuxième boucle. Le bout libre doit pendre : c'est lui qui servira à détacher." }
];
const ROPE = (d, cls = "") => `<path class="rope-o ${cls}" d="${d}" fill="none" stroke="#7a6640" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="rope-t ${cls}" d="${d}" fill="none" stroke="#e1c994" stroke-width="7" stroke-dasharray="5 4" stroke-linecap="round" stroke-linejoin="round"/>`;
function knotSVG(step, o = {}) {
  const HORSE = "M30 285 C70 215 118 128 140 76";
  const ringBack = `<circle cx="150" cy="60" r="17" fill="none" stroke="#5a6066" stroke-width="9"/><circle cx="150" cy="60" r="17" fill="none" stroke="#c9cdd1" stroke-width="5"/>`;
  const ringFront = `<path d="M133 62 A17 17 0 0 0 167 62" fill="none" stroke="#5a6066" stroke-width="9"/><path d="M133 62 A17 17 0 0 0 167 62" fill="none" stroke="#c9cdd1" stroke-width="5"/>`;
  let rope = "", labels = "";
  const tag = (x, y, t, a = "middle") => { if (a === "start" && x + t.length * 13 > 296) { x = 296; a = "end"; } return `<text class="part-label" x="${x}" y="${y}" text-anchor="${a}" style="font-size:24px;stroke-width:6px">${t}</text>`; };
  if (step === 0) {
    rope = ROPE(HORSE + " C146 56 160 48 165 64 C173 92 190 170 214 268", "draw");
    labels = tag(52, 236, "Vers le cheval", "start") + tag(222, 262, "Bout libre", "start");
  } else if (step === 1) {
    rope = ROPE(HORSE + " C146 56 160 48 165 64 C172 92 180 118 168 134 C152 152 104 160 98 138 C92 118 128 112 150 128 C172 144 192 206 214 268", "draw");
    labels = tag(40, 236, "Vers le cheval", "start") + tag(80, 112, "1re boucle", "start") + tag(222, 262, "Bout libre", "start");
  } else if (step === 2) {
    rope = ROPE(HORSE + " C146 56 160 48 165 64 C172 92 180 118 168 134 C152 152 104 160 98 138 C92 118 128 112 142 124 C152 140 138 172 158 180 C184 190 192 156 170 146 C182 176 198 222 214 268", "draw");
    labels = tag(40, 236, "Vers le cheval", "start") + tag(196, 190, "2e boucle", "start") + tag(222, 262, "Bout libre", "start");
  } else if (step === 3) {
    rope = ROPE("M30 285 C70 225 116 160 144 120") + ROPE("M145 70 C140 86 142 100 148 106") + ROPE("M160 70 C166 86 162 100 156 106") +
      `<ellipse cx="152" cy="114" rx="17" ry="14" fill="#7a6640"/><ellipse cx="152" cy="114" rx="13" ry="10" fill="#e1c994"/>
       <path d="M140 108 L164 120 M140 120 L164 108" stroke="#7a6640" stroke-width="3"/>` +
      ROPE("M146 124 C132 142 142 158 156 150", "draw") + ROPE("M160 124 C172 160 182 210 196 266", "draw");
    labels = tag(40, 236, "Vers le cheval", "start") + tag(220, 284, "Bout libre", "start") + tag(92, 160, "Boucle", "start");
  } else {
    rope = ROPE("M60 285 C86 250 108 214 118 186 C124 168 118 150 108 142", "draw") + ROPE("M164 64 C176 120 188 200 214 270", "draw");
    labels = tag(18, 236, "Le cheval est libre !", "start");
  }
  const pull = o.pull ? `<g class="pull" data-act="knotpull" data-end="cheval" role="button" aria-label="Tirer côté cheval"><circle cx="62" cy="230" r="22" fill="#2e86de" opacity=".85"/><text x="62" y="236" text-anchor="middle" style="font:800 18px var(--f-display);fill:#fff">A</text></g>
    <g class="pull" data-act="knotpull" data-end="libre" role="button" aria-label="Tirer le bout libre"><circle cx="192" cy="246" r="22" fill="#9b59b6" opacity=".85"/><text x="192" y="252" text-anchor="middle" style="font:800 18px var(--f-display);fill:#fff">B</text></g>` : "";
  return `<svg class="knot-svg" viewBox="0 0 300 290" role="img" aria-label="${esc(step < 4 ? KNOT_STEPS[step].t : "Le nœud est défait")}">
    <rect x="0" y="0" width="300" height="34" fill="#b88d62"/><rect x="0" y="30" width="300" height="5" fill="#8a6a4a"/>
    <rect x="141" y="30" width="18" height="16" rx="3" fill="#5a6066"/>
    ${ringBack}${rope}${step < 3 ? ringFront : ""}${labels}${pull}</svg>`;
}
const knotStepper = (cur = 0) => `<div class="chips knot-steps">${KNOT_STEPS.map((s, i) => `<button class="chip ${i === cur ? "on" : ""}" data-act="knotstep" data-s="${i}">${i + 1}. ${esc(s.t)}</button>`).join("")}
  <button class="chip" data-act="knotstep" data-s="4">Détacher !</button></div>
  <p class="beats" id="knot-txt">${esc(cur < 4 ? KNOT_STEPS[cur].d : "Je tire sur le bout libre : le nœud se défait d'un coup et le cheval est libéré.")}</p>`;
function knotShow(s) {
  const v = document.querySelector(".stage .visual"); if (!v) return;
  v.innerHTML = knotSVG(s);
  document.querySelectorAll("[data-act=knotstep]").forEach(b => b.classList.toggle("on", +b.dataset.s === s));
  const t = s < 4 ? KNOT_STEPS[s].d : "Je tire sur le bout libre : le nœud se défait d'un coup et le cheval est libéré.";
  $("#knot-txt").textContent = t; sfx.pop(); speak(t);
}

const NOEUD = [
  ["Pourquoi attache-t-on son cheval avec un nœud de sécurité ?", ["Pour le libérer très vite s'il y a un problème", "Pour faire joli", "Pour qu'il ne puisse jamais partir"], "Si le cheval a peur ou se coince, on tire sur le bout libre et il est libéré d'un coup."],
  ["Pour défaire le nœud de sécurité, je tire sur…", ["Le bout libre de la longe", "La partie qui va au cheval", "Le licol"], "Tirer côté cheval serre le nœud. C'est le bout libre qui le défait."],
  ["J'attache mon cheval…", ["Assez court, à peu près à hauteur de son garrot", "Très long, au ras du sol", "Par la crinière"], "Trop long, il pourrait passer une jambe par-dessus la longe et se prendre dedans."],
  ["Souvent, au club, on attache la longe à…", ["Une ficelle accrochée à l'anneau", "Une branche d'arbre", "La porte d'un box"], "La ficelle peut céder si le poney tire fort. Si ton poney panique, éloigne-toi et appelle ton moniteur."]
];

/* Jeu : remettre les étapes dans l'ordre, puis libérer le cheval */
function roundKnot(r) {
  if (r.phase === undefined) { r.phase = 0; r.step = 0; r.miss = false; r.order = shuffle([0, 1, 2, 3]); }
  if (r.phase === 0) {
    stageShell(`<h2 class="prompt">Le nœud de sécurité : remets les étapes dans l'ordre !</h2>
      <p class="hint" id="hint">Touche l'étape qu'on fait en premier.</p>
      <div class="knot-cards">${r.order.map(i => `<button class="knot-card" data-act="knotcard" data-i="${i}">${knotSVG(i)}<span>${esc(KNOT_STEPS[i].t)}</span></button>`).join("")}</div>
      <div id="fb"></div>`, "Le nœud de sécurité. Remets les étapes dans l'ordre. Touche l'étape qu'on fait en premier.");
  } else {
    stageShell(`<h2 class="prompt">Sur le dessin, quel bout défait le nœud ?</h2>
      <div class="visual" id="kv">${knotSVG(3, { pull: true })}</div>
      <p class="hint" id="hint">Touche A ou B.</p><div id="fb"></div>`, "Sur le dessin, quel bout défait le nœud ? A ou B ?");
  }
}
function knotCard(btn) {
  const r = S.rounds[S.i], i = +btn.dataset.i;
  if (i === r.step) {
    if (!r.miss) gain(1, btn); r.miss = false; sfx.good();
    btn.classList.add("done"); btn.insertAdjacentHTML("afterbegin", `<b class="knot-num">${r.step + 1}</b>`);
    $("#hint").textContent = KNOT_STEPS[i].d;
    r.step++;
    if (r.step === 4) {
      $("#fb").innerHTML = `<div class="feedback good"><div class="fb-row">${mascot(true)}<div class="fb-txt"><strong>Bravo, le nœud est fait !</strong><p>Maintenant, un petit défi…</p></div></div>
        <div class="row-end"><button class="btn main big" data-act="knotphase">Le défi</button></div></div>`;
      $("#fb").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
    }
  } else {
    r.miss = true; sfx.bad(); btn.classList.remove("wrong"); void btn.offsetWidth; btn.classList.add("wrong");
    $("#hint").textContent = r.step === 0 ? "Pas encore ! D'abord, il faut passer la longe dans l'anneau." : "Ce n'est pas l'étape suivante. Regarde bien les boucles !";
  }
}
function knotPull(el) {
  const r = S.rounds[S.i]; if (r.done) return;
  if (el.dataset.end === "libre") {
    r.done = true; if (!r.pullMiss) gain(1, el); sfx.good(); confetti(70);
    $("#kv").innerHTML = knotSVG(4);
    $("#hint").textContent = "";
    showFeedback(true, "Tu as tiré sur le bout libre : le nœud s'est défait d'un coup et le cheval est libéré !", false);
    $("#fb").scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "nearest" });
  } else {
    r.pullMiss = true; sfx.bad();
    $("#hint").textContent = "Non ! Si tu tires du côté du cheval, le nœud se serre encore plus. Essaie l'autre bout.";
  }
}

/* =========================================================
   Nouvelles questions
   ========================================================= */
const CORPS_QCM = [
  ["Comment s'appellent les jambes de devant ?", ["Les antérieurs", "Les postérieurs", "Les jarrets"], "Antérieurs = devant. Postérieurs = derrière."],
  ["Comment s'appellent les jambes de derrière ?", ["Les postérieurs", "Les antérieurs", "Les genoux"], "Les postérieurs sont les jambes de derrière. Ils ont un jarret."],
  ["Où mesure-t-on la taille d'un cheval ?", ["Au garrot", "Au bout des oreilles", "Au sommet de la tête"], "On mesure du sol jusqu'au garrot, car la tête bouge tout le temps."],
  ["Où se trouve le garrot ?", ["Entre l’encolure et le dos", "Entre la croupe et la queue", "Entre les deux oreilles"], "Suis la crinière du haut de la tête vers le dos. Elle s’arrête au niveau du garrot."],
  ["Le cheval respire…", ["Seulement par le nez", "Seulement par la bouche", "Par le nez et la bouche"], "Le cheval ne respire jamais par la bouche, seulement par les naseaux."],
  ["Qui s'occupe de tailler les sabots ?", ["Le maréchal-ferrant", "Le sellier", "Le moniteur"], "Le maréchal-ferrant taille les sabots et pose les fers."]
];
const ALLURES_QCM = [
  ["Le pas est une allure à…", ["4 temps", "2 temps", "3 temps"], "Au pas, on entend les 4 pieds se poser l'un après l'autre : 1, 2, 3, 4."],
  ["Le trot est une allure à…", ["2 temps", "4 temps", "3 temps"], "Au trot, les jambes vont deux par deux : 1, 2."],
  ["Le galop est une allure à…", ["3 temps", "2 temps", "4 temps"], "Au galop : 1, 2, 3, puis un petit moment en l'air."],
  ["Quelle est l'allure la plus rapide ?", ["Le galop", "Le trot", "Le pas"], "Du plus lent au plus rapide : le pas, le trot, le galop."],
  ["Au trot, les jambes bougent deux par deux…", ["En diagonale", "Du même côté", "Toutes ensemble"], "Antérieur droit avec postérieur gauche, puis antérieur gauche avec postérieur droit."]
];
const PANSAGE_PLUS = [
  ["Avant de curer un pied, je dis…", ["« Pied ! »", "« Au galop ! »", "Rien du tout"], "On prévient le cheval avec la voix, et on glisse la main le long de sa jambe."],
  ["Pour curer un pied, je me place…", ["À côté de sa jambe, en regardant vers la queue", "Juste devant lui", "Sous son ventre"], "Demande au moniteur de te montrer le geste. Si le poney bouge, laisse-lui de la place et appelle le moniteur."],
  ["Le peigne sert à…", ["Démêler la crinière et la queue", "Nettoyer les sabots", "Gratter la boue séchée"], "On démêle doucement, mèche par mèche."],
  ["Après le pansage, je range les brosses…", ["Dans la caisse de pansage", "Par terre dans le box", "Dans la mangeoire"], "Une brosse laissée par terre peut faire trébucher le cheval."]
];
const VIE_PLUS = [
  ["Le foin, c'est…", ["De l'herbe séchée", "Des granulés", "De la paille pour dormir"], "On coupe l'herbe en été, on la fait sécher : c'est le foin."],
  ["Comment appelle-t-on un cheval mâle castré ?", ["Un hongre", "Un étalon", "Un poulain"], "Un hongre est un mâle castré. Il ne peut pas avoir de poulain."],
  ["Le cheval peut dormir…", ["Debout ou couché", "Seulement couché", "Jamais"], "Il somnole debout, et se couche pour dormir profondément."],
  ["La pouliche, c'est…", ["Une jeune femelle", "La maman", "Un âne"], "Poulain pour un jeune mâle, pouliche pour une jeune femelle."]
];
const SECU_PLUS = [
  ["Avant d’entrer dans le box, je parle au poney et j’attends qu’il me remarque.", true, club.attention],
  ["Je peux passer sous la longe d'un cheval attaché.", false, "On ne passe jamais sous la longe : s'il lève la tête d'un coup, il peut te faire mal."],
  ["Quand je mène mon cheval, je le laisse passer devant moi.", false, "Tu restes à hauteur de son épaule, pas derrière lui."],
  ["Je donne des friandises à n'importe quel cheval sans demander.", false, "On demande toujours avant : certains chevaux n'ont pas le droit, et ça peut les rendre mordilleurs."]
];
const ACHEVAL_PLUS2 = [
  ["Pour passer du pas au trot, je…", ["Presse doucement mes jambes", "Tire sur les rênes", "Me penche en arrière"], "Ton moniteur te montre comment demander le trot. Relâche la pression dès que ton poney répond."],
  ["Je tiens mes rênes…", ["Une dans chaque main, les pouces en haut", "Dans une seule main", "Enroulées autour des poignets"], "Les pouces en haut, les mains basses et près l'une de l'autre."],
  ["Au trot enlevé, je me lève…", ["Un temps sur deux", "Tout le temps", "Jamais"], "Je me lève, je m'assois, je me lève… en rythme avec le trot."],
  ["Pour m'équilibrer sur mes étriers, je…", ["Me lève un peu de la selle, talons bas", "M'assois au fond de la selle", "Lâche mes étriers"], "C'est la position d'équilibre : tu te tiens avec tes jambes, pas avec les rênes."]
];
const partNameQ = id => {
  const p = PARTS[id];
  return { type: "choice", reviewKey: `part:${id}`, prompt: "Comment s'appelle cette partie du cheval ?", visual: horse({ marks: [{ x: p.x, y: p.y, color: "#f0b429" }], colors: pick(Object.values(ROBES), 1)[0].colors, label: "Cheval avec une partie entourée" }),
           choices: [cap(p.name), ...pick(Object.values(PARTS).filter(x => x !== p), 3).map(x => cap(x.name))], answer: cap(p.name), explain: p.desc };
};

/* =========================================================
   Défi éclair : 60 secondes
   ========================================================= */
const BLITZ_POOL = () => [
  ...[...VIE, ...VIE_PLUS, ...ACHEVAL, ...ACHEVAL_PLUS, ...ACHEVAL_PLUS2, ...AIDES, ...POSTURES, ...CLUB, ...PANSAGE_QCM, ...PANSAGE_PLUS, ...MENER, ...MENER_PLUS, ...NOEUD, ...CORPS_QCM, ...ALLURES_QCM, ...PIED_SCENES, ...SELLE_SCENES, ...CLUB_SCENES].map(qcm),
  ...[...SECURITE, ...SECU_CHEVAL, ...SECU_PLUS].map(vf)
];
let BZ = null;
function renderBlitz() {
  hush(); S = null; L = null;
  BZ = { qs: shuffle(BLITZ_POOL()), i: 0, score: 0, wrong: 0, end: 0, lock: false };
  shell("Défi éclair", `
    <h2 class="prompt">Défi éclair : 60 secondes !</h2>
    <div class="blitz-intro">
      <p>Réponds au maximum de questions en <b>1 minute</b>. Chaque bonne réponse : <b>+1 fer</b>.</p>
      <p>Ton record : <b>${prog.blitzBest || 0}</b> bonnes réponses.</p>
      <button class="btn main big" data-act="blitzgo">C'est parti !</button>
    </div>`, "Défi éclair. Réponds au maximum de questions en une minute.", "", "#e0484a");
}
function blitzGo() {
  BZ.end = performance.now() + 60000;
  BZ.answers = [];
  $(".stage").innerHTML = `<span class="theme-name">Défi éclair</span>
    <div class="blitz-top"><div class="timer"><span id="bzbar"></span></div><b id="bzt">60</b><span class="bz-score">✔ <b id="bzs">0</b></span></div>
    <div id="bzq"></div>`;
  blitzQ();
  const blitz = BZ;
  const tick = () => {
    const bar = $("#bzbar"); if (!bar || BZ !== blitz) return;
    const left = Math.max(0, BZ.end - performance.now());
    bar.style.width = (left / 600) + "%"; $("#bzt").textContent = Math.ceil(left / 1000);
    bar.classList.toggle("hurry", left < 10000);
    if (left <= 0) return blitzEnd();
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function blitzQ() {
  if (BZ.i >= BZ.qs.length) { BZ.qs = shuffle(BLITZ_POOL()); BZ.i = 0; }
  const r = BZ.qs[BZ.i], ch = r.keep ? r.choices : shuffle(r.choices);
  $("#bzq").innerHTML = `<h2 class="prompt bz-prompt">${esc(r.prompt)}</h2>
    <div class="choices ${ch.some(c => c.length > 26) ? "long" : ""}">${ch.map((c, k) => `<button class="choice ${r.vf ? "vf" : ""}" data-act="bzans" data-v="${esc(c)}">${r.vf ? "" : `<span class="ltr">${"ABC"[k]}</span>`}${esc(c)}</button>`).join("")}</div>`;
  BZ.lock = false;
}
function blitzAns(btn) {
  if (BZ.lock) return; BZ.lock = true;
  const r = BZ.qs[BZ.i], ok = btn.dataset.v === r.answer;
  BZ.answers.push(answerEntry(r, btn.dataset.v));
  prog.answers.blitz = BZ.answers;
  document.querySelectorAll("[data-act=bzans]").forEach(b => { if (b.dataset.v === r.answer) b.classList.add("good"); });
  if (ok) { forgetMistake(r); BZ.score++; prog.fers++; saveProg(); flyFer(btn); sfx.good(); $("#bzs").textContent = BZ.score; const f = $("#fers-n"); if (f) setTimeout(() => f.textContent = prog.fers, 700); }
  else { BZ.wrong++; btn.classList.add("bad"); sfx.bad(); recordMistake(r); }
  BZ.i++;
  const blitz = BZ;
  setTimeout(() => { if (BZ === blitz && $("#bzq") && performance.now() < blitz.end) blitzQ(); }, ok ? 350 : 1100);
}
function blitzEnd() {
  if (!BZ || BZ.done) return; BZ.done = true;
  const best = prog.blitzBest || 0, record = BZ.score > best;
  if (record) { prog.blitzBest = BZ.score; saveProg(); }
  $(".stage").innerHTML = `<span class="theme-name">Défi éclair</span><div class="end">
    <div class="${record ? "rosette-win" : ""}">${rosette(record, "big-rosette")}</div>
    <div class="score">${BZ.score}</div><h2 class="prompt">${record ? "Nouveau record !" : "Temps écoulé !"}</h2>
    <p>${BZ.score} bonnes réponses${BZ.wrong ? `, ${BZ.wrong} erreur${BZ.wrong > 1 ? "s" : ""} (à revoir dans « À revoir »)` : ""}. Ton record : ${Math.max(best, BZ.score)}.</p>
    <div class="actions"><button class="btn big" data-act="blitz">Rejouer</button><button class="btn main big" data-act="home">Retour au parcours</button></div></div>`;
  current.speak = `${BZ.score} bonnes réponses. ${record ? "Nouveau record !" : ""}`;
  if (record) { confetti(150); sfx.win(); } else sfx.pop();
}

/* =========================================================
   Je révise mes erreurs
   ========================================================= */
function recordMistake(r) {
  prog.mistakes = remember(prog.mistakes, r);
  saveProg();
}

function forgetMistake(r) {
  const next = forget(prog.mistakes, r);
  if (next.length !== (prog.mistakes || []).length) { prog.mistakes = next; saveProg(); }
}

function reviewQuestion(m) {
  if (!m.id) return { type: "choice", prompt: m.p, choices: m.c, answer: m.a, explain: m.e, keep: m.k, vf: m.vf };
  const [kind, key, part] = m.id.split(":");
  if (kind === "daily") return reviewDailyQuestion(key, part);
  const makeQuestion = { robe: robeQ, diagram: diagramQ, part: partNameQ, tool: toolQ, gait: gaitQ }[kind];
  return makeQuestion(key, part);
}

function startExpress() {
  const pools = [
    () => partNameQ(pick(Object.keys(PARTS), 1)[0]),
    () => robeQ(pick(BASIC_ROBES, 1)[0]),
    () => qcm(pick([...PANSAGE_QCM, ...PANSAGE_PLUS], 1)[0]),
    () => qcm(pick(PIED_SCENES, 1)[0]),
    () => vf(pick([...SECURITE, ...SECU_CHEVAL], 1)[0]),
    () => qcm(pick([...SELLE_SCENES, ...AIDES], 1)[0]),
    () => gaitQ(),
    () => qcm(pick([...VIE, ...CLUB, ...CLUB_SCENES], 1)[0])
  ];
  beginAttempt({ id: "express", name: "Révision express", custom: true, short: true }, () => pick(pools, 5).map(make => make()));
}

function startMistakes() {
  const list = prog.mistakes || [];
  if (!list.length && !prog.attempts.erreurs) {
    hush(); S = null; L = null;
    shell("À revoir", `<div class="end">${miniPonyBig()}<h2 class="prompt">Aucune erreur à revoir !</h2><p>Quand tu te trompes dans un jeu, la question arrive ici pour que tu puisses la retravailler.</p>
      <div class="actions"><button class="btn main big" data-act="blitz">Faire un défi éclair</button><button class="btn big" data-act="home">Retour</button></div></div>`, "Aucune erreur à revoir.", "", "#9b59b6");
    return;
  }
  const ordered = [...list].sort((a,b) => Number(questionInfo(b).safety) - Number(questionInfo(a).safety));
  beginAttempt({ id: "erreurs", name: "Je révise mes erreurs", custom: true, short: true }, () => ordered.slice(0, 5).map(reviewQuestion));
}
const miniPonyBig = () => `<div class="pony-big">${miniPony()}</div>`;

/* =========================================================
   Mini-défi en fin de leçon
   ========================================================= */
const ROBES_TXT = [
  ["Quelle robe a le corps marron, et la crinière, la queue et le bas des jambes noirs ?", ["Bai", "Alezan", "Noir"], ROBES.bai.desc],
  ["Quelle robe est rousse, avec la crinière et la queue de la même couleur ?", ["Alezan", "Bai", "Noir"], ROBES.alezan.desc],
  ["Combien de robes de base faut-il reconnaître au Galop 1 ?", ["3 : noir, alezan et bai", "1 seule", "10"], "Le noir, l'alezan et le bai. Les autres robes viennent au Galop 2."],
  ["Un cheval noir de la tête aux pieds, crins compris, est…", ["Noir", "Bai", "Gris"], ROBES.noir.desc]
];
function lessonPool(id) {
  const P = {
    corps: CORPS_QCM.map(qcm), robes: ROBES_TXT.map(qcm),
    materiel: MATERIEL.map(m => ({ type: "choice", prompt: `« ${cap(m.desc)} » : de quel objet s'agit-il ?`, choices: [m.name, ...pick(MATERIEL.filter(x => x !== m && (x.box === m.box || x.box === "mener")), 2).map(x => x.name)], answer: m.name, explain: `${m.name} : ${m.desc}.` })),
    pansage: [...PANSAGE_QCM, ...PANSAGE_PLUS].map(qcm), securite: [...NOEUD.map(qcm), ...SECU_PLUS.map(vf)],
    apied: PIED_SCENES.map(qcm), acheval: [...ALLURES_QCM, ...ACHEVAL_PLUS2, ...SELLE_SCENES].map(qcm), vie: [...VIE_PLUS, ...CLUB, ...CLUB_SCENES].map(qcm)
  };
  return P[id] || [];
}
function miniCheck(id) {
  if (!prog.lessonChecks[id]) {
    prog.lessonChecks[id] = pick(lessonPool(id), 2).map(q => ({ ...q, shown: q.keep ? q.choices : shuffle(q.choices) }));
    saveProg();
  }
  L.checks = prog.lessonChecks[id];
  return `<div class="minichk"><h3 class="section-title" style="font-size:22px">Mini-défi</h3>
    ${L.checks.map((q, i) => `<div class="mc" id="mc${i}"><p class="mc-q">${esc(q.prompt)}</p>
      <div class="choices ${q.shown.some(c => c.length > 26) ? "long" : ""}">${q.shown.map((c, k) => `<button class="choice ${q.vf ? "vf" : ""} ${q.selected !== undefined && c === q.answer ? "good" : q.selected === c ? "bad" : ""}" data-act="lchk" data-q="${i}" data-v="${esc(c)}" ${q.selected !== undefined ? "disabled" : ""}>${q.vf ? "" : `<span class="ltr">${"ABC"[k]}</span>`}${esc(c)}</button>`).join("")}</div>
      <p class="mc-fb ${q.selected === q.answer ? "ok" : "ko"}" id="mcfb${i}">${q.selected !== undefined ? esc(q.explain) : ""}</p></div>`).join("")}</div>`;
}
function lessonCheck(btn) {
  const q = L.checks[+btn.dataset.q], box = $("#mc" + btn.dataset.q);
  if (q.selected !== undefined) return;
  q.selected = btn.dataset.v;
  const ok = q.selected === q.answer;
  box.querySelectorAll(".choice").forEach(b => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add("good"); });
  if (ok) { forgetMistake(q); prog.fers++; saveProg(); flyFer(btn); sfx.good(); setTimeout(() => { const f = $("#fers-n"); if (f) f.textContent = prog.fers; }, 700); }
  else { btn.classList.add("bad"); sfx.bad(); recordMistake(q); }
  const fb = $("#mcfb" + btn.dataset.q); fb.className = "mc-fb " + (ok ? "ok" : "ko");
  fb.textContent = (ok ? "Bravo ! +1 fer. " : `Pas tout à fait. La bonne réponse : ${q.answer}. `) + q.explain;
  speak((ok ? "Bravo ! " : `La bonne réponse : ${q.answer}. `) + q.explain);
}

/* ---------- Mon poney et niveaux ---------- */
const myColors = () => (ALL_ROBES[prog.pony.robe] || ROBES.alezan).colors;
const myName = () => prog.pony.name || "Noisette";
const LEVELS = [{ at: 0, name: "Premiers pas" }, { at: 20, name: "En selle" }, { at: 60, name: "Au trot" }, { at: 120, name: "Au galop !" }];
function level() {
  let i = 0; LEVELS.forEach((l, k) => { if (prog.fers >= l.at) i = k; });
  const cur = LEVELS[i], next = LEVELS[i + 1];
  return { i, name: cur.name, next, pct: next ? Math.round((prog.fers - cur.at) / (next.at - cur.at) * 100) : 100 };
}
function levelUp() {
  confetti(150); sfx.win();
  const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status");
  t.innerHTML = `${rosette(true)}<div><small>Nouveau niveau !</small><b>${level().name}</b></div>`;
  document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
  speak("Nouveau niveau ! Tu es maintenant " + level().name);
}
const PONY_NAMES = ["Noisette", "Caramel", "Réglisse", "Câline", "Tempête", "Flocon", "Pépite", "Éclair"];
function renderPony() {
  hush(); S = null; L = null;
  const r = ALL_ROBES[prog.pony.robe] || ROBES.alezan;
  shell("Mon poney", `
    <h2 class="prompt">Choisis ton poney</h2>
    <div class="visual">${scene("arret", myColors())}</div>
    <p class="pony-name">${esc(myName())}, ${r.name.toLowerCase()}</p>
    <h3 class="section-title" style="font-size:22px">Sa robe</h3>
    <div class="robe-pick">${Object.entries(ALL_ROBES).map(([k, R]) => `<button class="robe-btn ${k === prog.pony.robe ? "on" : ""}" data-act="robe" data-r="${k}">
      ${horse({ viewBox: "36 -2 150 165", colors: R.colors, label: "Robe " + R.name })}<span>${R.name}</span></button>`).join("")}</div>
    ${tip(esc(r.desc))}
    <h3 class="section-title" style="font-size:22px">Son nom</h3>
    <div class="chips">${PONY_NAMES.map(n => `<button class="chip ${n === myName() ? "on" : ""}" data-act="pname" data-n="${esc(n)}">${esc(n)}</button>`).join("")}</div>
    <label class="hint" for="pony-input">Ou écris un autre nom :</label>
    <input id="pony-input" class="pony-input" maxlength="16" value="${esc(myName())}" autocomplete="off">
    <div class="row-end"><button class="btn main big" data-act="home">C'est mon poney !</button></div>`,
    "Choisis ton poney : sa robe et son nom.");
  const inp = $("#pony-input");
  inp.addEventListener("input", () => { const v = inp.value.trim(); if (v) { prog.pony.name = v; saveProg(); const n = document.querySelector(".pony-name"); if (n) n.textContent = v + ", " + r.name.toLowerCase(); } });
}
/* ---------- Événements ---------- */
document.addEventListener("submit", e => {
  if (e.target.id !== "new-player") return;
  e.preventDefault();
  choosePlayer(e.target);
});
document.addEventListener("change", e => {
  if (e.target.id === "backup-file") importProfiles(e.target.files?.[0]);
});
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a === "intro-help") { hush(); $(".help-window").showModal(); }
  else if (a === "players") renderPlayers();
  else if (a === "select-player") openPlayer(refreshPlayers().players.find(player => player.id === b.dataset.id));
  else if (a === "home") renderHome();
  else if (a === "games") renderGames();
  else if (a === "profile") renderProfile();
  else if (a === "export-profiles") exportProfiles();
  else if (a === "trail") {
    const player = activePlayer;
    void import("./trail.js").then(({startTrail}) => {
      if (b.isConnected && player === activePlayer) startTrail();
    }).catch(() => {
      if (!b.isConnected || player !== activePlayer) return;
      shell("À pied", '<h2 class="prompt">La piste n’a pas pu se charger.</h2><div class="row-start"><button class="btn main" data-act="trail">Réessayer</button><button class="btn" data-act="lesson" data-id="apied">Voir la leçon</button></div>', "La piste n’a pas pu se charger. Tu peux réessayer ou revoir la leçon.");
    });
  }
  else if (a === "hunt") startHunt(b.dataset.id);
  else if (a.startsWith("hunt-")) huntAction(b);
  else if (a === "groom-mission") { prog.lastGame = a; hush(); startGroomMission(); }
  else if (a === "groom-mission-tool") selectMissionTool(b.dataset.id);
  else if (a === "groom-mission-practice") practiceGroomMission();
  else if (a === "groom-mission-demo") showGroomDemo();
  else if (a === "groom-mission-next") finishGroomStep();
  else if (a === "groom-mission-done") closeGroomMission(b.dataset.next);
  else if (a === "lesson") startLesson(b.dataset.id, b.hasAttribute("data-resume"));
  else if (a === "lnext") { L.i++; renderLesson(); }
  else if (a === "lprev") { L.i--; renderLesson(); }
  else if (a === "start") startTheme(b.dataset.id);
  else if (a === "daily") startDaily();
  else if (a === "saved-answers") renderSavedAnswers();
  else if (a === "revision-sheets") renderRevisionSheets();
  else if (a === "print-sheets") window.print();
  else if (a === "daily-answer") dailyAnswer(b);
  else if (a === "daily-next") dailyNext();
  else if (a === "express") startExpress();
  else if (a === "next") next();
  else if (a === "answer") answer(b);
  else if (a === "speak") speak(current.speak || "");
  else if (a === "learnpart") learnPart(b);
  else if (a === "tooltalk") { const t = TOOL[b.dataset.id]; sfx.pop(); speak(t.name + ". " + t.desc); }
  else if (a === "sel") sortSel(b);
  else if (a === "drop") sortDrop(b);
  else if (a === "ord") orderTap(b);
  else if (a === "gait") {
    if (chooseRideGait && !chooseRideGait(b.dataset.g)) return;
    if (ride3D) ride3D.setGait(b.dataset.g);
    updateGaitPlayer(b.closest(".gait-player"), b.dataset.g);
  }
  else if (a === "gaitpause") {
    const player = b.closest(".gait-player");
    pauseGait(player, player.dataset.paused !== "true");
  }
  else if (a === "footfall") {
    const player = b.closest(".gait-player");
    const step = Number(b.dataset.step);
    pauseGait(player, true);
    showFootfall(player, step);
    seekFootfall(player, step);
  }
  else if (a === "gaitspeed") {
    const player = b.closest(".gait-player");
    player.dataset.speed = player.dataset.speed === "1" ? "0.5" : "1";
    if (ride3D) ride3D.setMotion(player.dataset.paused === "true", Number(player.dataset.speed));
    updateGaitPlayer(player, player.dataset.gait);
  }
  else if (a === "cam3" && ride3D) {
    ride3D.setView(b.dataset.v);
    document.querySelectorAll("[data-act=cam3]").forEach(x => {
      x.classList.toggle("on", x === b);
      x.setAttribute("aria-pressed", x === b);
    });
  }
  else if (a === "ride3d") render3D();
  else if (a === "gtool") groomTool(b);
  else if (a === "tack") tackTap(b);
  else if (a === "obj") renderObj(b.dataset.k);
  else if (a === "club-preview") previewObjective(b.dataset.k);
  else if (a === "pony") { flag("pony"); renderPony(); }
  else if (a === "album") renderAlbum();
  else if (a === "dico") renderDico();
  else if (a === "dicoword") { sfx.pop(); const d = DICO.find(x => x[0] === b.dataset.m); speak(d[0] + ". " + d[1]); }
  else if (a === "factnext") { prog.fact = (prog.fact + 1) % FACTS.length; saveProg(); sfx.pop(); const f = $("#fact"); f.textContent = FACTS[prog.fact]; f.classList.remove("pop"); void f.offsetWidth; f.classList.add("pop"); }
  else if (a === "factsay") speak(FACTS[prog.fact % FACTS.length]);
  else if (a === "stick") { const st = STICKERS.find(x => x.id === b.dataset.id); $("#sthint").textContent = (st.ok() ? st.name + " : " : "Pour le gagner : ") + st.how + "."; sfx.pop(); }
  else if (a === "mem") memTap(b);
  else if (a === "lchk") lessonCheck(b);
  else if (a === "blitz") renderBlitz();
  else if (a === "blitzgo") blitzGo();
  else if (a === "bzans") blitzAns(b);
  else if (a === "mistakes") startMistakes();
  else if (a === "knotstep") knotShow(+b.dataset.s);
  else if (a === "knotcard") knotCard(b);
  else if (a === "knotphase") { S.rounds[S.i].phase = 1; renderRound(); }
  else if (a === "knotpull") knotPull(b);
  else if (a === "labchip") labChip(b);
  else if (a === "labpt") labPoint(b);
  else if (a === "robe") { prog.pony.robe = b.dataset.r; saveProg(); sfx.good(); renderPony(); speak(ALL_ROBES[b.dataset.r].name + ". " + ALL_ROBES[b.dataset.r].desc); }
  else if (a === "pname") { prog.pony.name = b.dataset.n; saveProg(); sfx.pop(); renderPony(); }
  else if (a === "jj-open") jjOpen();
  else if (a === "jj-tick") jjTick(b.dataset.k);
  else if (a === "px-start") pxStart();
  else if (a === "px-pick") pxPick(b.dataset.v);
  else if (a === "px-next") pxNext();
  else if (a === "guide") renderGuide();
  else if (a === "objtoggle") { prog.obj[b.dataset.k] = !prog.obj[b.dataset.k]; saveProg(); if (prog.obj[b.dataset.k]) sfx.good(); const y = scrollY; renderObj(); scrollTo(0, y); }
  else if (a === "sound") {
    prog.sound = !prog.sound;
    saveProg();
    stopHooves();
    const player = $(".gait-player");
    const huntMotion = $(".hunt-motion .scene");
    if (prog.sound && huntMotion && !prog.hunt?.solved) {
      const gait = ["pas","trot","galop"].find(g => huntMotion.classList.contains("g-" + g));
      if (gait) startHooves(gait);
    }
    if (prog.sound && player && player.dataset.paused !== "true") {
      startHooves(player.dataset.gait, Number(player.dataset.speed));
    }
    b.innerHTML = ICON_NOTE(prog.sound);
    b.setAttribute("aria-label", prog.sound ? "Couper les sons" : "Remettre les sons");
  }
});

export function startGalop() {
  const id = sessionPlayer();
  const player = refreshPlayers().players.find(entry => entry.id === id);
  if (player) openPlayer(player);
  else renderPlayers();
}

export { ACHEVAL_PLUS2, ALLURES_QCM, CORPS_QCM, NOEUD, PANSAGE_PLUS, SECU_PLUS, VIE_PLUS, audio, clop, confetti, earned, flag, forgetMistake, hush, knotSVG, knotStepper, miniPony, miniPonyBig, myColors, myName, partNameQ, recordMistake, reduced, renderHome, renderPlayers, resetActivity, rosette, sfx, shell, startLesson, stepProgress };
