"use client";

import { useState } from "react";
import Link from "next/link";
import { Flag, RotateCcw } from "lucide-react";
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
          <strong>{game.total.toLocaleString("en-US")}</strong> /{" "}
          {(game.rounds * 5000).toLocaleString("en-US")} points
        </p>
        <table>
          <caption className="sr-only">Round-by-round results</caption>
          <thead>
            <tr>
              <th>Landmark</th>
              <th>Distance</th>
              <th>Points</th>
            </tr>
          </thead>
          <tbody>
            {game.answers.map((a, i) => (
              <tr key={i}>
                <th scope="row">{a.name}</th>
                <td>{a.distance.toLocaleString("en-US")} m</td>
                <td>{a.points.toLocaleString("en-US")}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
      </main>
    </>
  );
}
