import assert from "node:assert/strict";
import test from "node:test";
import { testDatabase } from "./database.mjs";
import { startSolo, readRun, updateRun } from "../lib/server/runs.ts";

test("a guest resumes five unique rounds and concurrent retries count only once", async (t) => {
  const { db } = await testDatabase(t);
  const owner = "g:test";
  const [id, again] = await Promise.all([startSolo(db, owner), startSolo(db, owner)]);
  assert.equal(id, again);
  assert.equal(await readRun(db, id, "other"), null);
  const next = (round) => updateRun(db, id, owner, round, { kind: "next" });
  const guess = (round, x) => updateRun(db, id, owner, round, { kind: "guess", pin: { x, y: 50 } });
  await assert.rejects(next(1), /Submit a pin/);
  await assert.rejects(guess(2, 50), /unavailable/);
  await assert.rejects(guess(1, -1), /inside the campus map/);
  const scenes = new Set();
  let total = 0;
  for (let round = 1; round <= 5; round++) {
    const state = await readRun(db, id, owner);
    scenes.add(state.photos[0].src);
    assert.equal(state.round, round);
    assert.equal(state.answer, null);
    assert.doesNotMatch(JSON.stringify(state), /latitude|longitude|"deck"|"actual"/);
    const [a, b] = await Promise.all([guess(round, 10), guess(round, 80)]);
    assert.deepEqual(a.answer, b.answer);
    total += a.answer.points;
    assert.equal((await readRun(db, id, owner)).total, total);
    await Promise.all([next(round), next(round)]);
  }
  const result = await readRun(db, id, owner);
  assert.equal(result.phase, "complete");
  assert.equal(result.answers.length, 5);
  assert.equal(result.total, total);
  assert.equal(scenes.size, 5);
  assert.notEqual(await startSolo(db, owner), id);
});
