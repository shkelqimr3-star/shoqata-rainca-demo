import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { getV2Members } from "@/lib/v2-members";
import { memberBinding, newPortalToken, normalizePortalToken, tokenDigest } from "@/lib/portal-crypto";

const COOKIE = "rainca_member_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;

export function portalConfigured() {
  // Preview deployments may share the same database. Never issue real credentials there.
  return Boolean(process.env.DATABASE_URL) && process.env.VERCEL_ENV !== "preview";
}

export async function initializePortal() {
  if (!portalConfigured()) return false;
  await prisma.$transaction(async tx => {
    await tx.$queryRaw`select pg_advisory_xact_lock(183761029)::text`;
    await tx.$executeRaw`create table if not exists v2_portal_accounts (
      source_index text primary key,
      binding text not null,
      code_hash text unique,
      session_hash text unique,
      session_expires timestamptz,
      email text,
      phone text,
      country text,
      created_at timestamptz not null default now(),
      issued_at timestamptz not null default now(),
      last_login timestamptz,
      contact_updated_at timestamptz
    )`;
    await tx.$executeRaw`create table if not exists v2_portal_proposal_links (
      proposal_id text primary key,
      source_index text not null,
      binding text not null,
      created_at timestamptz not null default now()
    )`;
  });
  return true;
}

type Account = { sourceIndex: string; binding: string; email: string | null; phone: string | null; country: string | null; active: boolean; issuedAt: Date; lastLogin: Date | null; contactUpdatedAt: Date | null };

export async function listPortalAccounts() {
  return prisma.$queryRaw<Account[]>`select source_index as "sourceIndex", binding, email, phone, country, code_hash is not null as active, issued_at as "issuedAt", last_login as "lastLogin", contact_updated_at as "contactUpdatedAt" from v2_portal_accounts order by issued_at desc`;
}

export async function issuePortalCode(sourceIndex: number) {
  if (!portalConfigured()) return null;
  const { members, databaseMode } = await getV2Members();
  const member = databaseMode && members.find(m => m.sourceIndex === sourceIndex && !m.archived);
  if (!member) return null;
  await initializePortal();
  const binding = memberBinding(member);
  const code = newPortalToken();
  await prisma.$executeRaw`insert into v2_portal_accounts (source_index,binding,code_hash)
    values (${String(sourceIndex)},${binding},${tokenDigest(code)})
    on conflict (source_index) do update set
      code_hash=excluded.code_hash, session_hash=null, session_expires=null, issued_at=now(), last_login=null,
      email=case when v2_portal_accounts.binding=excluded.binding then v2_portal_accounts.email else null end,
      phone=case when v2_portal_accounts.binding=excluded.binding then v2_portal_accounts.phone else null end,
      country=case when v2_portal_accounts.binding=excluded.binding then v2_portal_accounts.country else null end,
      contact_updated_at=case when v2_portal_accounts.binding=excluded.binding then v2_portal_accounts.contact_updated_at else null end,
      binding=excluded.binding`;
  return { code, name: member.firstName + " " + member.lastName };
}

export async function revokePortalCode(sourceIndex: string) {
  if (!portalConfigured()) return;
  await prisma.$executeRaw`update v2_portal_accounts set code_hash=null, session_hash=null, session_expires=null where source_index=${sourceIndex}`;
}

export async function loginPortalCode(input: string) {
  const code = normalizePortalToken(input);
  if (!code || !portalConfigured()) return false;
  const hash = tokenDigest(code);
  const accounts = await prisma.$queryRaw<Pick<Account,"sourceIndex"|"binding">[]>`select source_index as "sourceIndex",binding from v2_portal_accounts where code_hash=${hash}`;
  if (!accounts[0]) return false;
  const account = accounts[0];
  const { members, databaseMode } = await getV2Members();
  const member = databaseMode && members.find(m => String(m.sourceIndex) === account.sourceIndex && !m.archived);
  if (!member || memberBinding(member) !== account.binding) return false;
  const token = newPortalToken();
  const expiry = new Date(Date.now() + SESSION_SECONDS * 1000);
  // A concurrent revoke or reissue must prevent this login from succeeding.
  const changed = await prisma.$executeRaw`update v2_portal_accounts set session_hash=${tokenDigest(token)},session_expires=${expiry},last_login=now()
    where source_index=${account.sourceIndex} and code_hash=${hash} and binding=${account.binding}`;
  if (changed !== 1) return false;
  const store = await cookies();
  store.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/portali", maxAge: SESSION_SECONDS });
  return true;
}

export async function currentPortalMember() {
  if (!portalConfigured()) return null;
  const token = normalizePortalToken((await cookies()).get(COOKIE)?.value || "");
  if (!token) return null;
  try {
    const sessionHash = tokenDigest(token);
    const rows = await prisma.$queryRaw<Account[]>`select source_index as "sourceIndex",binding,email,phone,country,true as active,issued_at as "issuedAt",last_login as "lastLogin",contact_updated_at as "contactUpdatedAt" from v2_portal_accounts where session_hash=${sessionHash} and code_hash is not null and session_expires>now()`;
    const account = rows[0];
    if (!account) return null;
    const { members, databaseMode, calendar } = await getV2Members();
    const member = databaseMode && members.find(m => String(m.sourceIndex) === account.sourceIndex && !m.archived);
    if (!member || memberBinding(member) !== account.binding) return null;
    return { account, member, calendar, sessionHash };
  } catch { return null; }
}

export async function logoutPortal() {
  const store = await cookies();
  const token = normalizePortalToken(store.get(COOKIE)?.value || "");
  try {
    if (token && portalConfigured()) await prisma.$executeRaw`update v2_portal_accounts set session_hash=null,session_expires=null where session_hash=${tokenDigest(token)}`;
  } finally {
    store.set(COOKIE, "", { path: "/portali", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge: 0 });
  }
}
