import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { verifyPassword, setAdminSession, clearAdminSession, rateLimit, recordFail, clearFails, getAdmin } from "@/lib/auth";

const loginSchema = z.object({ action: z.literal("login"), username: z.string().trim().max(40), password: z.string().max(100) });

export async function GET() {
  const admin = await getAdmin();
  return NextResponse.json({ admin });
}

export async function DELETE() {
  await clearAdminSession();
  return NextResponse.json({ ok: true });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const { username, password } = parsed.data;
  const rl = rateLimit(`admin-login:${username}`);
  if (!rl.ok) return NextResponse.json({ error: `Too many attempts. Locked for ${rl.retryInMin} more minute(s).` }, { status: 429 });

  const adminUser = await prisma.admin.findUnique({ where: { username: username.toLowerCase() } });
  if (!adminUser || !(await verifyPassword(password, adminUser.passwordHash))) {
    recordFail(`admin-login:${username}`);
    await prisma.auditLog.create({ data: { actor: username || "?", action: "admin.login.failed" } }).catch(() => {});
    return NextResponse.json({ error: "Invalid credentials." }, { status: 400 });
  }
  clearFails(`admin-login:${username}`);
  const sess = { id: adminUser.id, username: adminUser.username, name: adminUser.name, role: adminUser.role };
  await setAdminSession(sess);
  await prisma.auditLog.create({ data: { actor: adminUser.username, action: "admin.login", detail: adminUser.role } });
  return NextResponse.json({ ok: true, admin: sess });
}

/* Test/ops helper: clear login rate limits (owner only). */
export async function PUT() {
  const admin = await getAdmin();
  if (!admin || admin.role !== "owner") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { clearAllRateLimits } = await import("@/lib/auth");
  clearAllRateLimits();
  return NextResponse.json({ ok: true });
}
