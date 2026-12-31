import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireAdmin, adminName } from "@/lib/admin-guard";
import { hashPassword } from "@/lib/auth";

/* Password change + full JSON export (owner) */

export async function POST(req: Request) {
  const guard = await requireAdmin();
  if ("error" in guard) return guard.error;
  const body = await req.json().catch(() => null);
  const parsed = z.object({ next: z.string().min(8).max(100) }).safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });

  await prisma.admin.update({ where: { id: guard.admin.id }, data: { passwordHash: await hashPassword(parsed.data.next) } });
  await prisma.auditLog.create({ data: { actor: adminName(guard.admin), action: "admin.password", detail: guard.admin.username } });
  return NextResponse.json({ ok: true });
}
