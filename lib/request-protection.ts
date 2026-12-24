import { createHmac, randomInt } from "node:crypto";
import { isIP } from "node:net";
import { prisma } from "@/lib/prisma";
import { databaseUrl, legacyAdminPassword, v2AdminPassword } from "@/lib/runtime-config";

export function trustedFormOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return request.headers.get("sec-fetch-site") !== "cross-site" &&
    (!origin || origin === new URL(request.url).origin);
}

export async function boundedForm(request: Request, maxBytes: number) {
  if (Number(request.headers.get("content-length")) > maxBytes) return "large" as const;
  const type = request.headers.get("content-type") || "";
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)(?:;|$)/i.test(type)) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        return "large" as const;
      }
      chunks.push(value);
    }
    const body = Buffer.concat(chunks, size);
    return await new Response(body, { headers: { "Content-Type": type } }).formData();
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function formText(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function requestAddress(headers: Pick<Headers, "get">) {
  // Vercel overwrites this header with the connection address. Never trust a
  // caller-controlled X-Forwarded-For or X-Real-IP chain.
  if (!process.env.VERCEL) return "local";
  const ip = headers.get("x-vercel-forwarded-for")?.trim() || "";
  return isIP(ip) ? ip : "unknown";
}

export async function takeRequestSlot(scope: string, identity: string, maxHits: number, minutes: number) {
  const secret = v2AdminPassword?.trim() || legacyAdminPassword?.trim();
  if (!databaseUrl || !secret) return "unavailable";
  const key = createHmac("sha256", secret).update(JSON.stringify([scope, identity])).digest("hex");
  try {
    const [row] = await prisma.$queryRaw<{ hits: number }[]>`
      insert into "RequestLimit" as current ("key", "hits", "expiresAt")
      values (${key}, 1, timezone('UTC', now()) + make_interval(mins => ${minutes}::int))
      on conflict ("key") do update set
        "hits" = case when current."expiresAt" <= timezone('UTC', now()) then 1 else current."hits" + 1 end,
        "expiresAt" = case when current."expiresAt" <= timezone('UTC', now())
          then excluded."expiresAt" else current."expiresAt" end
      where current."expiresAt" <= timezone('UTC', now()) or current."hits" < ${maxHits}::int
      returning "hits"
    `;
    if (row && randomInt(100) === 0) {
      await prisma.requestLimit.deleteMany({ where: { expiresAt: { lte: new Date() } } }).catch(() => undefined);
    }
    return row ? "ok" : "limited";
  } catch {
    return "unavailable";
  }
}

export async function takeAdminLoginSlot(headers: Pick<Headers, "get">) {
  const address = await takeRequestSlot("admin-login-address", requestAddress(headers), 8, 15);
  if (address !== "ok") return address;
  return takeRequestSlot("admin-login-total", "all", 80, 15);
}
