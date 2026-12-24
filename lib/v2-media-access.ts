import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// Allow access only while a public record actually points to the upload.
// Fixed SQL identifiers are defined here. User input enters through parameters.
const references = [
  ["v2_documents", "file_url", "published"],
  ["v2_financial_reports", "pdf_url", "published"],
  ["v2_financial_entries", "document_url", "published"],
  ["v2_gallery", "media_url", "published"],
  ["v2_projects", "image_url", "published"],
  ["v2_events", "image_url", "published"],
  ["v2_initiatives", "image_url", "published"],
  ["v2_history", "source_url", "published"],
  ["v2_settings", "qr_url", "id = 'main'"],
  ['"FinancialReport"', '"pdfUrl"', '"isPublished"'],
  ['"Project"', '"imageUrl"', '"isPublished"'],
  ['"Event"', '"imageUrl"', '"isPublished"'],
  ['"GalleryItem"', '"imageUrl"', '"isPublished"'],
  ['"BoardMember"', '"imageUrl"', '"isPublished"'],
  ['"SiteSettings"', '"statutePdfUrl"', 'id = (select id from "SiteSettings" order by "updatedAt" desc, id desc limit 1)'],
  ['"SiteSettings"', '"heroImageUrl"', 'id = (select id from "SiteSettings" order by "updatedAt" desc, id desc limit 1)'],
  ['"SiteSettings"', '"logoUrl"', 'id = (select id from "SiteSettings" order by "updatedAt" desc, id desc limit 1)'],
  ['"SiteSettings"', '"qrImageUrl"', 'id = (select id from "SiteSettings" order by "updatedAt" desc, id desc limit 1)']
] as const;

export async function getV2Upload(id: string, origin: string, admin: boolean) {
  let access = Prisma.empty;
  if (!admin) {
    const path = `/media-v2/${id}`;
    const urls = [path, new URL(path, origin).href, `https://shoqata-rainca-demo.vercel.app${path}`, `https://shoqata-rainca.ch${path}`];
    const relations = [...new Set(references.map(([table]) => table))];
    const present = await prisma.$queryRaw<{ name: string }[]>`
      select name from unnest(array[${Prisma.join(relations)}]::text[]) as available(name)
      where to_regclass(name) is not null
    `;
    const names = new Set(present.map(row => row.name));
    const checks = references.filter(([table]) => names.has(table)).map(([table, column, published]) =>
      Prisma.sql`exists (select 1 from ${Prisma.raw(table)} where ${Prisma.raw(published)}
        and ${Prisma.raw(column)} in (${Prisma.join(urls)}))`);
    if (!checks.length) return null;
    access = Prisma.sql`and (${Prisma.join(checks, " or ")})`;
  }
  const [file] = await prisma.$queryRaw<{ filename: string; mimeType: string; bytes: Uint8Array<ArrayBuffer> }[]>`
    select filename, mime_type as "mimeType", file_bytes as bytes
    from v2_uploads where id = ${id} ${access}
  `;
  return file ?? null;
}
