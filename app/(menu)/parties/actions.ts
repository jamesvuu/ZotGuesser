"use server";

import { redirect } from "next/navigation";
import { currentAccount } from "../../../lib/server/identity";
import { database, InputError } from "../../../lib/server/database";
import { createParty, joinParty } from "../../../lib/server/parties";

export async function enterParty(_previous: string, form: FormData): Promise<string> {
  const account = await currentAccount();
  const code = String(form.get("code") ?? "").trim();
  if (!account) {
    const next = /^\d{6}$/.test(code) ? "/parties?code=" + code : "/parties";
    redirect("/account?next=" + encodeURIComponent(next));
  }
  let id: string;
  try {
    const db = await database();
    id =
      form.get("intent") === "create"
        ? await createParty(db, account.id, String(form.get("request") ?? ""))
        : await joinParty(db, account.id, code);
  } catch (error) {
    return error instanceof InputError
      ? error.message
      : "Parties are unavailable right now. Please try again.";
  }
  redirect("/parties/" + id);
}
