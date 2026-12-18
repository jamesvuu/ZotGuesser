"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  ChevronDown,
  Flag,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Minimize2,
  Navigation2,
  RotateCcw,
  SwitchCamera,
  Trophy,
} from "lucide-react";
import SceneViewer from "./scene-viewer";
import Wordmark from "./wordmark";
import type { CluePhoto, scoreLandmark } from "../../lib/game/catalog";
import campusMap from "../../public/practice/campus-map.webp";
import { pointOnMap, type Point } from "../practice/geography";

const mapLabels = [
  { name: "Aldrich Park", at: pointOnMap(33.64594, -117.8428) },
  { name: "Mesa Court", at: pointOnMap(33.65125, -117.8445) },
  { name: "Middle Earth", at: pointOnMap(33.6447, -117.8377) },
  { name: "Athletics", at: pointOnMap(33.6508, -117.8485) },
  { name: "Campus Dr", at: pointOnMap(33.64975, -117.83965) },
];

const clamp = (value: number) => Math.min(100, Math.max(0, value));
const atPoint = (point: Point) => ({ left: `${point.x}%`, top: `${point.y}%` });
export type Reveal = ReturnType<typeof scoreLandmark>;

type RoundBoardProps = {
  photos: CluePhoto[];
  mode: string;
  heading: string;
  round: number;
  rounds: number;
  result: Reveal | null;
  initialPin?: Point | null;
  totalScore?: number;
  backHref?: string;
  backLabel?: string;
  onGuess: (pin: Point) => Promise<void>;
  onContinue: () => void | Promise<void>;
  nextLabel: string;
  focusMap?: boolean;
};

export default function RoundBoard({
  photos,
  mode,
  heading,
  round,
  rounds,
  result,
  initialPin = null,
  totalScore,
  backHref = "/",
  backLabel = "Back to lobby",
  onGuess,
  onContinue,
  nextLabel,
  focusMap = round > 1,
}: RoundBoardProps) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [guess, setGuess] = useState<Point | null>(initialPin);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(max-width: 760px)").matches) setHidden(true);
  }, []);
  const [expanded, setExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const photo = photos[photoIndex];
  const target = "cameraPosition" in photo && photo.cameraPosition
    ? "Pin the camera position"
    : "Pin the landmark";
  const displayedPin = (result && initialPin) || guess;

  function placePin(event: MouseEvent<HTMLButtonElement>) {
    if (event.detail === 0) {
      setGuess((current) => current ?? { x: 50, y: 50 });
    } else {
      const rect = event.currentTarget.getBoundingClientRect();
      setGuess({
        x: clamp((100 * (event.clientX - rect.left)) / rect.width),
        y: clamp((100 * (event.clientY - rect.top)) / rect.height),
      });
    }
    setError("");
  }

  function movePin(event: KeyboardEvent<HTMLButtonElement>) {
    const step = event.shiftKey ? 0.4 : 2;
    const offsets: Record<string, [number, number]> = {
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
    };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    setError("");
    setGuess((current) => ({
      x: clamp((current?.x ?? 50) + offset[0]),
      y: clamp((current?.y ?? 50) + offset[1]),
    }));
  }

  async function submit() {
    if (!guess || result || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await onGuess(guess);
      requestAnimationFrame(() => resultHeading.current?.focus());
    } catch {
      setError("Your guess couldn’t be scored. Try submitting it again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function next() {
    if (submitting) return;
    setSubmitting(true);
    setError("");
    try {
      await onContinue();
    } catch {
      setError("Couldn’t continue the game. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={result ? "practice revealed" : "practice"}>
      <header className="practice-header">
        <Wordmark />
        <Link className="back-link" href={backHref}>
          <ArrowLeft size={15} />
          {backLabel}
        </Link>
        <div className="round-status">
          <div className="round-progress">
            <span>{mode} · Round {round}/{rounds}</span>
            <div aria-hidden="true">
              {Array.from({ length: rounds }, (_, i) => (
                <i key={i} data-active={i < round} />
              ))}
            </div>
          </div>
          <b><Trophy size={16} />{(totalScore ?? result?.points ?? 0).toLocaleString("en-US")} pts</b>
        </div>
      </header>
      <main className="practice-stage">
        <section className="clue" aria-labelledby="clue-title">
          <SceneViewer key={photo.src} photo={photo} />
          <div className="clue-copy">
            <h1 id="clue-title" className="sr-only">{heading} · Where on campus?</h1>
            {hidden && !result && <p className="target-prompt">{target}</p>}
            {photos.length > 1 && (
              <button
                type="button"
                className="switch-view"
                onClick={() => setPhotoIndex((photoIndex + 1) % photos.length)}
              >
                <SwitchCamera size={17} />
                Switch view
                <span>
                  {photoIndex + 1} / {photos.length}
                </span>
              </button>
            )}
            <div className="photo-credit">
              <Camera size={12} />
              Photo by {photo.author}
              <span>·</span>
              <a href={photo.licenseUrl} target="_blank" rel="noreferrer">
                {photo.license}
              </a>
              <span>·</span>
              <a href="/credits.txt" target="_blank" rel="noreferrer">
                Full credits
              </a>
            </div>
          </div>
        </section>
        <section
          className={`map-panel${expanded ? " map-panel-expanded" : ""}${hidden && !result ? " folded" : ""}`}
          aria-labelledby="map-title"
        >
          <div className="map-heading">
            <MapIcon size={19} />
            <h2 id="map-title">
              <button disabled={!!result} aria-expanded={!hidden || !!result} onClick={() => setHidden(!hidden)}>
                {hidden && !result ? "Open map" : "Campus map"}
                {!result && <ChevronDown size={16} />}
              </button>
            </h2>
            <button
              className="map-resize"
              type="button"
              aria-label={expanded ? "Shrink map" : "Expand map"}
              aria-expanded={expanded}
              onClick={() => { setHidden(false); setExpanded(!expanded); }}
            >
              {expanded ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
          </div>
          <div className="map-canvas">
            <Image
              src={campusMap}
              alt="Map of central UC Irvine around Aldrich Park"
              fill
              sizes="(max-width: 760px) 100vw, 560px"
            />
            <div className="map-labels" aria-hidden="true">
              {mapLabels.map((label) => (
                <span key={label.name} style={atPoint(label.at)}>
                  {label.name}
                </span>
              ))}
            </div>
            <span className="north" aria-hidden="true">
              <Navigation2 size={14} fill="currentColor" />N
            </span>
            {displayedPin && result && (
              <svg
                className="guess-line"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line
                  x1={displayedPin.x}
                  y1={displayedPin.y}
                  x2={result.actual.x}
                  y2={result.actual.y}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
            {displayedPin && (
              <span className="guess-marker" style={atPoint(displayedPin)}>
                <MapPin size={27} fill="currentColor" aria-label="Your pin" />
              </span>
            )}
            {result && (
              <span className="actual-marker" style={atPoint(result.actual)}>
                <Flag size={24} fill="currentColor" aria-label="Target" />
              </span>
            )}
            {!result && (
              <button
                autoFocus={focusMap}
                type="button"
                className="map-input"
                aria-label="Place or move your pin on the campus map"
                aria-describedby="map-help"
                onClick={placePin}
                onKeyDown={movePin}
                disabled={submitting}
              />
            )}
          </div>
          <div className="map-attribution">
            Map data{" "}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              © OpenStreetMap contributors
            </a>
          </div>
          <div className="map-controls">
            {result ? (
              <>
                <div className="result-heading">
                  <div>
                    <p className="mode-status">Location revealed</p>
                    <h3 ref={resultHeading} tabIndex={-1}>
                      {result.name}
                    </h3>
                  </div>
                  <Trophy size={25} />
                </div>
                <p className="result-score">
                  <b>{result.distance.toLocaleString("en-US")} m</b> away <span>·</span>{" "}
                  <b>{result.points.toLocaleString("en-US")}</b> / 5,000 pts
                </p>
                <progress aria-label="Round points" value={result.points} max={5000} />
                <div className="map-legend">
                  <span>
                    <MapPin size={13} />
                    Your pin
                  </span>
                  <span>
                    <Flag size={13} />
                    Target
                  </span>
                </div>
                <button
                  type="button"
                  className="action action-primary"
                  disabled={submitting}
                  onClick={next}
                >
                  {rounds === 1 ? <RotateCcw size={16} /> : <ArrowRight size={16} />}
                  {nextLabel}
                </button>
              </>
            ) : (
              <>
                <p id="map-help">{target} · Tap or use arrow keys</p>
                <span className="sr-only" aria-live="polite">
                  {guess
                    ? `Pin at ${Math.round(guess.x)} percent from the west and ${Math.round(guess.y)} percent from the north.`
                    : "No pin placed."}
                </span>
                <button
                  type="button"
                  className="action action-primary"
                  disabled={!guess || submitting}
                  onClick={submit}
                >
                  <MapPin size={17} />
                  {submitting ? "Scoring…" : "Lock in guess"}
                  <ArrowRight size={17} />
                </button>
              </>
            )}
            {error && (
              <p className="guess-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
