import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Wordmark from "../components/wordmark";
import "./menu.css";

export default function MenuLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="masthead">
        <div className="wrap menu-header">
          <Wordmark />
          <Link href="/" className="quiet-link">
            <ArrowLeft size={15} />
            Back to lobby
          </Link>
        </div>
      </header>
      <main className="menu-main">
        <div className="menu-content">{children}</div>
      </main>
    </>
  );
}
