import { NextResponse } from "next/server";
import { MAX_REPORT_PHOTO_BYTES, photoMediaType, readReportFields } from "@/lib/village-report-fields";
import { insertVillageReport } from "@/lib/village-reports";

const maxBody = MAX_REPORT_PHOTO_BYTES + 24 * 1024;
const headers = { "Cache-Control": "no-store" };

function failure(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers });
}

async function boundedForm(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBody) {
        await reader.cancel();
        return "large" as const;
      }
      parts.push(new Uint8Array(value));
    }
    return await new Response(new Blob(parts), {
      headers: { "Content-Type": request.headers.get("content-type") ?? "" }
    }).formData();
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return failure("origin", 403);
  if (Number(request.headers.get("content-length")) > maxBody) return failure("size", 413);
  const form = await boundedForm(request);
  if (form === "large") return failure("size", 413);
  const fields = form && readReportFields(form);
  if (!form || !fields) return failure("fields", 400);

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
