import Link from "next/link";
import { Navigation2 } from "lucide-react";

export default function Wordmark() {
  return (
    <Link className="wordmark" href="/" aria-label="ZotGuesser home">
      <span className="wordmark-symbol" aria-hidden="true">
        <Navigation2 size={20} strokeWidth={3} />
      </span>
      <span>
        ZOT<span className="wordmark-gold">GUESSER</span>
      </span>
    </Link>
  );
}
