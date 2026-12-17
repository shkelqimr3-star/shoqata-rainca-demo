import { NextResponse } from "next/server";
import { getV2Events } from "@/lib/v2-content";

function escapeIcs(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}
function utc(value: Date) { return value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z"); }

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = (await getV2Events()).find((item) => item.id === id);
  if (!event) return new NextResponse("Eventi nuk u gjet", { status: 404 });
  const end = new Date(event.startsAt.getTime() + 3 * 60 * 60 * 1000);
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Shoqata Rainca//Eventet//SQ", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    `UID:${escapeIcs(event.id)}@shoqata-rainca.ch`, `DTSTAMP:${utc(new Date())}`, `DTSTART:${utc(event.startsAt)}`, `DTEND:${utc(end)}`,
    `SUMMARY:${escapeIcs(event.title)}`, `DESCRIPTION:${escapeIcs(`${event.description}${event.details ? `\n${event.details}` : ""}`)}`, `LOCATION:${escapeIcs(event.location)}`,
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
  return new NextResponse(body, { headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": `attachment; filename="shoqata-rainca-event.ics"` } });
}
