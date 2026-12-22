import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isV2Admin } from "@/lib/v2-auth";
import { isReportStatus, reportCategories, reportDate, reportStatuses } from "@/lib/village-report-fields";
import { listVillageReports } from "@/lib/village-reports";
import { saveVillageReportStatus } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Raportimet", robots: { index: false, follow: false } };

export default async function AdminReportsPage({ searchParams }: {
  searchParams: Promise<{ status?: string; page?: string; saved?: string; error?: string }>;
}) {
  if (!(await isV2Admin())) redirect("/admin-v2");
  const params = await searchParams;
  const status = params.status && isReportStatus(params.status) ? params.status : null;
  const pageNumber = Number(params.page);
  const page = Number.isSafeInteger(pageNumber) && pageNumber > 0 && pageNumber <= 500 ? pageNumber : 1;
  const reports = await listVillageReports(status, page).catch(() => null);
  const previous = `/admin-v2/raportime?status=${status ?? ""}&page=${page - 1}`;
  const next = `/admin-v2/raportime?status=${status ?? ""}&page=${page + 1}`;

  return <main className="admin-v2"><div className="shell">
    <div className="admin-v2-topbar">
      <div><span className="eyebrow">Admin · Rainca</span><h1>Raportimet e banorëve</h1></div>
      <div className="admin-v2-actions">
        <Link href="/admin-v2">← Admin V2</Link>
        <Link href="/admin-v2/komuniteti">Komuniteti</Link>
        <Link href="/raporto-problem">Formulari publik ↗</Link>
      </div>
    </div>
    {params.saved === "1" && <p className="admin-v2-success" role="status">Statusi u ruajt.</p>}
    {params.error && <p className="admin-v2-alert" role="alert">Statusi nuk u ruajt. Kontrollo të dhënat e fundit dhe provo përsëri.</p>}

    <section className="admin-content-section">
      <form className="admin-content-inline admin-content-form" method="get">
        <label><span>Filtro sipas statusit</span><select name="status" defaultValue={status ?? ""}>
          <option value="">Të gjitha</option>
          {Object.entries(reportStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
        </select></label>
        <button type="submit">Filtro</button>
      </form>

      <div className="admin-content-list">
        {!reports ? <p className="admin-v2-alert">Raportimet nuk u ngarkuan.</p>
          : reports.length === 0 ? <p className="admin-v2-empty">Asnjë raportim për këtë filtër.</p>
          : reports.slice(0, 20).map(report => <details className="admin-content-item" key={report.id}>
            <summary><div><strong>{report.title}</strong><span>{reportCategories[report.category]} · {report.location} · {reportDate.format(report.createdAt)}</span></div>
              <b>{reportStatuses[report.status]}</b>
            </summary>
            <div className="admin-content-edit">
              <p className="span-two" style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{report.description}</p>
              {report.email && <p className="span-two">Kontakti privat: <a href={`mailto:${report.email}`}>{report.email}</a></p>}
              {report.hasPhoto && <p className="span-two"><a href={`/api/raportime/foto/${report.id}`} target="_blank" rel="noopener noreferrer">Hap fotografinë private ↗</a></p>}
              <form className="admin-content-form span-two" action={saveVillageReportStatus}>
                <input type="hidden" name="id" value={report.id} />
                <input type="hidden" name="revision" value={report.revision} />
                <label><span>Statusi</span><select name="status" defaultValue={report.status}>
                  {Object.entries(reportStatuses).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select></label>
                <button type="submit">Ruaj statusin</button>
              </form>
            </div>
          </details>)}
      </div>
      {(page > 1 || (reports?.length ?? 0) > 20) && <nav className="admin-v2-actions" aria-label="Faqet e raportimeve">
        {page > 1 && <Link href={previous}>← Më të rejat</Link>}
        {(reports?.length ?? 0) > 20 && page < 500 && <Link href={next}>Më të vjetrat →</Link>}
      </nav>}
    </section>
  </div></main>;
}
