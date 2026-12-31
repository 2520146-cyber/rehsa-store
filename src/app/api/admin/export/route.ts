import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { requireAdmin } from "@/lib/admin-guard";

/* Full database export (owner only) for backups. */
export async function GET() {
  const guard = await requireAdmin("*");
  if ("error" in guard) return guard.error;

  const [products, categories, collections, orders, customers, coupons, zones, sections, pages, faqs, testimonials, media, settings, admins, audit] =
    await Promise.all([
      prisma.product.findMany(), prisma.category.findMany(), prisma.collection.findMany(),
      prisma.order.findMany({ include: { items: true, events: true } }),
      prisma.customer.findMany(), prisma.coupon.findMany(), prisma.shippingZone.findMany(),
      prisma.section.findMany(), prisma.page.findMany(), prisma.faq.findMany(),
      prisma.testimonial.findMany(), prisma.media.findMany(), prisma.setting.findMany(),
      prisma.admin.findMany({ select: { username: true, name: true, role: true } }),
      prisma.auditLog.findMany({ orderBy: { t: "desc" }, take: 500 }),
    ]);

  return NextResponse.json({
    ok: true,
    data: { exportedAt: new Date().toISOString(), products, categories, collections, orders, customers, coupons, zones, sections, pages, faqs, testimonials, media, settings, admins, audit },
  });
}
