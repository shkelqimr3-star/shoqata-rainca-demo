"use client";

import { useState } from "react";

type CalendarEvent = { id: string; date: string; title: string };
const monthNames = ["Janar", "Shkurt", "Mars", "Prill", "Maj", "Qershor", "Korrik", "Gusht", "Shtator", "Tetor", "Nëntor", "Dhjetor"];
const weekDays = ["Hën", "Mar", "Mër", "Enj", "Pre", "Sht", "Die"];

function monthLabel(value: string) {
  const [year, month] = value.split("-").map(Number);
  return `${monthNames[month - 1]} ${year}`;
}

export default function AssociationCalendar({ events, initialMonth }: { events: CalendarEvent[]; initialMonth: string }) {
  const months = [...new Set([initialMonth, ...events.map((event) => event.date.slice(0, 7))])].sort();
  const [selected, setSelected] = useState(initialMonth);
  const [year, month] = selected.split("-").map(Number);
  const start = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const monthEvents = events.filter((event) => event.date.startsWith(selected));
  return <section className="association-calendar" aria-labelledby="calendar-title">
    <header>
      <h2 id="calendar-title">Kalendari i Shoqatës</h2>
      <label><span>Muaji</span><select value={selected} onChange={(event) => setSelected(event.target.value)}>{months.map((value) => <option value={value} key={value}>{monthLabel(value)}</option>)}</select></label>
    </header>
    <div className="association-calendar-grid" aria-label={monthLabel(selected)}>
      {weekDays.map((day) => <strong key={day}>{day}</strong>)}
      {Array.from({ length: start }, (_, offset) => <span key={`offset-${offset}`} aria-hidden="true"/>)}
      {Array.from({ length: days }, (_, offset) => {
        const day = offset + 1;
        const date = `${selected}-${String(day).padStart(2, "0")}`;
        const event = monthEvents.find((item) => item.date === date);
        return event
          ? <a key={date} href={`#event-${event.id}`} aria-label={`${day} ${monthLabel(selected)} · ${event.title}`}>{day}</a>
          : <span key={date}>{day}</span>;
      })}
    </div>
    {monthEvents.length ? <ul>{monthEvents.map((event) => <li key={event.id}><a href={`#event-${event.id}`}>{Number(event.date.slice(8))} {monthLabel(selected)} · {event.title}</a></li>)}</ul> : <p>Nuk ka evente të publikuara për këtë muaj.</p>}
  </section>;
}
