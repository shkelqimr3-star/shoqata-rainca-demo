import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { boundedForm, formText, requestAddress, takeRequestSlot, trustedFormOrigin } from "@/lib/request-protection";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const back = (query: string) => NextResponse.redirect(new URL(`/behu-anetar?${query}`, request.url), 303);
  if (!trustedFormOrigin(request)) return new NextResponse(null, { status: 403 });
  const form = await boundedForm(request, 16_384);
  if (!form || form === "large") return back("gabim=1");
  if (formText(form, "website")) return back("saved=1");

  const fullName = formText(form, "fullName");
  const email = formText(form, "email").toLowerCase();
  if (!fullName || fullName.length > 120 || email.length > 160 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return back("gabim=1");
  }

  const slot = await takeRequestSlot("application", requestAddress(request.headers), 8, 15);
  if (slot !== "ok") return back(slot === "limited" ? "gabim=rate" : "gabim=1");
  try {
    await prisma.$transaction(async tx => {
      await tx.$queryRaw`select pg_advisory_xact_lock(hashtextextended(${`rainca-application:${email}`}, 0))::text`;
      const [existing] = await tx.$queryRaw<{ id: string }[]>`
        select id from "MembershipApplication" where lower(btrim(email)) = ${email}
          and status in ('NEW','REVIEWING','APPROVED') limit 1
      `;
      if (existing) return;
      await tx.membershipApplication.create({ data: {
        fullName, email,
        phone: formText(form, "phone").slice(0, 60) || null,
        city: formText(form, "city").slice(0, 120) || null,
        country: formText(form, "country").slice(0, 120) || null,
        message: formText(form, "message").slice(0, 2000) || null
      } });
    });
    return back("saved=1");
  } catch {
    return back("gabim=1");
  }
}
