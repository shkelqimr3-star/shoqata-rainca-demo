import { NextRequest, NextResponse } from "next/server";
import { historyNotes } from "@/data/historical-rainca";
import { getV2Events, getV2Projects } from "@/lib/v2-content";
import { getV2Documents } from "@/lib/v2-transparency";
import { getCommunityHistory, getCommunityInitiatives } from "@/lib/community";

export const dynamic = "force-dynamic";

const staticPages = [
  { title: "Rreth Shoqatës", description: "Historia, misioni dhe themelimi më 23 maj 2010.", href: "/rreth-shoqates", type: "Faqe" },
  { title: "Anëtarët", description: "Lista publike dhe historiku i pagesave sipas viteve.", href: "/antaret", type: "Faqe" },
  { title: "Transparenca financiare", description: "Raportet, burimet, të hyrat dhe shpenzimet e dokumentuara.", href: "/transparenca", type: "Faqe" },
  { title: "Galeria", description: "Fotografi origjinale nga projektet dhe aktivitetet.", href: "/galeria", type: "Faqe" },
  { title: "Dokumentet", description: "Raportet dhe dokumentet origjinale të publikuara.", href: "/dokumentet", type: "Faqe" },
  { title: "Donacionet", description: "Mënyrat origjinale të pagesës dhe evidenca publike.", href: "/donacionet", type: "Faqe" },
  { title: "Anëtarësia 100 CHF", description: "Swiss QR, IBAN dhe mënyrat e pagesës.", href: "/#anetaresia", type: "Pagesë" },
  { title: "Propozo projekt", description: "Dërgo një ide për Raincën për shqyrtim nga Shoqata.", href: "/propozo-projekt", type: "Formular" },
  { title: "Raporto problem", description: "Raporto ndriçimin, mbeturinat, rrugët ose mirëmbajtjen në Raincë.", href: "/raporto-problem", type: "Formular" }
];

function normalized(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("sq");
}

export async function GET(request: NextRequest) {
  const query = normalized(request.nextUrl.searchParams.get("q")?.trim().slice(0, 100) || "");
  if (query.length < 2) return NextResponse.json({ results: [] });

  const [projects, events, documents, communityHistory, initiatives] = await Promise.all([
    getV2Projects().catch(() => []),
    getV2Events().catch(() => []),
    getV2Documents().catch(() => []),
    getCommunityHistory().catch(() => []),
    getCommunityInitiatives().catch(() => [])
  ]);

  const projectRows = projects.map((project) => ({
    title: project.title,
    description: project.summary,
    href: `/projektet?projekt=${encodeURIComponent(project.id)}`,
    type: "Projekt",
    year: project.year
  }));
  const eventRows = events.map((event) => ({ title: event.title, description: `${event.location} · ${event.description}`, href: "/eventet", type: "Event", year: event.startsAt.getFullYear() }));
  const documentRows = documents.map((document) => ({ title: document.title, description: document.description || document.category, href: "/dokumentet", type: "Dokument", year: document.year || undefined }));
  const historyRows = Object.entries(historyNotes).flatMap(([year, items]) => items.map((item) => ({ title: item.title, description: item.description, href: `/rreth-shoqates?vit=${year}#historiku`, type: "Historik", year: Number(year) })));
  const communityHistoryRows = communityHistory.map((item) => ({ title: item.title, description: item.description, href: `/rreth-shoqates?vit=${item.year}#historiku`, type: "Historik", year: item.year }));
  const initiativeRows = initiatives.map((item) => ({ title: item.title, description: item.summary, href: "/projektet", type: "Projekt i ardhshëm" }));
  const rows = [...staticPages, ...projectRows, ...initiativeRows, ...eventRows, ...documentRows, ...historyRows, ...communityHistoryRows];
  const results = rows.filter((row) => normalized(`${row.title} ${row.description} ${"year" in row ? row.year || "" : ""}`).includes(query)).slice(0, 12);
  return NextResponse.json({ results }, { headers: { "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600" } });
}
