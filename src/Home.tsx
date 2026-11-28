import { useLayoutEffect, useRef } from "react";
import { animateProgress } from "./animations";

export type HomeAction = {
  action: string;
  label: string;
  lesson?: string;
};

export type HomeProps = {
  player: string;
  pony: string;
  scene: string;
  rosette: string;
  earned: number;
  total: number;
  detail: string;
  primary: HomeAction;
  bookmark?: HomeAction;
  dailyLabel: string;
  objectives: number;
};

function HomeButton({ action, label, lesson, primary = false }: HomeAction & { primary?: boolean }) {
  return <button type="button" className={primary ? "btn main home-primary" : "btn"} data-act={action}
    data-id={lesson} data-resume={lesson ? "" : undefined}>{label}</button>;
}

export function Home({ player, pony, scene, rosette, earned, total, detail, primary,
  bookmark, dailyLabel, objectives }: HomeProps) {
  const progressFill = useRef<HTMLSpanElement>(null);
  const ratio = earned / total;
  useLayoutEffect(() => {
    if (progressFill.current) return animateProgress(progressFill.current, ratio);
  }, [ratio]);
  return <>
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-txt">
        <h1 id="home-title">En selle, {player} !</h1>
        <p>{detail}</p>
        <HomeButton {...primary} primary />
        <div className="hero-progress">
          <span><span className="home-rosette" aria-hidden="true" dangerouslySetInnerHTML={{ __html: rosette }} />
            <strong>{earned} / {total} rosettes</strong></span>
          <div className="hero-meter" role="progressbar" aria-label="Rosettes gagnées"
            aria-valuemin={0} aria-valuenow={earned} aria-valuemax={total}>
            <span ref={progressFill} />
          </div>
        </div>
      </div>
      <div className="pic">
        <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: scene }} />
        <button className="pony-tag" data-act="pony"><span>{pony}</span> · Mon poney</button>
      </div>
    </section>
    <nav className="home-shortcuts" aria-label="Mes raccourcis">
      {bookmark && <HomeButton {...bookmark} />}
      {primary.action !== "daily" && <HomeButton action="daily" label={dailyLabel} />}
      <HomeButton action="obj" label={objectives ? `Mes objectifs (${objectives})` : "Mes objectifs"} />
      <HomeButton action="saved-answers" label="Mes réponses" />
      <HomeButton action="revision-sheets" label="Fiches de révision" />
      <a href="#route-title">Mon parcours</a>
    </nav>
  </>;
}
