import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { testDatabase } from "./database.mjs";
import {
  accountKey,
  createParty,
  joinParty,
  myParties,
  partyCapacity,
  partyOfRun,
  readParty,
} from "../lib/server/parties.ts";
import { readRun, updateRun } from "../lib/server/runs.ts";

async function accounts(db, ...names) {
  await db.batch(
    names.map((name) => ({
      sql: "INSERT INTO accounts VALUES (?, ?, 'fixture')",
      args: [name, name],
    })),
    "write",
  );
}

test("private codes give members the same deck, independent pins and member-only standings", async (t) => {
  const { db } = await testDatabase(t);
  await accounts(db, "Host", "Friend", "Outsider");
  const requestId = randomUUID();
  const [id, retry] = await Promise.all([
    createParty(db, "Host", requestId),
    createParty(db, "Host", requestId),
  ]);
  assert.equal(id, retry);
  const host = await readParty(db, id, "Host");
  assert.match(host.code, /^\d{6}$/);
  assert.equal(await readParty(db, id, "Outsider"), null);
  assert.deepEqual(await myParties(db, "Outsider"), []);
  const joined = await Promise.all([
    joinParty(db, "Friend", host.code),
    joinParty(db, "Friend", host.code),
  ]);
  assert.deepEqual(joined, [id, id]);
  const friend = await readParty(db, id, "Friend");
  assert.equal(friend.members.length, 2);
  assert.notEqual(host.runId, friend.runId);
  assert.equal(await partyOfRun(db, host.runId, "Friend"), null);
  assert.equal(await readRun(db, host.runId, accountKey("Friend")), null);
  assert.equal((await db.execute("SELECT count(*) AS n FROM runs")).rows[0].n, 2);
  const deck = [];
  for (let i = 1; i <= 5; i++) {
    const state = await readRun(db, host.runId, accountKey("Host"));
    deck.push(state.photos[0].src);
    await updateRun(db, host.runId, accountKey("Host"), i, {
      kind: "guess",
      pin: { x: 30, y: 20 },
    });
    await updateRun(db, host.runId, accountKey("Host"), i, { kind: "next" });
  }
  const leaderboard = await readParty(db, id, "Friend");
  assert.equal(typeof leaderboard.members.find((p) => p.isHost).score, "number");
  assert.equal(leaderboard.members.find((p) => p.isYou).score, null);
  for (let i = 1; i <= 5; i++) {
    assert.equal(
      (await readRun(db, friend.runId, accountKey("Friend"))).photos[0].src,
      deck[i - 1],
    );
    await updateRun(db, friend.runId, accountKey("Friend"), i, {
      kind: "guess",
      pin: { x: 70, y: 80 },
    });
    await updateRun(db, friend.runId, accountKey("Friend"), i, { kind: "next" });
  }
  assert.ok((await readParty(db, id, "Host")).members.every((p) => Number.isInteger(p.score)));
});

test("capacity and expiry are enforced when joining", async (t) => {
  const { db } = await testDatabase(t);
  const names = Array.from({ length: partyCapacity + 1 }, (_, i) => "Player" + i);
  await accounts(db, ...names);
  const id = await createParty(db, names[0], randomUUID());
  const { code } = await readParty(db, id, names[0]);
  for (const name of names.slice(1, partyCapacity)) await joinParty(db, name, code);
  await assert.rejects(joinParty(db, names.at(-1), code), /invalid, expired, or/);
  await db.execute({ sql: "UPDATE parties SET expires_at = 0 WHERE id = ?", args: [id] });
  assert.equal(await readParty(db, id, names[0]), null);
  await assert.rejects(joinParty(db, names[1], code), /invalid, expired, or/);
});
