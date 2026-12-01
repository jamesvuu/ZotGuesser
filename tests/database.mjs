import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { connectDatabase } from "../lib/server/database.ts";

export async function testDatabase(t) {
  const dir = await mkdtemp(join(tmpdir(), "zotguesser-test-"));
  const url = pathToFileURL(join(dir, "test.sqlite")).href;
  const db = await connectDatabase(url);
  t.after(async () => {
    db.close();
    await rm(dir, { recursive: true, force: true });
  });
  return { db, url };
}
