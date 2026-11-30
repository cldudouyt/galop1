import { hush, resetActivity, shell, myColors, sfx, confetti, stepProgress } from "./app.js";
import { prog, saveProg } from "./progress.js";
import { $, esc, shuffle, TOOL, art, horse } from "./illustrations.js";
import { LESSONS, tip } from "./lessons.js";
import { scene } from "./gaits.js";
const visual = svg => `<div class="visual">${svg}</div>`;
/* ===== Ajouts : dessins « À pied », check-list du jour J, examen pratique ===== */
// Poney vu de dessus, tête vers la droite (repère : 0,0 = milieu du dos)
function gxPony(x, y, extra = "") {
    return `<g transform="translate(${x} ${y})">
    <path d="M-78 -2 C-96 0 -108 10 -116 26 C-104 18 -96 12 -86 10" fill="#6b3f1f"/>
    <path d="M-80 0 C-80 -26 -40 -30 0 -27 C30 -25 46 -20 52 -12 L52 12 C46 20 30 25 0 27 C-40 30 -80 26 -80 0 Z" fill="#b5713f" stroke="#6b3f1f" stroke-width="2.5"/>
    <path d="M50 -11 C66 -10 78 -8 88 -9 L88 9 C78 8 66 10 50 11 Z" fill="#b5713f" stroke="#6b3f1f" stroke-width="2.5"/>
    <path d="M86 -13 C100 -14 116 -10 122 -4 C126 0 126 4 122 6 C116 11 100 14 86 13 Z" fill="#b5713f" stroke="#6b3f1f" stroke-width="2.5"/>
    <path d="M90 -11 L84 -24 L97 -14 Z M90 11 L84 24 L97 14 Z" fill="#8f5530" stroke="#6b3f1f" stroke-width="1.5"/>
    <path d="M36 -1 C56 -3 72 -1 92 -2" stroke="#4a2a12" stroke-width="6" stroke-linecap="round" fill="none"/>
    <path d="M100 -12 V12 M100 0 H114" stroke="#2b5d8a" stroke-width="3.5" fill="none"/>
    <ellipse cx="-14" cy="0" rx="20" ry="16" fill="#9c5a30" opacity=".35"/>${extra}</g>`;
}
// Enfant vue de dessus (casque bleu), tenant la longe vers le licol
function gxKid(x, y, tx, ty) {
    const dx = tx - x, dy = ty - y, sy = dy > 0 ? 12 : -12;
    return `<g transform="translate(${x} ${y})">${tx !== undefined ? `<path d="M10 ${sy} Q${dx * .55} ${dy * .35 + sy} ${dx} ${dy}" fill="none" stroke="#c6ac7a" stroke-width="4" stroke-linecap="round"/>` : ""}
    <ellipse cx="0" cy="0" rx="13" ry="21" fill="#e0484a" stroke="#7d2526" stroke-width="2.5"/>
    <circle cx="2" cy="0" r="12" fill="#2b5d8a" stroke="#183a5a" stroke-width="2.5"/><path d="M8 -6 A10 10 0 0 1 8 6" stroke="#9cc3e8" stroke-width="3" fill="none"/></g>`;
}
// Bande : numéro, scène, texte
function gxStrip(row, n, lines, scene) {
    const y = row * 156;
    return `<g transform="translate(0 ${y})"><rect x="4" y="4" width="512" height="146" rx="20" fill="#f6ecd6" stroke="#bcaa88" stroke-width="2"/>
    <circle cx="34" cy="34" r="18" fill="#215d43"/><text x="34" y="41" text-anchor="middle" fill="#fff" font-weight="800" font-size="20" font-family="system-ui">${n}</text>
    ${scene}
    <g fill="#243f2b" font-weight="800" font-size="23" font-family="system-ui">${lines.map((l, i) => `<text x="352" y="${84 - (lines.length - 1) * 14 + i * 28}">${l}</text>`).join("")}</g></g>`;
}
function gxStopArt() {
    const P = gxPony(170, 96), K = gxKid(204, 32, 270, 96);
    return visual(`<svg class="lead-path" viewBox="0 0 520 464" role="img" aria-label="Trois étapes pour s'arrêter : je ralentis, j'arrête mes pieds, j'attends qu'il soit calme">
    ${gxStrip(0, 1, ["Je ralentis", "doucement"], `${P}${K}<path d="M120 24 H160 M112 42 H150 M62 100 H84" stroke="#8a7a5a" stroke-width="5" stroke-linecap="round" opacity=".7"/>`)}
    ${gxStrip(1, 2, ["J'arrête", "mes pieds"], `${P}${K}<g fill="#7a6a4a" opacity=".8"><ellipse cx="172" cy="26" rx="6" ry="10"/><ellipse cx="184" cy="44" rx="6" ry="10"/></g>
      <g transform="translate(320 40)"><path d="M-22 -9 L-9 -22 H9 L22 -9 V9 L9 22 H-9 L-22 9 Z" fill="#c9472f" stroke="#fff" stroke-width="2"/><text y="5" text-anchor="middle" fill="#fff" font-size="13" font-weight="800" font-family="system-ui">STOP</text></g>`)}
    ${gxStrip(2, 3, ["J'attends", "qu'il soit", "calme"], `${P}${K}<path d="M306 34 c0 -10 13 -13 16 -4 c3 -9 16 -6 16 4 c0 10 -16 17 -16 22 c0 -5 -16 -12 -16 -22 Z" fill="#e0484a"/>`)}
  </svg>`);
}
function gxRoomArt() {
    return visual(`<svg class="lead-path" viewBox="0 0 520 464" role="img" aria-label="Pour faire de la place : je préviens mon poney de ma voix, je passe devant sa tête en gardant de la place, il s'éloigne d'un pas">
    ${gxStrip(0, 1, ["Je le", "préviens de", "ma voix"], `${gxPony(170, 100)}${gxKid(214, 34, 270, 100)}
      <g><rect x="58" y="16" width="134" height="52" rx="14" fill="#fff" stroke="#bcaa88" stroke-width="2"/><path d="M192 34 L202 38 L192 44" fill="#fff" stroke="#bcaa88" stroke-width="2"/>
      <text x="125" y="37" text-anchor="middle" fill="#243f2b" font-size="15" font-weight="800" font-family="system-ui">Hop, je change<tspan x="125" dy="19">de côté !</tspan></text></g>`)}
    ${gxStrip(1, 2, ["Je passe", "devant, loin", "de sa tête"], `${gxPony(150, 78)}${gxKid(206, 130)}
      <path d="M214 30 C300 26 336 60 330 82 C324 112 280 128 226 128" fill="none" stroke="#215d43" stroke-width="4" stroke-dasharray="9 8"/><path d="M240 120 L224 128 L238 138" fill="none" stroke="#215d43" stroke-width="4" stroke-linecap="round"/>`)}
    ${gxStrip(2, 3, ["Il s'éloigne", "d'un pas"], `${gxPony(170, 74)}${gxKid(196, 132, 270, 74)}
      <path d="M168 104 V44" stroke="#215d43" stroke-width="6" stroke-linecap="round"/><path d="M152 58 L168 40 L184 58" fill="none" stroke="#215d43" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`)}
  </svg>`);
}
const JJ_LIST = [
    ["Ma tenue", [["t-casque", "Mon casque est aux normes et bien attaché"], ["t-bottes", "Des bottes ou des boots (avec des mini-chaps si j'en ai)"], ["t-pantalon", "Un pantalon d'équitation ou un pantalon souple"], ["t-cheveux", "Les cheveux attachés, pas de bijoux qui pendent"]]],
    ["À pied, je sais…", [["p-aborder", "Aborder mon poney par l'épaule en lui parlant", "securite"], ["p-licol", "Lui mettre son licol", "materiel"], ["p-attacher", "L'attacher avec un nœud de sécurité", "securite"], ["p-panser", "Le panser : étrille, bouchon, brosse douce", "pansage"], ["p-pieds", "Lui curer les pieds", "pansage"], ["p-mener", "Le mener en main au pas, des deux côtés", "apied"], ["p-seller", "Le seller et le brider (avec de l'aide)", "materiel"]]],
    ["À cheval, je sais…", [["c-monter", "Monter et descendre", "acheval"], ["c-etriers", "Régler mes étriers et tenir mes rênes", "acheval"], ["c-pas", "Marcher au pas, m'arrêter et tourner", "acheval"], ["c-trot", "Trotter enlevé", "acheval"], ["c-galop", "Galoper quelques foulées", "acheval"]]],
    ["Je connais…", [["k-corps", "Les parties du cheval", "corps"], ["k-robes", "Les robes : alezan, bai, noir", "robes"], ["k-materiel", "Le matériel de pansage et le harnachement", "materiel"], ["k-secu", "Les règles de sécurité", "securite"]]],
    ["La veille et le jour J", [["j-dormir", "Je dors bien et je prends un bon petit-déjeuner"], ["j-avance", "J'arrive en avance pour préparer mon poney tranquillement"], ["j-calme", "Je respire : je fais comme à chaque cours !"]]]
];
function jjDays() {
    const d = prog.jourj && prog.jourj.date;
    if (!d)
        return null;
    const t = new Date(d + "T00:00:00"), n = new Date();
    n.setHours(0, 0, 0, 0);
    return Math.round((t - n) / 864e5);
}
function jjLabel() {
    const n = jjDays();
    return n === null ? "" : n > 1 ? `Plus que ${n} jours !` : n === 1 ? "C'est demain !" : n === 0 ? "C'est aujourd'hui ! Bonne chance !" : "L'examen est passé. Bravo pour tout ce travail !";
}
function jjOpen(keepY) {
    const y = scrollY;
    hush();
    resetActivity();
    prog.jourj = prog.jourj || { date: "", ok: {} };
    const ok = prog.jourj.ok, all = JJ_LIST.flatMap(([, l]) => l), done = all.filter(([id]) => ok[id]).length;
    const none = "Demande la date à ton moniteur et note-la ici.";
    shell("Le jour de l'examen", `
    <h2 class="prompt">Ma check-list du Galop 1</h2>
    <div class="jj-date"><label for="jj-date"><b>Date de mon examen</b></label>
      <input type="date" id="jj-date" value="${esc(prog.jourj.date || "")}">
      <p class="jj-count" role="status">${esc(jjLabel() || none)}</p></div>
    <div class="meter" role="img" aria-label="${done} sur ${all.length} cochés"><span style="width:${Math.round(done / all.length * 100)}%"></span></div>
    <p><b>${done} sur ${all.length}</b> ${done === all.length ? "— Tes repères sont cochés, à vérifier avec ton moniteur !" : ""}</p>
    ${JJ_LIST.map(([t, l]) => `<h3 class="section-title" style="font-size:22px">${esc(t)}</h3>
      <div class="obj-list">${l.map(([id, txt, les]) => `<div class="obj ${ok[id] ? "ok" : ""}">
        <button class="obj-box" data-act="jj-tick" data-k="${id}" aria-pressed="${!!ok[id]}"><span class="tick">${ok[id] ? "✓" : ""}</span>${esc(txt)}</button>
        ${les && LESSONS[les] ? `<button class="btn small" data-act="lesson" data-id="${les}">Revoir</button>` : ""}</div>`).join("")}</div>`).join("")}
    ${tip("Le moniteur ne cherche pas la perfection : il regarde si tu fais les bons gestes, calmement et en sécurité.")}
    <div class="row-end"><button class="btn" data-act="guide">Comment ça se passe ?</button><button class="btn main big" data-act="px-start">Examen pratique</button></div>`, "Ma check-list du Galop 1. Note la date de ton examen, puis coche ce que tu sais faire.");
    const inp = $("#jj-date");
    inp && inp.addEventListener("change", () => { prog.jourj.date = inp.value; saveProg(); $(".jj-count").textContent = jjLabel() || none; });
    if (keepY)
        scrollTo(0, y);
}
function jjTick(id) {
    prog.jourj = prog.jourj || { date: "", ok: {} };
    prog.jourj.ok[id] = !prog.jourj.ok[id];
    saveProg();
    prog.jourj.ok[id] && sfx.good();
    jjOpen(true);
    const b = $(`[data-act="jj-tick"][data-k="${id}"]`);
    b && b.focus({ preventScroll: !0 });
}
const PX_GAITS = { pas: ["Le pas", "Au pas, on entend 4 temps : les sabots se posent l'un après l'autre."], trot: ["Le trot", "Au trot, on entend 2 temps : les jambes vont par deux, en diagonale."], galop: ["Le galop", "Au galop, on entend 3 temps, puis un petit moment de suspension."] };
const PX_TASKS = [
    { type: "order", art: !0, title: "Le pansage", prompt: "Touche les outils dans l'ordre du pansage.", items: ["etrille", "bouchon", "douce", "curepied"], explain: "D'abord l'étrille en petits ronds, puis le bouchon et la brosse douce dans le sens du poil. On finit par les pieds avec le cure-pied." },
    { type: "order", art: !0, title: "Seller", prompt: "Ton poney est propre. Touche le matériel dans l'ordre pour le seller.", items: ["tapis", "selle", "sangle"], explain: "Le tapis d'abord, puis la selle par-dessus. On attache la sangle tout doucement, puis on la resserre avant de monter." },
    { type: "order", title: "Le nœud de sécurité", prompt: "Ton poney doit être attaché. Remets les étapes du nœud dans l'ordre.", items: ["Je passe la longe dans l'anneau", "Je fais une boucle", "Je passe une 2e boucle dedans", "Je serre le nœud"], explain: "On passe la longe dans l'anneau, on fait une boucle, on passe une 2e boucle dedans et on serre. En tirant le bout libre, le nœud se défait d'un coup." },
    { type: "qcm", title: "Mener en main", visual: () => visual(horse({ colors: myColors(), tack: ["licol"], marker: { x: 208, y: 162, note: "Ici ?" } })), prompt: "Tu mènes ton poney en main. Où te places-tu ?", choices: ["À hauteur de son épaule, en regardant devant moi", "Devant sa tête, en tirant sur la longe", "Derrière lui, pour le pousser"], answer: 0, explain: "On marche à hauteur de l'épaule, en regardant où l'on va. Le reste de la longe est replié dans la main, jamais enroulé autour des doigts." },
    { type: "gait", title: "Les allures", prompt: "Regarde bien ton poney. À quelle allure va-t-il ?" },
    { type: "qcm", title: "La sécurité", prompt: "Tu dois passer derrière ton poney attaché. Que fais-tu ?", choices: ["Je lui parle et je passe tout près, la main sur sa croupe", "Je passe vite sans rien dire", "Je passe à un mètre derrière lui"], answer: 0, explain: "Derrière un cheval, on passe tout près, la main sur la croupe en lui parlant, ou alors très loin. À un mètre, c'est là qu'un coup de pied fait le plus mal." },
    { type: "qcm", title: "À cheval", prompt: "Tu es en selle et tu veux que ton poney avance. Que fais-tu ?", choices: ["Je serre mes jambes contre ses flancs", "Je tire sur les rênes", "Je me penche en avant sur son encolure"], answer: 0, explain: "Pour avancer, on utilise les jambes. Pour s'arrêter, on se grandit et on ferme les doigts sur les rênes." }
];
let PX = null;
function pxStart() {
    hush();
    resetActivity();
    PX = { i: 0, ok: 0, res: [], gait: shuffle(["pas", "trot", "galop"])[0] };
    pxReset();
    pxShow();
}
function pxReset() {
    const t = PX_TASKS[PX.i];
    Object.assign(PX, { step: 0, err: 0, done: !1, picked: null, order: t.type === "order" ? shuffle(t.items.map((_, j) => j)) : t.type === "qcm" ? shuffle(t.choices.map((_, j) => j)) : ["pas", "trot", "galop"] });
}
function pxShow() {
    hush();
    const t = PX_TASKS[PX.i], n = PX_TASKS.length;
    let body = "";
    if (t.type === "order") {
        body = `<div class="px-grid ${t.art ? "art" : "txt"}">${PX.order.map(j => {
            const d = j < PX.step, lbl = t.art ? TOOL[t.items[j]].name : t.items[j];
            return `<button class="chip tool px-item ${d ? "px-done" : ""}" data-act="px-pick" data-v="${j}" ${d || PX.done ? "disabled" : ""} aria-label="${esc(lbl)}${d ? `, étape ${j + 1}` : ""}">
        ${d ? `<span class="px-num" aria-hidden="true">${j + 1}</span>` : ""}${t.art ? `<span aria-hidden="true">${art(t.items[j])}</span>` : ""}<span>${esc(lbl)}</span></button>`;
        }).join("")}</div>${PX.err && !PX.done ? `<p class="hint" role="status">Ce n'est pas encore ça. Réfléchis : qu'est-ce qu'on fait en premier ?</p>` : ""}`;
    }
    else {
        const opts = t.type === "gait" ? PX.order.map(g => [g, PX_GAITS[g][0]]) : PX.order.map(j => [String(j), t.choices[j]]);
        const good = t.type === "gait" ? PX.gait : String(t.answer);
        body = `${t.type === "gait" ? `<div class="visual">${scene(PX.gait, myColors(), ["tapis", "selle", "filet"], { label: "Ton poney avance. À quelle allure ?" })}</div>` : t.visual ? t.visual() : ""}
      <div class="choices px-choices">${opts.map(([v, l]) => `<button class="choice ${PX.done && v === good ? "good" : ""} ${PX.done && v === PX.picked && v !== good ? "bad" : ""}" data-act="px-pick" data-v="${v}" ${PX.done ? "disabled" : ""}>${esc(l)}</button>`).join("")}</div>`;
    }
    let fb = "";
    if (PX.done) {
        const ok = PX.res[PX.i], ex = t.type === "gait" ? PX_GAITS[PX.gait][1] : t.explain;
        fb = `<div class="px-fb ${ok ? "ok" : "ko"}" role="status"><b>${ok ? "Épreuve réussie !" : "Épreuve ratée, mais tu vas retenir :"}</b><p>${esc(ex)}</p></div>
      <div class="row-end"><button class="btn main big" data-act="px-next">${PX.i === n - 1 ? "Voir mon résultat" : "Épreuve suivante →"}</button></div>`;
    }
    shell("Examen pratique", `<h2 class="prompt">${esc(t.title)}</h2><p class="hint">${esc(t.prompt)}</p>${body}${fb}`, t.prompt, stepProgress("Épreuve", PX.i + 1, n), "#216347");
    if (PX.done) {
        const b = $("[data-act=px-next]");
        b && b.focus({ preventScroll: !0 });
    }
}
function pxPick(v) {
    if (!PX || PX.done)
        return;
    const t = PX_TASKS[PX.i];
    if (t.type === "order") {
        if (+v !== PX.step) {
            PX.err++;
            sfx.bad();
            pxShow();
            const b = $(`[data-act=px-pick][data-v="${v}"]`);
            b && (b.classList.add("px-shake"), b.focus({ preventScroll: !0 }));
            return;
        }
        PX.step++;
        sfx.pop();
        if (PX.step === t.items.length)
            pxEndTask(PX.err === 0);
    }
    else {
        PX.picked = v;
        pxEndTask(t.type === "gait" ? v === PX.gait : v === String(t.answer));
    }
    pxShow();
}
function pxEndTask(ok) { PX.done = !0; PX.res[PX.i] = ok; ok ? (PX.ok++, sfx.good()) : sfx.bad(); }
function pxNext() {
    if (!PX)
        return pxStart();
    PX.i++;
    if (PX.i >= PX_TASKS.length)
        return pxEnd();
    pxReset();
    pxShow();
}
function pxEnd() {
    hush();
    const n = PX_TASKS.length, s = PX.ok, best = Math.max(prog.pxBest || 0, s), rec = s > (prog.pxBest || 0);
    prog.pxBest = best;
    prog.fers += s;
    saveProg();
    const msg = s === n ? "Parfait ! Tu as tout bon : le Galop 1 n’a plus de secret pour toi." : s >= n - 1 ? "Bien joué ! Encore un petit effort sur l'épreuve ratée." : s >= 4 ? "Presque ! Revois les épreuves ratées, puis réessaie." : "Continue à t'entraîner : revois les leçons, puis réessaie.";
    shell("Examen pratique", `<h2 class="prompt">${s} épreuve${s > 1 ? "s" : ""} réussie${s > 1 ? "s" : ""} sur ${n}</h2>
    <div class="visual">${scene(s >= n - 1 ? "galop" : "trot", myColors())}</div>
    <p class="px-msg"><b>${esc(msg)}</b> Tu gagnes ${s} fer${s > 1 ? "s" : ""}.${rec ? " Nouveau record !" : ` Ton record : ${best} / ${n}.`}</p>
    <ul class="px-results">${PX_TASKS.map((t, j) => `<li class="${PX.res[j] ? "ok" : "ko"}"><span aria-hidden="true">${PX.res[j] ? "✓" : "✗"}</span> ${esc(t.title)}<span class="sr-only">${PX.res[j] ? " : réussie" : " : ratée"}</span></li>`).join("")}</ul>
    <div class="row-end"><button class="btn" data-act="jj-open">Ma check-list</button><button class="btn main big" data-act="px-start">Recommencer</button></div>`, `${s} épreuves réussies sur ${n}. ${msg}`, "", "#216347");
    if (s >= n - 1) {
        confetti(150);
        sfx.win();
    }
    PX = null;
}

export { gxStopArt, gxRoomArt, jjDays, jjLabel, jjOpen, jjTick, pxStart, pxPick, pxNext };
