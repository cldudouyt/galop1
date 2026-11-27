const LEGACY_KEY = "mon-galop-1";
const PLAYERS_KEY = "mon-galop-1-joueurs";
let playerBook = { players: [], legacyClaimed: false };
let activePlayer = null;
let prog = null;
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

function saveProg() {
  if (!activePlayer) return;
  const player = refreshPlayers().players.find(entry => entry.id === activePlayer.id);
  if (player) {
    player.progress = prog;
    writePlayers();
  }
}

function openPlayer(player) {
  if (!player) return;
  activePlayer = { id: player.id, name: player.name };
  prog = loadProgress(player.progress);
  renderHome();
}

function choosePlayer(form) {
  const book = refreshPlayers();
  const name = form.elements.firstName.value.trim().replace(/\s+/g, " ").normalize("NFC");
  const key = value => value.toLocaleLowerCase("fr").normalize("NFC");
  if (!name) {
    $("#player-error").textContent = "Écris ton prénom pour commencer.";
    form.elements.firstName.focus();
    return;
  }
  const existing = book.players.find(player => key(player.name) === key(name));
  if (existing) return openPlayer(existing);
  const previous = form.elements.restore?.checked && !book.legacyClaimed ? readStorage(LEGACY_KEY) : null;
  const player = {
    id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2),
    name, progress: loadProgress(previous || {})
  };
  book.players.push(player);
  if (previous) book.legacyClaimed = true;
  writePlayers();
  openPlayer(player);
}
