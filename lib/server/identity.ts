import { cookies } from "next/headers";
import { findAccount, sessionSeconds } from "./accounts";
import { database } from "./database";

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
