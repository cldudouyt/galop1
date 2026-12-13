import { esc } from "./illustrations.js";

export const playIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 4.7Q5 .6 8.6 2.8L21 10q3 2 0 4L8.6 21.2Q5 23.4 5 19.3Z" fill="currentColor"/></svg>';
export const pencilIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 21 5.2-1.3L20 7.9c3-3-1-7-4-4L4.2 15.7 3 21Zm11-15 4 4M4.2 15.7l4 4"/></svg>';

const flare = '<svg class="flare" viewBox="0 0 48 36" aria-hidden="true"><path d="m15 4 21 9M6 22l29-1m-15 12 17-5" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="5.5"/></svg>';
const spark = '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M18 3Q20-1 22 3Q24 20 38 22Q42 24 38 26Q24 28 22 45Q20 49 18 45Q16 28 2 26Q-2 24 2 22Q16 20 18 3" fill="#ffcc47" stroke="#fffdf2" stroke-width="3"/></svg>';
export const logotype = `<span class="game-logo" aria-hidden="true"><span class="brand-mon">${flare}Mon${flare}</span><span class="brand-galop">Galop <i>1</i></span><span class="glints">${spark}${spark}${spark}</span></span>`;
export const introSpeech = "Bienvenue dans Mon Galop 1 ! Choisis ton profil. Pour commencer une nouvelle partie, invente un pseudo et touche En selle !";

export function welcome({players, previous, back, readIcon, backups}) {
  return `<section class="welcome" aria-labelledby="player-title">
    <div class="welcome-corner">
      ${back ? '<button class="btn back-club" data-act="home">Retour au parcours</button>' : ""}
      ${readIcon ? `<button class="btn round" data-act="speak" aria-label="Écouter la consigne" title="Écouter la consigne">${readIcon}</button>` : ""}
      <button class="btn round intro-help" data-act="intro-help" aria-label="Comment jouer ?" title="Comment jouer ?">?</button>
    </div>
    <div class="welcome-inner">
      <h1 id="player-title" tabindex="-1" aria-label="Mon Galop 1">${logotype}</h1>
      <div class="player-panel patch">
        ${players.length ? `<h2>Qui joue ?</h2>
          <ul class="player-list">${players.map(player => `<li><button class="btn player-card" data-act="select-player" data-id="${esc(player.id)}">
            <b>${esc(player.name)}</b><span>${Number.isSafeInteger(player.progress.fers) ? player.progress.fers : "—"} fer${player.progress.fers === 1 ? "" : "s"} à cheval</span>
          </button></li>`).join("")}</ul>` : ""}
        <form id="new-player" class="new-player" novalidate>
          <label for="player-name">${players.length ? "Ou choisis un pseudo" : "Choisis ton pseudo"}</label>
          <div class="name-field">${pencilIcon}
            <input id="player-name" name="firstName" type="text" maxlength="30" placeholder="Ton pseudo" autocomplete="off" autocapitalize="words" enterkeyhint="go" aria-describedby="player-error" required>
          </div>
          ${previous ? '<label class="restore-progress"><input type="checkbox" name="restore"> Récupérer mon ancienne progression</label>' : ""}
          <p id="player-error" class="form-error" role="alert"></p>
          <button class="btn main saddle" type="submit">${playIcon}En selle !</button>
        </form>
        ${backups}
      </div>
    </div>
    <dialog class="help-window" aria-labelledby="intro-title">
      <h2 id="intro-title">Comment jouer ?</h2>
      <p>Choisis un pseudo pour retrouver ta partie sur cet appareil.</p>
      <p>Commence la chasse aux étoiles. Touche les dessins et trouve trois étoiles par étape.</p>
      <p>Besoin d’aide ? Demande un indice. Tu peux essayer autant de fois que tu veux.</p>
      <form method="dialog"><button class="btn main">J’ai compris !</button></form>
    </dialog>
  </section>`;
}
