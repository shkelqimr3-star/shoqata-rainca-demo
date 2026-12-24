import { warmDatabaseInitialization } from "@/lib/database-init";
import { databaseUrl } from "@/lib/runtime-config";
import { prisma } from "@/lib/prisma";

export const ensureV2UploadTable = warmDatabaseInitialization(async () => {
  if (!databaseUrl) return false;

  await prisma.$executeRawUnsafe(`
    create table if not exists v2_uploads (
      id text primary key,
      filename text not null,
      mime_type text not null,
      file_bytes bytea not null,
      file_size integer not null,
      created_at timestamptz not null default now()
    )
  `);

  return true;
});

export const mediaTypes = new Set(["application/pdf", "image/jpeg", "image/png", "image/webp", "image/gif"]);

export function matchesUploadType(bytes: Buffer, mime: string) {
  switch (mime) {
    case "application/pdf": return bytes.subarray(0, 5).toString() === "%PDF-";
    case "image/jpeg": return bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
    case "image/png": return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    case "image/gif": return ["GIF87a", "GIF89a"].includes(bytes.subarray(0, 6).toString());
    case "image/webp": return bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP";
    default: return false;
  }
}
