"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type SearchResult = { title: string; description: string; href: string; type: string; year?: number };

export default function GlobalSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) {
      element.showModal();
      window.setTimeout(() => input.current?.focus(), 30);
    } else if (!open && element.open) element.close();
  }, [open]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`, { signal: controller.signal });
        const body = response.ok ? await response.json() as { results?: SearchResult[] } : {};
        setResults(body.results || []);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setResults([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [query]);

  return (
    <dialog ref={dialog} className="search-dialog" onClose={() => { setQuery(""); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="search-dialog-card">
        <div className="search-dialog-top">
          <span>KËRKIMI NË FAQE</span>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Mbyll kërkimin">×</button>
        </div>
        <label className="search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>
          <input ref={input} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Kërko projekte, vite, dokumente…" autoComplete="off" />
          {loading && <i aria-label="Duke kërkuar" />}
        </label>
        <div className="search-results" aria-live="polite">
          {query.length < 2 && <div className="search-start"><strong>Gjej shpejt çfarë të duhet.</strong><p>Shkruaj së paku dy shkronja për të kërkuar në projektet, historikun, eventet dhe dokumentet publike.</p></div>}
          {query.length >= 2 && !loading && results.length === 0 && <div className="search-empty"><strong>Nuk u gjet asnjë rezultat.</strong><p>Provo një vit, emër projekti ose kategori tjetër.</p></div>}
          {results.map((result) => (
            <Link key={`${result.type}-${result.href}-${result.title}`} href={result.href} onClick={() => dialog.current?.close()}>
              <span>{result.type}{result.year ? ` · ${result.year}` : ""}</span>
              <strong>{result.title}</strong>
              <p>{result.description}</p>
              <b aria-hidden="true">↗</b>
            </Link>
          ))}
        </div>
      </div>
    </dialog>
  );
}
