"use server";
import { databaseUrl } from "@/lib/runtime-config";

import { headers } from "next/headers";
import { takeAdminLoginSlot } from "@/lib/request-protection";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { isPaymentYear, paymentCalendar } from "@/lib/membership-years";
import { prisma } from "@/lib/prisma";
import { normalizedMemberName, registerV2Member, rosterWrite, validMemberNames } from "@/lib/v2-roster-write";
import { getV2Members, readV2Members } from "@/lib/v2-members";
import { checkV2Password, clearV2AdminSession, isV2Admin, setV2AdminSession } from "@/lib/v2-auth";

async function requireAdmin() {
  if (!(await isV2Admin())) redirect("/admin-v2?error=session");
  if (!databaseUrl) redirect("/admin-v2?error=database");
}

function clean(value: FormDataEntryValue | null) {
  return String(value || "").trim();
}

export async function loginV2(formData: FormData) {
  const password = String(formData.get("password") || "");
  const limit = await takeAdminLoginSlot(await headers());
  if (limit === "limited") redirect("/admin-v2?error=rate");
  if (limit !== "ok") redirect("/admin-v2?error=unavailable");
  if (!checkV2Password(password)) redirect("/admin-v2?error=1");
  if (!(await setV2AdminSession())) redirect("/admin-v2?error=unavailable");
  redirect("/admin-v2");
}

export async function logoutV2() {
  await clearV2AdminSession();
  redirect("/admin-v2");
}

export async function savePaymentOverride(formData: FormData) {
  await requireAdmin();

  const sourceIndex = Number(formData.get("sourceIndex"));
  const year = String(formData.get("year") || "");
  const amount = Number(String(formData.get("amount") || "0").replace(",", "."));
  const method = String(formData.get("method") || "bank").trim().toLowerCase().replace(/[^a-z0-9-]/g, "-") || "bank";

  if (!Number.isInteger(sourceIndex) || !isPaymentYear(year) || !paymentCalendar().adminYears.includes(year) || !Number.isFinite(amount) || amount < 0) {
    redirect("/admin-v2?error=validation");
  }

  const { members } = await getV2Members();
  const member = members.find((item) => item.sourceIndex === sourceIndex && !item.archived);
  if (!member) redirect("/admin-v2?error=member");

  const prefix = `V2_OVERRIDE:${sourceIndex}:${year}:`;
  const existing = await prisma.member.findFirst({
    where: { notes: { startsWith: prefix } },
    orderBy: { updatedAt: "desc" }
  });

  const data = {
    name: member.firstName,
    surname: member.lastName,
    year: Number(year),
    amountPaid: String(amount),
    currency: "CHF",
    paymentStatus: amount > 0 ? "PAID" : "UNPAID",
    notes: `${prefix}${method}`,
    status: "APPROVED" as const,
    isPublic: false,
    publicVisibleAmount: false
  };

  if (existing) {
    await prisma.member.update({ where: { id: existing.id }, data });
  } else {
    await prisma.member.create({ data });
  }

  revalidatePath("/antaret");
  revalidatePath("/");
  revalidatePath("/transparenca");
  revalidatePath("/admin-v2");
  revalidatePath("/admin-v2/antaret");
  redirect("/admin-v2?saved=1");
}

export async function deletePaymentOverride(formData: FormData) {
  await requireAdmin();
  const id = clean(formData.get("id"));
  const row = id ? await prisma.member.findUnique({ where: { id } }) : null;
  if (!row?.notes?.startsWith("V2_OVERRIDE:")) redirect("/admin-v2?error=payment");

  await prisma.member.delete({ where: { id } });
  revalidatePath("/antaret");
  revalidatePath("/");
  revalidatePath("/transparenca");
  revalidatePath("/admin-v2");
  revalidatePath("/admin-v2/antaret");
  redirect("/admin-v2?reverted=1");
}

export async function createV2Member(formData: FormData) {
  await requireAdmin();
  const firstName = clean(formData.get("firstName"));
  const lastName = clean(formData.get("lastName"));
  const neighborhood = clean(formData.get("neighborhood")) || null;
  if (!validMemberNames(firstName, lastName) || (neighborhood?.length ?? 0) > 120) redirect("/admin-v2/antaret?error=name");
  const result = await rosterWrite(tx => registerV2Member(tx, firstName, lastName, neighborhood)).catch(() => ({ error: "database" }));
  if ("error" in result) redirect(`/admin-v2/antaret?error=${result.error}`);

  revalidatePath("/antaret");
  revalidatePath("/");
  revalidatePath("/transparenca");
  revalidatePath("/admin-v2");
  revalidatePath("/admin-v2/antaret");
  redirect("/admin-v2/antaret?created=1");
}

export async function updateV2MemberProfile(formData: FormData) {
  await requireAdmin();

  const sourceIndex = Number(formData.get("sourceIndex"));
  const sourceNo = Number(formData.get("sourceNo"));
  const firstName = clean(formData.get("firstName"));
  const lastName = clean(formData.get("lastName"));
  const neighborhood = clean(formData.get("neighborhood")) || null;
  const archived = clean(formData.get("status")) === "ARCHIVED";

  const isPublic = formData.get("isPublic") === "on";
  if (!Number.isSafeInteger(sourceIndex) || !Number.isSafeInteger(sourceNo) || sourceNo < 1 ||
      !validMemberNames(firstName, lastName) || (neighborhood?.length ?? 0) > 120) redirect("/admin-v2/antaret?error=member");

  const error = await rosterWrite(async tx => {
    const { members } = await readV2Members(tx);
    const member = members.find(item => item.sourceIndex === sourceIndex);
    if (!member) return "member";
    const nameChanged = normalizedMemberName(`${firstName} ${lastName}`) !== normalizedMemberName(`${member.firstName} ${member.lastName}`);
    if (members.some(item => item.sourceIndex !== sourceIndex && (
      (sourceNo !== member.sourceNo && item.sourceNo === sourceNo) ||
      (nameChanged && normalizedMemberName(`${item.firstName} ${item.lastName}`) === normalizedMemberName(`${firstName} ${lastName}`))
    ))) return "duplicate";

    const existing = await tx.member.findFirst({
      where: { notes: { startsWith: `V2_PROFILE:${sourceIndex}:` } },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }]
    });
    const kind = member.isNew ? "NEW" : "BASE";
    const data = {
      name: firstName, surname: lastName, city: neighborhood,
      notes: `V2_PROFILE:${sourceIndex}:${sourceNo}:${kind}`,
      status: archived ? "ARCHIVED" as const : "APPROVED" as const,
      isPublic: member.isNew && isPublic, publicVisibleAmount: false
    };
    if (existing) await tx.member.update({ where: { id: existing.id }, data });
    else await tx.member.create({ data });
    if (!member.isNew) {
      await tx.v2MemberSnapshot.update({ where: { sourceIndex: BigInt(sourceIndex) }, data: { isPublic } });
    }
  }).catch(() => "database");
  if (error) redirect(`/admin-v2/antaret?error=${error}`);

  revalidatePath("/antaret");
  revalidatePath("/");
  revalidatePath("/transparenca");
  revalidatePath("/admin-v2");
  revalidatePath("/admin-v2/antaret");
  redirect("/admin-v2/antaret?saved=1");
}


export async function deleteV2Member(formData: FormData) {
  await requireAdmin();

  const sourceIndex = Number(formData.get("sourceIndex"));
  if (!Number.isInteger(sourceIndex)) redirect("/admin-v2/antaret?error=member");

  const deleted = await rosterWrite(async tx => {
    const profilePrefix = `V2_PROFILE:${sourceIndex}:`;
    const profile = await tx.member.findFirst({
      where: { notes: { startsWith: profilePrefix } },
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }]
    });
    if (!profile?.notes?.endsWith(":NEW") ||
      await tx.membershipApplication.findFirst({ where: { memberSourceIndex: String(sourceIndex) }, select: { id: true } })) return false;

    await tx.member.deleteMany({ where: { OR: [
      { notes: { startsWith: profilePrefix } },
      { notes: { startsWith: `V2_OVERRIDE:${sourceIndex}:` } }
    ] } });
    return true;
  }).catch(() => false);
  if (!deleted) redirect("/admin-v2/antaret?error=delete");

  revalidatePath("/antaret");
  revalidatePath("/");
  revalidatePath("/transparenca");
  revalidatePath("/admin-v2");
  revalidatePath("/admin-v2/antaret");
  redirect("/admin-v2/antaret?deleted=1");
}
