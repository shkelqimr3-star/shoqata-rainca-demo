import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { readV2Members } from "@/lib/v2-members";

export function normalizedMemberName(name: string) {
  return name.normalize("NFKD").replace(/\p{Mark}/gu, "").trim().replace(/\s+/g, " ").toLocaleLowerCase("sq");
}

export function rosterWrite<T>(write: (tx: Prisma.TransactionClient) => Promise<T>) {
  return prisma.$transaction(async tx => {
    await tx.$queryRaw`select pg_advisory_xact_lock(183761040)::text`;
    return write(tx);
  });
}

export async function registerV2Member(tx: Prisma.TransactionClient, firstName: string, lastName: string, neighborhood: string | null) {
  const { members, databaseMode } = await readV2Members(tx);
  if (!databaseMode) return { error: "database" } as const;

  const normalized = normalizedMemberName(`${firstName} ${lastName}`);
  if (members.some(member => normalizedMemberName(`${member.firstName} ${member.lastName}`) === normalized)) {
    return { error: "duplicate" } as const;
  }
  // Legacy member rows can represent multiple payment years for one person.
  // Reserve those existing identities for reconciliation instead of creating another profile.
  const legacy = await tx.member.findMany({
    where: { OR: [
      { notes: null },
      { NOT: [{ notes: { startsWith: "V2_PROFILE:" } }, { notes: { startsWith: "V2_OVERRIDE:" } }] }
    ] },
    select: { name: true, surname: true }
  });
  if (legacy.some(member => normalizedMemberName(`${member.name} ${member.surname}`) === normalized)) {
    return { error: "legacy" } as const;
  }
  const sourceNo = members.reduce((max, member) => Math.max(max, member.sourceNo), 0) + 1;
  let sourceIndex = Date.now();
  while (members.some(member => member.sourceIndex === sourceIndex)) sourceIndex += 1;
  await tx.member.create({ data: {
    name: firstName, surname: lastName, city: neighborhood,
    notes: `V2_PROFILE:${sourceIndex}:${sourceNo}:NEW`,
    status: "APPROVED", isPublic: false, publicVisibleAmount: false
  } });
  return { sourceIndex } as const;
}

export function validMemberNames(firstName: string, lastName: string) {
  return Boolean(firstName && lastName && firstName.length <= 120 && lastName.length <= 120);
}
