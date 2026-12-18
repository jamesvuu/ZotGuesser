import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import landmarks from "../lib/game/landmarks.json" with { type: "json" };
import { pointOnMap } from "../app/practice/geography.ts";

test("Classic has at least 17 distinct, mapped landmarks with credited local photography", () => {
  assert.ok(landmarks.length >= 17);
  assert.equal(new Set(landmarks.map(item => item.id)).size, landmarks.length);
  assert.equal(new Set(landmarks.map(item => item.name)).size, landmarks.length);
  for (const place of landmarks) {
    const { x, y } = pointOnMap(place.latitude, place.longitude);
    assert.ok(x >= 0 && x <= 100 && y >= 0 && y <= 100, place.name);
    assert.ok(place.coordinateSource && place.photos.length);
    for (const photo of place.photos) {
      assert.ok(existsSync(new URL("../public" + photo.src, import.meta.url)));
      assert.ok(photo.author && photo.alt && photo.license && photo.licenseUrl);
      assert.ok(!JSON.stringify(photo).toLowerCase().includes(place.name.toLowerCase()));
    }
  }
});
