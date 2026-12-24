import { warmDatabaseInitialization } from "@/lib/database-init";
import { databaseUrl } from "@/lib/runtime-config";
import { prisma } from "@/lib/prisma";

export type CommunityInitiative = { id: string; title: string; summary: string; goalAmount: string; raisedAmount: string; currency: string; status: string; deadline: string | null; imageUrl: string | null; published: boolean; createdAt: Date; updatedAt: Date };
export type CommunityProposal = { id: string; fullName: string; email: string; phone: string | null; title: string; description: string; category: string; location: string | null; status: string; createdAt: Date; updatedAt: Date };
export type CommunityHistory = { id: string; year: number; title: string; description: string; status: string; sourceLabel: string; sourceUrl: string | null; published: boolean; createdAt: Date; updatedAt: Date };

export const ensureCommunityTables = warmDatabaseInitialization(async () => {
  if (!databaseUrl) return false;
  await prisma.$executeRawUnsafe(`create table if not exists v2_proposals (
    id text primary key, full_name text not null, email text not null, phone text,
    title text not null, description text not null, category text not null,
    location text, status text not null default 'NEW', consent boolean not null default true,
    created_at timestamptz not null default now(), updated_at timestamptz not null default now()
  )`);
  await prisma.$executeRawUnsafe(`create table if not exists v2_initiatives (
    id text primary key, title text not null, summary text not null,
    goal_amount numeric(12,2) not null check (goal_amount >= 0),
    raised_amount numeric(12,2) not null default 0 check (raised_amount >= 0),
    currency text not null default 'CHF', status text not null default 'Planifikuar',
    deadline date, image_url text, published boolean not null default false,
    created_at timestamptz not null default now(), updated_at timestamptz not null default now()
  )`);
  await prisma.$executeRawUnsafe(`create table if not exists v2_history (
    id text primary key, year integer not null check (year between 2010 and 2100),
    title text not null, description text not null, status text not null,
    source_label text not null, source_url text, published boolean not null default false,
    created_at timestamptz not null default now(), updated_at timestamptz not null default now()
  )`);
  return true;
});

export async function getCommunityInitiatives(includeUnpublished = false) {
  if (!(await ensureCommunityTables())) return [] as CommunityInitiative[];
  return prisma.$queryRaw<Array<CommunityInitiative>>`select id,title,summary,goal_amount::text as "goalAmount",raised_amount::text as "raisedAmount",currency,status,deadline::text as deadline,image_url as "imageUrl",published,created_at as "createdAt",updated_at as "updatedAt" from v2_initiatives where (${includeUnpublished}=true or published=true) order by created_at desc`;
}

export async function getCommunityProposals() {
  if (!(await ensureCommunityTables())) return [] as CommunityProposal[];
  return prisma.$queryRaw<Array<CommunityProposal>>`select id,full_name as "fullName",email,phone,title,description,category,location,status,created_at as "createdAt",updated_at as "updatedAt" from v2_proposals order by created_at desc`;
}

export async function getCommunityHistory(includeUnpublished = false) {
  if (!(await ensureCommunityTables())) return [] as CommunityHistory[];
  return prisma.$queryRaw<Array<CommunityHistory>>`select id,year,title,description,status,source_label as "sourceLabel",source_url as "sourceUrl",published,created_at as "createdAt",updated_at as "updatedAt" from v2_history where (${includeUnpublished}=true or published=true) order by year desc,created_at desc`;
}
