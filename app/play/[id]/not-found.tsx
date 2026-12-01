import Link from "next/link";
export default function MissingGame() {
  return (
    <main className="wrap" style={{ paddingBlock: 48 }}>
      <h1>Game unavailable</h1>
      <p className="hero-description">This game has expired or belongs to another player.</p>
      <Link href="/" className="action action-primary">
        Back to lobby
      </Link>
    </main>
  );
}
