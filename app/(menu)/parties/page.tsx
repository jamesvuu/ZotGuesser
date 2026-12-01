import { randomUUID } from "node:crypto";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { currentAccount } from "../../../lib/server/identity";
import { database } from "../../../lib/server/database";
import { myParties, partyCapacity } from "../../../lib/server/parties";
import PartyForms from "./forms";
import "./parties.css";

export const metadata: Metadata = { title: "Private parties" };

export default async function PartiesPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code: query } = await searchParams;
  const code = typeof query === "string" && /^\d{6}$/.test(query) ? query : "";
  const account = await currentAccount();
  if (!account)
    redirect("/account?next=" + encodeURIComponent(code ? "/parties?code=" + code : "/parties"));
  const parties = await myParties(await database(), account.id);
  return (
    <>
      <h1>Private parties</h1>
      <p className="menu-intro">
        Play the same five campus landmarks as your friends, in the same order. Everyone guesses at
        their own pace.
      </p>
      <PartyForms requestId={randomUUID()} code={code} capacity={partyCapacity} />
      {parties.length > 0 && (
        <section className="party-list">
          <h2>Your parties</h2>
          <ul>
            {parties.map((p) => (
              <li key={p.id}>
                <Link href={"/parties/" + p.id}>
                  <span>{p.host}’s party</span>
                  <b>{p.code}</b>
                  <ArrowRight size={16} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
