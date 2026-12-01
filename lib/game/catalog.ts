import landmarks from "./landmarks.json" with { type: "json" };
import { randomInt } from "node:crypto";
import { scorePin, type Point } from "../../app/practice/geography.ts";

export type CluePhoto = (typeof landmarks)[number]["photos"][number];
export const warmupId = "campus-01";
export const classicRounds = 5;

export function drawDeck() {
  const available = landmarks.map((place) => place.id);
  if (available.length < classicRounds) throw new Error("Classic needs five different landmarks.");
  return Array.from(
    { length: classicRounds },
    () => available.splice(randomInt(available.length), 1)[0],
  );
}

export function getLandmark(id: string) {
  const landmark = landmarks.find((item) => item.id === id);
  if (!landmark) throw new Error("This landmark is unavailable.");
  return landmark;
}

export function scoreLandmark(id: string, pin: Point) {
  const landmark = getLandmark(id);
  return { ...scorePin(pin, landmark), name: landmark.name };
}
