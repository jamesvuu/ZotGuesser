"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Scan, RotateCcw } from "lucide-react";
import type { CluePhoto } from "../../lib/game/catalog";

const home = { zoom: 1, x: 0, y: 0 };

export default function SceneViewer({ photo }: { photo: CluePhoto }) {
  const [view, setView] = useState(home);
  const [failed, setFailed] = useState(false);
  const [ratio, setRatio] = useState(1);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reset = () => setView(home);
    window.addEventListener("resize", reset);
    return () => window.removeEventListener("resize", reset);
  }, []);

  // Store offsets in viewport fractions. Cover can crop a portrait even at 1x.
  function adjust(zoom: number, dx = 0, dy = 0) {
    const el = frame.current;
    if (!el) return;
    const aspect = el.clientWidth / el.clientHeight;
    const limit = (value: number, size: number) => {
      const edge = Math.max(0, (size * zoom - 1) / 2);
      return Math.max(-edge, Math.min(edge, value));
    };
    setView((last) => ({
      zoom,
      x: limit(last.x + dx / el.clientWidth, Math.max(1, ratio / aspect)),
      y: limit(last.y + dy / el.clientHeight, Math.max(1, aspect / ratio)),
    }));
  }

  if (failed) return <div className="scene-fallback">Photo unavailable. {photo.alt}</div>;
  return (
    <>
      <div
        ref={frame}
        className="clue-picture"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0 || !view.zoom) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
        }}
        onLostPointerCapture={() => { drag.current = null; }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (!start || start.id !== event.pointerId) return;
          adjust(view.zoom, event.clientX - start.x, event.clientY - start.y);
          start.x = event.clientX;
          start.y = event.clientY;
        }}
        onWheel={(event) => {
          if (!event.ctrlKey && view.zoom) {
            adjust(Math.max(1, Math.min(4, view.zoom - Math.sign(event.deltaY) * 0.25)));
          }
        }}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          fill
          unoptimized
          preload
          draggable={false}
          onLoad={(event) => setRatio(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight)}
          onError={() => setFailed(true)}
          style={{
            objectFit: view.zoom ? "cover" : "contain",
            transform: `translate(${view.x * 100}%, ${view.y * 100}%) scale(${view.zoom || 1})`,
          }}
        />
      </div>
      <div className="lens">
        <button aria-label="Zoom in" disabled={view.zoom >= 4} onClick={() => adjust(Math.min(4, view.zoom ? view.zoom + 0.5 : 1))}><Plus /></button>
        <button aria-label="Zoom out" disabled={!view.zoom} onClick={() => view.zoom <= 1 ? setView({ ...home, zoom: 0 }) : adjust(Math.max(1, view.zoom - 0.5))}><Minus /></button>
        <button aria-label="Fit entire photo" aria-pressed={!view.zoom} onClick={() => setView({ ...home, zoom: view.zoom ? 0 : 1 })}><Scan /></button>
        <button aria-label="Reset photo" onClick={() => setView(home)}><RotateCcw /></button>
      </div>
    </>
  );
}
