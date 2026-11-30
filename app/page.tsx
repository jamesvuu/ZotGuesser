import {
  MapPin,
  Globe2,
  Users,
  Trophy,
  ArrowUpRight,
  Compass,
  Play,
} from "lucide-react";

export default function Home() {
  return (
    <main className="homepage">
      <header className="navbar">
        <a href="/" className="logo">
          <MapPin size={30} />
          ZOT<span>GUESSER</span>
        </a>

        <nav className="nav-links">
          <a href="#modes" className="active">Play</a>
          <a href="#modes">Multiplayer</a>
          <a href="#modes">Challenges</a>
        </nav>

        <span className="campus-tag">UC IRVINE</span>
      </header>

      <section className="hero">
        <div className="eyebrow">
          <Compass size={17} />
          THE ANTEATER CHALLENGE
        </div>

        <h1>
          KNOW YOUR
          <br />
          <span>CAMPUS?</span>
        </h1>

        <p>
          One campus. Countless locations.
          <br />
          Prove you know UCI better than anyone.
        </p>

        <a href="#modes" className="play-button">
          <Play size={21} fill="currentColor" />
          PLAY NOW
          <ArrowUpRight size={20} />
        </a>

        <div className="hero-caption">
          FREE TO PLAY · BUILT FOR ANTEATERS
        </div>
      </section>

      <section id="modes" className="modes">
        <div className="mode-card">
          <Globe2 size={30} />
          <h2>Classic</h2>
          <p>Five rounds. One campus.</p>
          <span>IN DEVELOPMENT</span>
        </div>

        <div className="mode-card">
          <Users size={30} />
          <h2>Multiplayer</h2>
          <p>Challenge your friends.</p>
          <span>COMING SOON</span>
        </div>

        <div className="mode-card">
          <Trophy size={30} />
          <h2>Daily Challenge</h2>
          <p>Compete against other Anteaters.</p>
          <span>COMING SOON</span>
        </div>
      </section>

      <footer>
        <span>33.64° N — 117.84° W</span>
        <span>BUILT FOR ANTEATERS.</span>
      </footer>
    </main>
  );
}