import { createClient, type Client } from "@libsql/client";
import { mkdir } from "node:fs/promises";

export async function connectDatabase(url: string, authToken?: string): Promise<Client> {
  const db = createClient({ url, authToken });
  try {
    await db.batch(
      [
        `CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY, username TEXT NOT NULL COLLATE NOCASE UNIQUE, password_hash TEXT NOT NULL
      )`,
        `CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id), expires_at INTEGER NOT NULL
      )`,
        "CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at)",
        "CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, count INTEGER NOT NULL, until_ms INTEGER NOT NULL)",
        "CREATE INDEX IF NOT EXISTS attempts_expiry ON attempts(until_ms)",
        `CREATE TABLE IF NOT EXISTS runs (
          id TEXT PRIMARY KEY, owner TEXT NOT NULL, deck TEXT NOT NULL,
          cursor INTEGER NOT NULL DEFAULT 0, answers TEXT NOT NULL DEFAULT '[]',
          expires_at INTEGER NOT NULL
        )`,
        "CREATE INDEX IF NOT EXISTS runs_owner ON runs(owner)",
        "CREATE INDEX IF NOT EXISTS runs_expiry ON runs(expires_at)",
        `CREATE TABLE IF NOT EXISTS parties (
          id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, creator TEXT NOT NULL REFERENCES accounts(id),
          request_id TEXT NOT NULL, deck TEXT NOT NULL, expires_at INTEGER NOT NULL, UNIQUE(creator, request_id)
        )`,
        "CREATE INDEX IF NOT EXISTS parties_expiry ON parties(expires_at)",
        `CREATE TABLE IF NOT EXISTS party_members (
          party_id TEXT NOT NULL REFERENCES parties(id) ON DELETE CASCADE,
          account_id TEXT NOT NULL REFERENCES accounts(id),
          run_id TEXT NOT NULL UNIQUE REFERENCES runs(id) ON DELETE CASCADE,
          PRIMARY KEY(party_id, account_id)
        )`,
        "CREATE INDEX IF NOT EXISTS parties_of_account ON party_members(account_id)",
      ],
      "write",
    );
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

let connection: Promise<Client> | undefined;

export function database() {
  if (!connection) {
    connection = (async () => {
      if (process.env.ZOT_DATABASE_URL) {
        return connectDatabase(process.env.ZOT_DATABASE_URL, process.env.ZOT_DATABASE_AUTH_TOKEN);
      }
      if (process.env.VERCEL)
        throw new Error("Configure ZOT_DATABASE_URL for persistent storage on Vercel.");
      await mkdir(".data", { recursive: true });
      return connectDatabase("file:.data/zotguesser.sqlite");
    })().catch((error) => {
      connection = undefined;
      throw error;
    });
  }
  return connection;
}

export class InputError extends Error {}

/** Count attempts atomically across application instances. */
export async function takeAttempt(db: Client, key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const [, attempt] = await db.batch(
    [
      { sql: "DELETE FROM attempts WHERE until_ms <= ?", args: [now] },
      {
        sql: `INSERT INTO attempts(key, count, until_ms) VALUES (?, 1, ?)
            ON CONFLICT(key) DO UPDATE SET count = count + 1 WHERE count < ?`,
        args: [key, now + windowMs, limit],
      },
    ],
    "write",
  );
  if (!attempt.rowsAffected) throw new InputError("Too many attempts. Please try again later.");
}
