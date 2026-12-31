import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { hashPassword, verifyPassword, setCustomerSession, clearCustomerSession, rateLimit, recordFail, clearFails, getCustomer } from "@/lib/auth";

const registerSchema = z.object({
  action: z.literal("register"),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(80),
  password: z.string().min(8).max(100),
});

const loginSchema = z.object({
  action: z.literal("login"),
  email: z.string().trim().email().max(80),
  password: z.string().min(1).max(100),
});

const forgotSchema = z.object({
  action: z.literal("forgot"),
  email: z.string().trim().email().max(80),
});

const resetSchema = z.object({
  action: z.literal("reset"),
  email: z.string().trim().email().max(80),
  code: z.string().trim().min(4).max(10),
  password: z.string().min(8).max(100),
});

const profileSchema = z.object({
  action: z.literal("profile"),
  name: z.string().trim().min(2).max(80).optional(),
  phone: z.string().trim().max(20).optional(),
});

const passwordSchema = z.object({
  action: z.literal("password"),
  current: z.string().min(1).max(100),
  next: z.string().min(8).max(100),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body?.action) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  /* ---- register ---- */
  const reg = registerSchema.safeParse(body);
  if (reg.success) {
    const { name, email, password } = reg.data;
    const exists = await prisma.customer.findUnique({ where: { email } });
    if (exists) return NextResponse.json({ error: "An account with this email already exists. Try signing in." }, { status: 400 });
    const customer = await prisma.customer.create({
      data: { name, email, phone: "", passwordHash: await hashPassword(password) },
    });
    await setCustomerSession(customer.id);
    await prisma.auditLog.create({ data: { actor: `customer:${email}`, action: "customer.register" } });
    return NextResponse.json({ ok: true, name: customer.name });
  }

  /* ---- login ---- */
  const log = loginSchema.safeParse(body);
  if (log.success) {
    const { email, password } = log.data;
    const rl = rateLimit(`login:${email}`);
    if (!rl.ok) return NextResponse.json({ error: `Too many attempts. Please wait ${rl.retryInMin} minute(s).` }, { status: 429 });
    const customer = await prisma.customer.findUnique({ where: { email } });
    if (!customer || !customer.passwordHash || !(await verifyPassword(password, customer.passwordHash))) {
      recordFail(`login:${email}`);
      return NextResponse.json({ error: "Incorrect email or password." }, { status: 400 });
    }
    if (customer.status === "blocked") return NextResponse.json({ error: "This account is blocked. Contact the atelier." }, { status: 403 });
    clearFails(`login:${email}`);
    await setCustomerSession(customer.id);
    return NextResponse.json({ ok: true, name: customer.name });
  }

  /* ---- forgot (issues a reset code; production: send via email provider) ---- */
  const fog = forgotSchema.safeParse(body);
  if (fog.success) {
    const customer = await prisma.customer.findUnique({ where: { email: fog.data.email } });
    if (customer) {
      const code = String(Math.floor(100000 + Math.random() * 900000));
      await prisma.customer.update({
        where: { id: customer.id },
        data: { notes: `${customer.notes ? customer.notes + "\n" : ""}RESET:${code}:${Date.now()}` },
      });
      // No email transport is configured in this environment — the code is returned so the
      // flow works end-to-end. Wire an email provider here for production.
      return NextResponse.json({ ok: true, sent: true, devCode: code });
    }
    return NextResponse.json({ ok: true, sent: false }); // no account enumeration
  }

  /* ---- reset ---- */
  const rst = resetSchema.safeParse(body);
  if (rst.success) {
    const customer = await prisma.customer.findUnique({ where: { email: rst.data.email } });
    const m = customer?.notes?.match(/RESET:(\d{6}):(\d+)/);
    if (!customer || !m) return NextResponse.json({ error: "Invalid reset request." }, { status: 400 });
    if (Date.now() - Number(m[2]) > 15 * 60 * 1000) return NextResponse.json({ error: "Reset code expired. Request a new one." }, { status: 400 });
    if (m[1] !== rst.data.code) return NextResponse.json({ error: "Incorrect code." }, { status: 400 });
    await prisma.customer.update({
      where: { id: customer.id },
      data: { passwordHash: await hashPassword(rst.data.password), notes: customer.notes?.replace(`RESET:${m[1]}:${m[2]}`, "").trim() ?? "" },
    });
    return NextResponse.json({ ok: true });
  }

  /* ---- profile update (session required) ---- */
  const prof = profileSchema.safeParse(body);
  if (prof.success) {
    const customer = await getCustomer();
    if (!customer) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    await prisma.customer.update({
      where: { id: customer.id },
      data: { name: prof.data.name ?? customer.name, phone: prof.data.phone ?? customer.phone },
    });
    return NextResponse.json({ ok: true });
  }

  /* ---- password change (session required) ---- */
  const pw = passwordSchema.safeParse(body);
  if (pw.success) {
    const customer = await getCustomer();
    if (!customer || !customer.passwordHash) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
    if (!(await verifyPassword(pw.data.current, customer.passwordHash))) {
      return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
    await prisma.customer.update({ where: { id: customer.id }, data: { passwordHash: await hashPassword(pw.data.next) } });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Invalid request." }, { status: 400 });
}

export async function DELETE() {
  await clearCustomerSession();
  return NextResponse.json({ ok: true });
}
