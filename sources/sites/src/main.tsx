// Polices hébergées avec le site (licence SIL OFL 1.1) : pas d'appel à Google Fonts, fonctionne hors connexion
import "./styles.css";
import "./club-layout.css";
import "./meadow.css";
import { startGalop } from "./game/app.js";

startGalop();

// Bandeau hors connexion : rassure l'enfant, le site fonctionne sans réseau (CLAUDE.md §3, P1)
const offlineBanner = document.getElementById("offline-banner");
const showConnection = () => { if (offlineBanner) offlineBanner.hidden = navigator.onLine; };
window.addEventListener("online", showConnection);
window.addEventListener("offline", showConnection);
showConnection();

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(console.warn);
  });
}
