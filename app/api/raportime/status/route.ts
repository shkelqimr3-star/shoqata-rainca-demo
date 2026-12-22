import { NextResponse } from "next/server";
import { isReportId } from "@/lib/village-report-fields";
import { getVillageReportStatus } from "@/lib/village-reports";

const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "origin" }, { status: 403, headers });
  if (Number(request.headers.get("content-length")) > 256) return NextResponse.json({ error: "fields" }, { status: 400, headers });
  const payload = await request.json().catch(() => null);
  const receipt = typeof payload?.receipt === "string" ? payload.receipt.trim() : "";
  if (!isReportId(receipt)) return NextResponse.json({ error: "fields" }, { status: 400, headers });
  try {
    const result = await getVillageReportStatus(receipt);
    if (!result) return NextResponse.json({ error: "missing" }, { status: 404, headers });
    return NextResponse.json({ status: result.status, updatedAt: result.updatedAt }, { headers });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers });
  }
}
