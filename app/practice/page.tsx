import type { Metadata } from "next";
import Warmup from "./warmup";
import { getLandmark, warmupId } from "../../lib/game/catalog";
import "./practice.css";

export const metadata: Metadata = { title: "Campus warm-up" };

export default function PracticePage() {
  return <Warmup photos={getLandmark(warmupId).photos} />;
}
