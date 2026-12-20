"use client";

import { useState } from "react";
import Image from "next/image";
import campusMap from "../../../public/practice/campus-map.webp";
import Link from "next/link";
import { Flag, RotateCcw, Copy, Trophy } from "lucide-react";
import type { GameView } from "../../../lib/server/runs";
import RoundBoard from "../../components/round-board";
import Wordmark from "../../components/wordmark";
import SubmitButton from "../../components/submit-button";
import { playClassic, playTurn } from "../actions";

export default function GamePlayer({
  id,
  initial,
  partyHref,
}: {
  id: string;
  initial: GameView;
  partyHref?: string;
}) {
  const [game, setGame] = useState(initial);
  if (game.phase === "round")
    return (
      <RoundBoard
        key={game.round}
        mode={partyHref ? "Party" : "Classic"}
        heading={partyHref ? "PRIVATE PARTY" : "CLASSIC"}
        photos={game.photos}
        round={game.round}
        rounds={game.rounds}
        totalScore={game.total}
        result={game.answer}
        initialPin={game.answer?.pin}
        backHref={partyHref}
        backLabel={partyHref ? "Back to party" : undefined}
        onGuess={async (pin) => setGame(await playTurn(id, game.round, pin))}
        onContinue={async () => setGame(await playTurn(id, game.round))}
        nextLabel={game.round === game.rounds ? "View results" : "Next round"}
      />
    );

  return <Replay game={game} partyHref={partyHref} />;
}

const format = (value: number) => value.toLocaleString("en-US");

function Replay({ game, partyHref }: {
  game: Extract<GameView, { phase: "complete" }>;
  partyHref?: string;
}) {
  const [selected, select] = useState<number | null>(null);
  const [copy, setCopy] = useState<"ready" | "copied" | "manual">("ready");
  const { answers, total, rounds } = game;
  const closest = answers.reduce((best, a, i) => a.distance < answers[best].distance ? i : best, 0);
  const score = format(total) + " / " + format(rounds * 5000);
  const mode = partyHref ? "Private party" : "Classic";
  const shareText = [
    "ZotGuesser • " + mode + " • " + score,
    answers.map(a => a.points === 5000 ? "🎯" : a.points >= 3500 ? "🟩" : a.points >= 1500 ? "🟨" : "🟧").join(""),
    "Closest pin: " + format(answers[closest].distance) + " m",
  ].join("\n");

  async function copyScore() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopy("copied");
    } catch {
      setCopy("manual");
    }
  }

  return (
    <>
      <header className="practice-header">
        <Wordmark />
        <Link className="back-link" href="/">
          Back to lobby
        </Link>
      </header>
      <main className="game-summary">
        <p className="eyebrow">
          <Flag size={16} />
          {partyHref ? "PRIVATE PARTY" : "CLASSIC"}
        </p>
        <h1>Game complete</h1>
        <p className="summary-total">
          <strong>{format(total)}</strong> / {format(rounds * 5000)} points
        </p>
        <section className="replay" aria-label="Round replay">
          <div>
            <div className="map-canvas">
              <Image src={campusMap} alt="UC Irvine campus" fill sizes="(max-width: 760px) 100vw, 480px" />
              <svg viewBox="0 0 700 600" aria-hidden="true">
                {answers.map(({ pin, actual }, i) => selected !== null && selected !== i ? null : (
                  <g key={i}>
                    <line x1={pin.x * 7} y1={pin.y * 6} x2={actual.x * 7} y2={actual.y * 6}
                      stroke="#122234" strokeWidth="5" strokeDasharray="9 6" />
                    <circle cx={pin.x * 7} cy={pin.y * 6} r="12" fill="#318cff" />
                    <circle cx={actual.x * 7} cy={actual.y * 6} r="21" fill="var(--gold)" />
                    <text x={actual.x * 7} y={actual.y * 6} dy=".35em" textAnchor="middle">{i + 1}</text>
                  </g>
                ))}
              </svg>
            </div>
            <div className="map-attribution">
              <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a>
            </div>
            <div className="replay-key"><span>Your pin</span><span>Landmark</span></div>
          </div>
          <div className="replay-rounds">
            <div className="replay-heading">
              <h2 aria-live="polite">{selected === null ? "Round replay" : "Round " + (selected + 1)}</h2>
              <button disabled={selected === null} onClick={() => select(null)}>Show all</button>
            </div>
            {answers.map((a, i) => (
              <button key={i} aria-pressed={selected === i}
                onClick={() => select(selected === i ? null : i)}>
                <b>{i + 1}</b>
                <span>{a.name}
                  <small>{format(a.distance)} m {i === closest && <em><Trophy size={12} /> Closest</em>}</small>
                </span>
                <strong>{format(a.points)} pts</strong>
                <i aria-hidden="true" style={{ width: a.points / 50 + "%" }} />
              </button>
            ))}
          </div>
        </section>
        <div className="replay-actions">
          <button className="action" onClick={copyScore}>
            <Copy size={16} /><span role="status">{copy === "copied" ? "Score copied" : "Copy score"}</span>
          </button>
          {partyHref ? (
            <Link className="action action-primary" href={partyHref}>
              Party standings
            </Link>
          ) : (
            <form action={playClassic}>
              <SubmitButton className="action action-primary">
                <RotateCcw size={16} />
                Play again
              </SubmitButton>
            </form>
          )}
        </div>
        {copy === "manual" && (
          <label className="manual-copy">Select and copy your score
            <textarea readOnly rows={3} value={shareText} onFocus={e => e.target.select()} />
          </label>
        )}
      </main>
    </>
  );
}
