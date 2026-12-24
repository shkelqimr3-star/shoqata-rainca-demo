import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isV2Admin } from "@/lib/v2-auth";
import { getV2Members } from "@/lib/v2-members";
import { normalizedMemberName } from "@/lib/v2-roster-write";
import { logoutV2 } from "../actions";
import { reviewApplication } from "./actions";

export const dynamic = "force-dynamic";

const statusLabels = { NEW: "E re", REVIEWING: "Në shqyrtim", APPROVED: "Miratuar", DECLINED: "Refuzuar" };
const errors: Record<string, string> = {
  duplicate: "Ekziston një anëtar me këtë emër ose email. Kontrollo listën dhe arkivin para se të vazhdosh.",
  legacy: "Ky emër figuron në regjistrin e vjetër. Verifiko dhe pajto regjistrimin përpara miratimit.",
  member: "Zgjidh një anëtar aktiv.",
  name: "Shkruaj emrin dhe mbiemrin.",
  database: "Ruajtja nuk është në dispozicion për momentin.",
  missing: "Kërkesa nuk u gjet."
};
const perPage = 20;

export default async function ApplicationsPage({ searchParams }: {
  searchParams: Promise<{ id?: string; page?: string; saved?: string; error?: string }>;
}) {
  if (!(await isV2Admin())) redirect("/admin-v2");

  const { id, page, saved, error } = await searchParams;
  const pageNumber = Math.min(1000, Math.max(1, Number.parseInt(page || "1", 10) || 1));
  const [results, selected] = await Promise.all([
    prisma.membershipApplication.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { id: true, fullName: true, status: true, createdAt: true },
      skip: (pageNumber - 1) * perPage, take: perPage + 1
    }).catch(() => null),
    typeof id === "string" && id.length <= 128 ? prisma.membershipApplication.findUnique({ where: { id } }).catch(() => null) : null
  ]);
  const roster = selected ? await getV2Members() : null;
  const members = roster?.members.filter(member => !member.archived) || [];
  const matches = members.filter(member =>
    normalizedMemberName(`${member.firstName} ${member.lastName}`) === normalizedMemberName(selected?.fullName || ""));
  const linked = selected?.memberSourceIndex && roster?.members.find(member => String(member.sourceIndex) === selected.memberSourceIndex);
  return (
    <main className="admin-v2"><div className="shell">
      <div className="admin-v2-topbar">
        <div><span className="eyebrow">ADMIN · SHOQATA RAINCA</span><h1>Kërkesat për anëtarësim</h1></div>
        <div className="admin-v2-actions">
          <Link href="/admin-v2">Pagesat</Link><Link href="/admin-v2/antaret">Anëtarët</Link>
          <form action={logoutV2}><button type="submit">Dil</button></form>
        </div>
      </div>
      {saved === "1" && <div className="admin-v2-success" role="status">Kërkesa u përditësua.</div>}
      {error && <div className="admin-v2-alert" role="alert">{errors[error] || errors.database}</div>}
      <div className="admin-v2-grid">
        <section className="admin-v2-card">
          <h2>Kërkesat e pranuara</h2>
          {results?.slice(0, perPage).map(item => (
            <p key={item.id}><Link href={`?id=${encodeURIComponent(item.id)}&page=${pageNumber}`} aria-current={id === item.id ? "page" : undefined}>
              {item.fullName} · {statusLabels[item.status]} · {new Intl.DateTimeFormat("sq").format(item.createdAt)}
            </Link></p>
          ))}
          {!results && <p>Kërkesat nuk janë në dispozicion për momentin.</p>}
          {results?.length === 0 && <p>Nuk ka kërkesa në këtë faqe.</p>}
          <nav className="admin-v2-actions" aria-label="Faqet e kërkesave">
            {pageNumber > 1 && <Link href={`?page=${pageNumber - 1}`}>Mbrapa</Link>}
            {results && results.length > perPage && <Link href={`?page=${pageNumber + 1}`}>Faqja tjetër</Link>}
          </nav>
        </section>
        {selected && <section className="admin-v2-card">
          <h2>{selected.fullName}</h2>
          <p>{statusLabels[selected.status]} · {selected.email}</p>
          {[selected.phone, [selected.city, selected.country].filter(Boolean).join(", "), selected.message]
            .filter(Boolean).map((text, index) => <p key={index}>{text}</p>)}
          {selected.memberSourceIndex ? <p>{linked ? `Lidhur me nr. ${linked.sourceNo} · ${linked.firstName} ${linked.lastName}` : "Anëtari është lidhur."}</p> : <>
            <form action={reviewApplication} className="admin-v2-actions">
              <input type="hidden" name="id" value={selected.id} />
              <button name="intent" value="review">Në shqyrtim</button>
              <button name="intent" value="decline">Refuzo</button>
            </form>
            {roster?.databaseMode && <>
              <form action={reviewApplication} className="admin-v2-form">
                <input type="hidden" name="id" value={selected.id} />
                <label><span>Lidhe me anëtar ekzistues</span>
                  <select name="sourceIndex" required defaultValue={matches.length === 1 ? matches[0].sourceIndex : ""}>
                    <option value="" disabled>Zgjidh anëtarin…</option>
                    {members.map(member => <option key={member.sourceIndex} value={member.sourceIndex}>
                      {member.sourceNo}. {member.firstName} {member.lastName}
                    </option>)}
                  </select>
                </label>
                <button name="intent" value="link">Mirato dhe lidh</button>
              </form>
              <form action={reviewApplication} className="admin-v2-form">
                <input type="hidden" name="id" value={selected.id} />
                <div className="admin-v2-inline">
                  <label><span>Emri i verifikuar</span><input name="firstName" required maxLength={120} /></label>
                  <label><span>Mbiemri i verifikuar</span><input name="lastName" required maxLength={120} /></label>
                </div>
                <button name="intent" value="create" disabled={matches.length > 0}>Mirato dhe krijo anëtar privat</button>
              </form>
            </>}
          </>}
        </section>}
      </div>
    </div></main>
  );
}
