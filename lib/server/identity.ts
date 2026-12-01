import { cookies } from "next/headers";
import { findAccount, newToken, sessionSeconds, tokenHash } from "./accounts";
import { database } from "./database";
import { accountKey, partyOfRun } from "./parties";

export const sessionCookie = "zg_session";
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: sessionSeconds,
};

export async function currentAccount() {
  const token = (await cookies()).get(sessionCookie)?.value;
  return token ? findAccount(await database(), token) : null;
}

export async function guestKey(create = false) {
  const jar = await cookies();
  let token = jar.get("zg_guest")?.value;
  if (!token && create) {
    token = newToken();
    jar.set("zg_guest", token, cookieOptions);
  }
  return token ? "g:" + tokenHash(token) : null;
}

export async function runIdentity(id: string) {
  if (!id.startsWith("p-")) {
    const owner = await guestKey();
    return owner ? { owner, partyHref: undefined } : null;
  }
  const account = await currentAccount();
  if (!account) return null;
  const party = await partyOfRun(await database(), id, account.id);
  return party ? { owner: accountKey(account.id), partyHref: "/parties/" + party } : null;
}
