"use server";

import { scorePin, type Point } from "./geography";

export async function revealLandmark(pin: Point) {
  // The player pins the building itself, represented by OSM way 171169252.
  const result = scorePin(pin, { latitude: 33.64713, longitude: -117.84109 });
  return { ...result, name: "Langson Library" };
}
