import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from "node:crypto";
import type { Client } from "@libsql/client";
import { InputError, takeAttempt } from "./database.ts";

export const sessionSeconds = 30 * 24 * 60 * 60;
export type Account = { id: string; username: string };
export const tokenHash = (token: string) => createHash("sha256").update(token).digest("hex");
export const newToken = () => randomBytes(32).toString("base64url");

function passwordKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 32, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, key) =>
      error ? reject(error) : resolve(key),
    );
  });
}

function sessionInsert(accountId: string, token: string) {
  return {
    sql: "INSERT INTO sessions SELECT ?, id, ? FROM accounts WHERE id = ?",
    args: [tokenHash(token), Date.now() + sessionSeconds * 1000, accountId],
  };
}

export async function register(db: Client, name: string, password: string) {
  const username = name.trim();
  if (!/^[a-zA-Z0-9_]{3,24}$/.test(username)) {
    throw new InputError("Use 3–24 letters, numbers or underscores for your username.");
  }
  if (password.length < 12 || password.length > 128) {
    throw new InputError("Use a password between 12 and 128 characters.");
  }
  await takeAttempt(db, "register:" + username.toLowerCase(), 5, 15 * 60_000);
  const salt = randomBytes(16).toString("hex");
  const key = await passwordKey(password, salt);
  const accountId = randomUUID();
  const token = newToken();
  const [created] = await db.batch(
    [
      {
        sql: "INSERT INTO accounts VALUES (?, ?, ?) ON CONFLICT(username) DO NOTHING",
        args: [accountId, username, salt + "." + key.toString("hex")],
      },
      sessionInsert(accountId, token),
      { sql: "DELETE FROM sessions WHERE expires_at <= ?", args: [Date.now()] },
    ],
    "write",
  );
  if (!created.rowsAffected) throw new InputError("That username is already taken.");
  return token;
}

export async function signIn(db: Client, name: string, password: string) {
  const username = name.trim().toLowerCase();
  const invalid = () => new InputError("Username or password is incorrect.");
  if (!/^[a-z0-9_]{3,24}$/.test(username) || password.length > 128) throw invalid();
  const key = "signin:" + username;
  await takeAttempt(db, key, 12, 15 * 60_000);
  const {
    rows: [account],
  } = await db.execute({
    sql: "SELECT id, password_hash FROM accounts WHERE username = ?",
    args: [username],
  });
  const [salt, hash] = account
    ? String(account.password_hash).split(".")
    : ["0".repeat(32), "0".repeat(64)];
  const supplied = await passwordKey(password, salt);
  if (!timingSafeEqual(supplied, Buffer.from(hash, "hex")) || !account) throw invalid();
  const token = newToken();
  await db.batch(
    [
      sessionInsert(String(account.id), token),
      { sql: "DELETE FROM attempts WHERE key = ?", args: [key] },
      { sql: "DELETE FROM sessions WHERE expires_at <= ?", args: [Date.now()] },
    ],
    "write",
  );
  return token;
}

export async function findAccount(db: Client, token: string): Promise<Account | null> {
  const {
    rows: [row],
  } = await db.execute({
    sql: `SELECT a.id, a.username FROM sessions s JOIN accounts a ON a.id = s.account_id
          WHERE s.token_hash = ? AND s.expires_at > ?`,
    args: [tokenHash(token), Date.now()],
  });
  return row ? { id: String(row.id), username: String(row.username) } : null;
}

export async function revokeSession(db: Client, token: string) {
  await db.execute({ sql: "DELETE FROM sessions WHERE token_hash = ?", args: [tokenHash(token)] });
}
