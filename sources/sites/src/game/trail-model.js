// Centrelines and tangents are in the same coordinate system as the arena.
// Each bend is a quarter-circle. The second course reflects the first one.
const route = [
  ["straight", 86, 170, -90],
  ["right", 174, 82, 0],
  ["straight", 286, 82, 0],
  ["right", 374, 170, 90],
  ["left", 462, 258, 0],
  ["stop", 462, 258, 0]
];
export const moves = { left:"À gauche", straight:"Tout droit", right:"À droite", stop:"Arrêt" };
export const trailSize = route.length;
export const newTrail = (mirror = false) => ({ mirror, step: 0, helped: false });
export const validTrail = s => !!s && typeof s.mirror === "boolean" && typeof s.helped === "boolean"
  && Number.isInteger(s.step) && s.step >= 0 && s.step < trailSize;

export function course(mirror) {
  let prev = [mirror ? 474 : 86, 284, -90];
  return route.map(([action,x,y,a]) => {
    if (mirror) {
      x = 560 - x;
      if (a === 0) a = 180;
      if (action === "right") action = "left";
      else if (action === "left") action = "right";
    }
    const turn = action === "right" || action === "left";
    const path = "M" + prev[0] + " " + prev[1] + (turn ? " A88 88 0 0 " + Number(action === "right") : " L") + " " + x + " " + y;
    const from = prev;
    prev = [x,y,a];
    return {action, path, from, to:prev};
  });
}

export function playMove(s, move) {
  if (!validTrail(s) || !Object.hasOwn(moves,move)) return s;
  if (course(s.mirror)[s.step].action !== move) return {...s, helped:true};
  if (s.step + 1 === trailSize) return null;
  return { ...s, step:s.step + 1, helped:false };
}

export function promptFor(s) {
  const {action,from,to} = course(s.mirror)[s.step];
  const heading = {"-90":"le haut",0:"la droite",90:"le bas",180:"la gauche"}[from[2]];
  const horizontal = to[0] > from[0] ? "à droite" : "à gauche";
  const target = to[1] === from[1] ? horizontal
    : (to[1] > from[1] ? "en bas" : "en haut") + (to[0] === from[0] ? "" : " " + horizontal);
  const title = ["Rejoins le plot 1 au pas.", "Quelle courbe mène au 2 ?", "Vise le plot 3.", "Tourne vers le plot 4.", "Dernière courbe vers le 5 !", "Immobilise ton poney."][s.step];
  const hint = {
    straight:"Le plot est devant son nez. Choisis « Tout droit ».",
    left:from[2] === 90 ? "Il te fait face. Sa gauche est à ta droite !" : "Suis la courbe du côté gauche du poney.",
    right:from[2] === 90 ? "Il te fait face. Sa droite est à ta gauche !" : "Suis la courbe du côté droit du poney.",
    stop:"Ralentis tes pas, puis choisis « Arrêt »."
  }[action];
  const guide = action === 'stop' ? "Vous êtes arrivés. Arrête-toi avec lui." : "Regarde où pointe le nez du poney.";
  return {title, guide:s.helped ? hint : guide,
    description: action === 'stop' ? "Le poney est arrivé au plot 5." : "Son nez pointe vers " + heading + ". Le plot est " + target + " sur le dessin."};
}
