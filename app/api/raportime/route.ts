import { NextResponse } from "next/server";
import { MAX_REPORT_PHOTO_BYTES, photoMediaType, readReportFields } from "@/lib/village-report-fields";
import { insertVillageReport } from "@/lib/village-reports";

import { boundedForm, requestAddress, takeRequestSlot, trustedFormOrigin } from "@/lib/request-protection";

const maxBody = MAX_REPORT_PHOTO_BYTES + 24 * 1024;
const headers = { "Cache-Control": "no-store" };

function failure(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers });
}

export async function POST(request: Request) {
  if (!trustedFormOrigin(request)) return failure("origin", 403);
  const form = await boundedForm(request, maxBody);
  if (form === "large") return failure("size", 413);
  const fields = form && readReportFields(form);
  if (!form || !fields) return failure("fields", 400);

  const slot = await takeRequestSlot("village-report", requestAddress(request.headers), 12, 15);
  if (slot !== "ok") return failure(slot === "limited" ? "busy" : "unavailable", slot === "limited" ? 429 : 503);

  const file = form.get("photo");
  let photo: { bytes: Uint8Array<ArrayBuffer>; mime: string } | null = null;
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_REPORT_PHOTO_BYTES) return failure("size", 413);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mime = photoMediaType(bytes);
    if (!mime || mime !== file.type) return failure("photo", 415);
    photo = { bytes, mime };
  }

  try {
    const result = await insertVillageReport(fields, photo);
    if ("receipt" in result && result.receipt) {
      return NextResponse.json({ receipt: result.receipt }, { status: 201, headers });
    }
    if ("error" in result && result.error === "busy") return failure("busy", 429);
  } catch {
    return failure("unavailable", 503);
  }
  return failure("unavailable", 503);
}
