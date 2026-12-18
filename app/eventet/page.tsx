import type { Metadata } from "next";
import AssociationCalendar from "@/components/AssociationCalendar";
import EventCountdown from "@/components/EventCountdown";
import PageHero from "@/components/PageHero";
import ShareButtons from "@/components/ShareButtons";
import { formatEventDate, formatEventTime, getV2Events } from "@/lib/v2-content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Eventet", description: "Kalendari i eventeve dhe aktiviteteve të publikuara nga Shoqata Rainca.", alternates: { canonical: "/eventet" } };

function calendarDate(date: Date) {
  const parts = new Intl.DateTimeFormat("en", { timeZone: "Europe/Zurich", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  return ["year", "month", "day"].map((unit) => parts.find((part) => part.type === unit)?.value).join("-");
}

export default async function EventsPage() {
  const events = await getV2Events();
  const now = new Date();
  const upcoming = events.filter((event) => event.startsAt >= now);
  const past = events.filter((event) => event.startsAt < now).reverse();
  return <main>
    <PageHero eyebrow="KALENDARI I SHOQATËS" title="Evente që na bashkojnë." description="Datat, vendet dhe informacionet e verifikuara. Eventet e ardhshme shfaqen vetëm pasi publikohen nga administratori."/>
    <section className="premium-events-section">
      <div className="premium-shell" data-reveal>
        <div className="premium-list-heading"><div><span className="premium-eyebrow">NË VAZHDIM</span><h2>Eventet e ardhshme</h2></div><span>{upcoming.length} të publikuara</span></div>
        {upcoming.length ? <div className="premium-upcoming-list">{upcoming.map((event) => <article key={event.id} id={`event-${event.id}`} className="premium-event-card">
          {event.imageUrl && <div className="premium-event-image"><img src={event.imageUrl} alt={event.title} loading="lazy"/></div>}
          <div className="premium-event-date"><strong>{new Intl.DateTimeFormat("sq-AL", { timeZone: "Europe/Zurich", day: "2-digit" }).format(event.startsAt)}</strong><span>{new Intl.DateTimeFormat("sq-AL", { timeZone: "Europe/Zurich", month: "long", year: "numeric" }).format(event.startsAt)}</span></div>
          <div className="premium-event-content"><span>{formatEventTime(event.startsAt)} · {event.location}</span><h3>{event.title}</h3><p>{event.description}</p>{event.details && <div className="premium-event-details">{event.details}</div>}<div className="event-card-actions"><a href={`/api/events/${event.id}/calendar`}>+ Shto në kalendar</a><ShareButtons title={event.title} url={`/eventet#event-${event.id}`}/></div></div>
          <EventCountdown target={event.startsAt.toISOString()}/>
        </article>)}</div> : <div className="premium-empty-state"><span>◇</span><h3>Nuk ka evente të ardhshme.</h3><p>Sapo të publikohet një datë e verifikuar, ajo do të shfaqet këtu.</p></div>}
        <AssociationCalendar events={events.map((event) => ({ id: event.id, title: event.title, date: calendarDate(event.startsAt) }))} initialMonth={calendarDate(upcoming[0]?.startsAt ?? now).slice(0, 7)} />
        {past.length > 0 && <div className="premium-past-events"><div className="premium-list-heading"><div><span className="premium-eyebrow">ARKIVA</span><h2>Eventet e kaluara</h2></div></div><div>{past.map((event) => <article key={event.id} id={`event-${event.id}`}><span>{formatEventDate(event.startsAt)}</span><h3>{event.title}</h3><p>{event.description}</p><small>{event.location}</small></article>)}</div></div>}
      </div>
    </section>
  </main>;
}
