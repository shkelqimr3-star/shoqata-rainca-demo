"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";

export type GalleryExperienceItem = { id: string; title: string; caption: string | null; project: string; year: number; src: string; dateLabel: string | null };

export default function GalleryExperience({ items }: { items: GalleryExperienceItem[] }) {
  const [year, setYear] = useState<number | null>(null);
  const [project, setProject] = useState("Të gjitha");
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef(0);
  const years = useMemo(() => Array.from(new Set(items.map((item) => item.year))).sort((a,b) => b-a), [items]);
  const projects = useMemo(() => ["Të gjitha", ...Array.from(new Set(items.map((item) => item.project))).sort()], [items]);
  const filtered = items.filter((item) => (year === null || item.year === year) && (project === "Të gjitha" || item.project === project));
  const current = active === null ? null : filtered[active];
  function open(index: number) { setActive(index); window.setTimeout(() => dialog.current?.showModal(), 0); }
  function close() { dialog.current?.close(); setActive(null); }
  function move(delta: number) { setActive((index) => index === null ? 0 : (index + delta + filtered.length) % filtered.length); }
  return <>
    <div className="gallery-experience-tools">
      <div className="gallery-filter-row" role="group" aria-label="Filtro sipas vitit">{[null, ...years].map((value) => <button key={value || "all"} type="button" className={year === value ? "active" : ""} onClick={() => setYear(value)}>{value || "Të gjitha vitet"}</button>)}</div>
      <label><span>Projekti / aktiviteti</span><select value={project} onChange={(event) => setProject(event.target.value)}>{projects.map((name) => <option key={name}>{name}</option>)}</select></label>
    </div>
    <p className="gallery-result-count" aria-live="polite">{filtered.length} fotografi origjinale</p>
    {filtered.length ? <div className="premium-masonry-gallery">{filtered.map((item, index) => <button type="button" key={item.id} onClick={() => open(index)} aria-label={`Hap fotografinë: ${item.title}`}>
      {item.src.startsWith("/projektet/") ? <Image src={item.src} alt={item.title} width={640} height={480} sizes="(max-width: 700px) 48vw, 33vw" /> : <img src={item.src} alt={item.title} loading="lazy"/>}
      <span><small>{item.project} · {item.year}</small><strong>{item.title}</strong>{item.dateLabel && <em>{item.dateLabel}</em>}</span>
    </button>)}</div> : <div className="premium-empty-state"><span>◇</span><h3>Nuk ka fotografi për këtë përzgjedhje.</h3><button type="button" onClick={() => {setYear(null); setProject("Të gjitha");}}>Hiq filtrat</button></div>}
    <dialog ref={dialog} className="gallery-lightbox" aria-label="Fotografia e zgjedhur" onClose={() => setActive(null)} onClick={(event) => {if (event.target === event.currentTarget) close();}} onKeyDown={(event) => {if (event.key === "ArrowLeft") move(-1); if (event.key === "ArrowRight") move(1);}} onTouchStart={(event) => {touch.current = event.changedTouches[0].clientX;}} onTouchEnd={(event) => {const distance = event.changedTouches[0].clientX - touch.current; if (Math.abs(distance) > 55) move(distance > 0 ? -1 : 1);}}>
      {current && <div className="gallery-lightbox-inner"><div className="gallery-lightbox-image"><img src={current.src} alt={current.title}/></div><div className="gallery-lightbox-copy"><span>{current.project} · {current.year}</span><h2>{current.title}</h2>{current.caption && <p>{current.caption}</p>}<small>{active! + 1} / {filtered.length} · Rrëshqit majtas ose djathtas në telefon</small></div><button className="gallery-lightbox-close" type="button" onClick={close} aria-label="Mbyll">×</button>{filtered.length > 1 && <><button className="gallery-lightbox-prev" type="button" onClick={() => move(-1)} aria-label="Fotoja e mëparshme">‹</button><button className="gallery-lightbox-next" type="button" onClick={() => move(1)} aria-label="Fotoja tjetër">›</button></>}</div>}
    </dialog>
  </>;
}
