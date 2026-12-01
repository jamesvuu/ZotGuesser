"use client";

import { useState } from "react";
import RoundBoard, { type Reveal } from "../components/round-board";
import type { CluePhoto } from "../../lib/game/catalog";
import { revealLandmark } from "./guess";

export default function Warmup({ photos }: { photos: CluePhoto[] }) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Reveal | null>(null);
  return (
    <RoundBoard
      key={attempt}
      photos={photos}
      mode="Solo warm-up"
      heading="CLASSIC WARM-UP"
      round={1}
      rounds={1}
      result={result}
      focusMap={attempt > 0}
      onGuess={async (pin) => setResult(await revealLandmark(pin))}
      onContinue={() => {
        setResult(null);
        setAttempt((current) => current + 1);
      }}
      nextLabel="Try again"
    />
  );
}
