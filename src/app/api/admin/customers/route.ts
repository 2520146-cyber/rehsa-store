import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireAdmin, adminName } from "@/lib/admin-guard";

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("notes"), customerId: z.string(), notes: z.string().trim().max(1000) }),
  z.object({ action: z.literal("status"), customerId: z.string(), status: z.enum(["active", "blocked"]) }),
]);

export async function POST(req: Request) {
  const guard = await requireAdmin("customers");
  if ("error" in guard) return guard.error;
  const actor = adminName(guard.admin);

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const d = parsed.data;

  const customer = await prisma.customer.findUnique({ where: { id: d.customerId } });
  if (!customer) return NextResponse.json({ error: "Customer not found." }, { status: 404 });

  if (d.action === "notes") {
    await prisma.customer.update({ where: { id: d.customerId }, data: { notes: d.notes } });
  } else {
    await prisma.customer.update({ where: { id: d.customerId }, data: { status: d.status } });
    await prisma.auditLog.create({ data: { actor, action: "customer.status", detail: `${customer.name} → ${d.status}` } });
  }
  return NextResponse.json({ ok: true });
}
