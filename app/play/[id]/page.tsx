import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { runIdentity } from "../../../lib/server/identity";
import { database } from "../../../lib/server/database";
import { readRun } from "../../../lib/server/runs";
import GamePlayer from "./player";
import "../../practice/practice.css";
import "./results.css";

export const metadata: Metadata = { title: "Campus game" };

export default async function GamePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await runIdentity(id);
  if (!viewer) notFound();
  const game = await readRun(await database(), id, viewer.owner);
  if (!game) notFound();
  return <GamePlayer id={id} initial={game} partyHref={viewer.partyHref} />;
}
