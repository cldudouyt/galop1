import DOMPurify from "dompurify";
import { renderHome, renderPlayers } from "./app.js";
import { $, esc } from "./illustrations.js";
import { MISSION_STEPS } from "./mission.js";

const LEGACY_KEY = "mon-galop-1";
const PLAYERS_KEY = "mon-galop-1-joueurs";
const ACTIVE_PLAYER_KEY = "mon-galop-1-dernier-joueur";
let playerBook = { players: [], legacyClaimed: false };
let activePlayer = null;
let prog = null;
let savedProgress = null;
let unsavedPlayers = false;

function readStorage(key) {
  try { return JSON.parse(localStorage.getItem(key)); }
  catch (error) {
    if (error.name !== "SyntaxError") document.getElementById("storage-warning").hidden = false;
    return null;
  }
}

function refreshPlayers() {
  if (unsavedPlayers) return playerBook;
  const saved = readStorage(PLAYERS_KEY);
  if (Array.isArray(saved?.players)) playerBook = saved;
  return playerBook;
}

function writePlayers() {
  try {
    localStorage.setItem(PLAYERS_KEY, JSON.stringify(playerBook));
    unsavedPlayers = false;
    document.getElementById("storage-warning").hidden = true;
  } catch {
    unsavedPlayers = true;
    document.getElementById("storage-warning").hidden = false;
  }
}

function loadProgress(saved = {}) {
  return {
    fers: 0, sound: true, fact: 0, ...saved,
    best: saved.best || {}, lu: saved.lu || {}, obj: saved.obj || {},
    flags: saved.flags || {}, pages: saved.pages || {}, attempts: saved.attempts || {},
    stickers: saved.stickers || [], answers: saved.answers || {},
    lessonChecks: saved.lessonChecks || {}, dailyHistory: saved.dailyHistory || [],
    pony: { robe: "alezan", name: "Noisette", ...saved.pony }
  };
}

function missionPosition(mission) {
  if (!mission) return -1;
  if (mission.finished) return 100 + Number(!!mission.seen);
  return mission.step * 3 + ["choose", "practice", "next"].indexOf(mission.phase);
}

function saveProg() {
  if (!activePlayer) return;
  const player = refreshPlayers().players.find(entry => entry.id === activePlayer.id);
  if (!player) return;

  // The profile can be open in two tabs, including when an album sticker is saved in the background.
  const latest = loadProgress(player.progress);
  const rewardAlreadySaved = latest.groomMission?.finished && prog.groomMission?.finished
    && !savedProgress.groomMission?.finished;
  const keys = new Set([...Object.keys(prog), ...Object.keys(savedProgress)]);
  for (const key of keys) {
    if (JSON.stringify(prog[key]) === JSON.stringify(savedProgress[key])) continue;
    if (key === "groomMission" && missionPosition(latest.groomMission) > missionPosition(prog.groomMission)) continue;
    if (key === "fers") latest.fers += prog.fers - savedProgress.fers - Number(!!rewardAlreadySaved);
    else if (key === "stickers") latest.stickers = [...new Set([...latest.stickers, ...prog.stickers])];
    else if (Object.hasOwn(prog, key)) latest[key] = prog[key];
    else delete latest[key];
  }
  prog.fers = latest.fers;
  if (latest.groomMission) prog.groomMission = latest.groomMission;
  player.progress = structuredClone(latest);
  savedProgress = structuredClone(prog);
  writePlayers();
}

function sessionPlayer() {
  return readStorage(ACTIVE_PLAYER_KEY);
}

function openPlayer(player) {
  if (!player) return;
  activePlayer = { id: player.id, name: player.name };
  prog = loadProgress(player.progress);
  savedProgress = structuredClone(prog);
  try { localStorage.setItem(ACTIVE_PLAYER_KEY, JSON.stringify(player.id)); }
  catch { document.getElementById("storage-warning").hidden = false; }
  renderHome();
}

function choosePlayer(form) {
  const book = refreshPlayers();
  const name = form.elements.firstName.value.trim().replace(/\s+/g, " ").normalize("NFC");
  if (!name) {
    $("#player-error").textContent = "Écris ton prénom pour commencer.";
    form.elements.firstName.focus();
    return;
  }
  const existing = book.players.find(player => playerNameKey(player.name) === playerNameKey(name));
  if (existing) return openPlayer(existing);
  const previous = form.elements.restore?.checked && !book.legacyClaimed ? readStorage(LEGACY_KEY) : null;
  const player = {
    id: newPlayerId(),
    name, progress: loadProgress(previous || {})
  };
  book.players.push(player);
  if (previous) book.legacyClaimed = true;
  writePlayers();
  openPlayer(player);
}

function newPlayerId() {
  return crypto.randomUUID?.() ?? Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
}

function playerNameKey(name) {
  return name.toLocaleLowerCase("fr").normalize("NFC");
}

function backupControls(open = false, message = "") {
  return `<details class="saved-answers backup-controls"${open ? " open" : ""}>
    <summary>Sauvegardes et changement d’appareil</summary>
    <p class="hint">Télécharge la sauvegarde, puis ouvre-la dans le jeu sur l’autre appareil.</p>
    <div class="backup-actions">
      <button class="btn" data-act="export-profiles"${playerBook.players.length ? "" : " disabled"}>Télécharger mes profils</button>
    </div>
    <label for="backup-file">Importer une sauvegarde</label>
    <input id="backup-file" type="file" accept="application/json,.json">
    <p class="backup-status" role="status">${esc(message)}</p>
  </details>`;
}

function exportProfiles() {
  const { players } = refreshPlayers();
  if (!players.length) return;
  const blob = new Blob([JSON.stringify({ format: "mon-galop-1", version: 1, players })],
    { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const download = document.createElement("a");
  download.href = url;
  download.download = "mes-profils-mon-galop-1.json";
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function sanitizeBackupField(key, value) {
  if (["__proto__", "constructor", "prototype"].includes(key)) return undefined;
  if (key === "visual" && typeof value === "string") return DOMPurify.sanitize(value, {
    USE_PROFILES: { html: true, svg: true, svgFilters: true },
    FORBID_TAGS: ["a", "button", "img", "input", "style", "video"],
    ALLOW_DATA_ATTR: false,
  });
  if (key === "colors" && value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).filter(([property, color]) =>
      typeof color === "string" && /^#[a-f0-9]{6}$/i.test(color)
      || ["dapple", "pie", "spots"].includes(property) && typeof color === "boolean"));
  }
  return value;
}

function validateBackupProfile(player) {
  const progress = player?.progress;
  const mission = progress?.groomMission;
  if (typeof player?.id !== "string" || !/^[a-z0-9-]{1,70}$/i.test(player.id)
      || typeof player.name !== "string" || !player.name.trim() || player.name.length > 30
      || !progress || typeof progress !== "object" || Array.isArray(progress)
      || !Number.isSafeInteger(progress.fers) || progress.fers < 0
      || (progress.blitzBest !== undefined && !Number.isSafeInteger(progress.blitzBest))
      || (mission && (!Number.isInteger(mission.step) || mission.step < 0 || mission.step >= MISSION_STEPS.length
        || !["choose", "practice", "next", "done"].includes(mission.phase)
        || !!mission.finished !== (mission.phase === "done")))) {
    throw new Error("Format de profil incorrect.");
  }
  for (const key of ["best", "lu", "obj", "flags", "pages", "attempts", "answers", "lessonChecks", "pony"]) {
    if (progress[key] !== undefined && (!progress[key] || typeof progress[key] !== "object" || Array.isArray(progress[key]))) {
      throw new Error("Progression invalide.");
    }
  }
  for (const key of ["stickers", "dailyHistory", "mistakes"]) {
    if (progress[key] !== undefined && !Array.isArray(progress[key])) throw new Error("Progression invalide.");
  }
  return { id: player.id, name: player.name.trim(), progress: loadProgress(progress) };
}

async function importProfiles(file) {
  if (!file) return;
  const status = $(".backup-status");
  try {
    if (file.size > 8 * 1024 * 1024) throw new Error("Sauvegarde trop volumineuse.");
    const backup = JSON.parse(await file.text(), sanitizeBackupField);
    if (backup?.format !== "mon-galop-1" || backup.version !== 1
        || !Array.isArray(backup.players) || !backup.players.length || backup.players.length > 100) {
      throw new Error("Ce fichier n’est pas une sauvegarde Mon Galop 1.");
    }
    const incoming = backup.players.map(validateBackupProfile);
    const { players } = refreshPlayers();
    let added = 0;
    for (const entry of incoming) {
      const sameProfile = players.filter(player => player.id === entry.id || player.sourceId === entry.id);
      if (sameProfile.some(player => JSON.stringify(loadProgress(player.progress)) === JSON.stringify(entry.progress))) continue;
      const rootName = entry.name;
      if (sameProfile.length) {
        entry.sourceId = entry.id;
        entry.id = newPlayerId();
      }
      for (let version = 2; players.some(player => playerNameKey(player.name) === playerNameKey(entry.name)); version++) {
        const suffix = ` (${version})`;
        entry.name = rootName.slice(0, 30 - suffix.length) + suffix;
      }
      players.push(entry);
      added++;
    }
    if (added) writePlayers();
    const message = added === 0 ? "Ces profils sont déjà présents."
      : added === 1 ? "Un profil a été importé." : `${added} profils ont été importés.`;
    renderPlayers();
    $(".backup-controls").open = true;
    $(".backup-status").textContent = message;
  } catch {
    if (status?.isConnected) status.textContent = "Impossible de lire cette sauvegarde. Choisis un fichier téléchargé depuis Mon Galop 1.";
  }
}

export { LEGACY_KEY, activePlayer, backupControls, choosePlayer, exportProfiles, importProfiles, openPlayer, prog, readStorage, refreshPlayers, saveProg, sessionPlayer };
