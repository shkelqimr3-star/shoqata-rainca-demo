import { readFile } from "node:fs/promises";
import ts from "typescript";
import { PrismaClient } from "@prisma/client";

const [sourcePath, authorizationPath, apply] = process.argv.slice(2);
if (!sourcePath || !authorizationPath || (apply && apply !== "--apply")) {
  console.error("Usage: node scripts/import-member-snapshot.mjs SNAPSHOT.ts AUTHORIZED_IDS.json [--apply]");
  process.exit(1);
}

const years = ["2023", "2024", "2025", "2026"];
const source = ts.createSourceFile("snapshot.ts", await readFile(sourcePath, "utf8"), ts.ScriptTarget.Latest);
const declaration = source.statements
  .filter(ts.isVariableStatement)
  .flatMap(statement => [...statement.declarationList.declarations])
  .find(item => item.name.getText(source) === "rows");
if (!declaration?.initializer || !ts.isArrayLiteralExpression(declaration.initializer)) {
  throw new Error("Missing membership snapshot rows");
}
const rows = JSON.parse(declaration.initializer.getText(source));
const authorizedIds = JSON.parse(await readFile(authorizationPath, "utf8"));
if (!Array.isArray(authorizedIds) || authorizedIds.some(id => !Number.isSafeInteger(id))) {
  throw new Error("The authorization file must contain an array of stable numeric sourceIndex values");
}
const allowed = new Set(authorizedIds);
const ids = new Set();
const numbers = new Set();
const records = rows.map(([sourceIndex, sourceNo, firstName, lastName, ...amounts], index) => {
  if (
    !Number.isSafeInteger(sourceIndex) || sourceIndex < 1 || ids.has(sourceIndex) ||
    !Number.isSafeInteger(sourceNo) || sourceNo < 1 || numbers.has(sourceNo) ||
    typeof firstName !== "string" || !firstName.trim() || typeof lastName !== "string" || !lastName.trim() ||
    amounts.length !== years.length || amounts.some(amount => amount !== null && (!Number.isFinite(amount) || amount < 0))
  ) throw new Error(`Invalid snapshot row ${index + 1}`);

  ids.add(sourceIndex);
  numbers.add(sourceNo);
  return {
    sourceIndex: BigInt(sourceIndex), sourceNo, firstName, lastName,
    payments: Object.fromEntries(years.map((year, i) => [year, amounts[i]])),
    isPublic: allowed.has(sourceIndex)
  };
});
if (!records.length || allowed.size !== authorizedIds.length || [...allowed].some(id => !ids.has(id))) {
  throw new Error("Empty snapshot or invalid authorization list");
}
console.log(JSON.stringify({
  rows: records.length,
  authorized: allowed.size,
  historical: Object.fromEntries(years.map(year => {
    const amounts = records.map(record => record.payments[year]).filter(amount => amount !== null);
    return [year, { recorded: amounts.length, paid: amounts.filter(amount => amount > 0).length,
      total: amounts.reduce((sum, amount) => sum + amount, 0) }];
  }))
}));

if (apply === "--apply") {
  if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL to the intended direct connection first");
  const prisma = new PrismaClient();
  try {
    await prisma.$transaction(async tx => {
      await tx.$queryRaw`select pg_advisory_xact_lock(183761040)::text`;
      const existing = await tx.v2MemberSnapshot.count();
      if (existing) {
        const matching = await tx.v2MemberSnapshot.count({
          where: { sourceIndex: { in: records.map(record => record.sourceIndex) } }
        });
        if (existing !== records.length || matching !== existing) throw new Error("Existing snapshot differs. Review before changing it.");
        console.log("Snapshot already imported. Current publication permissions were preserved.");
        return;
      }
      const result = await tx.v2MemberSnapshot.createMany({ data: records });
      if (result.count !== records.length) throw new Error("Snapshot import incomplete");
      console.log("Snapshot imported.");
    });
  } finally {
    await prisma.$disconnect();
  }
}
