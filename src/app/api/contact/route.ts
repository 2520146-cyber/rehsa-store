import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { rateLimit } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  contact: z.string().trim().min(5).max(120),
  message: z.string().trim().min(5).max(2000),
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  const rl = rateLimit(`contact:${ip}`, 5);
  if (!rl.ok) return NextResponse.json({ ok: false, error: "Too many messages. Please try again later." }, { status: 429 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Please complete all fields." }, { status: 400 });

  await prisma.contactMessage.create({ data: parsed.data });
  return NextResponse.json({ ok: true });
}
