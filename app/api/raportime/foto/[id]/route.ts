import { isV2Admin } from "@/lib/v2-auth";
import { isReportId, photoMediaType } from "@/lib/village-report-fields";
import { getVillageReportPhoto } from "@/lib/village-reports";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isV2Admin())) return new Response(null, { status: 404, headers });
  const { id } = await params;
  if (!isReportId(id)) return new Response(null, { status: 404, headers });
  const result = await getVillageReportPhoto(id).catch(() => null);
  if (!result || photoMediaType(result.photo) !== result.mime) return new Response(null, { status: 404, headers });
  return new Response(new Uint8Array(result.photo), {
    headers: { ...headers, "Content-Type": result.mime, "Content-Disposition": "inline" }
  });
}
