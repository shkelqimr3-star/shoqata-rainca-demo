import { isAdmin } from "@/lib/auth";
import { isV2Admin } from "@/lib/v2-auth";
import { prisma } from "@/lib/prisma";
import { databaseUrl } from "@/lib/runtime-config";
import { deliverFile, fileNotFound, redirectFile } from "@/lib/file-delivery";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!databaseUrl || id.length > 128) return fileNotFound();

  try {
    const admin = await isV2Admin() || await isAdmin();
    const report = await prisma.financialReport.findFirst({
      where: { id, ...(admin ? {} : { isPublished: true }) },
      select: { pdfBytes: true, pdfName: true, pdfUrl: true, year: true }
    });
    if (report?.pdfBytes) {
      return deliverFile(report.pdfBytes, "application/pdf", report.pdfName || `report-${report.year}.pdf`);
    }
    return report?.pdfUrl ? redirectFile(report.pdfUrl, request.url) : fileNotFound();
  } catch {
    return fileNotFound();
  }
}
