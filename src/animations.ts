import { animate } from "motion/mini";

const transition = { duration: 0.24, ease: "easeOut" } as const;

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function animateScreen(root: HTMLElement, previousHeading?: string | null) {
  if (reducedMotion()) return;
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

export function animateProgress(element: HTMLElement, ratio: number) {
  const target = `scaleX(${ratio})`;
  if (reducedMotion()) {
    element.style.transform = target;
    return;
  }
  const animation = animate(element, { transform: ["scaleX(0)", target] }, {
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
