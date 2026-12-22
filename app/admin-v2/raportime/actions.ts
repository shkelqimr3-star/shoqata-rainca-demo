"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isV2Admin } from "@/lib/v2-auth";
import { isReportId, isReportStatus } from "@/lib/village-report-fields";
import { updateVillageReportStatus } from "@/lib/village-reports";

const page = "/admin-v2/raportime";

export async function saveVillageReportStatus(form: FormData) {
  if (!(await isV2Admin())) redirect("/admin-v2");
  const id = String(form.get("id") || "");
  const status = String(form.get("status") || "");
  const rawRevision = String(form.get("revision") ?? "");
  const revision = Number(rawRevision);
  if (!isReportId(id) || !isReportStatus(status) || !/^\d+$/.test(rawRevision) ||
      !Number.isInteger(revision) || revision > 2147483646) redirect(`${page}?error=fields`);

  const saved = await updateVillageReportStatus(id, status, revision).catch(() => false);
  revalidatePath(page);
  redirect(`${page}?${saved ? "saved=1" : "error=stale"}`);
}
