"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, ChevronLeft, ChevronRight, CircleHelp, MapPin, Navigation2,
  Pause, Play, UserRound, UsersRound, X,
} from "lucide-react";
import SubmitButton from "./components/submit-button";
import { playClassic } from "./play/actions";
import tower from "../public/images/water-tower.webp";
import park from "../public/practice/scene-9.webp";
import plaza from "../public/practice/scene-10.webp";
import library from "../public/practice/scene-1.webp";

const scenes = [
  { name: "UCI Water Tower", image: tower, position: "71% center" },
  { name: "Aldrich Park", image: park, position: "center" },
  { name: "Science Plaza", image: plaza, position: "center" },
  { name: "Langson Library", image: library, position: "center" },
];

function CampusReel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(motion.matches);
    const visibility = () => setHidden(document.hidden);
    sync();
    visibility();
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  function move(step: number) {
    setIndex(current => (current + step + scenes.length) % scenes.length);
  }

  const stopped = paused || hidden;
  return (
    <>
      <div className="reel" aria-hidden="true" data-paused={stopped}>
        {scenes.map(({ image, name, position }, i) => (
          <div key={name} className="frame" data-current={i === index}>
            <Image src={image} fill alt="" sizes="100vw" style={{ objectPosition: position }}
              loading="eager" fetchPriority={i === 0 ? "high" : "low"} unoptimized />
          </div>
        ))}
      </div>
      <footer className="reel-footer">
        <div className="scene-name"><MapPin size={18} />{scenes[index].name}</div>
        <div className="transport" role="group" aria-label="Campus photos">
          <button aria-label="Previous photo" onClick={() => move(-1)}><ChevronLeft /></button>
          <div className="timeline" aria-hidden="true">
            {scenes.map(({name}, i) => (
              <span key={name}>{i === index && <i style={{animationPlayState: stopped ? "paused" : "running"}}
                onAnimationEnd={() => move(1)} />}</span>
            ))}
          </div>
          <button aria-label="Next photo" onClick={() => move(1)}><ChevronRight /></button>
          <button aria-label={paused ? "Play scenery" : "Pause scenery"} onClick={() => setPaused(!paused)}>
            {paused ? <Play fill="currentColor" /> : <Pause fill="currentColor" />}
          </button>
        </div>
      </footer>
    </>
  );
}

export default function Home() {
  const guide = useRef<HTMLDialogElement>(null);
  return (
    <div className="lobby">
      <header>
        <div className="campus"><Navigation2 size={20} fill="currentColor" /> UC Irvine</div>
        <nav aria-label="Game menu">
          <button onClick={() => guide.current?.showModal()} aria-label="How to play">
            <CircleHelp size={20} /><span>How to play</span>
          </button>
          <Link href="/account" aria-label="Account"><UserRound size={18} /><span>Account</span></Link>
        </nav>
      </header>
      <main>
        <h1><span>Zot</span>Guesser</h1>
        <p>Five rounds. How well do you know UCI?</p>
        <div className="hero-actions">
          <form action={playClassic}>
            <SubmitButton><Play size={19} fill="currentColor" /> Play solo</SubmitButton>
          </form>
          <Link href="/parties"><UsersRound size={21} /> Play with friends</Link>
        </div>
        <Link href="/practice" className="practice-link">Try a warm-up <ArrowRight size={16} /></Link>
      </main>
      <CampusReel />
      <dialog ref={guide} aria-labelledby="instructions">
        <form method="dialog"><button aria-label="Close"><X /></button></form>
        <h2 id="instructions">How to play</h2>
        <ol>
          <li>Explore the campus photo. Zoom in for signs, paths and buildings.</li>
          <li>Check the prompt, then pin the landmark or the camera position on the map.</li>
          <li>Lock in your guess. The closer you get, the more you score, up to 5,000 points per round.</li>
        </ol>
        <p>Play five rounds solo or start a private party with up to eight players.</p>
        <a href="/credits.txt" target="_blank" rel="noreferrer">Photo and map credits</a>
      </dialog>
    </div>
  );
}
