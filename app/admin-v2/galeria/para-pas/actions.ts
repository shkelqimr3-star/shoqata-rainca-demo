"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { validateComparison } from "@/lib/gallery-comparison-validation";
import { initializeGalleryComparisons } from "@/lib/gallery-comparisons";
import { prisma } from "@/lib/prisma";
import { isV2Admin } from "@/lib/v2-auth";
import { getV2Gallery } from "@/lib/v2-gallery";

const page = "/admin-v2/galeria/para-pas";

async function guard() {
  if (!(await isV2Admin())) redirect("/admin-v2");
}

function refresh(result: string) {
  revalidatePath("/galeria");
  revalidatePath(page);
  redirect(`${page}?${result}`);
}

export async function createComparison(form: FormData) {
  await guard();
  const title = String(form.get("title") || "").trim();
  if (!title || title.length > 150) redirect(`${page}?error=title`);

  const images = await getV2Gallery();
  const before = images.find(image => image.id === form.get("beforeId"));
  const after = images.find(image => image.id === form.get("afterId"));
  const problem = validateComparison(before, after);
  if (problem || !before || !after) redirect(`${page}?error=${problem ?? "photos"}`);

  let saved = false;
  try {
    if (await initializeGalleryComparisons()) {
      await prisma.$executeRaw`
        insert into v2_gallery_comparisons (
          id, project_id, title, before_id, after_id, before_url, after_url, before_date, after_date
        ) values (
          ${randomUUID()}, ${before.projectId}, ${title}, ${before.id}, ${after.id},
          ${before.mediaUrl}, ${after.mediaUrl}, ${before.takenDate}::date, ${after.takenDate}::date
        )
      `;
      saved = true;
    }
  } catch {
    saved = false;
  }
  refresh(saved ? "draft=1" : "error=database");
}

export async function publishComparison(form: FormData) {
  await guard();
  if (form.get("verified") !== "on") redirect(`${page}?error=verify`);
  const id = String(form.get("id") || "");
  let affected = 0;
  try {
    affected = await prisma.$executeRaw`
      update v2_gallery_comparisons c set published = true, verified_at = now()
      where c.id = ${id} and not c.published and exists (
        select 1 from v2_projects p
        join v2_gallery b on b.id = c.before_id and b.project_id = p.id and b.published
          and b.media_type = 'image' and b.media_url = c.before_url
          and b.taken_date is not distinct from c.before_date
        join v2_gallery a on a.id = c.after_id and a.project_id = p.id and a.published
          and a.media_type = 'image' and a.media_url = c.after_url
          and a.taken_date is not distinct from c.after_date
        where p.id = c.project_id and p.published
      )
    `;
  } catch {
    affected = 0;
  }
  refresh(affected === 1 ? "published=1" : "error=changed");
}

export async function unpublishComparison(form: FormData) {
  await guard();
  const id = String(form.get("id") || "");
  let affected = 0;
  try {
    affected = await prisma.$executeRaw`
      update v2_gallery_comparisons
      set published = false, verified_at = null where id = ${id} and published
    `;
  } catch {
    affected = 0;
  }
  refresh(affected === 1 ? "hidden=1" : "error=changed");
}
