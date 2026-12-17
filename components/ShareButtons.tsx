"use client";

import { useState } from "react";

export default function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const absolute = url.startsWith("http") ? url : `https://shoqata-rainca-demo.vercel.app${url}`;
  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title, url: absolute }); return; } catch { return; }
    }
    try { await navigator.clipboard.writeText(absolute); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  }
  return <div className="share-buttons" aria-label="Shpërndaje">
    <a href={`https://wa.me/?text=${encodeURIComponent(`${title} ${absolute}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Shpërndaje në WhatsApp">WhatsApp</a>
    <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(absolute)}`} target="_blank" rel="noopener noreferrer" aria-label="Shpërndaje në Facebook">Facebook</a>
    <button type="button" onClick={share}>{copied ? "U kopjua ✓" : "Shpërndaje"}</button>
  </div>;
}
