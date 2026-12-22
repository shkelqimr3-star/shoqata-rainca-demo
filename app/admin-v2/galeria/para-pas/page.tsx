import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { eligibleComparisonImage } from "@/lib/gallery-comparison-validation";
import { getAdminGalleryComparisons } from "@/lib/gallery-comparisons";
import { isV2Admin } from "@/lib/v2-auth";
import { getV2Gallery } from "@/lib/v2-gallery";
import { getV2Projects } from "@/lib/v2-content";
import { createComparison, publishComparison, unpublishComparison } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Para dhe pas", robots: { index: false, follow: false } };

const messages: Record<string, string> = {
  title: "Shkruaj një titull prej jo më shumë se 150 shkronjash.",
  photos: "Zgjidh dy foto të publikuara nga galeria.",
  distinct: "Fotografia para dhe fotografia pas duhet të jenë të ndryshme.",
  project: "Të dyja fotot duhet të lidhen me të njëjtin projekt.",
  dates: "Kontrollo rendin. Data e fotos para nuk mund të jetë pas datës së fotos pas.",
  verify: "Konfirmo se të dyja fotot janë origjinale dhe e tregojnë të njëjtin projekt para dhe pas punimeve.",
  changed: "Çifti ose fotografitë kanë ndryshuar. Kontrollo fotografitë dhe krijo një çift të ri nëse është e nevojshme.",
  database: "Ruajtja nuk u krye. Provo përsëri."
};

export default async function AdminGalleryComparisons({ searchParams }: {
  searchParams: Promise<{ error?: string; draft?: string; published?: string; hidden?: string }>;
}) {
  if (!(await isV2Admin())) redirect("/admin-v2");
  const [params, gallery, projects, pairs] = await Promise.all([
    searchParams, getV2Gallery(), getV2Projects(), getAdminGalleryComparisons()
  ]);
  const eligible = gallery.filter(eligibleComparisonImage);
  const groups = projects.map(project => ({
    ...project, images: eligible.filter(image => image.projectId === project.id)
  })).filter(group => new Set(group.images.map(image => image.mediaUrl)).size >= 2);

  function photoOptions() {
    return <>
      <option value="" disabled>Zgjidh fotografinë…</option>
      {groups.map(project => <optgroup key={project.id} label={project.title}>
        {project.images.map(image => <option key={image.id} value={image.id}>
          {image.title}{image.takenDate ? ` · ${image.takenDate}` : ""}
        </option>)}
      </optgroup>)}
    </>;
  }

  return <main className="admin-v2"><div className="shell">
    <div className="admin-v2-topbar">
      <div><span className="eyebrow">Admin · Galeria</span><h1>Para dhe pas</h1></div>
      <div className="admin-v2-actions"><Link href="/admin-v2/galeria">← Galeria</Link><Link href="/galeria">Galeria publike ↗</Link></div>
    </div>
    {params.error && <p className="admin-v2-alert" role="alert">{messages[params.error] || messages.database}</p>}
    {params.draft === "1" && <p className="admin-v2-success" role="status">Çifti u ruajt si skicë. Për ta shfaqur, verifikoje dhe publikoje.</p>}
    {params.published === "1" && <p className="admin-v2-success" role="status">Krahasimi u publikua në galeri.</p>}
    {params.hidden === "1" && <p className="admin-v2-success" role="status">Krahasimi u hoq nga galeria publike.</p>}

    <section className="admin-content-section admin-content-grid">
      <form className="admin-v2-card admin-content-form" action={createComparison}>
        <h2>Çift i ri fotografish</h2>
        <p>Ngarko fotot origjinale te Galeria dhe lidhi me të njëjtin projekt. Vetëm fotografitë e miratuara për galerinë publike mund të zgjidhen këtu.</p>
        {groups.length === 0 && <p className="admin-v2-empty">Asnjë projekt nuk ka dy fotografi të përshtatshme në galeri.</p>}
        <label><span>Titulli</span><input name="title" maxLength={150} required /></label>
        <label><span>Para punimeve</span><select name="beforeId" defaultValue="" required>{photoOptions()}</select></label>
        <label><span>Pas punimeve</span><select name="afterId" defaultValue="" required>{photoOptions()}</select></label>
        <button type="submit" disabled={groups.length === 0}>Ruaj si skicë</button>
      </form>

      <div className="admin-content-list">
        <h2>Krahasimet e ruajtura</h2>
        {pairs.length === 0 && <p className="admin-v2-empty">Ende pa krahasime.</p>}
        {pairs.map(pair => <article key={pair.id} className="admin-v2-card admin-content-form">
          <strong>{pair.title}</strong>
          <p>{pair.project ?? "Projekt i padisponueshëm"} · {pair.published && pair.current ? "Publik" : "I fshehur"}</p>
          {pair.current && <div className="admin-content-inline">
            <a href={pair.beforeUrl} target="_blank" rel="noopener noreferrer">Shiko fotografinë para ↗</a>
            <a href={pair.afterUrl} target="_blank" rel="noopener noreferrer">Shiko fotografinë pas ↗</a>
          </div>}
          {!pair.current && <p>Burimi ka ndryshuar. Për ta shfaqur përsëri, krijo një çift me fotot e verifikuara.</p>}
          {pair.published ? <form action={unpublishComparison}>
            <input type="hidden" name="id" value={pair.id} />
            <button type="submit">Çpubliko krahasimin</button>
          </form> : pair.current && <form className="admin-content-form" action={publishComparison}>
            <input type="hidden" name="id" value={pair.id} />
            <label className="admin-check"><input name="verified" type="checkbox" required />
              Konfirmoj se janë fotot origjinale të të njëjtit projekt para dhe pas punimeve, të miratuara për publikim.
            </label>
            <button type="submit">Publiko krahasimin</button>
          </form>}
        </article>)}
      </div>
    </section>
  </div></main>;
}
