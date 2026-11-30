import type { Metadata } from "next";
import Warmup from "./warmup";
import "./practice.css";

export const metadata: Metadata = { title: "Campus warm-up" };

export default function PracticePage() {
  return <Warmup />;
}
