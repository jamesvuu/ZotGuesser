"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Link as LinkIcon, RefreshCw } from "lucide-react";

export function InviteControls({ code }: { code: string }) {
  const [feedback, setFeedback] = useState("");
  async function copy(link: boolean) {
    const value = link ? new URL("/parties?code=" + code, window.location.origin).href : code;
    try {
      await navigator.clipboard.writeText(value);
      setFeedback(link ? "Invite link copied." : "Party code copied.");
    } catch {
      setFeedback(link ? value : "Select the six-digit code to copy it.");
    }
  }
  return (
    <div className="invite-controls">
      <button type="button" onClick={() => copy(false)}>
        <Copy size={15} />
        Copy code
      </button>
      <button type="button" onClick={() => copy(true)}>
        <LinkIcon size={15} />
        Copy invite link
      </button>
      <span role="status">{feedback}</span>
    </div>
  );
}

export function RefreshStandings() {
  const router = useRouter();
  const [pending, start] = useTransition();
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const interval = window.setInterval(refresh, 20_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router]);
  return (
    <button
      type="button"
      className="refresh-standings"
      disabled={pending}
      onClick={() => start(() => router.refresh())}
    >
      <RefreshCw size={14} />
      {pending ? "Refreshing…" : "Refresh"}
    </button>
  );
}
