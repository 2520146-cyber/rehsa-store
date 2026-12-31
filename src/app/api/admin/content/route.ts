import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireAdmin, adminName } from "@/lib/admin-guard";
import { saveSettings, invalidateSettings, type StoreSettings } from "@/lib/settings";

const jsonField = z.string().max(20000);

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("section"), key: z.string().max(30), data: jsonField, visible: z.boolean().optional(), order: z.number().int().optional() }),
  z.object({ action: z.literal("section-reorder"), order: z.array(z.string().max(30)).max(30) }),
  z.object({ action: z.literal("page"), key: z.string().max(30), data: jsonField }),
  z.object({ action: z.literal("faq-add"), q: z.string().trim().min(4).max(300), a: z.string().trim().min(4).max(3000) }),
  z.object({ action: z.literal("faq-update"), id: z.string(), q: z.string().trim().min(4).max(300), a: z.string().trim().min(4).max(3000) }),
  z.object({ action: z.literal("faq-delete"), id: z.string() }),
  z.object({ action: z.literal("testimonial-add"), text: z.string().trim().min(10).max(500), who: z.string().trim().min(3).max(80), stars: z.number().int().min(1).max(5) }),
  z.object({ action: z.literal("testimonial-update"), id: z.string(), text: z.string().trim().min(10).max(500), who: z.string().trim().min(3).max(80), stars: z.number().int().min(1).max(5) }),
  z.object({ action: z.literal("testimonial-delete"), id: z.string() }),
  z.object({ action: z.literal("collection-save"), key: z.string().trim().min(2).max(30).regex(/^[a-z0-9-]+$/), name: z.string().trim().min(2).max(60), desc: z.string().trim().max(200), image: z.string().max(2000).nullable(), featured: z.boolean() }),
  z.object({ action: z.literal("collection-delete"), key: z.string() }),
  z.object({ action: z.literal("settings-save"), patch: z.record(z.unknown()) }),
]);

export async function POST(req: Request) {
  const guard = await requireAdmin("content");
  if ("error" in guard) return guard.error;
  const actor = adminName(guard.admin);

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const d = parsed.data;

  switch (d.action) {
    case "section": {
      // validate JSON payload before storing
      try { JSON.parse(d.data); } catch { return NextResponse.json({ error: "Section data is not valid JSON." }, { status: 400 }); }
      await prisma.section.update({
        where: { key: d.key },
        data: { data: d.data, ...(d.visible !== undefined ? { visible: d.visible } : {}), ...(d.order !== undefined ? { order: d.order } : {}) },
      });
      await prisma.auditLog.create({ data: { actor, action: "content.section", detail: d.key } });
      return NextResponse.json({ ok: true });
    }
    case "section-reorder": {
      await Promise.all(d.order.map((key, i) => prisma.section.update({ where: { key }, data: { order: i + 1 } }).catch(() => null)));
      await prisma.auditLog.create({ data: { actor, action: "content.reorder", detail: d.order.join(",") } });
      return NextResponse.json({ ok: true });
    }
    case "page": {
      try { JSON.parse(d.data); } catch { return NextResponse.json({ error: "Page data is not valid JSON." }, { status: 400 }); }
      await prisma.page.upsert({ where: { key: d.key }, create: { key: d.key, data: d.data }, update: { data: d.data } });
      await prisma.auditLog.create({ data: { actor, action: "content.page", detail: d.key } });
      return NextResponse.json({ ok: true });
    }
    case "faq-add": {
      const count = await prisma.faq.count();
      await prisma.faq.create({ data: { q: d.q, a: d.a, order: count + 1 } });
      await prisma.auditLog.create({ data: { actor, action: "faq.add", detail: d.q.slice(0, 50) } });
      return NextResponse.json({ ok: true });
    }
    case "faq-update": {
      await prisma.faq.update({ where: { id: d.id }, data: { q: d.q, a: d.a } });
      return NextResponse.json({ ok: true });
    }
    case "faq-delete": {
      await prisma.faq.delete({ where: { id: d.id } });
      return NextResponse.json({ ok: true });
    }
    case "testimonial-add": {
      const count = await prisma.testimonial.count();
      await prisma.testimonial.create({ data: { text: d.text, who: d.who, stars: d.stars, order: count + 1 } });
      return NextResponse.json({ ok: true });
    }
    case "testimonial-update": {
      await prisma.testimonial.update({ where: { id: d.id }, data: { text: d.text, who: d.who, stars: d.stars } });
      return NextResponse.json({ ok: true });
    }
    case "testimonial-delete": {
      await prisma.testimonial.delete({ where: { id: d.id } });
      return NextResponse.json({ ok: true });
    }
    case "collection-save": {
      const count = await prisma.product.count({ where: { collection: { key: d.key } } });
      await prisma.collection.upsert({
        where: { key: d.key },
        create: { key: d.key, name: d.name, desc: d.desc, image: d.image, featured: d.featured },
        update: { name: d.name, desc: d.desc, image: d.image, featured: d.featured },
      });
      await prisma.auditLog.create({ data: { actor, action: "collection.save", detail: `${d.key} (${count} products)` } });
      return NextResponse.json({ ok: true });
    }
    case "collection-delete": {
      const count = await prisma.product.count({ where: { collection: { key: d.key } } });
      if (count > 0) return NextResponse.json({ error: `Cannot delete: ${count} products still reference this collection.` }, { status: 409 });
      await prisma.collection.delete({ where: { key: d.key } });
      return NextResponse.json({ ok: true });
    }
    case "settings-save": {
      const allowed: (keyof StoreSettings)[] = [
        "brandName", "tagline", "currency", "currencySymbol", "contactPhone", "whatsappNumber",
        "contactEmail", "addressLine", "social", "seoTitle", "seoDescription",
        "codEnabled", "easypaisaEnabled", "freeShipThreshold", "advanceDiscountPct",
        "announcement", "announcementLink", "announcementEnabled", "maintenanceMode",
      ];
      const patch: Record<string, unknown> = {};
      for (const k of allowed) if (k in (d.patch as object)) patch[k] = (d.patch as Record<string, unknown>)[k];
      if ("advanceDiscountPct" in patch) patch.advanceDiscountPct = Math.max(0, Math.min(50, Math.round(Number(patch.advanceDiscountPct) || 0)));
      if ("freeShipThreshold" in patch) patch.freeShipThreshold = Math.max(0, Math.round(Number(patch.freeShipThreshold) || 0));
      await saveSettings(patch as Partial<StoreSettings>);
      invalidateSettings();
      await prisma.auditLog.create({ data: { actor, action: "settings.save", detail: Object.keys(patch).join(",") } });
      return NextResponse.json({ ok: true });
    }
    default:
      return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }
}
