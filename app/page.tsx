import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Zap,
  Crosshair,
  Flag,
  Gamepad2,
  UsersRound,
  LockKeyhole,
  MapPin,
  Play,
  ScanEye,
  Target,
  UserRound,
} from "lucide-react";
import Wordmark from "./components/wordmark";
import SubmitButton from "./components/submit-button";
import { playClassic } from "./play/actions";
import tower from "../public/images/water-tower.webp";

const modes = [
  {
    id: "classic",
    title: "Classic",
    status: "Play solo",
    description: "Five pins. Aim for 25,000 points.",
  },
  {
    id: "multiplayer",
    title: "Private party",
    status: "2–8 players",
    description: "Challenge friends to five rounds.",
  },
  {
    id: "daily",
    title: "Daily",
    status: "Coming soon",
    description: "One new challenge a day for all Anteaters.",
  },
] as const;

const steps = [
  {
    icon: ScanEye,
    title: "Study the scene",
    text: "Look for architecture, signs, and other clues in the campus photo.",
  },
  {
    icon: MapPin,
    title: "Drop your pin",
    text: "Check the map prompt. Pin the landmark or the spot where the photographer stood.",
  },
  {
    icon: Target,
    title: "Check the distance",
    text: "Lock in your guess to reveal the landmark. A closer pin earns more points.",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="masthead">
        <div className="wrap masthead-inner">
          <Wordmark />
          <nav className="main-nav" aria-label="Main navigation">
            <a href="/" aria-current="page">
              <Gamepad2 />
              Lobby
            </a>
            <Link href="/parties">
              <UsersRound />
              Parties
            </Link>
            <a href="#guide">
              <BookOpen />
              How to play
            </a>
          </nav>
          <Link href="/account" className="account-link" aria-label="Player account">
            <UserRound size={17} />
            <span>Account</span>
          </Link>
        </div>
      </header>
      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <div className="hero-photo">
            <Image
              src={tower}
              alt="The UCI water tower above campus trees beneath a cloud-filled sky"
              fill
              sizes="100vw"
              preload
            />
            <svg className="tower-route" aria-hidden="true" viewBox="0 0 800 300">
              <path d="M340 95C204 133 313 234 400 166S578 115 611 149S564 208 570 152S695 39 823 67"
                stroke="white" opacity=".88" fill="none" strokeWidth="3" strokeDasharray="8 9" strokeLinecap="round" />
              <g className="tower-pin">
                <path fill="currentColor" stroke="#081628" strokeWidth="5" d="M340 95C332 85 300 55 300 30a40 40 0 0 1 80 0c0 25-32 55-40 65Z" />
                <text x="340" y="51" textAnchor="middle">?</text>
              </g>
            </svg>
          </div>
          <div className="hero-shade" />
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">
                <Crosshair size={17} />
                UC IRVINE &nbsp; / &nbsp; CAMPUS CHALLENGE
              </p>
              <h1 id="hero-title">
                Lost on
                <br />
                <em>Ring Road?
                  <svg aria-hidden="true" viewBox="0 0 500 24" preserveAspectRatio="none">
                    <path fill="currentColor" d="M1 17Q170 -2 497 4L478 8 494 9Q238 8 26 23L38 19Z" />
                  </svg>
                </em>
              </h1>
              <p className="hero-description">
                From Aldrich Park to Middle Earth, how well do you know UCI? Drop a pin to find out.
              </p>
              <div className="hero-actions">
                <form action={playClassic}>
                  <SubmitButton className="action action-primary">
                    <Play size={17} fill="currentColor" />
                    Play Classic
                    <ArrowRight size={19} />
                  </SubmitButton>
                </form>
                <Link className="quiet-link" href="/practice">
                  <Zap size={17} /> Warm-up
                </Link>
              </div>
            </div>
          </div>
          <div className="photo-caption">
            <Camera size={15} />
            <span>UCI Water Tower</span>
          </div>
        </section>
        <section className="modes-section" id="modes" aria-labelledby="modes-title">
          <div className="wrap">
            <div className="section-heading">
              <span className="stripes" aria-hidden="true" />
              <h2 id="modes-title">Pick a mode</h2>
              <span className="heading-line" />
              <span className="location-count"><MapPin size={14} />17 locations</span>
            </div>
            <div className="modes-grid">
              {modes.map(({ id, title, status, description }) => {
                const available = id !== "daily";
                const content = (
                  <>
                    <span className="mode-art" aria-hidden="true" />
                    <span className="mode-content">
                      <span className="mode-status">
                        {available ? <span className="status-dot" /> : <LockKeyhole size={10} />}
                        {status}
                      </span>
                      <span className="mode-title">{title}</span>
                      <span className="mode-description">{description}</span>
                    </span>
                    {available && (
                      <span className="mode-go">
                        <ArrowRight size={18} />
                      </span>
                    )}
                  </>
                );
                if (id === "multiplayer")
                  return (
                    <Link
                      key={id}
                      href="/parties"
                      className="mode mode-multiplayer"
                      aria-label="Create or join a private party"
                    >
                      {content}
                    </Link>
                  );
                return id === "classic" ? (
                  <form key={id} action={playClassic} className="mode-form">
                    <SubmitButton
                      className={`mode mode-${id}`}
                      aria-label="Play five-round Classic"
                    >
                      {content}
                    </SubmitButton>
                  </form>
                ) : (
                  <div key={id} className={`mode mode-${id}`}>
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
        <section className="guide-section" id="guide" aria-labelledby="guide-title">
          <div className="wrap">
            <div className="section-heading">
              <Flag aria-hidden="true" />
              <h2 id="guide-title">How to play</h2>
              <span className="heading-line" />
            </div>
            <ol className="guide-steps">
              {steps.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <Icon className="guide-icon" aria-hidden="true" />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="wrap footer-inner">
          <Wordmark />
          <p>An independent UC Irvine student project.</p>
          <a href="/credits.txt" className="footer-credits">
            Image credits
          </a>
          <span className="footer-coordinates">
            <MapPin size={13} />
            33.64° N &nbsp; 117.84° W
          </span>
        </div>
      </footer>
    </>
  );
}
