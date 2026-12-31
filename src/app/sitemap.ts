import type { MetadataRoute } from "next";
import prisma from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [products, collections] = await Promise.all([
    prisma.product.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
    prisma.collection.findMany({ select: { key: true } }),
  ]);

  const staticPages = ["", "/shop", "/collections", "/about", "/contact", "/faq", "/shipping", "/returns", "/privacy", "/terms", "/new", "/best", "/login"].map((p) => ({
    url: `${base}${p}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));

  return [
    ...staticPages,
    ...products.map((p) => ({ url: `${base}/product/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "weekly" as const, priority: 0.9 })),
    ...collections.map((c) => ({ url: `${base}/shop?collection=${c.key}`, changeFrequency: "weekly" as const, priority: 0.6 })),
  ];
}
