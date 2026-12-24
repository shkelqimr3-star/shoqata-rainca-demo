import { databaseUrl } from "@/lib/runtime-config";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { ReportCategory, ReportStatus, readReportFields } from "@/lib/village-report-fields";

type ReportFields = NonNullable<ReturnType<typeof readReportFields>>;
type ReportPhoto = { bytes: Uint8Array<ArrayBuffer>; mime: string };
type AdminReport = {
  id: string;
  category: ReportCategory;
  title: string;
  location: string;
  description: string;
  email: string | null;
  status: ReportStatus;
  revision: number;
  hasPhoto: boolean;
  createdAt: Date;
};

async function tableExists() {
  if (!databaseUrl) return false;
  const [row] = await prisma.$queryRaw<{ exists: boolean }[]>`
    select to_regclass('v2_village_reports') is not null as exists
  `;
  return row?.exists ?? false;
}

async function initializeReports() {
  if (!databaseUrl) return false;
  if (await tableExists()) return true;
  await prisma.$transaction(async tx => {
    await tx.$queryRaw`select pg_advisory_xact_lock(183761033)::text`;
    await tx.$executeRaw`
      create table if not exists v2_village_reports (
        id uuid primary key,
        receipt uuid not null unique,
        request_nonce uuid not null unique,
        category text not null,
        title text not null,
        location text not null,
        description text not null,
        email text,
        photo bytea,
        photo_type text,
        status text not null default 'new' check (status in ('new','reviewing','working','resolved','closed')),
        revision integer not null default 0,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now(),
        check ((photo is null) = (photo_type is null)),
        check (photo is null or octet_length(photo) <= 2097152)
      )
    `;
    await tx.$executeRaw`create index if not exists v2_village_reports_created on v2_village_reports (created_at desc)`;
  });
  return true;
}

export async function insertVillageReport(fields: ReportFields, photo: ReportPhoto | null) {
  if (!(await initializeReports())) return { error: "unavailable" } as const;
  return prisma.$transaction(async tx => {
    await tx.$queryRaw`select pg_advisory_xact_lock(183761034)::text`;
    const [existing] = await tx.$queryRaw<{ receipt: string }[]>`
      select receipt::text from v2_village_reports where request_nonce = ${fields.nonce}::uuid
    `;
    if (existing) return { receipt: existing.receipt } as const;
    const [limit] = await tx.$queryRaw<{ full: boolean }[]>`
      select count(*) >= 60 as full from v2_village_reports where created_at >= now() - interval '15 minutes'
    `;
    if (limit?.full) return { error: "busy" } as const;

    const id = randomUUID();
    const receipt = randomUUID();
    await tx.$executeRaw`
      insert into v2_village_reports (
        id, receipt, request_nonce, category, title, location, description, email, photo, photo_type
      ) values (
        ${id}::uuid, ${receipt}::uuid, ${fields.nonce}::uuid, ${fields.category}, ${fields.title},
        ${fields.location}, ${fields.description}, ${fields.email}, ${photo?.bytes ?? null}, ${photo?.mime ?? null}
      )
    `;
    return { receipt } as const;
  });
}

export async function getVillageReportStatus(receipt: string) {
  if (!(await tableExists())) return null;
  const [result] = await prisma.$queryRaw<{ status: ReportStatus; updatedAt: Date }[]>`
    select status, updated_at as "updatedAt" from v2_village_reports where receipt = ${receipt}::uuid
  `;
  return result ?? null;
}

export async function listVillageReports(status: ReportStatus | null, page: number) {
  if (!(await tableExists())) return [];
  return prisma.$queryRaw<AdminReport[]>`
    select id::text, category, title, location, description, email, status, revision,
      photo is not null as "hasPhoto", created_at as "createdAt"
    from v2_village_reports
    where (${status}::text is null or status = ${status})
    order by created_at desc, id desc
    limit 21 offset ${(page - 1) * 20}
  `;
}

export async function updateVillageReportStatus(id: string, status: ReportStatus, revision: number) {
  if (!(await tableExists())) return false;
  const count = await prisma.$executeRaw`
    update v2_village_reports set status = ${status}, revision = revision + 1, updated_at = now()
    where id = ${id}::uuid and revision = ${revision}
  `;
  return count === 1;
}

export async function getVillageReportPhoto(id: string) {
  if (!(await tableExists())) return null;
  const [result] = await prisma.$queryRaw<{ photo: Uint8Array<ArrayBuffer>; mime: string }[]>`
    select photo, photo_type as mime from v2_village_reports where id = ${id}::uuid and photo is not null
  `;
  return result ?? null;
}
