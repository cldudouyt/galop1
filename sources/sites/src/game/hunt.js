import { huntReview } from "./review-model.js";
import { $, art, esc, horse, ROBES, shuffle, TOOL } from './illustrations.js';
import { CLUB, CLUB_SCENES, PIED_SCENES, POSTURES, SELLE_SCENES, THEMES, VIE } from './lessons.js';
import { dailyActivity, markerLines, markerPosition } from './daily.js';
import { prog, saveProg } from './progress.js';
import { confetti, hush, myColors, resetActivity, sfx, shell, stepProgress, checkStickers } from './app.js';
import { GAITS, gaitQuestionVisual, startHooves } from './gaits.js';
import { advanceHunt, newHunt, starCount, starKey, tryPuzzle, STOP_SIZE } from './hunt-model.js';

export const starIcon = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M22 5Q24 1 26 5L32 16 44 18Q48 19 45 22L36 31 38 43Q38 46 34 44L24 39 13 44Q9 46 10 42L12 31 3 22Q0 19 4 18L16 16Z" stroke-linejoin="round" stroke-width="2.5"/><path d="M22 11l-4 9-9 1" stroke="white" opacity=".8" fill="none" stroke-width="3" stroke-linecap="round"/></svg>`;
export function starStrip(count) {
  return `<span class="star-strip" role="img" aria-label="${count} étoile${count>1 ? "s" : ""} sur 3">${[0,1,2].map(n => `<span class="${n < count ? 'collected' : ''}">${starIcon}</span>`).join('')}</span>`;
}

const stops = () => THEMES.filter(t => !t.exam);
export function totalStars() {
  return stops().reduce((n,t) => n + starCount(prog.flags,t.id), 0);
}
export function nextHunt() {
  return stops().find(t => starCount(prog.flags,t.id) < STOP_SIZE);
}
function spot(kind,id) {
  const item = dailyActivity({kind, id});
  return { ...item, reviewKey: kind === 'lead' ? 'daily:lead:' + id : 'part:' + id, answer: item.choices.findIndex(c => c.id === id), points: true };
}
const coatHints = {bai:'Corps marron, crins noirs', alezan:'Corps roux, crins clairs', noir:'Corps et crins noirs'};
function itemPuzzle(id, options, prompt, hint, explain, image, mode = 'tool') {
  return {prompt, hint, explain, reviewKey:mode + ':' + id, answer:options.indexOf(id), illustrated:true, coats:mode === 'robe',
    choices:options.map(key => ({description:coatHints[key],label:mode === 'robe' ? ROBES[key].name : TOOL[key].name, art:()=>image(key)}))};
}
function coat(id, hint) {
  return itemPuzzle(id, ['bai','alezan','noir'], 'Quel poney est ' + id + ' ?', hint, ROBES[id].desc,
    key => horse({colors:ROBES[key].colors}), 'robe');
}
function tool(id, prompt, hint) {
  return itemPuzzle(id, ['selle','etriers','tapis'], prompt, hint, TOOL[id].name + ' · ' + TOOL[id].desc + '.', key => art(key));
}
function brush(id) {
  const item = dailyActivity({kind:'brush',id});
  return {...item,reviewKey:'daily:brush:' + id,answer:item.choices.findIndex(c => c.id === id)};
}
function scenario([prompt, choices, explain], hint, visual) {
  return {prompt, hint, explain, answer:0, visual, choices:choices.map(label => ({label}))};
}
function gait(id) {
  return {reviewKey:'gait:' + id, prompt:'À quelle allure va ton poney ?', hint:{pas:'Compte quatre temps, un sabot après l’autre.', trot:'Les sabots se posent deux par deux.', galop:'Compte trois temps, puis un instant en l’air.'}[id], gait:id,
    explain:GAITS[id].beats, visual:()=>gaitQuestionVisual(id), compact:true,
    answer:['pas','trot','galop'].indexOf(id), choices:['Le pas','Le trot','Le galop'].map(label => ({label}))};
}

const puzzles = {
  corps: [() => spot('part','oreille'), () => spot('part','sabot'), () => spot('part','garrot')],
  robes: [
    () => coat('alezan','Cherche des crins roux ou plus clairs que le corps.'),
    () => coat('bai','Son corps est marron et sa crinière est noire.'),
    () => coat('noir','Du bout du nez à la queue, cherche une seule couleur.')
  ],
  materiel: [
    () => tool('selle','Sur quoi t’assois-tu pour monter ?', 'Cherche un siège en cuir.'),
    () => tool('tapis','Que mets-tu sous la selle ?', 'Cherche un tissu qui protège le dos.'),
    () => tool('etriers','Où poses-tu tes pieds ?', 'Ils vont par deux.')
  ],
  pansage:[() => brush('etrille'), () => brush('douce'), () => brush('curepied')],
  securite:[
    () => scenario(PIED_SCENES[0],'Ta voix peut le prévenir.'),
    () => scenario(POSTURES[1],'Ce n’est pas le moment de s’approcher.', () => horse({colors:myColors(), ears:'arriere', view:'head'})),
    () => scenario(SELLE_SCENES[0],'Pense à ce qui te protège et te maintient en selle.')
  ],
  apied:[
    () => spot('lead','epaule'),
    () => scenario(PIED_SCENES[2],'Ta main doit pouvoir se libérer facilement.', () => art('longe')),
    () => scenario(PIED_SCENES[4],'Ton poney peut suivre le rythme de tes pas.')
  ],
  acheval:[() => gait('trot'), () => gait('pas'), () => gait('galop')],
  vie:[
    () => scenario(VIE[0],'Le cheval est un herbivore.'),
    () => scenario(CLUB[0],'Le nom de la pièce ressemble au nom de la selle.', () => art('selle')),
    () => scenario(CLUB_SCENES[0],'Le manège a un toit. Ici, tu es en plein air.')
  ]
};

const order = () => shuffle([0,1,2]);
export function startHunt(topic) {
  hush();
  resetActivity();
  const id = stops().find(t => t.id === topic)?.id || nextHunt()?.id || 'corps';
  if (!prog.hunt) {
    prog.hunt = newHunt(id,order());
    prog.answers['hunt-' + id] = [];
  }
  prog.lastGame = 'hunt';
  saveProg();
  renderHunt();
}

function option(q, s, index, number) {
  const item = q.choices[index];
  const won = s.solved && index === q.answer;
  const missed = index !== q.answer && s.missed.includes(index);
  const mark = won ? '✓' : missed ? '×' : '';
  const position = q.points ? markerPosition(item) : '';
  const type = q.points ? 'daily-marker' : 'choice';
  const accessible = q.points ? `aria-label="Repère ${number+1}, ${esc(item.description || item.label)}"` : '';
  const caption = q.coats && !s.solved ? 'ABC'[number] : item.label;
  const content = q.points ? mark || number + 1 : `
    ${item.art ? `<span class="solve-art" aria-hidden="true">${item.art()}</span>` : ''}
    ${!q.illustrated && !q.compact ? `<span class="ltr" aria-hidden="true">${mark || 'ABC'[number]}</span>` : ''}
    <span>${esc(caption)}${q.coats && !s.solved ? `<span class="sr-only"> · ${esc(item.description)}</span>` : ''} ${q.illustrated || q.compact ? mark : ''}</span>`;
  return `<button data-act="hunt-answer" data-option="${index}" ${position} ${accessible}
    class="${type} ${won ? 'good' : missed ? 'bad' : ''}" ${s.solved || missed ? 'disabled' : ''}>${content}</button>`;
}

function renderHunt(keepPosition = false) {
  hush();
  const s = prog.hunt;
  const topic = stops().find(t => t.id === s.topic);
  const q = puzzles[s.topic][s.list[s.index]]();
  // Imported choices never get to disable the correct answer.
  if (!s.solved && s.missed.includes(q.answer)) s.missed = s.missed.filter(i => i !== q.answer);
  const bonus = s.index >= STOP_SIZE;
  const final = s.index === s.list.length - 1;
  const options = (q.points ? [0,1,2] : s.order).map((id,i)=>option(q,s,id,i)).join('');
  const headline = bonus ? 'Tour bonus' : topic.name;
  const feedback = s.solved ? q.explain : s.hint ? q.hint : '';
  const praise = s.solved ? (s.hint ? 'Tu as trouvé !' : bonus ? 'Bien retenu !' : 'Bravo !') : s.missed.length ? 'Essaie encore !' : 'Un indice !';
  const count = Math.min(STOP_SIZE, s.index + Number(s.solved));
  const subtitle = q.points ? 'Touche un numéro sur le dessin.' : q.illustrated ? 'Touche la bonne image.' : '';
  const audio = [q.prompt, subtitle, q.points ? '' : s.order.map((i,n) => q.coats && !s.solved ? 'ABC'[n] + '. ' + q.choices[i].description : q.choices[i].label).join('. '), feedback].filter(Boolean).join(' ');
  const scroll = scrollY;
  shell('Chasse aux étoiles', `
    <div class="hunt-head"><b>${esc(headline)}</b>${starStrip(count)}</div>
    <h2 class="prompt">${esc(q.prompt)}</h2>
    ${subtitle ? `<p class="hint hunt-instruction">${subtitle}</p>` : ''}
    ${q.visual ? `<div class="hunt-picture ${q.points ? 'hunt-spots' : q.gait ? 'hunt-motion' : 'hunt-detail'}">${q.visual()}${q.points ? markerLines(q.choices) + options : ''}</div>` : ''}
    ${q.points ? '' : `<div class="hunt-options ${q.illustrated ? 'picture-choices' : q.compact ? 'short-choices' : ''}">${options}</div>`}
    <div class="hunt-support">
      ${feedback ? `<div role="status" class="daily-note ${s.solved ? 'success' : ''}"><strong>${praise}</strong> ${s.missed.length && q.points && !s.solved && s.topic === 'corps' ? 'Ici, c’est ' + esc(q.choices[s.missed.at(-1)].label) + '. ' : ''}${esc(feedback)}</div>` :
        '<button class="btn clue" data-act="hunt-hint">Un indice ?</button>'}
      ${s.solved ? `<button class="btn main" data-act="hunt-next">${final ? 'Voir mes étoiles' : s.index === 2 ? 'Tour bonus' : 'Suivant'}</button>` : ''}
    </div>`,
    audio, stepProgress(bonus ? 'Bonus' : 'Défi', bonus ? s.index-2 : s.index+1, bonus ? s.list.length-3 : 3), '#08776c');
  if (keepPosition) window.scrollTo(0,scroll);
  const next = $('[data-act=hunt-next]');
  if (next || s.hint) {
    (next || $('[data-act=hunt-answer]:enabled'))?.focus({preventScroll:true});
    $('.hunt-support').scrollIntoView({block:'nearest'});
  }
  if (q.gait && !s.solved) startHooves(q.gait);
}

export function huntAction(button) {
  const s = prog.hunt;
  if (!s) return;
  const i = s.list[s.index];
  if (button.dataset.act === 'hunt-next') {
    if (!s.solved) return;
    const next = advanceHunt(s,order());
    if (!next) {
      delete prog.hunt;
      saveProg();
      return showPrize(s.topic);
    }
    prog.hunt = next;
    saveProg();
    return renderHunt();
  }
  if (s.solved) return;
  if (button.dataset.act === 'hunt-hint') {
    s.hint = true;
    huntReview(prog,s,puzzles[s.topic][i]());
    saveProg();
    return renderHunt(true);
  }
  const q = puzzles[s.topic][i]();
  prog.hunt = tryPuzzle(s, Number(button.dataset.option), q.answer);
  huntReview(prog,prog.hunt,q);
  if (prog.hunt.solved) {
    prog.flags[starKey(s.topic,i)] = true;
    sfx.good();
  } else sfx.pop();
  saveProg();
  renderHunt(true);
}

function showPrize(id) {
  const topic = stops().find(t => t.id === id);
  const next = nextHunt();
  const total = totalStars();
  const first = prog.answers['hunt-' + id]?.slice(0, STOP_SIZE) || [];
  const count = first.filter(a => a && !a.helped).length;
  const recap = first.filter(Boolean).length < STOP_SIZE ? '' : count === STOP_SIZE
    ? 'Trois réponses sans indice !' : count === 0 ? 'Tu as trouvé les trois réponses avec de l’aide.'
    : count === 1 ? 'Une réponse sans indice !' : 'Deux réponses sans indice !';
  const review = first.some(a => a?.helped) && prog.mistakes?.length > 0;
  const title = next ? 'Trois étoiles !' : 'Tu as trouvé les 24 étoiles !';
  shell('Chasse aux étoiles', `<div class="end hunt-prize">
    ${starStrip(3)}
    <h2 class="prompt">${title}</h2>
    <p>${esc(topic.name)} · ${total} / 24 étoiles en tout</p>
    ${recap ? `<p class="hunt-recap">${recap}</p>` : ''}
    <p>${prog.best[id] && prog.best[id].s / prog.best[id].t >= .8 ? 'Tu as aussi la rosette de ce thème !' : 'À toi de gagner la rosette à l’entraînement !'}</p>
    <div class="actions">
      ${review ? '<button class="btn main" data-act="mistakes">Je réessaie sans indice</button>' : ''}
      <button class="btn ${review ? '' : 'main'}" data-act="start" data-id="${id}">Je m’entraîne</button>
      ${next ? `<button class="btn" data-act="hunt" data-id="${next.id}">${esc(next.name)}</button>` : '<button class="btn" data-act="album">Mon album</button>'}
      <button class="btn" data-act="lesson" data-id="${id}">Voir la leçon</button>
    </div>
  </div>`, title + ' ' + topic.name + '. ' + recap + (review ? ' Tu peux réessayer sans indice.' : ''));
  sfx.win(); confetti(80); checkStickers();
}
