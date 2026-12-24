"use client";

import ResponsivePhoto from "@/components/ResponsivePhoto";
import { useState } from "react";
import type { PublicGalleryComparison } from "@/lib/gallery-comparisons";

function displayDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}.${month}.${year}`;
}

export default function GalleryPhotoComparison({ pair }: { pair: PublicGalleryComparison }) {
  const [position, setPosition] = useState(50);
  const slider = `comparison-slider-${pair.id}`;

  return <article className="photo-comparison">
    <header>
      <p>{pair.project}</p>
      <h3>{pair.title}</h3>
    </header>
    <figure>
      <div className="photo-comparison-stage" style={{ "--comparison-position": `${position}%` } as React.CSSProperties}>
        <ResponsivePhoto className="photo-comparison-after" src={pair.afterUrl} alt={`${pair.title} pas punimeve`} sizes="(max-width: 700px) 92vw, 560px" />
        <ResponsivePhoto className="photo-comparison-before" src={pair.beforeUrl} alt={`${pair.title} para punimeve`} sizes="(max-width: 700px) 92vw, 560px" />
        <span className="photo-comparison-tag photo-comparison-tag-before" aria-hidden="true">Para</span>
        <span className="photo-comparison-tag photo-comparison-tag-after" aria-hidden="true">Pas</span>
        <span className="photo-comparison-divider" aria-hidden="true" />
      </div>
      <figcaption className="photo-comparison-caption">
        <a href={pair.beforeUrl} target="_blank" rel="noopener noreferrer">Fotografia para{pair.beforeDate ? ` · ${displayDate(pair.beforeDate)}` : ""} ↗</a>
        <a href={pair.afterUrl} target="_blank" rel="noopener noreferrer">Fotografia pas{pair.afterDate ? ` · ${displayDate(pair.afterDate)}` : ""} ↗</a>
      </figcaption>
    </figure>
    <label className="photo-comparison-control" htmlFor={slider}>
      <span>Tërhiq për të krahasuar</span>
      <input id={slider} type="range" min={0} max={100} value={position}
        aria-valuetext={`${position}% e fotografisë para dhe ${100 - position}% e fotografisë pas`}
        onChange={event => setPosition(Number(event.currentTarget.value))} />
    </label>
  </article>;
}
