"use client";

import { useEffect, useState } from "react";

function remaining(target: string) {
  const distance = Math.max(0, new Date(target).getTime() - Date.now());
  return { days: Math.floor(distance / 86400000), hours: Math.floor(distance % 86400000 / 3600000), minutes: Math.floor(distance % 3600000 / 60000) };
}

export default function EventCountdown({ target }: { target: string }) {
  const [time, setTime] = useState(() => remaining(target));
  useEffect(() => {
    const interval = window.setInterval(() => setTime(remaining(target)), 60000);
    return () => window.clearInterval(interval);
  }, [target]);
  return <div className="event-countdown" aria-label={`Kanë mbetur ${time.days} ditë, ${time.hours} orë dhe ${time.minutes} minuta`}><span><strong>{time.days}</strong><small>ditë</small></span><span><strong>{String(time.hours).padStart(2, "0")}</strong><small>orë</small></span><span><strong>{String(time.minutes).padStart(2, "0")}</strong><small>min</small></span></div>;
}
