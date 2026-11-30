import { animate } from "motion/mini";

const transition = { duration: 0.24, ease: "easeOut" } as const;

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function animateScreen(root: HTMLElement, previousHeading?: string | null, previousProgress?: { value: number; max: number } | null) {
  if (reducedMotion()) return;
  // Barre d'avancement : glisse de l'ancienne valeur à la nouvelle (280 ms) au lieu de sauter
  const bar = root.querySelector<HTMLProgressElement>(".bar progress");
  if (bar && previousProgress && previousProgress.max === bar.max && previousProgress.value < bar.value) {
    const from = previousProgress.value, to = bar.value, start = performance.now();
    bar.value = from;
    const step = (now: number) => {
      if (!bar.isConnected) return;
      const t = Math.min(1, (now - start) / 280);
      bar.value = from + (to - from) * (1 - (1 - t) ** 3);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const heading = root.querySelector<HTMLElement>(".stage h2");
  if (heading && heading.textContent !== previousHeading) {
    animate(heading, { opacity: [0.4, 1], transform: ["translateY(6px)", "none"] }, transition);
  }
  const rosette = root.querySelector<HTMLElement>(".motion-rosette, .mission-award");
  if (rosette) {
    animate(rosette, {
      transform: ["scale(.65) rotate(-15deg)", "scale(1.12) rotate(5deg)", "none"],
      opacity: [0.25, 1, 1],
    }, { duration: 0.58, ease: "easeOut" });
  }
}

export function animateFeedback(element: HTMLElement) {
  if (reducedMotion()) return;
  animate(element, { opacity: [0.45, 1], transform: ["translateY(7px)", "none"] }, transition);
}

export function animateReadiness(arc: SVGCircleElement, percent: number) {
  if (percent === 0 || reducedMotion()) return;
  const animation = animate(arc, { strokeDashoffset: [100, 100 - percent] }, {
    duration: 0.48,
    ease: "easeOut",
  });
  return () => animation.stop();
}

export function animateHorseshoe(element: HTMLElement, x: number, y: number) {
  const flight = animate(element, {
    transform: [
      "none",
      `translate(${x / 2}px, ${y / 2 - 48}px) scale(1.25) rotate(115deg)`,
      `translate(${x}px, ${y}px) scale(.65) rotate(240deg)`,
    ],
    opacity: [1, 1, .65],
  }, { duration: .64, ease: "easeInOut" });
  void flight.then(() => element.remove());
}

// Changement d'onglet : les blocs apparaissent en fondu léger, l'un après l'autre (220 ms, décalage 35 ms)
export function animateHub(root: HTMLElement) {
  if (reducedMotion()) return;
  const blocks = Array.from(root.querySelectorAll<HTMLElement>(":scope > .hub-title ~ *"))
    .filter(el => !el.querySelector("nav") && el.id !== "galop-tabs" && el.tagName !== "NAV").slice(0, 8);
  blocks.forEach((el, i) => animate(el, { opacity: [0, 1], transform: ["translateY(8px)", "none"] }, { ...transition, duration: 0.22, delay: i * 0.035 }));
}

// Le compteur de fers rebondit quand un fer y arrive
export function bumpCounter(element: HTMLElement) {
  if (reducedMotion()) return;
  animate(element, { transform: ["none", "scale(1.18)", "none"] }, { duration: 0.32, ease: "easeOut" });
}
