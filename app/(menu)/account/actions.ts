"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { register, revokeSession, signIn } from "../../../lib/server/accounts";
import { database, InputError } from "../../../lib/server/database";
import { cookieOptions, sessionCookie } from "../../../lib/server/identity";
import { accountDestination } from "./destination";

export async function authenticate(_previous: string, form: FormData): Promise<string> {
  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "");
  try {
    const db = await database();
    const method = form.get("mode") === "signup" ? register : signIn;
    const token = await method(db, username, password);
    (await cookies()).set(sessionCookie, token, cookieOptions);
  } catch (error) {
    return error instanceof InputError
      ? error.message
      : "Accounts are unavailable right now. Try again shortly.";
  }
  redirect(accountDestination(form.get("next")));
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) await revokeSession(await database(), token);
  jar.delete(sessionCookie);
  redirect("/");
}
