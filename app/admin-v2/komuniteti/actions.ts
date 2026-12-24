"use server";
import { databaseUrl } from "@/lib/runtime-config";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ensureCommunityTables } from "@/lib/community";
import { isV2Admin } from "@/lib/v2-auth";

async function guard() {
  if (!(await isV2Admin())) redirect("/admin-v2");
  if (!databaseUrl) redirect("/admin-v2/komuniteti?error=database");
  await ensureCommunityTables();
}

const text = (formData: FormData, key: string) => String(formData.get(key) || "").trim();
const nullable = (formData: FormData, key: string) => text(formData, key) || null;
const checked = (formData: FormData, key: string) => formData.get(key) === "on";

function refresh() {
  revalidatePath("/projektet");
  revalidatePath("/rreth-shoqates");
  revalidatePath("/admin-v2/komuniteti");
}

export async function updateProposalStatus(formData: FormData) {
  await guard();
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!id || !["NEW", "REVIEWING", "ACCEPTED", "REJECTED", "ARCHIVED"].includes(status)) redirect("/admin-v2/komuniteti?error=proposal");
  await prisma.$executeRaw`update v2_proposals set status=${status}, updated_at=now() where id=${id}`;
  refresh();
  redirect("/admin-v2/komuniteti?proposalSaved=1");
}

export async function createInitiative(formData: FormData) {
  await guard();
  const title = text(formData, "title");
  const summary = text(formData, "summary");
  const goal = Number(text(formData, "goalAmount").replace(",", "."));
  const raised = Number((text(formData, "raisedAmount") || "0").replace(",", "."));
  const currency = text(formData, "currency").toUpperCase();
  if (!title || !summary || !Number.isFinite(goal) || goal < 0 || !Number.isFinite(raised) || raised < 0 || !["CHF", "EUR", "RSD"].includes(currency)) redirect("/admin-v2/komuniteti?error=initiative");
  await prisma.$executeRaw`insert into v2_initiatives (id,title,summary,goal_amount,raised_amount,currency,status,deadline,image_url,published)
    values (${randomUUID()},${title},${summary},${goal},${raised},${currency},${text(formData,"status") || "Planifikuar"},${nullable(formData,"deadline")}::date,${nullable(formData,"imageUrl")},${checked(formData,"published")})`;
  refresh();
  redirect("/admin-v2/komuniteti?initiativeCreated=1");
}

export async function updateInitiative(formData: FormData) {
  await guard();
  const id = text(formData, "id");
  const title = text(formData, "title");
  const summary = text(formData, "summary");
  const goal = Number(text(formData, "goalAmount").replace(",", "."));
  const raised = Number((text(formData, "raisedAmount") || "0").replace(",", "."));
  const currency = text(formData, "currency").toUpperCase();
  if (!id || !title || !summary || !Number.isFinite(goal) || goal < 0 || !Number.isFinite(raised) || raised < 0 || !["CHF", "EUR", "RSD"].includes(currency)) redirect("/admin-v2/komuniteti?error=initiative");
  await prisma.$executeRaw`update v2_initiatives set title=${title},summary=${summary},goal_amount=${goal},raised_amount=${raised},currency=${currency},status=${text(formData,"status") || "Planifikuar"},deadline=${nullable(formData,"deadline")}::date,image_url=${nullable(formData,"imageUrl")},published=${checked(formData,"published")},updated_at=now() where id=${id}`;
  refresh();
  redirect("/admin-v2/komuniteti?initiativeSaved=1");
}

export async function archiveInitiative(formData: FormData) {
  await guard();
  const id = text(formData, "id");
  if (id) await prisma.$executeRaw`update v2_initiatives set published=false,status='Arkivuar',updated_at=now() where id=${id}`;
  refresh();
  redirect("/admin-v2/komuniteti?initiativeSaved=1");
}

export async function createHistoryRecord(formData: FormData) {
  await guard();
  const year = Number(text(formData, "year"));
  const title = text(formData, "title");
  const description = text(formData, "description");
  const sourceLabel = text(formData, "sourceLabel");
  if (!Number.isInteger(year) || year < 2010 || year > 2100 || !title || !description || !sourceLabel) redirect("/admin-v2/komuniteti?error=history");
  await prisma.$executeRaw`insert into v2_history (id,year,title,description,status,source_label,source_url,published)
    values (${randomUUID()},${year},${title},${description},${text(formData,"status") || "Realizuar"},${sourceLabel},${nullable(formData,"sourceUrl")},${checked(formData,"published")})`;
  refresh();
  redirect("/admin-v2/komuniteti?historyCreated=1");
}

export async function updateHistoryRecord(formData: FormData) {
  await guard();
  const id = text(formData, "id");
  const year = Number(text(formData, "year"));
  const title = text(formData, "title");
  const description = text(formData, "description");
  const sourceLabel = text(formData, "sourceLabel");
  if (!id || !Number.isInteger(year) || year < 2010 || year > 2100 || !title || !description || !sourceLabel) redirect("/admin-v2/komuniteti?error=history");
  await prisma.$executeRaw`update v2_history set year=${year},title=${title},description=${description},status=${text(formData,"status") || "Realizuar"},source_label=${sourceLabel},source_url=${nullable(formData,"sourceUrl")},published=${checked(formData,"published")},updated_at=now() where id=${id}`;
  refresh();
  redirect("/admin-v2/komuniteti?historySaved=1");
}

export async function archiveHistoryRecord(formData: FormData) {
  await guard();
  const id = text(formData, "id");
  if (id) await prisma.$executeRaw`update v2_history set published=false,status='Arkivuar',updated_at=now() where id=${id}`;
  refresh();
  redirect("/admin-v2/komuniteti?historySaved=1");
}
