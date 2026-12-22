"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import GlobalSearch from "@/components/GlobalSearch";

const navigation = [
  { href: "/rreth-shoqates", label: "Rreth nesh" },
  { href: "/projektet", label: "Projektet" },
  { href: "/antaret", label: "Anëtarët" },
  { href: "/diaspora", label: "Diaspora" },
  { href: "/transparenca", label: "Transparenca" },
  { href: "/galeria", label: "Galeria" },
  { href: "/eventet", label: "Eventet" }
];

function Brand() {
  return (
    <Link className="premium-brand" href="/" aria-label="Shoqata Rainca – Ballina">
      <span className="premium-brand-mark" aria-hidden="true">
        <img src="/rainca-trees.svg" alt="" width={44} height={30} />
      </span>
      <span><strong>Shoqata Rainca</strong><small>Që nga viti 2010</small></span>
    </Link>
  );
}

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const admin = pathname.startsWith("/admin");

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (admin) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const root = document.getElementById("permbajtja");
    if (!root) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.03 });
    const observe = () => root.querySelectorAll("[data-reveal]:not(.is-visible)").forEach((element) => observer.observe(element));
    const mutations = new MutationObserver(observe);
    mutations.observe(root, { childList: true, subtree: true });
    observe();
    return () => { observer.disconnect(); mutations.disconnect(); };
  }, [pathname, admin]);

  useEffect(() => {
    if (admin) return;
    const update = () => {
      header.current?.classList.toggle("is-scrolled", window.scrollY > 24);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const hero = document.querySelector<HTMLElement>(".premium-home-media");
        hero?.style.setProperty("--hero-parallax", `${Math.min(70, window.scrollY * .12)}px`);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [admin]);

  if (admin) return children;

  return (
    <>
      <a className="skip-link" href="#permbajtja">Kalo te përmbajtja</a>
      <header ref={header} className="premium-header">
        <div className="premium-nav-shell">
          <Brand />
          <nav className="premium-desktop-nav" aria-label="Navigimi kryesor">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>
            ))}
          </nav>
          <div className="premium-nav-actions">
            <button className="icon-button" type="button" onClick={() => setSearchOpen(true)} aria-label="Kërko në faqe">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>
            </button>
            <Link className="premium-portal-button" href="/portali">Portali</Link>
            <Link className="nav-contribute" href="/#anetaresia">Kontribuo</Link>
            <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((value) => !value)}>
              <span/><span/><span/><b>{menuOpen ? "Mbyll" : "Menu"}</b>
            </button>
          </div>
        </div>
        <div id="mobile-menu" className={`premium-mobile-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
          <nav aria-label="Navigimi në telefon">
            {navigation.map((item, index) => <Link key={item.href} href={item.href}><small>{String(index + 1).padStart(2, "0")}</small>{item.label}</Link>)}
            <Link href="/propozo-projekt"><small>08</small>Propozo projekt</Link>
            <Link href="/dokumentet"><small>09</small>Dokumentet</Link>
            <Link href="/portali"><small>10</small>Portali i anëtarëve</Link>
            <Link href="/raporto-problem"><small>11</small>Raporto problem</Link>
          </nav>
          <div className="mobile-menu-foot"><span>Raincë · Zürich</span><a href="mailto:info@shoqata-rainca.ch">info@shoqata-rainca.ch</a></div>
        </div>
      </header>
      <div id="permbajtja">{children}</div>
      <footer className="premium-footer">
        <div className="premium-footer-main">
          <div className="premium-footer-brand"><Brand /><p>Një urë e përhershme mes Raincës dhe diasporës.</p></div>
          <div><small>Eksploro</small><Link href="/rreth-shoqates">Historiku</Link><Link href="/projektet">Projektet</Link><Link href="/transparenca">Transparenca</Link><Link href="/galeria">Galeria</Link></div>
          <div><small>Përfshihu</small><Link href="/#anetaresia">Anëtarësia · 100 CHF</Link><Link href="/portali">Portali i anëtarëve</Link><Link href="/diaspora">Diaspora</Link><Link href="/donacionet">Donacionet</Link><Link href="/propozo-projekt">Propozo projekt</Link><Link href="/raporto-problem">Raporto problem</Link><Link href="/eventet">Eventet</Link></div>
          <div><small>Kontakt</small><a href="mailto:info@shoqata-rainca.ch">info@shoqata-rainca.ch</a><a href="https://www.facebook.com/shoqatarainca" target="_blank" rel="noopener noreferrer">Facebook ↗</a><span>Zürich, Zvicër</span></div>
        </div>
        <div className="premium-footer-bottom"><span>© Shoqata Rainca</span><Link href="/admin-v2">Admin</Link></div>
      </footer>
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
