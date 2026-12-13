import DOMPurify from "dompurify";
import { renderHome, renderPlayers } from "./app.js";
import { $, esc, PARTS, ROBES, ALL_ROBES, TOOL } from "./illustrations.js";
import { LESSONS, THEMES, DIAGRAMS } from "./lessons.js";
import { loadProgress, mergeProgress, validateProfile } from "./progress-model.js";
import { dailyActivity } from "./daily.js";

const LEGACY_KEY = "mon-galop-1";
const PLAYERS_KEY = "mon-galop-1-joueurs";
const ACTIVE_PLAYER_KEY = "mon-galop-1-dernier-joueur";
let playerBook = { players: [], legacyClaimed: false };
let activePlayer = null;
let prog = null;
let savedProgress = null;
const JOURNAL_PREFIX = PLAYERS_KEY + "-operation-";
let operationSequence = 0;
let flushing = false;
let storageFailed = false;
const memoryOperations = [];

function storageWarning(message = "") {
  const warning = document.getElementById("storage-warning");
  warning.hidden = !message;
  warning.textContent = message;
}

function readStorage(key) {
  try { return JSON.parse(localStorage.getItem(key), sanitizeBackupField); }
  catch {
    storageWarning("Une sauvegarde est illisible ou inaccessible. Tu peux importer un fichier de sauvegarde depuis le choix du joueur.");
    return null;
  }
}

function pendingOperations() {
  return Object.keys(localStorage).filter(key => key.startsWith(JOURNAL_PREFIX)).sort()
    .map(key => ({ key, operation: JSON.parse(localStorage.getItem(key), sanitizeBackupField) }));
}

function applyOperation(book, operation) {
  if (operation.type === "progress") {
    const player = book.players.find(entry => entry.id === operation.playerId);
    if (player) player.progress = mergeProgress(player.progress, operation.before, operation.after);
    return;
  }
  for (const [index, original] of operation.players.entries()) {
    const entry = structuredClone(original);
    const matches = book.players.filter(player => player.id === entry.id || player.sourceId === entry.id);
    if (matches.some(player => JSON.stringify(loadProgress(player.progress)) === JSON.stringify(entry.progress))) continue;
    if (matches.length) {
      entry.sourceId = entry.id;
      entry.id = operation.id + "-" + index;
    }
    const rootName = entry.name;
    for (let version = 2; book.players.some(player => playerNameKey(player.name) === playerNameKey(entry.name)); version++) {
      const suffix = ` (${version})`;
      entry.name = rootName.slice(0, 30 - suffix.length) + suffix;
    }
    book.players.push(entry);
  }
  if (operation.legacyClaimed) book.legacyClaimed = true;
}

function readBook() {
  const raw = localStorage.getItem(PLAYERS_KEY);
  const book = raw ? JSON.parse(raw, sanitizeBackupField) : { players: [], legacyClaimed: false };
  if (!Array.isArray(book.players) || book.players.some(p => !p || typeof p.id !== "string" || typeof p.name !== "string" || !p.progress || typeof p.progress !== "object")) throw new Error("Profils illisibles.");
  const applied = new Set(book.appliedOperations || []);
  const operations = pendingOperations();
  for (const { operation } of operations) {
    if (!applied.has(operation.id)) applyOperation(book, operation);
  }
  return { book, operations };
}

function refreshPlayers() {
  if (storageFailed) return playerBook;
  try { playerBook = readBook().book; }
  catch { storageWarning("Les profils enregistrés sont illisibles. Exporte les profils accessibles avant de réimporter une sauvegarde."); }
  return playerBook;
}

// Every action is durable before returning to the UI. Separate journal keys prevent
// concurrent tabs from overwriting each other's updates. Locks only compact it.
function recordOperation(operation) {
  operation.id = newPlayerId();
  // Numérotation commune à tous les onglets : une opération passe toujours après celles déjà
  // écrites, même dans la même milliseconde ou si l'horloge recule.
  let time = Date.now();
  try {
    for (const existing of Object.keys(localStorage)) {
      const [, t, seq] = existing.slice(JOURNAL_PREFIX.length - 1).split("-");
      if (!existing.startsWith(JOURNAL_PREFIX) || !t) continue;
      if (+t > time) time = +t;
      if (+t === time && +seq > operationSequence) operationSequence = +seq;
    }
  } catch { /* stockage inaccessible : la clé locale suffit */ }
  operationSequence++;
  const key = JOURNAL_PREFIX + time.toString().padStart(16, "0") + "-"
    + operationSequence.toString().padStart(8, "0") + "-" + operation.id;
  memoryOperations.push({ key, operation });
  try {
    while (memoryOperations.length) {
      const pending = memoryOperations[0];
      localStorage.setItem(pending.key, JSON.stringify(pending.operation));
      memoryOperations.shift();
    }
    storageFailed = false;
    playerBook = readBook().book;
    storageWarning();
    void compactJournal();
  } catch {
    // Keep the current tab usable, with an export of its unsaved progress.
    applyOperation(playerBook, operation);
    storageFailed = true;
    storageWarning("La progression de cette page n’a pas pu être enregistrée. Télécharge tes profils avant de fermer le jeu.");
  }
}

async function compactJournal() {
  if (flushing || !navigator.locks) return;
  flushing = true;
  try {
    await navigator.locks.request(PLAYERS_KEY, () => {
      const { book, operations } = readBook();
      if (!operations.length) return;
      book.appliedOperations = [...new Set([...(book.appliedOperations || []), ...operations.map(({ operation }) => operation.id)])];
      // If the page closes between these writes, applied IDs prevent replay twice.
      localStorage.setItem(PLAYERS_KEY, JSON.stringify(book));
      for (const { key } of operations) localStorage.removeItem(key);
      delete book.appliedOperations;
      localStorage.setItem(PLAYERS_KEY, JSON.stringify(book));
    });
  } catch {
    // Journal entries remain the authoritative durable copy if compaction fails.
  } finally { flushing = false; }
}

function saveProg() {
  if (!activePlayer) return;
  const before = savedProgress;
  const after = structuredClone(prog);
  refreshPlayers();
  recordOperation({ type: "progress", playerId: activePlayer.id, before, after });
  const saved = playerBook.players.find(player => player.id === activePlayer.id)?.progress;
  if (saved) {
    prog.fers = saved.fers;
    if (saved.mistakes) prog.mistakes = structuredClone(saved.mistakes);
    if (saved.groomMission) prog.groomMission = structuredClone(saved.groomMission);
  }
  savedProgress = structuredClone(prog);
}

function profileCatalog() {
  const daily = {
    part: ["garrot", "oreille", "croupe", "ventre", "sabot", "jarret"],
    brush: ["douce", "etrille", "curepied"], gait: ["pas", "trot", "galop"],
    lead: ["epaule"], robe: ["alezan", "bai", "noir"]
  };
  return {
    dailyChoices: q => dailyActivity(q).choices.map(choice => choice.id),
    parts: Object.keys(PARTS), robes: Object.keys(ALL_ROBES), diagrams: Object.keys(DIAGRAMS), daily,
    lessons: Object.fromEntries(Object.entries(LESSONS).map(([id, pages]) => [id, pages.length])),
    activities: [...THEMES.map(theme => theme.id), "express", "erreurs", "blitz"],
    reviewKey(id) {
      const [kind, key, part] = id.split(":");
      if (kind === "daily") return ["brush", "lead"].includes(key) && daily[key].includes(part);
      return kind === "part" && Object.hasOwn(PARTS,key) || kind === "robe" && Object.hasOwn(ROBES,key)
        || kind === "tool" && Object.hasOwn(TOOL,key) || kind === "gait" && daily.gait.includes(key)
        || kind === "diagram" && Object.hasOwn(DIAGRAMS,key) && Object.hasOwn(DIAGRAMS[key],part);
    }
  };
}

function sessionPlayer() {
  return readStorage(ACTIVE_PLAYER_KEY);
}

function openPlayer(player) {
  if (!player) return;
  try { player = validateBackupProfile(player); }
  catch {
    renderPlayers();
    $("#player-error").textContent = "Ce profil est incomplet. Choisis un autre joueur ou importe une sauvegarde.";
    return;
  }
  document.activeElement?.blur();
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
    $("#player-error").textContent = "Écris un pseudo pour commencer.";
    form.elements.firstName.setAttribute("aria-invalid", "true");
    form.elements.firstName.oninput = () => {
      if (!form.elements.firstName.value.trim()) return;
      $("#player-error").textContent = "";
      form.elements.firstName.removeAttribute("aria-invalid");
      form.elements.firstName.oninput = null;
    };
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
  recordOperation({ type: "import", players: [player], legacyClaimed: !!previous });
  openPlayer(player);
}

function newPlayerId() {
  return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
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
  return validateProfile(player, profileCatalog());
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
    const previousCount = refreshPlayers().players.length;
    recordOperation({ type: "import", players: incoming });
    const added = playerBook.players.length - previousCount;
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
