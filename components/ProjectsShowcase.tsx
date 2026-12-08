"use client";

import { useState } from "react";
import Link from "next/link";

export type PublicProjectSummary = {
  id: string;
  title: string;
  summary: string;
  category: string;
  status: string;
  year: number;
  imageUrl: string | null;
};

const categoriesMax = 6;

export default function ProjectsShowcase({ projects }: { projects: PublicProjectSummary[] }) {
  const categories = ["Të gjitha", ...Array.from(new Set(projects.map((item) => item.category)))].slice(0, categoriesMax);
  const [selected, setSelected] = useState("Të gjitha");
  const visible = selected === "Të gjitha"
    ? projects.slice(0, 6)
    : projects.filter((item) => item.category === selected).slice(0, 6);

  return (
    <section id="aktivitetet" className="section rainca-projects" aria-labelledby="rainca-projects-heading">
      <div className="shell">
        <div className="rainca-projects-top">
          <div>
            <span className="eyebrow">PROJEKTET & AKTIVITETET</span>
            <h2 id="rainca-projects-heading">Punë konkrete.<br /><span>Ndikim në komunitet.</span></h2>
          </div>
          <Link className="rainca-projects-all" href="/projektet">Të gjitha projektet <span aria-hidden="true">↗</span></Link>
        </div>
        {categories.length > 2 && (
          <div className="rainca-project-filters" role="group" aria-label="Filtro projektet sipas kategorisë">
            {categories.map((category) => (
              <button type="button" key={category} aria-pressed={category === selected} className={selected === category ? "active" : ""} onClick={() => setSelected(category)}>
                {category}
              </button>
            ))}
          </div>
        )}
        {visible.length > 0 ? (
          <div className="rainca-project-grid" aria-live="polite">
            {visible.map((project, index) => (
              <article className="rainca-project-card" key={project.id}>
                {project.imageUrl ? (
                  <div className="rainca-project-photo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={project.imageUrl} alt={project.title} loading="lazy" />
                  </div>
                ) : (
                  <div className="rainca-project-art" aria-hidden="true">
                    <span className="rainca-project-art-ring" />
                    <span className="rainca-project-art-no">{String(index + 1).padStart(2, "0")}</span>
                    <span className="rainca-project-art-mark">R.</span>
                  </div>
                )}
                <div className="rainca-project-card-content">
                  <div className="rainca-project-card-head"><span>{project.category}</span><span>{project.year}</span></div>
                  <h3>{project.title}</h3>
                  <p>{project.summary}</p>
                  <div className="rainca-project-card-bottom">
                    <span className="rainca-project-status"><i aria-hidden="true" />{project.status}</span>
                    <Link href="/projektet" aria-label={"Shiko projektet: " + project.title}>↗</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rainca-project-empty">Projektet e publikuara do të shfaqen këtu sapo të shtohen nga administratori.</div>
        )}
        <Link className="rainca-projects-mobile-link" href="/projektet">Shiko të gjitha projektet ↗</Link>
      </div>
    </section>
  );
}
