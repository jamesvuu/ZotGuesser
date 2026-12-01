import landmarks from "./landmarks.json" with { type: "json" };
import { scorePin, type Point } from "../../app/practice/geography.ts";

export type CluePhoto = (typeof landmarks)[number]["photos"][number];
export const warmupId = "campus-01";

export function getLandmark(id: string) {
  const landmark = landmarks.find((item) => item.id === id);
  if (!landmark) throw new Error("This landmark is unavailable.");
  return landmark;
}

export function scoreLandmark(id: string, pin: Point) {
  const landmark = getLandmark(id);
  return { ...scorePin(pin, landmark), name: landmark.name };
}
