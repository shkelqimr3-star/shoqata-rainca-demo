import Link from "next/link";

export default function NotFound() {
  return <main className="proposal-page"><div className="premium-shell">
    <div className="premium-empty-state">
      <h1>Faqja nuk u gjet</h1>
      <p>Kjo adresë nuk është më e disponueshme.</p>
      <Link href="/">Kthehu në ballinë ↗</Link>
    </div>
  </div></main>;
}
