"use server";

import { scoreLandmark, warmupId } from "../../lib/game/catalog";
import type { Point } from "./geography";

export async function revealLandmark(pin: Point) {
  return scoreLandmark(warmupId, pin);
}
