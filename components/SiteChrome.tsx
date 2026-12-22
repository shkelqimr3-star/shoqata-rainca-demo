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

const quickLinks = [
  { href: "/", label: "Ballina", icon: "m3 11 9-8 9 8v9h-6v-6H9v6H3Z" },
  { href: "/portali", label: "Portali", icon: "M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2" },
  { href: "/#menyrat-e-pageses", label: "Pagesat", icon: "M3 5h18v14H3zM3 10h18M7 15h4" },
  { href: "/raporto-problem", label: "Raporto", icon: "M5 22V3h14l-3 5 3 5H5" }
];

const mobileNavigation = [
  ...navigation,
  { href: "/propozo-projekt", label: "Propozo projekt" },
  { href: "/dokumentet", label: "Dokumentet" },
  { href: "/portali", label: "Portali i anëtarëve" },
  { href: "/raporto-problem", label: "Raporto problem" }
];

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <Link className="premium-brand" href="/" aria-label="Shoqata Rainca – Ballina" onClick={onClick}>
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
  const menuButton = useRef<HTMLButtonElement>(null);
  const admin = pathname.startsWith("/admin");

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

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
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hero = document.querySelector<HTMLElement>(".premium-home-media");
    const update = () => {
      header.current?.classList.toggle("is-scrolled", window.scrollY > 24);
      if (hero && !motion.matches) hero.style.setProperty("--hero-parallax", `${Math.min(70, window.scrollY * .12)}px`);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname, admin]);

  if (admin) return children;

  return (
    <>
      <a className="skip-link" href="#permbajtja">Kalo te përmbajtja</a>
      <header ref={header} className="premium-header" data-menu-open={menuOpen}>
        <div className="premium-nav-shell">
          <Brand onClick={() => setMenuOpen(false)} />
          <nav className="premium-desktop-nav" aria-label="Navigimi kryesor">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>
            ))}
          </nav>
          <div className="premium-nav-actions">
            <button className="icon-button" type="button" onClick={() => { setMenuOpen(false); setSearchOpen(true); }} aria-label="Kërko në faqe">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>
            </button>
            <Link className="premium-portal-button" href="/portali" onClick={() => setMenuOpen(false)}>Portali</Link>
            <Link className="nav-contribute" href="/#anetaresia" onClick={() => setMenuOpen(false)}>Kontribuo</Link>
            <button ref={menuButton} className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen((value) => !value)}>
              <span/><span/><span/><b>{menuOpen ? "Mbyll" : "Menu"}</b>
            </button>
          </div>
        </div>
        <div id="mobile-menu" className={`premium-mobile-menu ${menuOpen ? "is-open" : ""}`} inert={!menuOpen}>
          <nav aria-label="Navigimi në telefon">
            {mobileNavigation.map((item) => <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}
          </nav>
          <div className="mobile-menu-foot"><span>Raincë · Zürich</span><a href="mailto:info@shoqata-rainca.ch">info@shoqata-rainca.ch</a></div>
        </div>
      </header>
      {menuOpen && <div className="mobile-menu-scrim" aria-hidden="true" onClick={() => setMenuOpen(false)} />}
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
      <nav className="mobile-quick-nav" aria-label="Veprimet e shpejta">
        {quickLinks.map(({ href, label, icon }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icon} /></svg>
            <span>{label}</span>
          </Link>
        ))}
      </nav>
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
