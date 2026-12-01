"use server";

import { redirect } from "next/navigation";
import type { Point } from "../practice/geography";
import { database, InputError } from "../../lib/server/database";
import { guestKey, runIdentity } from "../../lib/server/identity";
import { startSolo, updateRun } from "../../lib/server/runs";

export async function playClassic() {
  const owner = await guestKey(true);
  const id = await startSolo(await database(), owner);
  redirect("/play/" + id);
}

export async function playTurn(id: string, round: number, pin?: Point) {
  const viewer = await runIdentity(id);
  if (!viewer) throw new InputError("This game is unavailable.");
  return updateRun(
    await database(),
    id,
    viewer.owner,
    round,
    pin === undefined ? { kind: "next" } : { kind: "guess", pin },
  );
}
