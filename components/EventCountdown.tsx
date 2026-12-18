"use client";

import { useEffect, useState } from "react";

function remaining(target: string) {
  const distance = Math.max(0, new Date(target).getTime() - Date.now());
  return { days: Math.floor(distance / 86400000), hours: Math.floor(distance % 86400000 / 3600000), minutes: Math.floor(distance % 3600000 / 60000) };
}

export default function EventCountdown({ target }: { target: string }) {
  const [time, setTime] = useState<{days:number;hours:number;minutes:number}|null>(null);
  useEffect(() => {
    setTime(remaining(target));
    const interval = window.setInterval(() => setTime(remaining(target)), 60000);
    return () => window.clearInterval(interval);
  }, [target]);
  return <div className="event-countdown" aria-label={time ? `Kanë mbetur ${time.days} ditë, ${time.hours} orë dhe ${time.minutes} minuta` : "Duke llogaritur kohën e mbetur"}><span><strong>{time?.days ?? "—"}</strong><small>ditë</small></span><span><strong>{time ? String(time.hours).padStart(2, "0") : "—"}</strong><small>orë</small></span><span><strong>{time ? String(time.minutes).padStart(2, "0") : "—"}</strong><small>min</small></span></div>;
}
