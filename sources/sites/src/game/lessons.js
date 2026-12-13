import { club } from "./club-content.js";
import { gxStopArt, gxRoomArt } from "./club-exam.js";
import { ART, BASIC_ROBES, MATERIEL, PARTS, ROBES, ROBES_PLUS, TOOL, VISION, art, cap, esc, family, horse, pick, shuffle } from "./illustrations.js";
import { ACHEVAL_PLUS2, ALLURES_QCM, CORPS_QCM, NOEUD, PANSAGE_PLUS, SECU_PLUS, VIE_PLUS, knotSVG, knotStepper, miniPony, partNameQ } from "./app.js";
import { gaitPlayer, gaitQ, scene, startHooves } from "./gaits.js";

/* =========================================================
   Questions
   ========================================================= */
const SECURITE = [
  ["Je m'approche du cheval en lui parlant, du côté de son épaule.", true, "Comme ça, il te voit et il t'entend arriver. Attends qu’il te remarque."],
  ["Je peux courir et crier dans l'écurie.", false, "Les chevaux ont peur des bruits forts et des gestes brusques. À l'écurie, on marche et on parle doucement."],
  ["Je mets toujours mon casque avant de monter à cheval.", true, "Le casque protège ta tête si tu tombes. Il est obligatoire."],
  ["Le cheval voit très bien juste derrière lui.", false, "Juste derrière lui, le cheval ne voit pas. S'il est surpris, il peut taper."],
  ["Quand un poney plaque ses oreilles et se tend, je peux m’approcher pour le caresser.", false, club.alert],
  ["J'attache mon cheval avec un nœud qui se défait d'un coup.", true, "C'est le nœud de sécurité. En cas de problème, on libère le cheval très vite."],
  ["Je passe derrière le cheval sans rien dire, tout près de ses pieds.", false, club.distance],
  ["Je peux enrouler la longe autour de ma main.", false, "Si le cheval tire, ta main serait coincée. On tient la longe repliée, jamais enroulée."],
  ["Je mets des chaussures fermées, ou des bottes, pour aller aux écuries.", true, "Un cheval peut te marcher sur le pied. Les sandales, c'est non !"],
  ["Le cheval ne voit pas juste devant son nez.", true, "Juste devant son nez, c'est un angle mort. On s'approche par le côté de l'épaule."]
];
const MENER = [
  ["Où me placer pour mener mon cheval, comme dans la leçon ?", ["À sa gauche, à hauteur de son épaule", "Juste devant sa tête", "Derrière lui"], "On marche le plus souvent à gauche, près de son épaule. Garde assez de place entre vous et reste attentif à ses mouvements."],
  ["Je marche à gauche de mon poney. Comment je tiens la longe ?", ["Main droite près du licol, le bout replié dans la main gauche", "Enroulée autour de ma main", "Tout au bout, d'une seule main"], "Main droite à environ 20 cm du licol. Main gauche : le reste de la longe, replié. Jamais enroulé."],
  ["Sur le licol, quelle partie passe derrière les oreilles ?", ["La têtière", "La muserolle", "La sous-gorge"], "La têtière passe derrière les oreilles. La muserolle entoure le nez."],
  ["À quoi sert le licol ?", ["À attacher le cheval et le mener à pied", "À régler la longueur des étriers", "À maintenir la selle en place"], "Le licol se met sur la tête. On y accroche la longe."]
];
const VIE = [
  ["Que mange surtout le cheval ?", ["Du foin et de l’herbe", "Des pommes et des carottes", "De l’avoine uniquement"], "Le cheval est herbivore : il mange surtout de l'herbe et du foin."],
  ["Le cheval doit pouvoir boire…", ["De l'eau propre, à volonté", "Du lait", "Seulement le soir"], "Un cheval boit beaucoup : il doit toujours avoir de l'eau propre."],
  ["Comment s'appelle la maman du cheval ?", ["La jument", "La pouliche", "La vache"], "La maman, c'est la jument. Une jeune femelle, c'est une pouliche."],
  ["Comment s'appelle le bébé du cheval ?", ["Le poulain", "Le chiot", "Le veau"], "Le bébé, c'est le poulain. Si c'est une fille, on dit pouliche."],
  ["Comment s'appelle le papa du poulain ?", ["L'étalon", "Le poulain", "Le taureau"], "Le papa, c'est l'étalon."],
  ["Que veut dire FFE ?", ["Fédération Française d'Équitation", "France Fête l'Écurie", "Famille des Fans d'Équitation"], "La FFE organise l'équitation en France, et les galops."],
  ["À quoi sert ta licence ?", ["À enregistrer tes Galops", "À réserver le manège", "À identifier ton poney"], "Ton club peut enregistrer tes Galops auprès de la FFE grâce à ta licence."],
  ["Où peut vivre le cheval au club ?", ["Dans un box ou au pré", "Dans le manège pendant les cours", "Dans la sellerie"], "Le box est sa chambre à l'écurie. Le pré, c'est le champ d'herbe."],
  ["Le cheval aime vivre…", ["Avec d’autres chevaux", "Seul, loin du groupe", "Uniquement avec sa mère"], "Le cheval vit en troupeau. Il aime avoir des copains."],
  ["Quand il a peur, le cheval…", ["S'enfuit en courant", "Attaque toujours", "S'endort"], "Dans la nature, le cheval est une proie. Quand il a peur, son réflexe est de fuir."]
];
const ACHEVAL = [
  ["De quel côté monte-t-on le plus souvent au club ?", ["Par la gauche", "Par la droite", "Par derrière"], "Dans cet exercice, on monte et on descend par la gauche, comme le montre le moniteur."],
  ["Avant de monter, je vérifie…", ["Le réglage de la sangle avec le moniteur", "La couleur du tapis", "Que la queue est peignée"], "Si la sangle est trop lâche, la selle peut tourner. Fais vérifier le réglage par ton moniteur."],
  ["Comment je me tiens à cheval ?", ["Assise au fond de la selle, le dos droit, je regarde devant", "Penchée en avant, je regarde mes mains", "Debout dans les étriers"], "Bien assise et droite, tu es en équilibre et ton poney te comprend."],
  ["Où sont mes talons ?", ["Vers le bas", "Vers le haut", "Hors des étriers"], "Talons bas : le pied tient bien dans l'étrier."],
  ["Pour faire avancer mon poney, j'utilise surtout…", ["Mes jambes", "Mes rênes", "Ma voix seulement"], "On serre les jambes pour avancer. La voix peut aider aussi."],
  ["Pour m'arrêter…", ["Je me grandis et je ferme mes doigts sur les rênes", "Je lâche les rênes", "Je crie très fort"], "On se grandit sur la selle et on garde les doigts fermés sur les rênes, sans tirer brusquement."],
  ["Pour tourner à droite…", ["Je regarde à droite et j'écarte ma main droite", "Je tire sur les deux rênes", "Je regarde à gauche"], "On regarde où on veut aller et on ouvre la rêne de ce côté."],
  ["Quelles sont les 3 allures du cheval ?", ["Le pas, le trot, le galop", "Le pas, la course, le saut", "Le trot, le saut, la nage"], "Le pas est le plus lent, puis le trot, puis le galop."],
  ["Pour descendre de cheval…", ["Je sors mes deux pieds des étriers et je passe la jambe droite par-dessus la croupe", "Je saute en avant", "Je descends par la droite"], "Les deux pieds libres, la jambe droite passe derrière, et je me laisse glisser à gauche."]
];
const PANSAGE_QCM = [
  ["Avec quoi nettoie-t-on les pieds du cheval ?", ["Le cure-pied", "L'étrille", "Le bouchon"], "Le cure-pied enlève les cailloux et la terre coincés sous le sabot."],
  ["Comment passe-t-on l'étrille ?", ["En petits ronds sur les parties charnues", "En petits ronds sur la tête", "En longs traits sur les jambes"], "L'étrille fait sortir la poussière. Pas sur la tête ni le bas des jambes : c'est fragile."],
  ["Dans quel sens passe-t-on le bouchon ?", ["Dans le sens du poil", "À rebrousse-poil", "Seulement sur la queue"], "Le bouchon enlève la poussière que l'étrille a fait sortir. On le passe dans le sens du poil."],
  ["Quelle brosse utilise-t-on pour la tête ?", ["La brosse douce", "L’étrille", "Le bouchon"], "La brosse douce est la plus gentille : parfaite pour la tête."],
  ["Pour curer un pied, on nettoie…", ["Du talon vers la pince (l'avant du sabot)", "En tapant fort au milieu", "Seulement le dessus du sabot"], "On gratte du talon vers l'avant, en évitant d'appuyer sur la fourchette, au milieu."],
  ["Pourquoi fait-on le pansage ?", ["Pour nettoyer le cheval et vérifier qu'il n'est pas blessé", "Pour le faire dormir", "Pour changer sa couleur"], "En le brossant, tu regardes aussi s'il a une blessure ou un bobo."]
];
const PANSAGE_ORDRE = [
  { id: "etrille", name: "L'étrille", desc: "Je fais des petits ronds pour décoller la poussière." },
  { id: "bouchon", name: "Le bouchon", desc: "J'enlève la poussière, dans le sens du poil." },
  { id: "douce", name: "La brosse douce", desc: "Je finis, et je brosse la tête tout doucement." }
];

const qcm = ([q, ch, ex]) => ({ type: "choice", prompt: q, choices: ch, answer: ch[0], explain: ex });
const vf = ([q, ok, ex]) => ({ type: "choice", prompt: q, choices: ["Vrai", "Faux"], answer: ok ? "Vrai" : "Faux", explain: ex, keep: true, vf: true });
const robeQ = id => { const r = ROBES[id]; return { type: "choice", reviewKey: `robe:${id}`, prompt: "Quelle est la robe de ce cheval ?", visual: horse({ colors: r.colors, label: "Un cheval à deviner" }), choices: Object.values(ROBES).map(x => x.name), answer: r.name, explain: r.desc }; };
const tapQ = id => ({ type: "tap", reviewKey: `part:${id}`, part: id, prompt: `Touche ${PARTS[id].name}` });
const toolQ = id => {
  const t = TOOL[id];
  const pool = MATERIEL.filter(m => m.id !== id && (m.box === t.box || t.box === "mener"));
  return { type: "choice", reviewKey: `tool:${id}`, prompt: "Comment s'appelle cet objet ?", visual: `<div class="tool-big">${art(id, "Objet à deviner")}</div>`,
           choices: [t.name, ...pick(pool, 3).map(m => m.name)], answer: t.name, explain: `${t.name} : ${t.desc}.` };
};

/* =========================================================
   Compléments du programme officiel (selle, filet, licol, aides,
   postures, club, sécurité à cheval)
   ========================================================= */
const SELLE_PARTS = {
  pommeau:     { name: "Le pommeau",     x: 38,  y: 42,  lx: -42, ly: 26,  a: "middle", desc: "Le pommeau est l'avant de la selle, la partie qui remonte devant toi." },
  siege:       { name: "Le siège",       x: 100, y: 72,  lx: 100, ly: 4,   a: "middle", desc: "Le siège, c'est là où tu t'assois, au creux de la selle." },
  troussequin: { name: "Le troussequin", x: 176, y: 42,  lx: 240, ly: 26,  a: "middle", desc: "Le troussequin est l'arrière de la selle, la partie qui remonte derrière toi." },
  quartier:    { name: "Le quartier",    x: 108, y: 118, lx: 232, ly: 118, a: "middle", desc: "Le quartier est le grand rabat de cuir sous ta jambe." },
  etriviere:   { name: "L'étrivière",    x: 106, y: 154, lx: -36, ly: 154, a: "middle", desc: "L'étrivière est la courroie de cuir qui tient l'étrier." },
  etrier:      { name: "L'étrier",       x: 106, y: 176, lx: 232, ly: 182, a: "middle", desc: "L'étrier, c'est là où tu poses ton pied." }
};
const FILET_PARTS = {
  tetiere:   { name: "La têtière",   x: 154, y: 50,  lx: 204, ly: 22,  a: "start",  desc: "La têtière passe derrière les oreilles, sur le haut de la tête." },
  frontal:   { name: "Le frontal",   x: 134, y: 60,  lx: 76,  ly: 24,  a: "middle", desc: "Le frontal passe sur le front, devant les oreilles." },
  montant:   { name: "Le montant",   x: 116, y: 94,  lx: 210, ly: 120, a: "start",  desc: "Les montants descendent le long des joues et tiennent le mors." },
  sousgorge: { name: "La sous-gorge", x: 144, y: 82, lx: 206, ly: 78,  a: "start",  desc: "La sous-gorge passe sous la gorge. Elle empêche le filet de glisser." },
  muserolle: { name: "La muserolle", x: 82,  y: 129, lx: 30,  ly: 172, a: "middle", desc: "La muserolle fait le tour du nez." },
  mors:      { name: "Le mors",      x: 72,  y: 150, lx: 40,  ly: 206, a: "middle", desc: "Le mors est la petite barre de métal dans la bouche du cheval." },
  renes:     { name: "Les rênes",    x: 126, y: 187, lx: 196, ly: 212, a: "start",  desc: "Les rênes vont du mors jusqu'à tes mains." }
};
const LICOL_PARTS = {
  tetiere:   { name: "La têtière",   x: 152, y: 54,  lx: 204, ly: 24,  a: "start",  desc: "La têtière passe derrière les oreilles." },
  sousgorge: { name: "La sous-gorge", x: 148, y: 82, lx: 206, ly: 70,  a: "start",  desc: "La sous-gorge passe sous la gorge." },
  montant:   { name: "Le montant",   x: 122, y: 100, lx: 210, ly: 116, a: "start",  desc: "Le montant descend le long de la joue." },
  muserolle: { name: "La muserolle", x: 83,  y: 126, lx: 30,  ly: 170, a: "middle", desc: "La muserolle fait le tour du nez." },
  anneau:    { name: "L'anneau",     x: 104, y: 144, lx: 104, ly: 212, a: "middle", desc: "On accroche la longe à l'anneau, sous la tête." }
};
function selleDiagram(hl) {
  let extra = "";
  for (const [k, p] of Object.entries(SELLE_PARTS)) {
    if (hl) { if (k === hl) extra += `<circle class="pulse" cx="${p.x}" cy="${p.y}" r="9" fill="#f0b429" stroke="#1d3a2b" stroke-width="3"/>`; continue; }
    extra += `<line x1="${p.x}" y1="${p.y}" x2="${p.lx}" y2="${p.ly - 6}" stroke="#1d3a2b" stroke-width="1.4"/>
      <circle cx="${p.x}" cy="${p.y}" r="4" fill="#f0b429" stroke="#1d3a2b" stroke-width="2"/>
      <text class="part-label" x="${p.lx}" y="${p.ly}" text-anchor="${p.a}" style="font-size:15px">${p.name}</text>`;
  }
  return `<svg viewBox="-96 -14 392 214" role="img" aria-label="Les parties de la selle">${ART.selle}${extra}</svg>`;
}
function headDiagram(kind, hl) {
  const parts = kind === "filet" ? FILET_PARTS : LICOL_PARTS;
  const o = { viewBox: "-14 -10 300 236", colors: kind === "filet" ? ROBES.bai.colors : ROBES.alezan.colors, tack: [kind], label: kind === "filet" ? "Les parties du filet" : "Les parties du licol" };
  if (kind === "licol") o.longe = false;
  if (hl) { const p = parts[hl]; o.marks = [{ x: p.x, y: p.y, color: "#f0b429" }]; }
  else o.tackLabels = Object.values(parts).map(p => ({ x: p.x, y: p.y, lx: p.lx, ly: p.ly, a: p.a, t: p.name, fs: 12.5 }));
  return horse(o);
}
const DIAGRAMS = { selle: SELLE_PARTS, filet: FILET_PARTS, licol: LICOL_PARTS };
const diagramQ = (kind, key) => {
  const parts = DIAGRAMS[kind];
  key = key || pick(Object.keys(parts), 1)[0];
  const p = parts[key];
  const label = { selle: "de la selle", filet: "du filet", licol: "du licol" }[kind];
  return { type: "choice", reviewKey: `diagram:${kind}:${key}`, prompt: `Comment s'appelle cette partie ${label} ?`, visual: kind === "selle" ? selleDiagram(key) : headDiagram(kind, key),
           choices: [p.name, ...pick(Object.values(parts).filter(x => x !== p).map(x => x.name), 3)], answer: p.name, explain: p.desc };
};

const AIDES = [
  ["Quelles sont les aides naturelles ?", ["Les jambes, les mains, l'assiette et la voix", "La cravache et les éperons", "La selle et le filet"], "Les aides naturelles viennent de ton corps : jambes, mains, assiette (le poids de ton corps) et voix."],
  ["La cravache est une aide…", ["Artificielle", "Naturelle", "Interdite"], "La cravache est un objet : c'est une aide artificielle. Elle complète l'action des jambes."],
  ["L'assiette, à cheval, c'est…", ["Ta façon de t'asseoir et le poids de ton corps", "Une assiette pour manger", "Le tapis de selle"], "L'assiette, c'est ta façon de t'asseoir. Le cheval sent le poids de ton corps."],
  ["Les éperons sont…", ["Des aides artificielles qui se mettent aux talons", "Des aides naturelles", "Des brosses de pansage"], "Les éperons sont des aides artificielles. Ils se fixent aux talons des bottes."],
  ["La voix est une aide…", ["Naturelle", "Artificielle", "Inutile"], "La voix vient de toi : c'est une aide naturelle. Elle rassure et encourage le cheval."]
];
const POSTURES = [
  ["Oreilles en avant, il regarde quelque chose : il est…", ["Attentif et curieux", "Fâché", "Endormi"], "Les oreilles en avant montrent qu'il s'intéresse à ce qu'il voit ou entend."],
  ["Oreilles couchées en arrière, collées sur l'encolure : il…", ["Peut être gêné ou fâché", "Demande une caresse", "Est prêt à jouer"], club.alert],
  ["Tête haute, yeux grands ouverts, naseaux gonflés : il…", ["Peut être inquiet", "Est détendu", "A sommeil"], "Il peut être inquiet. Laisse-lui de la place et préviens le moniteur."],
  ["Tête basse, oreilles détendues sur les côtés, lèvre qui pend : il…", ["Est détendu, il se repose", "Va attaquer", "A très peur"], "Un cheval détendu a l'air tout mou : il se repose."],
  ["Il fouette de la queue et lève un pied de derrière quand tu passes. Que fais-tu ?", ["Je m’écarte et je préviens mon moniteur", "Je vais lui prendre le pied", "Je reste près de sa croupe"], "Il peut donner un coup de pied. Laisse-lui de la place et préviens ton moniteur."]
];
const CLUB = [
  ["Où range-t-on la selle et le filet ?", ["Dans la sellerie", "Dans l’aire de pansage", "Dans le manège"], "La sellerie est la pièce où on range le matériel."],
  ["Le manège, c'est…", ["Un espace couvert pour monter", "Un terrain extérieur pour monter", "Un local pour ranger les selles"], "Dans le manège, on peut monter même quand il pleut."],
  ["La carrière, c'est…", ["Un terrain extérieur pour monter", "Une salle couverte pour monter", "Un enclos de détente"], "La carrière est dehors, avec du sable ou de l'herbe, et une barrière autour."],
  ["Le montoir sert à…", ["Monter plus facilement à cheval", "Ranger les selles", "Donner à manger"], "Le montoir est un petit escalier. Il aide à monter et ménage le dos du cheval."],
  ["Le paddock ou le pré, c'est…", ["Un enclos où les chevaux se détendent dehors", "Une salle de cours", "Le parking du club"], "Les chevaux y vont pour se dégourdir les jambes et manger de l'herbe."]
];
const SECU_CHEVAL = [
  ["Dans la carrière, je garde au moins une longueur de cheval entre mon cheval et celui de devant.", true, "Si tu es trop près, le cheval de devant peut taper le tien."],
  ["Quand deux cavaliers se croisent, ils se croisent main gauche contre main gauche.", true, "C'est comme une règle de circulation : chacun garde sa gauche vers l'autre."],
  ["Je peux monter sans casque si je reste au pas.", false, "Le casque est obligatoire tout le temps quand tu montes, même au pas."],
  ["Si j'ai un problème à cheval, je préviens tout de suite mon moniteur.", true, "Ton moniteur est là pour t'aider : appelle-le."],
  ["Je peux doubler un autre cavalier tout près, sans rien dire.", false, "Pour doubler, on passe loin, à l'intérieur, et on prévient."]
];
const ACHEVAL_PLUS = [
  ["Au Galop 1, pour te mettre en selle, tu utilises…", ["Un montoir", "Une échelle", "Le dos de ton moniteur"], "Le montoir aide à monter et évite de tirer sur le dos du cheval."],
  ["Ressangler, c'est…", ["Resserrer la sangle", "Changer de selle", "Brosser la sangle"], "Après quelques minutes, la sangle se détend : on la resserre, même en selle, avec de l'aide si besoin."],
  ["Chausser ses étriers, c'est…", ["Mettre ses pieds dans les étriers", "Mettre ses bottes", "Nettoyer les étriers"], "Au Galop 1, tu dois savoir chausser et déchausser tes étriers au pas."],
  ["Le trot enlevé, c'est…", ["Se lever et s'asseoir en rythme avec le trot", "Trotter debout tout le temps", "Trotter sans selle"], "Un temps debout, un temps assis : ça secoue beaucoup moins !"],
  ["Pour allonger les rênes, je…", ["Laisse glisser les rênes entre mes doigts", "Lâche tout d'un coup", "Tire dessus"], "On ouvre un peu les doigts pour laisser filer les rênes, puis on les referme."],
  ["Après la séance, je…", ["Desselle, enlève le filet, lave le mors et range le matériel", "Laisse la selle sur le cheval", "Range la selle dans le box"], "Le matériel se range dans la sellerie, et le mors se lave à l'eau."],
  ["Pour aller jusqu'au terrain avec le filet, je…", ["Passe les rênes par-dessus sa tête et je le mène à pied", "Le laisse partir tout seul", "Le tire par la crinière"], "Les rênes passées par-dessus la tête servent alors comme une longe."]
];
const MENER_PLUS = [
  ["Pour éloigner ton cheval de toi, tu…", ["Poses ta main sur son épaule ou ses côtes et tu le pousses doucement", "Cries très fort", "Tires sur la longe"], "Une main posée qui pousse doucement, et souvent la voix : il s'écarte."],
  ["Pour changer de côté autour de ton cheval attaché, tu…", ["Le préviens et suis le chemin indiqué par ton moniteur", "Passes sous son ventre", "Cours derrière lui"], "Préviens ton cheval avec ta voix et passe là où ton moniteur te l’indique."]
];
const CLUB_LESSON = { title: "Les espaces du club", text: "<ul><li>L'<b>écurie</b> et les <b>boxes</b> : là où vivent les chevaux.</li><li>La <b>sellerie</b> : où on range les selles et les filets.</li><li>L'<b>aire de pansage</b> : où on attache le cheval pour le brosser.</li><li>Le <b>manège</b> : une grande salle couverte pour monter.</li><li>La <b>carrière</b> : un terrain dehors pour monter.</li><li>Le <b>paddock</b> ou le <b>pré</b> : un enclos où les chevaux se détendent.</li><li>Le <b>montoir</b> : un petit escalier pour monter à cheval.</li></ul>" };

/* =========================================================
   Leçons
   ========================================================= */
const tip = t => `<div class="tip bubble"><div class="tip-pony">${miniPony()}</div><div class="tip-txt"><b>Le savais-tu ?</b><span>${t}</span></div></div>`;
const toolGrid = ids => `<div class="tool-grid">${ids.map(id => `<button class="tool-card" data-act="tooltalk" data-id="${id}">${art(id)}<h3>${esc(TOOL[id].name)}</h3><p>${esc(cap(TOOL[id].desc))}.</p></button>`).join("")}</div>`;
const V = html => `<div class="visual">${html}</div>`;

const PIED_SCENES = [
  ["Avant d'ouvrir le box, ton poney est tourné de l'autre côté. Que fais-tu ?", ["Je lui parle et j’attends qu’il me remarque", "J’entre doucement avant de lui parler", "Je tends ma main sans l’appeler"], "Laisse le poney t’entendre et te voir avant d’entrer. Si tu hésites, attends le moniteur."],
  ["Tu mènes ton poney au pas. Où marches-tu ?", ["À côté de lui, vers son épaule", "À côté de sa croupe", "Un pas devant sa tête"], "À hauteur de l’épaule, tu peux observer ton poney et garder une bonne distance."],
  ["Il reste un bout de longe dans ta main. Comment le tiens-tu ?", ["Replié dans ma main", "Enroulé autour de mon poignet", "En traînant au sol"], "Replie le bout de la longe. S’il tire, une longe enroulée pourrait te coincer la main."],
  ["Ton poney arrive près d’un autre cheval. Que fais-tu ?", ["Je garde de la distance et j’écoute le moniteur", "Je passe juste derrière l’autre cheval", "Je laisse les deux longes s’emmêler"], "Laisse de l’espace autour des chevaux. Ton moniteur te montre par où passer."],
  ["Le moniteur te demande de t’arrêter à côté d’un plot. Que fais-tu ?", ["Je ralentis et je lui demande de s’arrêter doucement", "Je lâche la longe", "Je tire d’un coup sec"], "Ralentis tes pas, puis arrête-toi avec ton poney. Exerce-toi avec ton moniteur."],
  ["À quoi t’entraînes-tu quand tu mènes ton poney ?", ["Marcher droit, tourner et m’arrêter", "Galoper devant lui", "Tirer pour qu’il me suive"], "Le Galop 1 demande un tracé simple au pas, avec des lignes droites et des courbes à gauche et à droite."],
  ["Pendant que tu le mènes, ton poney s’agite et tu ne sais plus quoi faire. Qui appelles-tu ?", ["Mon moniteur", "Personne, je continue", "Un autre poney"], "Demander de l’aide est un bon réflexe. Ton moniteur connaît le poney et peut reprendre la longe."]
];

const SELLE_SCENES = [
  ["Avant de partir au pas, que vérifies-tu avec le moniteur ?", ["Mon casque, ma sangle et mes étriers", "Mon casque et ma sangle uniquement", "Mes étriers et mon tapis uniquement"], "Casque attaché, selle sanglée et étriers réglés : fais vérifier ton équipement avant de partir."],
  ["Tu veux passer du trot au pas. Comment s’appelle ce changement ?", ["Une transition", "Une foulée", "Un pansage"], "Une transition est un changement d’allure. Passer de l’arrêt au pas est aussi une transition."],
  ["Le moniteur te demande de trotter enlevé. Quel rythme fais-tu ?", ["Je me lève et je me rassois, en rythme", "Je reste debout tout le temps", "J’alterne une main puis l’autre"], "Au trot enlevé, on alterne un temps où l’on se lève et un temps où l’on se rassoit."],
  ["La séance est finie. Que fais-tu du mors après avoir enlevé le filet ?", ["Je le rince avant de ranger le filet", "Je le pose dans le sable", "Je le laisse dans l’abreuvoir"], "On enlève les traces et la salive en rinçant le mors, puis on range le filet à la sellerie."]
];

const CLUB_SCENES = [
  ["Ton cours a lieu dehors, sur un terrain prévu pour monter. Où vas-tu ?", ["Dans la carrière", "Dans le manège", "Dans la sellerie"], "La carrière est un terrain d’équitation extérieur. Le manège est couvert."],
  ["Un poney tourne la tête vers le bruit et dresse les oreilles. Que fais-tu avant de l’approcher ?", ["Je regarde aussi son corps et je m’assure qu’il m’a vue", "Je fonce, ses oreilles me disent que tout va bien", "Je lui crie dans l’oreille"], "Les oreilles signalent souvent ce qui attire son attention. Regarde tout le corps pour mieux comprendre ce qu’il ressent."],
  ["Tu veux donner une friandise à un poney du club. Quel est le bon réflexe ?", ["Je demande d’abord à mon moniteur", "Je lui donne ce qu’il y a dans mon sac", "Je la lance dans son box"], "Le club connaît son alimentation et ses besoins. Demande toujours avant de le nourrir."]
];

function leadPath() {
  return V(`<svg class="lead-path" viewBox="0 0 520 250" role="img" aria-label="Tracé au pas, une ligne droite, une courbe, puis un arrêt">
    <rect x="12" y="12" width="496" height="226" rx="24" fill="#f6ecd6" stroke="#bcaa88" stroke-width="2"/>
    <path d="M85 177 H293 Q393 177 393 99 V70" fill="none" stroke="#c6ac7a" stroke-width="32" stroke-linecap="round"/>
    <path d="M85 177 H293 Q393 177 393 99 V70" fill="none" stroke="#215d43" stroke-dasharray="7 9" stroke-linecap="round" stroke-width="4"/>
    <circle cx="85" cy="177" r="10" fill="#215d43"/>
    <rect x="384" y="61" width="18" height="18" rx="3" fill="#9c482f"/>
    <g fill="#243f2b" font-family="system-ui" font-weight="700" font-size="18">
      <text x="53" y="211">Départ</text><text x="171" y="158">Ligne droite</text><text x="275" y="110">Courbe</text><text x="409" y="76">Arrêt</text>
    </g>
  </svg>`);
}

const LESSONS = {
  corps: [
    { title: "Les parties du cheval", visual: () => V(horse({ labels: true, colors: ROBES.alezan.colors })),
      text: "<p>Chaque partie du cheval a un nom. Regarde bien le dessin, puis touche un nom pour le voir clignoter.</p>",
      extra: () => `<div class="chips">${Object.entries(PARTS).map(([id, p]) => `<button class="chip" data-act="learnpart" data-id="${id}">${esc(cap(p.name))}</button>`).join("")}</div>`,
      speak: "Chaque partie du cheval a un nom. Touche un nom pour le voir clignoter." },
    { title: "La tête", visual: () => V(horse({ view: "head", colors: ROBES.alezan.colors, highlight: "naseaux" })),
      text: "<p>Les <b>oreilles</b> bougent dans tous les sens pour écouter. Les <b>yeux</b> sont sur les côtés de la tête : le cheval voit presque tout autour de lui.</p><p>Les <b>naseaux</b> sont les trous du nez. Ils servent à respirer et à sentir.</p>",
      tip: "Le cheval respire seulement par le nez, jamais par la bouche." },
    { title: "Le dessus du cheval", visual: () => V(horse({ colors: ROBES.alezan.colors, highlight: "garrot" })),
      text: "<p>De l'avant vers l'arrière, on trouve : la <b>crinière</b> sur l'<b>encolure</b>, puis le <b>garrot</b>, le <b>dos</b> où on pose la selle, et la <b>croupe</b> juste avant la <b>queue</b>.</p>",
      tip: "Pour mesurer le cheval, on va du sol au garrot. Sa tête, elle, bouge souvent !" },
    { title: "Les jambes", visual: () => V(horse({ colors: ROBES.alezan.colors, marks: [{ x: 199, y: 324, color: "#f0b429" }, { x: 456, y: 314, color: "#f0b429" }, { x: 192, y: 410, color: "#f0b429" }], tackLabels: [{ x: 199, y: 324, lx: 130, ly: 330, t: "Genou" }, { x: 456, y: 314, lx: 500, ly: 290, t: "Jarret" }, { x: 192, y: 410, lx: 120, ly: 412, t: "Sabot" }], viewBox: "30 -6 520 440" })),
      text: "<p>Les jambes du cheval s'appellent les <b>membres</b>. Ceux de devant sont les <b>antérieurs</b>, ceux de derrière les <b>postérieurs</b>.</p><p>Devant, au milieu de la jambe, il y a le <b>genou</b>. Derrière, c'est le <b>jarret</b>. Tout en bas, le <b>sabot</b>.</p>",
      tip: "Le sabot pousse tout le temps, comme tes ongles. Le maréchal-ferrant vient le tailler." }
  ],
  robes: [
    { title: "La robe, c'est quoi ?", visual: () => `<div class="visual duo">${Object.values(ROBES).map(r => `<figure>${horse({ colors: r.colors, label: "Cheval " + r.name })}<figcaption>${r.name}</figcaption></figure>`).join("")}</div>`,
      text: "<p>La <b>robe</b>, c'est la couleur du cheval : ses poils et ses <b>crins</b>. Les crins, ce sont la crinière et la queue.</p><p>Il existe <b>beaucoup</b> de robes. Pour le Galop 1, tu dois reconnaître les <b>3 robes de base</b> : <b>alezan</b>, <b>bai</b> et <b>noir</b>. À la fin de la leçon, tu découvriras les autres, en bonus.</p>" },
    { title: "L'alezan", visual: () => V(horse({ colors: ROBES.alezan.colors })),
      text: "<p>Le corps est <b>roux</b>, du blond jusqu'au brun.</p><p>La crinière et la queue sont de la <b>même couleur</b> que le corps, ou plus claires. Jamais noires.</p>",
      tip: "Un alezan très clair, presque doré, c'est un alezan crins lavés quand ses crins sont tout clairs." },
    { title: "Le bai", visual: () => V(horse({ colors: ROBES.bai.colors })),
      text: "<p>Le corps est <b>marron</b>.</p><p>La crinière, la queue et le <b>bas des jambes sont noirs</b>.</p>",
      tip: "Astuce : regarde le bas des jambes ! S'il est noir et le corps marron, c'est un bai." },
    { title: "Le noir", visual: () => V(horse({ colors: ROBES.noir.colors })),
      text: "<p>Le cheval noir est <b>noir partout</b> : les poils du corps, la crinière et la queue.</p>" },
    { title: "Pour aller plus loin : le gris", visual: () => V(horse({ colors: ROBES.gris.colors })),
      text: "<p>Le gris a des <b>poils blancs et noirs mélangés</b>. On voit souvent des petits ronds plus clairs : ce sont des pommelures.</p><p>Les chevaux gris naissent foncés et <b>blanchissent en vieillissant</b>.</p>",
      tip: "Même quand son poil devient très clair, le cheval gris garde en général une peau foncée." },
    { title: "Encore plus de robes (Galop 2)", visual: () => `<div class="visual duo">${Object.values(ROBES_PLUS).map(r => `<figure>${horse({ colors: r.colors, label: "Cheval " + r.name })}<figcaption>${r.name}</figcaption></figure>`).join("")}</div>`,
      text: "<p>Il existe beaucoup d'autres robes ! Au <b>Galop 2</b>, tu apprendras :</p><ul><li>d'<b>autres robes</b> : le <b>blanc</b>, le <b>gris</b>, le <b>crème</b> (palomino, isabelle…) et le <b>chocolat</b> ;</li><li>les robes à <b>taches</b> : petites taches = <b>tachetée</b>, grandes taches = <b>pie</b> (noir pie, alezan pie, bai pie).</li></ul>",
      tip: "Pour ton Galop 1, il faut seulement reconnaître le noir, l'alezan et le bai. Le reste, c'est du bonus !" }
  ],
  materiel: [
    { title: "Les brosses du pansage", visual: () => toolGrid(["etrille", "bouchon", "douce", "curepied", "peigne"]),
      text: "<p>Pour brosser et soigner ton cheval, tu utilises la <b>caisse de pansage</b>. Touche un objet pour entendre son nom.</p>" },
    { title: "Le cheval prêt à monter", visual: () => V(horse({ colors: ROBES.bai.colors, tack: ["tapis", "selle", "filet"], tackLabels: [{ x: 300, y: 128, lx: 300, ly: 40, t: "La selle" }, { x: 350, y: 180, lx: 420, ly: 300, t: "Le tapis" }, { x: 276, y: 236, lx: 276, ly: 320, t: "La sangle" }, { x: 300, y: 262, lx: 360, ly: 360, t: "L'étrier" }, { x: 98, y: 120, lx: 60, ly: 30, t: "Le filet" }, { x: 160, y: 182, lx: 120, ly: 260, t: "Les rênes" }] })),
      text: "<p>Tout ce matériel s'appelle le <b>harnachement</b>.</p><ul><li>Le <b>tapis</b> se met en premier sur le dos.</li><li>La <b>selle</b> se pose dessus.</li><li>La <b>sangle</b> passe sous le ventre et tient la selle.</li><li>Le <b>filet</b> se met sur la tête. Tu tiens les <b>rênes</b> dans tes mains.</li></ul>" },
    { title: "La selle et les étriers", visual: () => `<div class="visual duo"><figure>${art("selle")}<figcaption>La selle</figcaption></figure><figure>${art("etriers")}<figcaption>L'étrier</figcaption></figure></div>`,
      text: "<p>On s'assoit au fond de la <b>selle</b>. De chaque côté pend un <b>étrier</b>, au bout d'une courroie qui s'appelle l'<b>étrivière</b>.</p>",
      tip: "On règle la longueur des étriers avant de monter : l'étrier arrive à peu près sous ton aisselle quand ton bras est tendu." },
    { title: "Le filet", visual: () => V(horse({ view: "head", viewBox: "30 -4 240 220", colors: ROBES.bai.colors, tack: ["filet"], tackLabels: [{ x: 72, y: 150, lx: 60, ly: 205, t: "Le mors" }, { x: 140, y: 176, lx: 200, ly: 205, t: "Les rênes" }] })),
      text: "<p>Le <b>filet</b> se met sur la tête du cheval. Le <b>mors</b> est une petite barre de métal dans sa bouche, à un endroit où il n'a pas de dents. Il est attaché aux <b>rênes</b>.</p>" },
    { title: "Le licol et la longe", visual: () => `<div class="visual duo"><figure>${art("licol")}<figcaption>Le licol</figcaption></figure><figure>${art("longe")}<figcaption>La longe</figcaption></figure></div>`,
      text: "<p>Le <b>licol</b> se met sur la tête pour <b>attacher</b> le cheval ou le <b>mener à pied</b>. La <b>longe</b> est la corde qui s'accroche au licol.</p>",
      tip: "Observe le licol. Il n’a pas de mors et sa longe s’accroche sous la tête." },
    { title: "Les parties de la selle", visual: () => V(selleDiagram()),
      text: "<p>Devant, le <b>pommeau</b>. Au milieu, le <b>siège</b>, où tu t'assois. Derrière, le <b>troussequin</b>. Sous ta jambe, le <b>quartier</b>. L'<b>étrier</b> pend au bout de l'<b>étrivière</b>. La <b>sangle</b> tient la selle sous le ventre.</p>" },
    { title: "Les parties du filet", visual: () => V(headDiagram("filet")),
      text: "<p>La <b>têtière</b> passe derrière les oreilles, le <b>frontal</b> sur le front. Les <b>montants</b> descendent le long des joues jusqu'au <b>mors</b>. La <b>muserolle</b> fait le tour du nez et la <b>sous-gorge</b> passe sous la gorge. Les <b>rênes</b> vont du mors à tes mains.</p>" },
    { title: "Les parties du licol", visual: () => V(headDiagram("licol")),
      text: "<p>Le licol a presque les mêmes parties que le filet : <b>têtière</b>, <b>sous-gorge</b>, <b>montants</b> et <b>muserolle</b>. Mais il n'a <b>pas de mors</b>. Sous la tête, l'<b>anneau</b> sert à accrocher la longe.</p><p><b>Mettre le licol avec ton moniteur</b></p><p>Présente la muserolle au nez du poney. Passe la têtière derrière les oreilles. Demande à ton moniteur de vérifier la fermeture et le réglage avant de partir.</p>" }
  ],
  pansage: [
    { title: "Avant de commencer", visual: () => V(horse({ colors: ROBES.gris.colors, tack: ["licol"] })),
      text: "<p>Avec mon moniteur, j’attache mon poney à l’endroit prévu avec un <b>nœud de sécurité</b>. Je prépare ma caisse de pansage à côté, pas dans ses pieds.</p>" },
    { title: "1. L'étrille", visual: () => `<div class="visual duo"><figure>${art("etrille")}</figure><figure>${horse({ colors: ROBES.gris.colors, zones: ["corps"] })}</figure></div>`,
      text: "<p>Je passe l'<b>étrille</b> en faisant des <b>petits ronds</b> sur l'encolure, le corps et la croupe (en jaune). Elle fait remonter la poussière.</p><p>Jamais sur la tête ni sur le bas des jambes : les os sont juste sous la peau.</p>" },
    { title: "2. Le bouchon", visual: () => `<div class="visual duo"><figure>${art("bouchon")}</figure><figure>${horse({ colors: ROBES.gris.colors, zones: ["corps", "jambes"] })}</figure></div>`,
      text: "<p>Je passe le <b>bouchon</b> <b>dans le sens du poil</b>, par petits coups, pour chasser la poussière. Je peux aussi le passer sur les jambes.</p>" },
    { title: "3. La brosse douce", visual: () => `<div class="visual duo"><figure>${art("douce")}</figure><figure>${horse({ colors: ROBES.gris.colors, zones: ["tete"] })}</figure></div>`,
      text: "<p>La <b>brosse douce</b> lisse le poil et le fait briller. C'est <b>la brosse pour la tête</b> : je la passe tout doucement.</p>" },
    { title: "4. Les crins", visual: () => `<div class="visual duo"><figure>${art("peigne")}</figure><figure>${horse({ colors: ROBES.gris.colors, zones: ["crins"] })}</figure></div>`,
      text: "<p>Je démêle la <b>crinière</b> et la <b>queue</b>, doucement, mèche par mèche.</p><p>Pour la queue, je me place <b>à côté de la croupe</b>, jamais juste derrière le cheval.</p>" },
    { title: "5. Curer les pieds", visual: () => `<div class="visual duo"><figure>${art("curepied")}</figure><figure>${horse({ colors: ROBES.gris.colors, zones: ["sabots"] })}</figure></div>`,
      text: "<ul><li>Je me place à côté de la jambe, en regardant vers la queue.</li><li>Je glisse ma main le long de la jambe et je demande « <b>pied !</b> ».</li><li>Je nettoie avec le <b>cure-pied</b>, <b>du talon vers la pince</b> (l'avant du sabot).</li></ul>",
      tip: "Au milieu du dessous du sabot, il y a la fourchette. Elle est sensible : on n'appuie pas dessus." },
    { title: "À la fin", visual: () => toolGrid(["etrille", "bouchon", "douce", "peigne", "curepied"]),
      text: "<p>Je range chaque brosse dans la caisse. Le pansage sert à <b>nettoyer</b> le cheval, mais aussi à <b>vérifier qu'il n'est pas blessé</b>.</p>" }
  ],
  securite: [
    { title: "Ce que voit le cheval", visual: () => V(VISION),
      text: "<p>Ses yeux sont sur les côtés de la tête. Il voit <b>presque tout autour de lui</b>.</p><p>Mais il ne voit pas <b>juste devant son nez</b> ni <b>juste derrière lui</b> : ce sont ses angles morts. S'il est surpris par derrière, il peut taper.</p>" },
    { title: "M'approcher du cheval", visual: () => V(horse({ colors: ROBES.bai.colors, marker: { x: 230, y: 150, note: "Par l'épaule" } })),
      text: `<p>${club.attention}</p><p>Avec l’accord du moniteur, je peux le caresser doucement sur l’encolure. S’il s’écarte, je lui laisse de la place.</p>` },
    { title: "Garder ses distances", visual: () => V(VISION),
      text: `<p>${club.distance}</p><p>Dans son angle mort, il peut être surpris et donner un coup de pied.</p>` },
    { title: "Ce que son corps me dit", visual: () => `<div class="visual duo"><figure>${horse({ view: "head", ears: "avant", colors: ROBES.alezan.colors })}<figcaption>Oreilles en avant : il est attentif</figcaption></figure><figure>${horse({ view: "head", ears: "arriere", colors: ROBES.alezan.colors })}<figcaption>Oreilles plaquées, je garde mes distances</figcaption></figure></div>`,
      text: "<ul><li>Oreilles <b>en avant</b> : il est <b>attentif</b>, curieux.</li><li>Oreilles <b>plaquées</b> et corps tendu, je garde mes distances et j’appelle le moniteur.</li><li>Tête haute, yeux grands ouverts, naseaux gonflés : il peut être <b>inquiet</b>.</li><li>Tête basse, oreilles sur les côtés, lèvre qui pend : il est <b>détendu</b>.</li><li>Il fouette de la queue et lève un pied de derrière : il <b>prévient qu'il peut taper</b>.</li></ul>",
      tip: "Regarde aussi ses yeux, sa tête et ses mouvements avant de décider." },
    { title: "Mener en main", visual: () => V(horse({ colors: ROBES.gris.colors, tack: ["licol"], marker: { x: 200, y: 180, note: "À gauche, à l'épaule" } })),
      text: "<ul><li>Avec mon moniteur, je me place <b>à hauteur de son épaule</b>. Voici un exemple quand je suis à <b>gauche</b>.</li><li>Je marche en <b>lignes droites</b> et en <b>courbes</b>, et je sais <b>m'arrêter</b>.</li><li><b>Main droite</b> : je tiens la longe à environ 20 cm du licol.</li><li><b>Main gauche</b> : je tiens le bout de la longe, replié.</li><li>Je ne l'enroule <b>jamais</b> autour de ma main.</li></ul>" },
    { title: "Le nœud de sécurité", visual: () => V(knotSVG(0)), extra: () => knotStepper(0),
      speak: "Le nœud de sécurité. Touche chaque étape pour voir comment on le fait, puis Détacher.",
      text: "<p>Avec mon moniteur, j’apprends le <b>nœud de sécurité</b>. Il se défait en tirant sur le <b>bout libre</b>. Si mon poney panique, je m’écarte et j’appelle le moniteur.</p><ul><li>J'attache <b>assez court</b>, à peu près à hauteur de son <b>garrot</b>, pour qu'il ne passe pas une jambe par-dessus la longe.</li><li>Souvent, on attache à une <b>ficelle</b> accrochée à l'anneau : elle peut céder si le poney tire fort.</li></ul>",
      tip: "Au club, demande à ton moniteur de te montrer le nœud sans poney, puis de le vérifier avec toi." },
    { title: "Changer de côté et éloigner son cheval", visual: () => V(horse({ colors: ROBES.alezan.colors, tack: ["licol"], marker: { x: 300, y: 190, note: "Main sur les côtes" } })),
      text: "<ul><li>Pour <b>changer de côté</b>, je préviens mon cheval, puis je passe là où mon moniteur me l’indique. Je garde de la place autour du cheval.</li><li>Pour l'<b>éloigner de moi</b>, je pose ma main sur son épaule ou ses côtes et je pousse doucement, en lui parlant.</li><li>Pour <b>capter son attention</b> au box, je l'appelle par son nom avant d'entrer.</li></ul>" },
    { title: "La sécurité à cheval", text: "<ul><li>Le <b>casque</b>, toujours, même au pas.</li><li>Je garde au moins <b>une longueur de cheval</b> avec celui de devant.</li><li>Quand on se croise : <b>main gauche contre main gauche</b>.</li><li>Pour doubler, je passe <b>loin</b>, et je préviens.</li><li>J'écoute mon <b>moniteur</b> et je le préviens au moindre problème.</li></ul>" },
    { title: "Mon équipement", text: "<ul><li>Un <b>casque</b> bien attaché pour monter.</li><li>Des <b>chaussures fermées</b> ou des bottes : un cheval peut te marcher sur le pied.</li><li>Des vêtements près du corps.</li><li>À l'écurie, on <b>marche</b> et on <b>parle doucement</b>.</li></ul>" }
  ],
  apied: [
    { title: "Avant de partir", visual: () => V(horse({ colors: ROBES.bai.colors, tack: ["licol"], marker: { x: 208, y: 162, note: "À l'épaule" } })),
      text: "<p>Avant de mener ton poney, attends l'accord du moniteur. Appelle le poney doucement et place-toi <b>à hauteur de son épaule</b>.</p><p>Garde de la place entre vous. Tiens le reste de la longe replié dans la main, sans l’enrouler autour de tes doigts.</p><p>Pour rejoindre le terrain avec le filet, demande à ton moniteur de te montrer comment prendre les rênes pour marcher à côté du poney.</p>" },
    { title: "Suivre un tracé", visual: leadPath,
      extra: () => '<div><button class="btn main" data-act="trail">Jouer à la piste aux plots</button></div>',
      text: "<p>Regarde où tu vas. Entraîne-toi au pas, en ligne droite puis en courbe, des deux côtés avec ton moniteur. Prends des courbes larges et reste à hauteur de son épaule.</p>" },
    { title: "S'arrêter ensemble", visual: gxStopArt, text: "<p>Ralentis et arrête tes pieds. Ton moniteur te montre comment demander au poney de s’arrêter doucement avec toi. Attends qu'il soit calme avant de repartir.</p>" },
    { title: "Faire de la place", visual: gxRoomArt, text: "<p>Exerce-toi avec ton moniteur à changer de côté et à demander à ton poney de s’éloigner d’un pas. Préviens-le de ta voix et assure-toi qu’il t’a remarquée.</p><p>Si tu manques de place ou que ton poney s’agite, fais une pause et appelle ton moniteur.</p>" }
  ],
  acheval: [
    { title: "Avant de monter", visual: () => V(horse({ colors: ROBES.bai.colors, tack: ["tapis", "selle", "filet"] })),
      text: "<ul><li>J’attache mon <b>casque</b>.</li><li>Avec mon moniteur, je vérifie le réglage de la <b>sangle</b> et la longueur des <b>étriers</b>.</li><li>J’attends son accord pour monter.</li></ul>" },
    { title: "Monter à cheval", text: "<ul><li>Je place mon cheval le long du <b>montoir</b> (un petit escalier) et je monte dessus, côté <b>gauche</b>.</li><li>Je prends les rênes dans la main gauche.</li><li>Je mets le <b>pied gauche</b> dans l'étrier et je m'élève.</li><li>Je passe la <b>jambe droite</b> par-dessus la croupe, sans la toucher.</li><li>Je m'assois <b>tout doucement</b> et je mets mon pied droit dans l'étrier.</li></ul>" },
    { title: "Bien en selle", text: "<ul><li>Bien <b>au fond de la selle</b>.</li><li>Le <b>dos droit</b>, je regarde <b>devant moi</b>.</li><li>Les <b>talons bas</b>.</li><li>Les mains basses, l'une à côté de l'autre.</li></ul>",
      tip: "Regarde dans la direction où tu veux aller. Ça t’aide à garder ton équilibre." },
    { title: "Avancer, s'arrêter, tourner", text: "<ul><li><b>Avancer</b> : je serre mes jambes.</li><li><b>S'arrêter</b> : je me grandis et je ferme mes doigts sur les rênes.</li><li><b>Tourner</b> : je regarde où je veux aller et j'écarte la main de ce côté.</li></ul>" },
    { title: "Les 3 allures", visual: () => gaitPlayer("pas"), extra: () => '<div><button class="btn" data-act="ride3d">Voir les allures en 3D</button></div>', speak: "Les 3 allures. Touche Pas, Trot ou Galop pour voir le cheval bouger et entendre ses sabots.", text: "<ul><li>Le <b>pas</b> : l'allure la plus lente. On entend 4 temps.</li><li>Le <b>trot</b> : ça secoue un peu ! On entend 2 temps.</li><li>Le <b>galop</b> : le plus rapide. On entend 3 temps.</li></ul>" },
    { title: "Descendre", text: "<ul><li>Je m'arrête et je prends les rênes dans la main gauche.</li><li>Je sors <b>mes deux pieds</b> des étriers.</li><li>Je passe la <b>jambe droite</b> par-dessus la croupe.</li><li>Je me laisse glisser à gauche et je <b>plie les genoux</b> en arrivant au sol.</li></ul>" },
    { title: "Rênes et étriers", text: "<ul><li>Je <b>prends</b> mes rênes et je les <b>ajuste</b> : une dans chaque main, les pouces en haut.</li><li>Je sais les <b>allonger</b> (je laisse glisser entre mes doigts), les <b>lâcher</b> et les <b>reprendre</b>.</li><li>Au pas, je sais <b>chausser</b> et <b>déchausser</b> mes étriers.</li><li>En selle, je sais <b>ressangler</b>, avec de l'aide si besoin.</li></ul>" },
    { title: "Les aides", text: "<p>Les <b>aides</b>, ce sont les moyens de parler à ton cheval.</p><ul><li><b>Aides naturelles</b>, elles viennent de ton corps : les <b>jambes</b>, les <b>mains</b> (par les rênes), l'<b>assiette</b> (ta façon de t'asseoir, le poids de ton corps) et la <b>voix</b>.</li><li><b>Aides artificielles</b>, ce sont des objets : la <b>cravache</b> et les <b>éperons</b>.</li></ul>" },
    { title: "Trot enlevé, équilibre et galop", visual: () => V(scene("trot")), onShow: () => startHooves("trot"),
      text: "<ul><li><b>Trot enlevé</b> : je me lève et je m'assois en rythme, un temps debout, un temps assis.</li><li><b>En équilibre sur mes étriers</b> : quelques foulées au pas et au trot, debout dans mes étriers, les talons bas, sans tirer sur les rênes.</li><li>Je fais des <b>transitions</b> : arrêt, pas, trot, et retour.</li><li>Je sais <b>galoper quelques foulées</b>.</li></ul>" },
    { title: "Le parcours type Galop 1", text: "<p>Ton moniteur peut te faire faire un petit <b>parcours</b> qui reprend tout : diriger au pas, des transitions, du trot enlevé sur un tracé simple, quelques foulées de galop. Il te dira exactement quoi faire.</p>" },
    { title: "Après la séance", text: "<ul><li>Avec mon moniteur, je <b>desselle</b> mon poney et j’<b>enlève le filet</b>.</li><li>Je <b>lave le mors</b> à l'eau.</li><li>Je <b>range</b> la selle et le filet dans la <b>sellerie</b>.</li><li>Je m'occupe de mon cheval : un coup de brosse, je vérifie qu'il n'est pas blessé.</li></ul>" }
  ],
  vie: [
    { title: "Ce qu'il mange", text: "<p>Le cheval est <b>herbivore</b> : il mange surtout de l'<b>herbe</b> et du <b>foin</b> (de l'herbe séchée). Il mange un peu toute la journée.</p><p>Il doit toujours avoir de l'<b>eau propre</b> : il boit souvent entre 20 et 50 litres par jour !</p>" },
    { title: "Sa famille", visual: () => V(family()),
      text: "<ul><li>La femelle adulte est une <b>jument</b>.</li><li>Le mâle reproducteur est un <b>étalon</b>.</li><li>Le bébé : le <b>poulain</b>, ou la <b>pouliche</b> si c'est une fille.</li><li>Un <b>hongre</b> est un mâle castré. Il ne peut pas avoir de poulain.</li></ul>" },
    { title: "Un animal de troupeau", text: "<p>Dans la nature, les chevaux vivent en <b>troupeau</b>. Ils recherchent la compagnie des autres chevaux.</p><p>Le cheval est une <b>proie</b> : quand il a peur, son réflexe est de <b>s'enfuir</b>. C'est pour ça qu'on évite les gestes brusques.</p>" },
    { title: "Sa maison", text: "<p>Au club, le cheval vit dans un <b>box</b> (sa chambre à l'écurie) ou au <b>pré</b> (un champ d'herbe).</p>",
      tip: "Un cheval peut somnoler debout. Il se couche aussi pour dormir." },
    { title: "La FFE et ta licence", text: `<p>${club.club}</p><p>La <b>FFE</b>, c'est la <b>Fédération Française d'Équitation</b>. Elle organise l'équitation en France et les galops.</p><p>Ta <b>licence</b> permet d’enregistrer tes Galops.</p>` },
    CLUB_LESSON
  ]
};

/* =========================================================
   Thèmes
   ========================================================= */
// Use the original prompt for saved games too, so no profile migration is needed.
export function questionInfo(question) {
  const prompt = question.prompt ?? question.p;
  const key = question.reviewKey || question.id || "";
  const matches = bank => bank.some(row => row[0] === prompt);
  const safety = matches(SECURITE) || matches(SECU_CHEVAL) || matches(SECU_PLUS) || matches(POSTURES)
    || matches(NOEUD) || matches(MENER_PLUS) || matches(MENER.slice(0, 2))
    || prompt === PANSAGE_QCM[4][0] || prompt === PANSAGE_PLUS[1][0]
    || matches(PIED_SCENES.filter((_, i) => i !== 5)) || matches(CLUB_SCENES.slice(1))
    || prompt === SELLE_SCENES[0][0] || key.startsWith("daily:lead:");
  let topic = "vie";
  if (matches(PIED_SCENES) || matches(MENER) || matches(MENER_PLUS) || key.startsWith("daily:lead:")) topic = "apied";
  else if (matches(PANSAGE_QCM) || matches(PANSAGE_PLUS) || key.startsWith("daily:brush:")) topic = "pansage";
  else if (safety) topic = "securite";
  else if (key.startsWith("part:") || matches(CORPS_QCM)) topic = "corps";
  else if (key.startsWith("robe:")) topic = "robes";
  else if (key.startsWith("diagram:") || key.startsWith("tool:")) topic = "materiel";
  else if (key.startsWith("gait:") || matches(AIDES) || matches(SELLE_SCENES) || matches(ACHEVAL)
    || matches(ACHEVAL_PLUS) || matches(ACHEVAL_PLUS2) || matches(ALLURES_QCM)) topic = "acheval";
  return { topic, safety };
}

const THEMES = [
  { id: "corps", name: "Le corps du cheval", desc: "Tête, encolure, garrot, croupe, jarret…",
    build: () => shuffle([...pick(Object.keys(PARTS), 5).map(tapQ), ...pick(Object.keys(PARTS), 2).map(partNameQ), ...pick(CORPS_QCM, 3).map(qcm)]) },
  { id: "robes", name: "Les robes", desc: "Les 3 robes de base : alezan, bai et noir.",
    build: () => [...shuffle(["alezan", "bai", "noir", "alezan", "bai", "noir"]).map(robeQ),
      vf(["Un cheval bai a la crinière, la queue et le bas des jambes noirs.", true, ROBES.bai.desc]),
      vf(["Un cheval alezan a la crinière noire.", false, ROBES.alezan.desc])] },
  { id: "materiel", name: "Le matériel", desc: "Les brosses, les parties de la selle, du filet et du licol…",
    build: () => [{ type: "memory" }, { type: "labels", kindFixed: pick(["selle", "filet", "licol"], 1)[0] }, ...pick(MATERIEL.map(m => m.id), 2).map(toolQ), diagramQ("selle"), diagramQ("filet"), diagramQ("licol"), { type: "tackup" }, { type: "sort" }] },
  { id: "pansage", name: "Le pansage", desc: "Brosser son cheval et curer les pieds.",
    build: () => [{ type: "groom" }, { type: "order" }, ...shuffle([...pick(PANSAGE_QCM, 3).map(qcm), ...pick(PANSAGE_PLUS, 2).map(qcm)])] },
  { id: "securite", name: "La sécurité", desc: "Ce que le cheval exprime, les bons gestes à pied et à cheval, le mener en main.",
    build: () => [{ type: "knot" }, ...shuffle([...pick(SECURITE, 2).map(vf), ...pick(SECU_PLUS, 2).map(vf), ...pick(SECU_CHEVAL, 2).map(vf), ...pick(POSTURES, 2).map(qcm), ...pick([...MENER, ...MENER_PLUS], 1).map(qcm), ...pick(NOEUD, 2).map(qcm)])] },
  { id: "apied", name: "À pied", desc: "Mener ton poney, tourner et t’arrêter avec lui.",
    build: () => shuffle([...PIED_SCENES, ...MENER, ...MENER_PLUS].map(qcm)) },
  { id: "acheval", name: "À cheval", desc: "Monter, les rênes, les aides, le trot enlevé, les allures, desseller.",
    build: () => shuffle([...pick(ACHEVAL, 2).map(qcm), ...pick(ACHEVAL_PLUS, 2).map(qcm), ...pick(ACHEVAL_PLUS2, 2).map(qcm), ...pick(ALLURES_QCM, 2).map(qcm), ...pick(AIDES, 2).map(qcm), gaitQ()]) },
  { id: "vie", name: "Le cheval et le club", desc: "Ce qu'il mange, sa famille, les espaces du club, la FFE.",
    build: () => shuffle([...pick(VIE, 4).map(qcm), ...pick(VIE_PLUS, 2).map(qcm), ...pick(CLUB, 3).map(qcm)]) },
  { id: "examen", name: "Examen blanc", desc: "10 questions pour réviser. À 8 bonnes réponses, tu gagnes la grande rosette du jeu. Ton moniteur valide ton Galop au club.", exam: true, short: true,
    build: () => shuffle([
      partNameQ(pick(Object.keys(PARTS), 1)[0]),
      robeQ(pick(BASIC_ROBES, 1)[0]),
      diagramQ(pick(Object.keys(DIAGRAMS), 1)[0]),
      qcm(pick([...PANSAGE_QCM, ...PANSAGE_PLUS], 1)[0]),
      vf(pick([...SECURITE, ...SECU_CHEVAL], 1)[0]),
      qcm(pick(PIED_SCENES, 1)[0]),
      qcm(pick([...SELLE_SCENES, ...AIDES], 1)[0]),
      gaitQ(),
      qcm(pick([...VIE, ...CLUB], 1)[0]),
      qcm(pick(CLUB_SCENES, 1)[0])
    ]) }
];

export { ACHEVAL, ACHEVAL_PLUS, AIDES, CLUB, CLUB_SCENES, DIAGRAMS, LESSONS, MENER, MENER_PLUS, PANSAGE_ORDRE, PANSAGE_QCM, PIED_SCENES, POSTURES, SECURITE, SECU_CHEVAL, SELLE_SCENES, THEMES, VIE, diagramQ, qcm, robeQ, tip, toolQ, vf };
