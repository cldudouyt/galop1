import "./styles.css";
import "./club-layout.css";
import { startGalop } from "./game/app.js";

startGalop();

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      // Imported scripts must also bypass the HTTP cache during update checks.
      const registration = await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
      if (navigator.onLine) await registration.update();
    } catch (error) {
      console.warn("Service Worker update unavailable:", error);
    }
  });
}
