"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Crosshair,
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
import Wordmark from "../components/wordmark";
import scene from "../../public/practice/scene-1.webp";
import secondScene from "../../public/practice/scene-1-alt.webp";
import campusMap from "../../public/practice/campus-map.webp";
import { pointOnMap, type Point } from "./geography";
import { revealLandmark } from "./guess";

const photos = [
  {
    image: scene,
    alt: "A broad outdoor stairway and pine trees beside a concrete building with tall recessed windows.",
    author: "Mikejuinwind123",
    source: "https://commons.wikimedia.org/wiki/File:UC_Irvine,_Langson_Library.JPG",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  },
  {
    image: secondScene,
    alt: "A second view of the building’s repeating concrete arches and shaded ground floor.",
    author: "TFNorman",
    source: "https://commons.wikimedia.org/wiki/File:UCILibrary.jpg",
    license: "Public domain",
    licenseUrl: "https://commons.wikimedia.org/wiki/File:UCILibrary.jpg#Summary",
  },
];

const mapLabels = [
  { name: "Aldrich Park", at: pointOnMap(33.64594, -117.8428) },
  { name: "Mesa Court", at: pointOnMap(33.65125, -117.8445) },
  { name: "Middle Earth", at: pointOnMap(33.6447, -117.8377) },
  { name: "Athletics", at: pointOnMap(33.6508, -117.8485) },
  { name: "Campus Dr", at: pointOnMap(33.64975, -117.83965) },
];

const clamp = (value: number) => Math.min(100, Math.max(0, value));
const atPoint = (point: Point) => ({ left: `${point.x}%`, top: `${point.y}%` });
type Result = Awaited<ReturnType<typeof revealLandmark>>;

export default function Warmup() {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [guess, setGuess] = useState<Point | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const mapButton = useRef<HTMLButtonElement>(null);
  const photo = photos[photoIndex];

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
      setResult(await revealLandmark(guess));
      requestAnimationFrame(() => resultHeading.current?.focus());
    } catch {
      setError("Your guess couldn’t be scored. Try submitting it again.");
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setGuess(null);
    setResult(null);
    setError("");
    setPhotoIndex(0);
    requestAnimationFrame(() => mapButton.current?.focus());
  }

  return (
    <div className="practice">
      <header className="practice-header">
        <Wordmark />
        <Link className="back-link" href="/">
          <ArrowLeft size={15} />
          Back to lobby
        </Link>
        <span className="round-status">
          <span className="status-dot" />
          Solo warm-up <b>1 / 1</b>
        </span>
      </header>
      <main className="practice-stage">
        <section className="clue" aria-labelledby="clue-title">
          <div className="clue-picture">
            <Image
              src={photo.image}
              alt={photo.alt}
              fill
              sizes="100vw"
              preload={photoIndex === 0}
            />
          </div>
          <div className="clue-copy">
            <p className="eyebrow">
              <Crosshair size={16} />
              CLASSIC WARM-UP
            </p>
            <h1 id="clue-title">Where on campus?</h1>
            <p className="clue-instruction">Pin the landmark you see in the photo.</p>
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
            <div className="photo-credit">
              <Camera size={12} />
              Photo by{" "}
              <a href={photo.source} target="_blank" rel="noreferrer">
                {photo.author}
              </a>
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
          className={`map-panel${expanded ? " map-panel-expanded" : ""}`}
          aria-labelledby="map-title"
        >
          <div className="map-heading">
            <MapIcon size={19} />
            <h2 id="map-title">Campus map</h2>
            <button
              className="map-resize"
              type="button"
              aria-label={expanded ? "Shrink map" : "Expand map"}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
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
            {guess && result && (
              <svg
                className="guess-line"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <line
                  x1={guess.x}
                  y1={guess.y}
                  x2={result.actual.x}
                  y2={result.actual.y}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            )}
            {guess && (
              <span className="guess-marker" style={atPoint(guess)}>
                <MapPin size={27} fill="currentColor" aria-label="Your pin" />
              </span>
            )}
            {result && (
              <span className="actual-marker" style={atPoint(result.actual)}>
                <Flag size={24} fill="currentColor" aria-label="Landmark" />
              </span>
            )}
            {!result && (
              <button
                ref={mapButton}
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
                    <p className="mode-status">Landmark revealed</p>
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
                <div className="map-legend">
                  <span>
                    <MapPin size={13} />
                    Your pin
                  </span>
                  <span>
                    <Flag size={13} />
                    Landmark
                  </span>
                </div>
                <button type="button" className="action action-primary" onClick={reset}>
                  <RotateCcw size={16} />
                  Try again
                </button>
              </>
            ) : (
              <>
                <p id="map-help">Tap the map or use the arrow keys to place and adjust your pin.</p>
                <span className="sr-only" aria-live="polite">
                  {guess
                    ? `Pin at ${Math.round(guess.x)} percent from the west and ${Math.round(guess.y)} percent from the north.`
                    : "No pin placed."}
                </span>
                {error && (
                  <p className="guess-error" role="alert">
                    {error}
                  </p>
                )}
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
          </div>
        </section>
      </main>
    </div>
  );
}
