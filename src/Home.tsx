import { useLayoutEffect, useRef } from "react";
import { animateReadiness } from "./animations";

type HomeAction = {
  action: "lesson" | "start" | "groom-mission" | "daily";
  title: string;
  subtitle: string;
  lesson?: string;
};

export type HomeProps = {
  pony: string;
  scene: string;
  readiness: number;
  primary: HomeAction;
};

export function Home({ pony, scene, readiness, primary }: HomeProps) {
  const arc = useRef<SVGCircleElement>(null);
  useLayoutEffect(() => {
    if (arc.current) return animateReadiness(arc.current, readiness);
  }, [readiness]);

  const message = readiness >= 95 ? "Tu es prête pour ton Galop 1 !"
    : readiness >= 60 ? "Tu y es presque, continue !"
    : readiness > 0 ? "Beau début, on continue ?"
    : "C’est parti pour l’aventure !";

  return (
    <section className="home-card" aria-labelledby="home-title">
      <div className="home-pony">
        <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: scene }} />
        <button type="button" className="pony-tag" data-act="pony" aria-label={`${pony} · Mon poney`}>
          {pony} · changer
        </button>
      </div>
      <div className="home-ready">
        <svg className="ring" viewBox="0 0 100 100" role="progressbar" aria-label="Préparation au Galop 1"
          aria-valuemin={0} aria-valuenow={readiness} aria-valuemax={100} aria-valuetext={`${readiness} %`}>
          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="12" />
          <circle ref={arc} cx="50" cy="50" r="40" fill="none" stroke="#f2b33d" strokeWidth="12"
            strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - readiness}
            opacity={readiness === 0 ? 0 : 1} transform="rotate(-90 50 50)" />
          <text x="50" y="57" textAnchor="middle" aria-hidden="true">{readiness}%</text>
        </svg>
        <div>
          <span className="home-kicker">Prête pour le Galop 1</span>
          <h1 className="home-msg" id="home-title">{message}</h1>
        </div>
      </div>
      <button type="button" className="home-go home-primary" data-act={primary.action}
        data-id={primary.lesson} data-resume={primary.lesson ? "" : undefined} aria-label={primary.title}>
        <span><small>{primary.subtitle}</small><b>{primary.title}</b></span>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" fill="#1f6b4c" />
          <path d="M10 7l5 5-5 5" stroke="#fff" strokeWidth="2.4" fill="none"
            strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </section>
  );
}
