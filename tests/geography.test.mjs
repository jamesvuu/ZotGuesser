import assert from "node:assert/strict";
import test from "node:test";
import { pointOnMap, scorePin } from "../app/practice/geography.ts";
import bounds from "../app/practice/map-bounds.json" with { type: "json" };

const landmark = { latitude: 33.64713, longitude: -117.84109 };

test("the northwest and southeast corners match the rendered image", () => {
  assert.deepEqual(pointOnMap(bounds.north, bounds.west), { x: 0, y: 0 });
  assert.deepEqual(pointOnMap(bounds.south, bounds.east), { x: 100, y: 100 });
});

test("the exact landmark pin earns full credit and is revealed at the same pixel", () => {
  const pin = pointOnMap(landmark.latitude, landmark.longitude);
  assert.deepEqual(scorePin(pin, landmark), { distance: 0, points: 5000, actual: pin });
});

test("scores use meters on a campus scale", () => {
  for (const meters of [3, 5, 6, 100, 300, 450]) {
    const north = landmark.latitude + ((meters / 6_371_000) * 180) / Math.PI;
    const result = scorePin(pointOnMap(north, landmark.longitude), landmark);
    assert.equal(result.distance, meters);
    assert.equal(result.points, Math.round(5000 * Math.exp(-Math.max(0, meters - 5) / 180)));
  }
});

test("invalid and out-of-bounds pins cannot be scored", () => {
  for (const pin of [
    null,
    { x: NaN, y: 1 },
    { x: -1, y: 0 },
    { x: 0, y: 101 },
    { x: 1, y: Infinity },
  ]) {
    assert.throws(() => scorePin(pin, landmark), /inside the campus map/);
  }
});
