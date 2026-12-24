import { databaseUrl } from "@/lib/runtime-config";
import { prisma } from "@/lib/prisma";
import { comparisonImageUrl } from "@/lib/gallery-comparison-validation";

type AdminComparison = {
  id: string;
  title: string;
  project: string | null;
  beforeUrl: string;
  afterUrl: string;
  published: boolean;
  current: boolean;
};

export type PublicGalleryComparison = {
  id: string;
  title: string;
  project: string;
  beforeUrl: string;
  afterUrl: string;
  beforeDate: string | null;
  afterDate: string | null;
};

export async function initializeGalleryComparisons() {
  if (!databaseUrl) return false;
  await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`select pg_advisory_xact_lock(183761032)::text`;
    await tx.$executeRaw`
      create table if not exists v2_gallery_comparisons (
        id text primary key,
        project_id text not null,
        title text not null,
        before_id text not null,
        after_id text not null,
        before_url text not null,
        after_url text not null,
        before_date date,
        after_date date,
        published boolean not null default false,
        verified_at timestamptz,
        created_at timestamptz not null default now(),
        check (before_id <> after_id and before_url <> after_url),
        check (before_date is null or after_date is null or before_date <= after_date),
        check (not published or verified_at is not null)
      )
    `;
  });
  return true;
}

async function comparisonTableExists() {
  if (!databaseUrl) return false;
  const [row] = await prisma.$queryRaw<{ exists: boolean }[]>`
    select to_regclass('v2_gallery_comparisons') is not null as exists
  `;
  return row?.exists ?? false;
}

export async function getPublicGalleryComparisons(): Promise<PublicGalleryComparison[]> {
  if (!(await comparisonTableExists())) return [];
  const pairs = await prisma.$queryRaw<PublicGalleryComparison[]>`
    select c.id, c.title, p.title as project,
      c.before_url as "beforeUrl", c.after_url as "afterUrl",
      c.before_date::text as "beforeDate", c.after_date::text as "afterDate"
    from v2_gallery_comparisons c
    join v2_projects p on p.id = c.project_id and p.published
    join v2_gallery b on b.id = c.before_id and b.project_id = c.project_id
      and b.published and b.media_type = 'image' and b.media_url = c.before_url
      and b.taken_date is not distinct from c.before_date
    join v2_gallery a on a.id = c.after_id and a.project_id = c.project_id
      and a.published and a.media_type = 'image' and a.media_url = c.after_url
      and a.taken_date is not distinct from c.after_date
    where c.published and c.verified_at is not null
    order by c.created_at desc
  `;
  return pairs.filter(pair => comparisonImageUrl(pair.beforeUrl) && comparisonImageUrl(pair.afterUrl));
}

export async function getAdminGalleryComparisons(): Promise<AdminComparison[]> {
  if (!(await comparisonTableExists())) return [];
  return prisma.$queryRaw<AdminComparison[]>`
    select c.id, c.title, p.title as project, c.published,
      c.before_url as "beforeUrl", c.after_url as "afterUrl",
      coalesce(p.published and b.published and a.published
        and b.media_type = 'image' and a.media_type = 'image'
        and b.project_id = c.project_id and a.project_id = c.project_id
        and b.media_url = c.before_url and a.media_url = c.after_url
        and b.taken_date is not distinct from c.before_date
        and a.taken_date is not distinct from c.after_date, false) as current
    from v2_gallery_comparisons c
    left join v2_projects p on p.id = c.project_id
    left join v2_gallery b on b.id = c.before_id
    left join v2_gallery a on a.id = c.after_id
    order by c.created_at desc
  `;
}
