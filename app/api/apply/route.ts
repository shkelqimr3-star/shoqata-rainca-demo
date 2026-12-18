import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function text(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

export async function POST(request: Request) {
  const formData = await request.formData();
  const fullName = text(formData, "fullName");
  const email = text(formData, "email");

  if (!fullName || fullName.length > 120 || email.length > 160 || !/^\S+@\S+\.\S+$/.test(email)) {
    return NextResponse.redirect(new URL("/behu-anetar?gabim=1", request.url), 303);
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.redirect(new URL("/behu-anetar?gabim=1", request.url), 303);
  }
  try {
    await prisma.membershipApplication.create({
      data: {
        fullName,
        email,
        phone: text(formData, "phone").slice(0, 60),
        city: text(formData, "city").slice(0, 120),
        country: text(formData, "country").slice(0, 120),
        message: text(formData, "message").slice(0, 2000)
      }
    });
  } catch {
    return NextResponse.redirect(new URL("/behu-anetar?gabim=1", request.url), 303);
  }

  return NextResponse.redirect(new URL("/behu-anetar?saved=1", request.url), 303);
}
