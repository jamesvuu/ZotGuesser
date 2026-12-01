import { randomUUID } from "node:crypto";
import type { Client, Row } from "@libsql/client";
import { drawDeck, getLandmark, scoreLandmark } from "../game/catalog.ts";
import type { Point } from "../../app/practice/geography.ts";
import { InputError } from "./database.ts";

export const gameLifetime = 7 * 24 * 60 * 60_000;
type Answer = ReturnType<typeof scoreLandmark> & { pin: Point };

export async function startSolo(db: Client, owner: string) {
  const now = Date.now();
  const active = "owner = ? AND expires_at > ? AND cursor < json_array_length(deck)";
  const [, , existing] = await db.batch(
    [
      { sql: "DELETE FROM runs WHERE expires_at <= ?", args: [now] },
      {
        sql: `INSERT INTO runs(id, owner, deck, expires_at)
            SELECT ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM runs WHERE ${active})`,
        args: [randomUUID(), owner, JSON.stringify(drawDeck()), now + gameLifetime, owner, now],
      },
      { sql: "SELECT id FROM runs WHERE " + active, args: [owner, now] },
    ],
    "write",
  );
  return String(existing.rows[0].id);
}

function unpack(row: Row) {
  return {
    deck: JSON.parse(String(row.deck)) as string[],
    answers: JSON.parse(String(row.answers)) as Answer[],
    cursor: Number(row.cursor),
  };
}

async function load(db: Client, id: string, owner: string) {
  const {
    rows: [row],
  } = await db.execute({
    sql: "SELECT deck, answers, cursor FROM runs WHERE id = ? AND owner = ? AND expires_at > ?",
    args: [id, owner, Date.now()],
  });
  return row ? unpack(row) : null;
}

function view({ deck, answers, cursor }: ReturnType<typeof unpack>) {
  const total = answers.reduce((sum, answer) => sum + answer.points, 0);
  if (cursor === deck.length) {
    return { phase: "complete" as const, total, rounds: deck.length, answers };
  }
  return {
    phase: "round" as const,
    total,
    rounds: deck.length,
    round: cursor + 1,
    photos: getLandmark(deck[cursor]).photos,
    answer: answers[cursor] ?? null,
  };
}

export type GameView = ReturnType<typeof view>;

export async function readRun(db: Client, id: string, owner: string) {
  const run = await load(db, id, owner);
  return run ? view(run) : null;
}

export async function updateRun(
  db: Client,
  id: string,
  owner: string,
  round: number,
  action: { kind: "guess"; pin: Point } | { kind: "next" },
) {
  const run = await load(db, id, owner);
  if (!run) throw new InputError("This game is unavailable.");
  if (!Number.isInteger(round) || round < 1 || round > run.deck.length || round > run.cursor + 1) {
    throw new InputError("This round is unavailable.");
  }
  // A delayed retry returns the latest state. Each write also checks the cursor
  // and answer count so competing requests cannot replace a pin or skip a round.
  if (round < run.cursor + 1) return view(run);
  if (action.kind === "guess") {
    if (run.answers[run.cursor]) return view(run);
    const { x, y } = action.pin ?? {};
    const pin = { x, y };
    const answer = { ...scoreLandmark(run.deck[run.cursor], pin), pin };
    await db.execute({
      sql: `UPDATE runs SET answers = json_insert(answers, '$[#]', json(?))
            WHERE id = ? AND owner = ? AND cursor = ? AND json_array_length(answers) = cursor AND expires_at > ?`,
      args: [JSON.stringify(answer), id, owner, run.cursor, Date.now()],
    });
  } else {
    if (!run.answers[run.cursor]) throw new InputError("Submit a pin first.");
    await db.execute({
      sql: `UPDATE runs SET cursor = cursor + 1 WHERE id = ? AND owner = ?
            AND cursor = ? AND json_array_length(answers) = cursor + 1 AND expires_at > ?`,
      args: [id, owner, run.cursor, Date.now()],
    });
  }
  const updated = await readRun(db, id, owner);
  if (!updated) throw new InputError("This game is unavailable.");
  return updated;
}
