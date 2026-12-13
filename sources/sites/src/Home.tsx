import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { animateReadiness } from "./animations";

type HomeAction = {
  action: "trail" | "lesson" | "start" | "groom-mission" | "daily" | "hunt" | "mistakes" | "express";
  title: string;
  subtitle: string;
  lesson?: string;
  resume?: boolean;
  tip?: string;
};

export type HomeProps = {
  pony: string;
  primary: HomeAction;
  stars: number;
  completed: number;
  total: number;
  lessonsRead: number;
  examPassed: boolean;
};

export function Home({ pony, primary, stars, completed, total, lessonsRead, examPassed }: HomeProps) {
  const verb = primary.resume ? "Continuer" : primary.action === "lesson" ? "J’apprends" : "Jouer";
  const readiness = total ? completed / total * 100 : 0;
  const arc = useRef<SVGCircleElement>(null);
  useLayoutEffect(() => {
    if (arc.current) return animateReadiness(arc.current, readiness);
  }, [readiness]);
  return (
    <section className="home-card" aria-labelledby="home-title">
      <div className="adventure">
        <div className="quest-patch patch">
          <div className="quest-label">
            <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#ffc632" stroke="#dc8216" strokeWidth="1.8" strokeLinejoin="round" d="M16 2l4.6 9 10 1.4-7.3 7 1.7 10L16 25l-9 4.4 1.7-10-7.3-7 10-1.4z"/></svg>
            {primary.subtitle}
          </div>
          <h1 className="home-msg" id="home-title">{primary.title}</h1>
          {primary.tip && <p>{primary.tip}</p>}
          <button type="button" className="btn home-primary" data-act={primary.action}
            data-id={primary.lesson} data-resume={primary.resume ? "" : undefined} aria-label={primary.action === "groom-mission" ? "Continuer ma mission" : primary.action === "daily" ? "Continuer mon défi" : `${verb} · ${primary.title}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4.7Q5 .6 8.6 2.8L21 10q3 2 0 4L8.6 21.2Q5 23.4 5 19.3Z" fill="currentColor"/></svg>
            {verb}
          </button>
        </div>
        <button type="button" className="pony-tag" data-act="pony" aria-label={`${pony} · Mon poney`}>
          {pony}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 21 5.2-1.3L20 7.9c3-3-1-7-4-4L4.2 15.7 3 21Zm11-15 4 4M4.2 15.7l4 4"/></svg>
        </button>
      </div>
      {createPortal(<div className="home-ready">
        <svg className="ring" viewBox="0 0 100 100" role="progressbar" aria-label="Thèmes réussis à 80 % ou plus"
          aria-valuemin={0} aria-valuenow={completed} aria-valuemax={total} aria-valuetext={`${completed} thèmes sur ${total}`}>
          <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="12" />
          <circle ref={arc} cx="50" cy="50" r="40" fill="none" stroke="#ffca37" strokeWidth="12"
            strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - readiness}
            opacity={readiness === 0 ? 0 : 1} transform="rotate(-90 50 50)" />
          <text x="50" y="58" textAnchor="middle" aria-hidden="true">{completed}/{total}</text>
        </svg>
        <div><h2 id="route-title">Mon parcours</h2>
          <p className="theme-count">{completed === 0 ? "Gagne une rosette par thème" : `${completed} / ${total} thèmes réussis`}</p>
          <p>{stars} / {total * 3} étoiles · {lessonsRead} / {total} leçons lues{examPassed && " · Examen blanc réussi"}</p></div>
        <button type="button" data-act="obj">Mes repères au club</button>
      </div>, document.getElementById("route-progress")!)}
    </section>
  );
}
