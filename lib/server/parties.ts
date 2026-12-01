import { randomInt, randomUUID } from "node:crypto";
import type { Client } from "@libsql/client";
import { drawDeck } from "../game/catalog.ts";
import { InputError, takeAttempt } from "./database.ts";
import { gameLifetime } from "./runs.ts";

export const partyCapacity = 8;
export const accountKey = (id: string) => "u:" + id;
const codeUnavailable = () =>
  new InputError("That code is invalid, expired, or the party is full.");

export async function createParty(db: Client, account: string, requestId: string) {
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(requestId)) {
    throw new InputError("Refresh the page to create a party.");
  }
  const now = Date.now();
  const existing = {
    sql: "SELECT id FROM parties WHERE creator = ? AND request_id = ? AND expires_at > ?",
    args: [account, requestId, now],
  };
  const {
    rows: [previous],
  } = await db.execute(existing);
  if (previous) return String(previous.id);
  await takeAttempt(db, "create-party:" + account, 12, 60 * 60_000);
  const deck = JSON.stringify(drawDeck());
  for (let attempt = 0; attempt < 8; attempt++) {
    const id = randomUUID();
    const run = "p-" + randomUUID();
    const code = String(randomInt(100000, 1000000));
    // The two SELECT inserts attach a host run only if this attempt won the code.
    const batch = await db.batch(
      [
        { sql: "DELETE FROM parties WHERE expires_at <= ?", args: [now] },
        { sql: "DELETE FROM runs WHERE expires_at <= ?", args: [now] },
        {
          sql: "INSERT INTO parties VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING",
          args: [id, code, account, requestId, deck, now + gameLifetime],
        },
        {
          sql: "INSERT INTO runs(id, owner, deck, expires_at) SELECT ?, ?, deck, expires_at FROM parties WHERE id = ?",
          args: [run, accountKey(account), id],
        },
        {
          sql: "INSERT INTO party_members SELECT ?, ?, id FROM runs WHERE id = ?",
          args: [id, account, run],
        },
        existing,
      ],
      "write",
    );
    const created = batch.at(-1).rows[0];
    if (created) return String(created.id);
  }
  throw new InputError("Couldn’t reserve a party code. Try creating the party again.");
}

export async function joinParty(db: Client, account: string, input: string) {
  const code = input.trim();
  if (!/^\d{6}$/.test(code)) throw new InputError("Enter the six-digit party code.");
  const now = Date.now();
  const membership = {
    sql: `SELECT p.id FROM parties p JOIN party_members m ON m.party_id = p.id
          WHERE p.code = ? AND m.account_id = ? AND p.expires_at > ?`,
    args: [code, account, now],
  };
  const {
    rows: [current],
  } = await db.execute(membership);
  if (current) return String(current.id);
  await takeAttempt(db, "join-party:" + account, 15, 10 * 60_000);
  const run = "p-" + randomUUID();
  const [, , member] = await db.batch(
    [
      {
        sql: `INSERT INTO runs(id, owner, deck, expires_at)
            SELECT ?, ?, p.deck, p.expires_at FROM parties p
            WHERE p.code = ? AND p.expires_at > ?
            AND NOT EXISTS (SELECT 1 FROM party_members WHERE party_id = p.id AND account_id = ?)
            AND (SELECT count(*) FROM party_members WHERE party_id = p.id) < ?`,
        args: [run, accountKey(account), code, now, account, partyCapacity],
      },
      {
        sql: `INSERT INTO party_members(party_id, account_id, run_id)
            SELECT p.id, ?, r.id FROM parties p JOIN runs r ON r.id = ? WHERE p.code = ?`,
        args: [account, run, code],
      },
      membership,
    ],
    "write",
  );
  if (!member.rows[0]) throw codeUnavailable();
  return String(member.rows[0].id);
}

export async function readParty(db: Client, id: string, account: string) {
  const { rows } = await db.execute({
    sql: `SELECT p.code, p.creator, p.expires_at, me.run_id, a.id, a.username,
            json_array_length(r.deck) AS rounds, json_array_length(r.answers) AS played,
            CASE WHEN r.cursor = json_array_length(r.deck) THEN
              (SELECT sum(json_extract(value, '$.points')) FROM json_each(r.answers)) END AS score
          FROM parties p JOIN party_members me ON me.party_id = p.id AND me.account_id = ?
          JOIN party_members m ON m.party_id = p.id JOIN accounts a ON a.id = m.account_id
          JOIN runs r ON r.id = m.run_id WHERE p.id = ? AND p.expires_at > ?
          ORDER BY score DESC, played DESC, a.username COLLATE NOCASE`,
    args: [account, id, Date.now()],
  });
  if (!rows.length) return null;
  const first = rows[0];
  return {
    code: String(first.code),
    runId: String(first.run_id),
    expiresAt: Number(first.expires_at),
    rounds: Number(first.rounds),
    members: rows.map((row) => ({
      username: String(row.username),
      isHost: row.creator === row.id,
      isYou: account === row.id,
      played: Number(row.played),
      score: row.score === null ? null : Number(row.score),
    })),
  };
}

export async function myParties(db: Client, account: string) {
  const { rows } = await db.execute({
    sql: `SELECT p.id, p.code, a.username FROM party_members m JOIN parties p ON m.party_id = p.id
          JOIN accounts a ON a.id = p.creator WHERE m.account_id = ? AND p.expires_at > ? ORDER BY p.expires_at DESC`,
    args: [account, Date.now()],
  });
  return rows.map((row) => ({
    id: String(row.id),
    code: String(row.code),
    host: String(row.username),
  }));
}

export async function partyOfRun(db: Client, run: string, account: string) {
  const {
    rows: [row],
  } = await db.execute({
    sql: `SELECT p.id FROM parties p JOIN party_members m ON m.party_id = p.id
          WHERE m.run_id = ? AND m.account_id = ? AND p.expires_at > ?`,
    args: [run, account, Date.now()],
  });
  return row ? String(row.id) : null;
}
