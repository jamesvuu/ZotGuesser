import Link from "next/link";
export default function MissingParty() {
  return (
    <>
      <h1>Party unavailable</h1>
      <p className="menu-intro">Check the code with your host or open a party you’ve joined.</p>
      <Link href="/parties" className="action action-primary">
        My parties
      </Link>
    </>
  );
}
