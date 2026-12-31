import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireAdmin, adminName } from "@/lib/admin-guard";

const schema = z.object({
  orderNumber: z.string().trim().min(4).max(30),
  action: z.enum(["status", "verify-payment", "reject-payment", "note"]),
  status: z.enum(["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"]).optional(),
  reason: z.string().trim().max(300).optional(),
  note: z.string().trim().min(1).max(500).optional(),
});

export async function POST(req: Request) {
  const guard = await requireAdmin("orders");
  if ("error" in guard) return guard.error;
  const admin = guard.admin;

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const { orderNumber, action } = parsed.data;

  const order = await prisma.order.findUnique({ where: { orderNumber: orderNumber.toUpperCase() } });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  const actor = adminName(admin);

  if (action === "status") {
    const next = parsed.data.status!;
    if (next === order.status) return NextResponse.json({ ok: true });
    // COD collection is recorded when the parcel is delivered
    const payStatusUpdate =
      next === "delivered" && order.payMethod === "cod" && order.payStatus === "unpaid"
        ? { payStatus: "verified" as const }
        : {};
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: next,
        ...payStatusUpdate,
        events: {
          create: { actor, action: `Status: ${order.status} → ${next}${payStatusUpdate.payStatus ? " · COD collected" : ""}` },
        },
      },
    });
    await prisma.auditLog.create({ data: { actor, action: "order.status", detail: `${order.orderNumber}: ${order.status} → ${next}` } });
    return NextResponse.json({ ok: true });
  }

  if (action === "verify-payment") {
    if (order.payMethod !== "easypaisa") return NextResponse.json({ error: "Not an Easypaisa order." }, { status: 400 });
    if (order.payStatus === "verified") return NextResponse.json({ error: "Payment is already verified." }, { status: 400 });
    await prisma.order.update({
      where: { id: order.id },
      data: {
        payStatus: "verified",
        status: order.status === "pending" ? "confirmed" : order.status,
        events: { create: { actor, action: "Payment verified — order auto-confirmed" } },
      },
    });
    await prisma.auditLog.create({ data: { actor, action: "payment.verified", detail: `${order.orderNumber} · tid ${order.tid ?? "—"}` } });
    return NextResponse.json({ ok: true });
  }

  if (action === "reject-payment") {
    await prisma.order.update({
      where: { id: order.id },
      data: {
        payStatus: "rejected",
        events: { create: { actor, action: `Payment proof rejected${parsed.data.reason ? " — " + parsed.data.reason : ""}` } },
      },
    });
    await prisma.auditLog.create({ data: { actor, action: "payment.rejected", detail: `${order.orderNumber} · ${parsed.data.reason ?? ""}` } });
    return NextResponse.json({ ok: true });
  }

  // note
  await prisma.order.update({
    where: { id: order.id },
    data: { events: { create: { actor, action: `Note: ${parsed.data.note}` } } },
  });
  return NextResponse.json({ ok: true });
}
