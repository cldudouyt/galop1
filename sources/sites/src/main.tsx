import "./styles.css";
import "./club-layout.css";
import { startGalop } from "./game/app.js";

startGalop();

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(console.warn);
  });
}
