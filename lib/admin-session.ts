import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { databaseUrl } from "@/lib/runtime-config";

const maxAge = 8 * 60 * 60;
const tokenPattern = /^[A-Za-z0-9_-]{43}$/;
type Panel = "legacy" | "v2";

function cookieName(panel: Panel) {
  return `rainca_admin_session_${panel}`;
}

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function passwordBinding(token: string, password: string) {
  return createHmac("sha256", token).update(password).digest("hex");
}

export function matchesAdminPassword(provided: string, configured: string | undefined) {
  const expected = configured?.trim();
  return Boolean(expected && provided.length <= 1024 &&
    timingSafeEqual(Buffer.from(digest(provided.trim())), Buffer.from(digest(expected))));
}

export async function createAdminSession(panel: Panel, configured: string | undefined) {
  const password = configured?.trim();
  if (!password || !databaseUrl) return false;
  try {
    const store = await cookies();
    const previous = store.get(cookieName(panel))?.value;
    const token = randomBytes(32).toString("base64url");
    await prisma.$transaction([
      prisma.adminSession.deleteMany({ where: {
        OR: [{ expiresAt: { lte: new Date() } },
          ...(previous && tokenPattern.test(previous) ? [{ tokenHash: digest(previous), panel }] : [])]
      } }),
      prisma.adminSession.create({ data: {
        panel, tokenHash: digest(token), passwordTag: passwordBinding(token, password),
        expiresAt: new Date(Date.now() + maxAge * 1000)
      } })
    ]);
    store.set(cookieName(panel), token, {
      path: "/", httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", maxAge
    });
    return true;
  } catch {
    return false;
  }
}

export async function hasAdminSession(panel: Panel, configured: string | undefined) {
  const password = configured?.trim();
  if (!password || !databaseUrl) return false;
  const token = (await cookies()).get(cookieName(panel))?.value;
  if (!token || !tokenPattern.test(token)) return false;
  try {
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash: digest(token), panel, expiresAt: { gt: new Date() } },
      select: { passwordTag: true }
    });
    return !!session && session.passwordTag === passwordBinding(token, password);
  } catch {
    return false;
  }
}

export async function revokeAdminSession(panel: Panel) {
  const store = await cookies();
  const token = store.get(cookieName(panel))?.value;
  if (databaseUrl && token && tokenPattern.test(token)) {
    await prisma.adminSession.deleteMany({ where: { tokenHash: digest(token), panel } });
  }
  store.delete(cookieName(panel));
}
