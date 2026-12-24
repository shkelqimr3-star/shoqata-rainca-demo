import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { ensureCommunityTables } from "@/lib/community";
import { prisma } from "@/lib/prisma";

import { boundedForm, formText, requestAddress, takeRequestSlot, trustedFormOrigin } from "@/lib/request-protection";
const categories = new Set(["Infrastrukturë", "Arsim", "Rini & Sport", "Humanitare", "Komunitet", "Kulturë", "Tjetër"]);

export async function POST(request: Request) {
  if (!trustedFormOrigin(request)) return NextResponse.json({error:"origin"},{status:403});
  const form = await boundedForm(request, 16_384);
  if (form === "large") return NextResponse.json({error:"size"},{status:413});
  if (!form) return NextResponse.json({error:"validation"},{status:400});
  if (formText(form,"website")) return NextResponse.json({ok:true});
  const fullName=formText(form,"fullName"), email=formText(form,"email"), phone=formText(form,"phone"), title=formText(form,"title"), description=formText(form,"description"), category=formText(form,"category"), location=formText(form,"location");
  const consent=form.get("consent")==="on";
  if (!fullName || fullName.length>120 || !/^\S+@\S+\.\S+$/.test(email) || email.length>160 || !title || title.length>160 || description.length<30 || description.length>2500 || !categories.has(category) || phone.length>50 || location.length>180 || !consent) return NextResponse.json({error:"validation"},{status:400});
  const slot = await takeRequestSlot("proposal", requestAddress(request.headers), 10, 15);
  if (slot !== "ok") return NextResponse.json({error:slot},{status:slot === "limited" ? 429 : 503});
  try {
    if (!(await ensureCommunityTables())) return NextResponse.json({error:"database"},{status:503});
    await prisma.$executeRaw`insert into v2_proposals (id,full_name,email,phone,title,description,category,location,consent)
      values (${randomUUID()},${fullName},${email},${phone||null},${title},${description},${category},${location||null},true)`;
    return NextResponse.json({ok:true},{status:201});
  } catch {
    return NextResponse.json({error:"database"},{status:503});
  }
}
