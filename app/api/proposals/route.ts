import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { ensureCommunityTables } from "@/lib/community";
import { prisma } from "@/lib/prisma";

function value(form: FormData, key: string) { return String(form.get(key) || "").trim(); }

export async function POST(request: Request) {
  const form = await request.formData();
  if (value(form,"website")) return NextResponse.json({ok:true});
  const fullName=value(form,"fullName"), email=value(form,"email"), phone=value(form,"phone"), title=value(form,"title"), description=value(form,"description"), category=value(form,"category"), location=value(form,"location");
  const consent=form.get("consent")==="on";
  if (!fullName || fullName.length>120 || !/^\S+@\S+\.\S+$/.test(email) || email.length>160 || !title || title.length>160 || description.length<30 || description.length>2500 || !category || !consent) return NextResponse.json({error:"validation"},{status:400});
  if (!(await ensureCommunityTables())) return NextResponse.json({error:"database"},{status:503});
  await prisma.$executeRawUnsafe(`insert into v2_proposals (id,full_name,email,phone,title,description,category,location,consent) values ($1,$2,$3,$4,$5,$6,$7,$8,true)`,randomUUID(),fullName,email,phone||null,title,description,category,location||null);
  return NextResponse.json({ok:true},{status:201});
}
