import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Camera,
  ChevronRight,
  Crosshair,
  Flag,
  Gamepad2,
  Grid2X2,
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
    description: "Five campus landmarks. Drop a pin at each and chase 25,000 points.",
  },
  {
    id: "daily",
    title: "Daily Challenge",
    status: "Coming soon",
    description: "The same campus challenge for every Anteater, every day.",
  },
  {
    id: "multiplayer",
    title: "Private party",
    status: "Play with friends",
    description: "Create a party or join with a six-digit code. Same five landmarks for everyone.",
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
    text: "Pick the landmark’s spot on the campus map. Move your pin until you’re ready.",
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
          </div>
          <div className="hero-shade" />
          <div className="wrap hero-inner">
            <div className="hero-copy">
              <p className="eyebrow">
                <Crosshair size={17} />
                THE UCI CAMPUS CHALLENGE
              </p>
              <h1 id="hero-title">
                Know your
                <br />
                <em>campus?</em>
              </h1>
              <p className="hero-description">
                Spot the landmark, drop a pin, and see how well you really know UC Irvine.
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
                  Try the warm-up
                  <ChevronRight size={16} />
                </Link>
              </div>
            </div>
          </div>
          <div className="photo-focus" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="photo-caption">
            <Camera size={15} />
            <span>UCI Water Tower</span>
          </div>
        </section>
        <section className="modes-section" id="modes" aria-labelledby="modes-title">
          <div className="wrap">
            <div className="section-heading">
              <Grid2X2 aria-hidden="true" />
              <h2 id="modes-title">Game modes</h2>
              <span className="heading-line" />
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
