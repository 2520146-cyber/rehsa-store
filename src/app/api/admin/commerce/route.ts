import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireAdmin, adminName } from "@/lib/admin-guard";

/* Coupons, shipping zones, checkout CMS (page key "checkout"), advance discount */

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("coupon-save"),
    code: z.string().trim().regex(/^[A-Z0-9]{3,15}$/),
    type: z.enum(["percent", "fixed"]),
    value: z.number().int().min(1),
    minOrder: z.number().int().min(0),
    expires: z.string().trim().max(10).optional().nullable(),
    usageLimit: z.number().int().min(1).nullable(),
    desc: z.string().trim().max(200),
    active: z.boolean(),
  }),
  z.object({ action: z.literal("coupon-toggle"), code: z.string() }),
  z.object({ action: z.literal("coupon-delete"), code: z.string() }),
  z.object({
    action: z.literal("zone-save"),
    city: z.string().trim().min(2).max(60),
    fee: z.number().int().min(0),
    days: z.string().trim().max(20),
    codAvailable: z.boolean(),
  }),
  z.object({ action: z.literal("zone-delete"), city: z.string() }),
  z.object({ action: z.literal("checkout-cms-save"), data: z.record(z.unknown()) }),
]);

export async function POST(req: Request) {
  const guard = await requireAdmin("discounts");
  if ("error" in guard) return guard.error;
  const actor = adminName(guard.admin);

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const d = parsed.data;

  switch (d.action) {
    case "coupon-save": {
      if (d.type === "percent" && d.value > 90) return NextResponse.json({ error: "Percentage above 90 is not allowed." }, { status: 400 });
      const data = {
        code: d.code, type: d.type, value: d.value, minOrder: d.minOrder,
        expires: d.expires ? new Date(d.expires) : null,
        usageLimit: d.usageLimit, desc: d.desc, active: d.active,
      };
      await prisma.coupon.upsert({ where: { code: d.code }, create: { ...data, used: 0 }, update: data });
      await prisma.auditLog.create({ data: { actor, action: "coupon.save", detail: d.code } });
      return NextResponse.json({ ok: true });
    }
    case "coupon-toggle": {
      const c = await prisma.coupon.findUnique({ where: { code: d.code } });
      if (!c) return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
      await prisma.coupon.update({ where: { code: d.code }, data: { active: !c.active } });
      return NextResponse.json({ ok: true });
    }
    case "coupon-delete": {
      await prisma.coupon.delete({ where: { code: d.code } }).catch(() => null);
      await prisma.auditLog.create({ data: { actor, action: "coupon.delete", detail: d.code } });
      return NextResponse.json({ ok: true });
    }
    case "zone-save": {
      await prisma.shippingZone.upsert({
        where: { city: d.city },
        create: { city: d.city, fee: d.fee, days: d.days, codAvailable: d.codAvailable },
        update: { fee: d.fee, days: d.days, codAvailable: d.codAvailable },
      });
      await prisma.auditLog.create({ data: { actor, action: "shipping.zone", detail: d.city } });
      return NextResponse.json({ ok: true });
    }
    case "zone-delete": {
      await prisma.shippingZone.delete({ where: { city: d.city } }).catch(() => null);
      return NextResponse.json({ ok: true });
    }
    case "checkout-cms-save": {
      // Only whitelisted label/instruction fields — validation & price logic are never editable
      const allowed = [
        "heading", "sub", "custHeading", "custNote", "promoBox", "codLabel", "codDesc",
        "epLabel", "epDesc", "epHeading", "epStep1", "epStep2", "epStep3", "epConfirmNote",
        "epAssist", "epWhats", "epDiscountLabel", "epNumber", "epName", "epInstructions",
        "epRequireTid", "epRequireProof", "notesPlaceholder", "thanksTitle", "thanksSub",
      ];
      const clean: Record<string, unknown> = {};
      for (const k of allowed) if (k in d.data) clean[k] = String(d.data[k] ?? "").slice(0, 500);
      // booleans
      clean.epRequireTid = d.data.epRequireTid !== false;
      clean.epRequireProof = d.data.epRequireProof !== false;
      const page = await prisma.page.findUnique({ where: { key: "checkout" } });
      const merged = { ...(page ? JSON.parse(page.data) : {}), ...clean };
      await prisma.page.upsert({ where: { key: "checkout" }, create: { key: "checkout", data: JSON.stringify(merged) }, update: { data: JSON.stringify(merged) } });
      await prisma.auditLog.create({ data: { actor, action: "checkout-cms.save", detail: Object.keys(clean).join(",").slice(0, 200) } });
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }
}
