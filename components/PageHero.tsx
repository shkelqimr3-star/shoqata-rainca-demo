import Link from "next/link";

export default function PageHero({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: { href: string; label: string } }) {
  return (
    <section className="premium-page-hero">
      <div className="premium-page-hero-orb" aria-hidden="true" />
      <div className="premium-shell" data-reveal>
        <span className="premium-eyebrow light">{eyebrow}</span>
        <h1>{title}</h1>
        <div className="premium-page-hero-bottom"><p>{description}</p>{action && <Link href={action.href}>{action.label}<span aria-hidden="true">↗</span></Link>}</div>
      </div>
    </section>
  );
}
