import bounds from "./map-bounds.json" with { type: "json" };

export type Point = { x: number; y: number };
type Location = { latitude: number; longitude: number };

export function pointOnMap(latitude: number, longitude: number): Point {
  return {
    x: (100 * (longitude - bounds.west)) / (bounds.east - bounds.west),
    y: (100 * (bounds.north - latitude)) / (bounds.north - bounds.south),
  };
}

export function scorePin(pin: Point, landmark: Location) {
  if (
    !pin ||
    ![pin.x, pin.y].every((value) => Number.isFinite(value) && value >= 0 && value <= 100)
  ) {
    throw new Error("Choose a point inside the campus map.");
  }

  const latitude = bounds.north - (pin.y / 100) * (bounds.north - bounds.south);
  const longitude = bounds.west + (pin.x / 100) * (bounds.east - bounds.west);
  const radians = Math.PI / 180;
  const a =
    Math.sin(((latitude - landmark.latitude) * radians) / 2) ** 2 +
    Math.cos(latitude * radians) *
      Math.cos(landmark.latitude * radians) *
      Math.sin(((longitude - landmark.longitude) * radians) / 2) ** 2;
  const meters = 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(a)));
  return {
    distance: Math.round(meters),
    points: Math.round(5000 * Math.exp(-Math.max(0, meters - 5) / 180)),
    actual: pointOnMap(landmark.latitude, landmark.longitude),
  };
}
