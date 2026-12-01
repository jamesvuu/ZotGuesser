import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, Flag } from "lucide-react";
import { currentAccount } from "../../../../lib/server/identity";
import { database } from "../../../../lib/server/database";
import { partyCapacity, readParty } from "../../../../lib/server/parties";
import { InviteControls, RefreshStandings } from "./controls";
import "../parties.css";

export const metadata: Metadata = { title: "Party standings" };

export default async function PartyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const account = await currentAccount();
  if (!account) redirect("/account?next=%2Fparties");
  const party = await readParty(await database(), id, account.id);
  if (!party) notFound();
  const me = party.members.find((m) => m.isYou)!;
  const expiry = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(party.expiresAt);
  return (
    <>
      <h1>Private party</h1>
      <p className="menu-intro">
        Share the code with your friends. You each get one attempt at the same five rounds.
      </p>
      <section className="menu-panel invite-panel">
        <h2>Party code</h2>
        <strong className="party-code">{party.code}</strong>
        <InviteControls code={party.code} />
        <p className="menu-note">
          Code and game expire{" "}
          <time dateTime={new Date(party.expiresAt).toISOString()}>{expiry}</time>.
        </p>
      </section>
      <div className="party-play">
        <Link href={"/play/" + party.runId} className="action action-primary">
          <Flag size={17} />
          {me.score !== null
            ? "View my results"
            : me.played
              ? "Resume my game"
              : "Play my five rounds"}
          <ArrowRight size={17} />
        </Link>
        <Link className="quiet-link" href="/parties">
          My parties
        </Link>
      </div>
      <section className="menu-panel">
        <div className="standings-heading">
          <h2>Standings</h2>
          <span>
            {party.members.length} / {partyCapacity} players
          </span>
          <RefreshStandings />
        </div>
        <table className="standings">
          <thead>
            <tr>
              <th>Player</th>
              <th>Rounds</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {party.members.map((m) => (
              <tr key={m.username}>
                <th scope="row">
                  {m.username}
                  {m.isYou && <small>you</small>}
                  {m.isHost && <small>host</small>}
                </th>
                <td>
                  {m.played} / {party.rounds}
                </td>
                <td>{m.score === null ? "In progress" : m.score.toLocaleString("en-US")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
