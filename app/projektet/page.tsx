import Link from "next/link";
import ProjectArchive from "@/components/ProjectArchive";
import { publicArchiveProjects } from "@/lib/public-project-archive";
import { getV2Projects } from "@/lib/v2-content";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await getV2Projects();

  return (
    <>
      <header className="site-header">
        <div className="shell nav-wrap">
          <Link className="brand" href="/"><img className="brand-symbol" src="/rainca-trees.svg" alt="" width={56} height={40} /><span><strong>Shoqata Rainca</strong><small>Që nga viti 2010</small></span></Link>
          <nav><Link href="/">Ballina</Link><Link href="/eventet">Eventet</Link><Link href="/projektet">Projektet</Link><Link href="/antaret">Anëtarët</Link></nav>
        </div>
      </header>
      <main>
        <section className="listing-hero"><div className="shell"><span className="eyebrow light">PUNA E SHOQATËS</span><h1>Projektet</h1><p>Aktivitete dhe mbështetje konkrete për Raincën dhe komunitetin.</p></div></section>
        <ProjectArchive projects={publicArchiveProjects(projects)} />
      </main>
    </>
  );
}
