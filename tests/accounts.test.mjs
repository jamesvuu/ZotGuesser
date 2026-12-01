import assert from "node:assert/strict";
import test from "node:test";
import { testDatabase } from "./database.mjs";
import { connectDatabase } from "../lib/server/database.ts";
import { register, signIn, findAccount, revokeSession } from "../lib/server/accounts.ts";

test("accounts survive a new connection and logout revokes only the selected session", async (t) => {
  const { db, url } = await testDatabase(t);
  const password = "a long campus test phrase";
  const first = await register(db, "Anteater", password);
  const secondDb = await connectDatabase(url);
  t.after(() => secondDb.close());
  const second = await signIn(secondDb, "anteater", password);
  assert.notEqual(first, second);
  assert.deepEqual(await findAccount(db, first), await findAccount(db, second));
  await assert.rejects(register(db, "ANTEATER", password), /taken/);
  await assert.rejects(signIn(db, "Anteater", "wrong"), /incorrect/);
  await revokeSession(secondDb, first);
  assert.equal(await findAccount(db, first), null);
  assert.equal((await findAccount(db, second)).username, "Anteater");
  const saved = (await db.execute("SELECT password_hash FROM accounts")).rows[0];
  assert.notEqual(saved.password_hash, password);
  assert.notEqual((await db.execute("SELECT token_hash FROM sessions")).rows[0].token_hash, second);
});
