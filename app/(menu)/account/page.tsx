import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAccount } from "../../../lib/server/identity";
import AccountForm from "./form";
import { logout } from "./actions";
import { accountDestination } from "./destination";

export const metadata: Metadata = { title: "Player account" };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; next?: string }>;
}) {
  const { mode, next } = await searchParams;
  const account = await currentAccount();
  const destination = accountDestination(next);
  if (account && destination !== "/account") redirect(destination);
  if (account)
    return (
      <>
        <h1>Your account</h1>
        <p className="menu-intro">
          Signed in as <strong>{account.username}</strong>.
        </p>
        <Link className="action action-primary" href="/parties">
          Private parties
        </Link>
        <form action={logout}>
          <button className="text-button">Sign out</button>
        </form>
      </>
    );
  const signup = mode === "signup";
  const changeMode = new URLSearchParams({ mode: signup ? "signin" : "signup", next: destination });
  return (
    <>
      <h1>{signup ? "Create an account" : "Sign in"}</h1>
      <p className="menu-intro">Use your ZotGuesser username to play with friends.</p>
      <div className="menu-panel account-panel">
        <AccountForm key={mode} signup={signup} next={destination} />
        <p className="menu-note">
          {signup ? "Already have an account?" : "New to ZotGuesser?"}{" "}
          <Link href={"/account?" + changeMode}>{signup ? "Sign in" : "Create an account"}</Link>
        </p>
      </div>
    </>
  );
}
