import { databaseUrl } from "@/lib/runtime-config";
import { deliverFile, fileNotFound } from "@/lib/file-delivery";
import { isV2Admin } from "@/lib/v2-auth";
import { getV2Upload } from "@/lib/v2-media-access";
import { mediaTypes } from "@/lib/v2-upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!databaseUrl || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)) return fileNotFound();
  try {
    const file = await getV2Upload(id, new URL(request.url).origin, await isV2Admin());
    return file && mediaTypes.has(file.mimeType)
      ? deliverFile(file.bytes, file.mimeType, file.filename)
      : fileNotFound();
  } catch {
    return fileNotFound();
  }
}
