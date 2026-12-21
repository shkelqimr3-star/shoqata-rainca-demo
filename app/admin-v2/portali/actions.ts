"use server";

import { revalidatePath } from "next/cache";
import { isV2Admin } from "@/lib/v2-auth";
import { issuePortalCode, revokePortalCode, portalConfigured } from "@/lib/member-portal";

export type IssueState = { code?: string; name?: string; error?: string; success?: boolean };

export async function generateCode(_previous: IssueState, form: FormData): Promise<IssueState> {
  if (!(await isV2Admin()) || !portalConfigured()) return { error: "Nuk ke akses ose databaza nuk është aktive." };
  const id = Number(form.get("sourceIndex"));
  if (!form.get("sourceIndex") || !Number.isSafeInteger(id) || id < 0 || form.get("verified") !== "on") return { error: "Zgjidh anëtarin dhe konfirmo identitetin." };
  try {
    const result = await issuePortalCode(id);
    if (!result) return { error: "Anëtari nuk u gjet ose nuk është aktiv." };
    revalidatePath("/admin-v2/portali");
    return result;
  } catch { return { error: "Kodi nuk u krijua. Kontrollo lidhjen me databazën." }; }
}

export async function revokeCode(_previous: IssueState, form: FormData): Promise<IssueState> {
  if (!(await isV2Admin()) || !portalConfigured()) return { error: "Nuk ke akses." };
  const id = String(form.get("sourceIndex") || "");
  if (!/^\d{1,16}$/.test(id)) return { error: "Anëtari nuk është i vlefshëm." };
  try {
    await revokePortalCode(id);
    revalidatePath("/admin-v2/portali");
    return { success: true };
  } catch { return { error: "Aksesi nuk u çaktivizua." }; }
}
