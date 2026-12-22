import type { Metadata } from "next";
import GalleryExperience, { type GalleryExperienceItem } from "@/components/GalleryExperience";
import GalleryPhotoComparison from "@/components/GalleryPhotoComparison";
import PageHero from "@/components/PageHero";
import { getPublicGalleryComparisons } from "@/lib/gallery-comparisons";
import { getV2Gallery } from "@/lib/v2-gallery";
import { publicArchiveProjects } from "@/lib/public-project-archive";
import { getV2Projects } from "@/lib/v2-content";
import "./comparisons.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Galeria", description: "Fotografi origjinale dhe të verifikuara nga projektet e Shoqatës Rainca." };

export default async function GalleryPage() {
  const [gallery, projects, comparisons] = await Promise.all([
    getV2Gallery(), getV2Projects(), getPublicGalleryComparisons()
  ]);
  const projectItems: GalleryExperienceItem[] = publicArchiveProjects(projects).flatMap((project) => project.photos.map((photo, index) => ({ id: `${project.id}-${index}`, title: photo.alt || project.title, caption: project.summary, project: project.title, year: project.year, src: photo.src, dateLabel: project.dateLabel || null })));
  const uploaded: GalleryExperienceItem[] = gallery.filter((item) => item.mediaType === "image").map((item) => ({ id: item.id, title: item.title, caption: item.caption, project: projects.find(project => project.id === item.projectId)?.title || item.eventLabel || "Shoqata Rainca", year: item.year, src: item.mediaUrl, dateLabel: item.takenDate ? new Intl.DateTimeFormat("sq-AL",{dateStyle:"long",timeZone:"Europe/Zurich"}).format(new Date(`${item.takenDate}T12:00:00Z`)) : null }));
  const items = [...uploaded, ...projectItems].filter((item, index, all) => all.findIndex((candidate) => candidate.src === item.src) === index);
  const videos = gallery.filter((item) => item.mediaType === "video");
  return <main><PageHero eyebrow="ARKIVI VIZUAL" title="Rainca në fotografi." description="Fotografi origjinale nga projektet dhe aktivitetet e dokumentuara. Materialet filtrohen sipas vitit dhe projektit."/>
    <section className="premium-gallery-section"><div className="premium-shell" data-reveal>
      {comparisons.length > 0 && <section id="para-pas" className="gallery-comparisons" aria-labelledby="gallery-comparisons-title">
        <div className="premium-list-heading"><h2 id="gallery-comparisons-title">Para dhe pas</h2></div>
        <div className="gallery-comparison-grid">{comparisons.map(pair => <GalleryPhotoComparison key={pair.id} pair={pair} />)}</div>
      </section>}
      <GalleryExperience items={items}/>
      {videos.length > 0 && <section className="premium-gallery-videos"><h2>Video nga aktivitetet</h2><div className="premium-document-list">
        {videos.map((video) => <a key={video.id} href={video.mediaUrl} target="_blank" rel="noopener noreferrer">
          <span>{video.year}{video.eventLabel ? ` · ${video.eventLabel}` : ""}</span><strong>{video.title}</strong>{video.caption && <p>{video.caption}</p>}<b aria-hidden="true">▶</b>
        </a>)}
      </div></section>}
    </div></section>
  </main>;
}
