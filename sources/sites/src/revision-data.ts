import { club } from "./game/club-content";

export const revisionSheets = [
  ["corps", "Le corps du cheval", [
    "Les naseaux sont les trous du nez. Le cheval respire par le nez.",
    "La crinière suit l’encolure. Le garrot est à la base de l’encolure, juste avant le dos.",
    "À l’arrière, la croupe se trouve juste avant la queue.",
    "Les jambes de devant sont les antérieurs, celles de derrière les postérieurs.",
    "Repère le genou devant, le jarret derrière et le sabot au bout de chaque membre."]],
  ["robes", "Les robes", [
    "Regarde le corps, puis les crins et le bas des jambes.",
    "L’alezan a le corps roux et les crins de la même couleur ou plus clairs.",
    "Le bai a le corps marron. Sa crinière, sa queue et le bas de ses jambes sont noirs.",
    "Le noir a les poils et les crins noirs. Ce sont les trois robes à reconnaître au Galop 1."]],
  ["materiel", "Le matériel", [
    "Sur la selle, retrouve le pommeau devant, le siège au milieu et le troussequin derrière.",
    "Le quartier est sous ta jambe. L’étrivière porte l’étrier. La sangle maintient la selle.",
    "Sur le licol et le filet, repère la têtière, les montants, la muserolle et la sous-gorge.",
    "Le filet a aussi un frontal, un mors et des rênes. La longe s’accroche à l’anneau du licol."]],
  ["pansage", "Le pansage", [
    "Avec mon moniteur, je prépare mon poney et je vérifie qu’il n’a pas de blessure.",
    "L’étrille décolle la boue en petits ronds sur les parties charnues. J’évite la tête et les jambes.",
    "Je passe le bouchon dans le sens du poil. Je brosse la joue tout doucement avec la brosse douce.",
    "Je démêle les crins à côté du poney. Mon moniteur me montre comment utiliser le cure-pied.",
    "Après la séance, je vérifie à nouveau mon poney et je range mes brosses."]],
  ["securite", "La sécurité", [
    club.attention, club.distance, club.alert,
    "À l’écurie, je marche et je porte des chaussures fermées. En selle, mon casque est attaché.",
    "Je laisse de la place entre les poneys et je suis les consignes du moniteur."]],
  ["apied", "À pied", [
    "Avant de partir, je fais vérifier le licol et la longe par mon moniteur.",
    "Je marche à côté du poney, à hauteur de son épaule, en laissant de la place entre nous.",
    club.rope,
    "Au pas, je regarde où je vais. Je vais tout droit, puis je fais de grandes courbes à gauche et à droite.",
    "Je ralentis pour m’arrêter avec lui. Au club, je m’exerce aussi à lui demander de s’écarter d’un pas."]],
  ["acheval", "À cheval", [
    "Avec le moniteur, je vérifie mon casque, la sangle et les étriers. Je monte avec un montoir.",
    "Je regarde devant moi, le dos droit et les talons bas.",
    "Le pas a quatre temps, le trot deux et le galop trois. Au trot enlevé, je me lève et me rassois en rythme.",
    "Mes jambes, mes mains, mon assiette et ma voix sont des aides naturelles. La cravache est une aide artificielle.",
    "Après la séance, j’enlève la selle et le filet avec mon moniteur. Je rince le mors et je range le matériel."]],
  ["vie", "Le cheval et le club", [
    "Le cheval aime vivre en groupe. Il mange surtout de l’herbe et du foin. Il a besoin d’eau propre à volonté.",
    club.club,
    "Le manège est couvert et la carrière est dehors. Le matériel se range dans la sellerie.",
    "La Fédération française d’équitation, ou FFE, organise les Galops. Ma licence permet d’enregistrer mes Galops."]]
] as const;
