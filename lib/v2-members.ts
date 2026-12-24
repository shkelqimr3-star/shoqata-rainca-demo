import { databaseUrl } from "@/lib/runtime-config";
import { cache } from "react";
import { Prisma } from "@prisma/client";
import type { MemberRecord, PaymentYear } from "@/data/member-records";
import { prisma } from "@/lib/prisma";
import { isPaymentYear, paymentCalendar } from "@/lib/membership-years";

export type V2PaymentOverride = {
  id: string;
  sourceIndex: number;
  year: PaymentYear;
  amount: number;
  currency: string;
  method: string;
  updatedAt: Date;
};

type V2Profile = {
  id: string;
  sourceIndex: number;
  sourceNo: number;
  kind: "BASE" | "NEW";
  firstName: string;
  lastName: string;
  neighborhood: string | null;
  archived: boolean;
  isPublic: boolean;
  updatedAt: Date;
};

type RosterMember = MemberRecord & { isPublic: boolean };

function unavailable() {
  return {
    members: [] as RosterMember[],
    calendar: paymentCalendar(),
    databaseMode: false,
    overrides: [] as V2PaymentOverride[],
    profiles: [] as V2Profile[]
  };
}

function numberValue(value: unknown) {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value) || 0;
  if (value && typeof value === "object" && "toString" in value) return Number(String(value)) || 0;
  return 0;
}

function parseOverride(note: string | null | undefined) {
  if (!note) return null;
  const match = note.match(/^V2_OVERRIDE:(\d+):(\d{4})(?::([^:]+))?$/);
  if (!match || !isPaymentYear(match[2])) return null;
  return {
    sourceIndex: Number(match[1]),
    year: match[2],
    method: match[3] || "bank"
  };
}

function parseProfile(note: string | null | undefined) {
  if (!note) return null;
  const match = note.match(/^V2_PROFILE:(\d+):(\d+):(BASE|NEW)$/);
  if (!match) return null;
  return {
    sourceIndex: Number(match[1]),
    sourceNo: Number(match[2]),
    kind: match[3] as "BASE" | "NEW"
  };
}

export async function readV2Members(db: Prisma.TransactionClient) {
  const base = await db.v2MemberSnapshot.findMany();
  if (!base.length) return unavailable();

  const members = new Map<number, RosterMember>(base.map(row => {
    const payments: Record<PaymentYear, number> = {};
    if (row.payments && typeof row.payments === "object" && !Array.isArray(row.payments)) {
      for (const [year, amount] of Object.entries(row.payments)) {
        if (isPaymentYear(year) && typeof amount === "number") payments[year] = amount;
      }
    }
    const sourceIndex = Number(row.sourceIndex);
    return [sourceIndex, {
      sourceIndex, sourceNo: row.sourceNo, firstName: row.firstName, lastName: row.lastName,
      neighborhood: null, archived: false, isNew: false, isPublic: row.isPublic, payments
    }];
  }));

  const rows = await db.member.findMany({
    where: {
      OR: [
        { notes: { startsWith: "V2_OVERRIDE:" } },
        { notes: { startsWith: "V2_PROFILE:" } }
      ]
    },
    select: { id: true, name: true, surname: true, city: true, notes: true, status: true,
      isPublic: true, amountPaid: true, currency: true, updatedAt: true },
    orderBy: [{ updatedAt: "asc" }, { id: "asc" }]
  });

  const profiles: V2Profile[] = [];
  for (const row of rows) {
    const parsed = parseProfile(row.notes);
    if (!parsed) continue;

    const profile: V2Profile = {
      id: row.id,
      sourceIndex: parsed.sourceIndex,
      sourceNo: parsed.sourceNo,
      kind: parsed.kind,
      firstName: row.name,
      lastName: row.surname,
      neighborhood: row.city || null,
      archived: row.status === "ARCHIVED",
      isPublic: row.isPublic,
      updatedAt: row.updatedAt
    };
    profiles.push(profile);

    const member = members.get(parsed.sourceIndex);
    if (!member && parsed.kind === "NEW") {
      members.set(parsed.sourceIndex, {
        sourceIndex: parsed.sourceIndex,
        sourceNo: parsed.sourceNo,
        firstName: row.name,
        lastName: row.surname,
        neighborhood: row.city || null,
        archived: row.status === "ARCHIVED",
        isNew: true,
        isPublic: row.isPublic,
        payments: {},
        blankYears: []
      });
    } else if (member) {
      member.sourceNo = parsed.sourceNo;
      member.firstName = row.name || member.firstName;
      member.lastName = row.surname || member.lastName;
      member.neighborhood = row.city || null;
      member.archived = row.status === "ARCHIVED";
      member.isNew = parsed.kind === "NEW";
      if (member.isNew) member.isPublic = row.isPublic;
    }
  }

  const overrides: V2PaymentOverride[] = [];
  for (const row of rows) {
    const parsed = parseOverride(row.notes);
    if (!parsed) continue;
    const member = members.get(parsed.sourceIndex);
    if (!member) continue;
    const amount = numberValue(row.amountPaid);
    member.payments[parsed.year] = amount;
    member.blankYears = (member.blankYears || []).filter((year) => year !== parsed.year);
    overrides.push({
      id: row.id,
      sourceIndex: parsed.sourceIndex,
      year: parsed.year,
      amount,
      currency: row.currency || "CHF",
      method: parsed.method,
      updatedAt: row.updatedAt
    });
  }

  const sorted = [...members.values()].sort((a, b) => a.sourceNo - b.sourceNo || a.sourceIndex - b.sourceIndex);
  return { members: sorted, databaseMode: true, overrides, profiles,
    calendar: paymentCalendar(new Date(), overrides.map(row => row.year)) };
}

export const getV2Members = cache(async function getV2Members() {
  if (!databaseUrl) return unavailable();
  try {
    return await prisma.$transaction(readV2Members, { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead });
  } catch {
    return unavailable();
  }
});
