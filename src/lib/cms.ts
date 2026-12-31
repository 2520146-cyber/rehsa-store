/* Helpers shared across server components and API routes */
import prisma from "@/lib/db";
import path from "path";
import { getSettings } from "@/lib/settings";

export function parseJSON<T>(s: string | null | undefined, fallback: T): T {
  if (!s) return fallback;
  try { return JSON.parse(s) as T; } catch { return fallback; }
}

export async function getSections() {
  const rows = await prisma.section.findMany({ orderBy: { order: "asc" } });
  return rows.map((r) => ({ key: r.key, label: r.label, order: r.order, visible: r.visible, data: parseJSON<Record<string, unknown>>(r.data, {}) }));
}

export async function getPageData(key: string): Promise<Record<string, unknown>> {
  const row = await prisma.page.findUnique({ where: { key } });
  return parseJSON<Record<string, unknown>>(row?.data, {});
}

export type SerializedProduct = {
  id: string; sku: string; name: string; slug: string; short: string; description: string;
  price: number; salePrice: number | null; stock: number; sold: number;
  categoryId: string | null; categoryName: string | null;
  collectionId: string | null; collectionName: string | null;
  images: string[]; videoUrl: string | null;
  sizes: string[]; colors: { name: string; hex: string }[];
  materials: string[]; tags: string[];
  featured: boolean; bestseller: boolean; isNew: boolean; published: boolean;
  seoTitle: string | null; seoDesc: string | null;
};

export function serializeProduct(p: {
  id: string; sku: string; name: string; slug: string; short: string; description: string;
  price: number; salePrice: number | null; stock: number; sold: number;
  categoryId: string | null; collectionId: string | null;
  images: string; videoUrl: string | null; variants: string; materials: string; tags: string;
  featured: boolean; bestseller: boolean; isNew: boolean; published: boolean;
  seoTitle: string | null; seoDesc: string | null;
  category?: { name: string } | null; collection?: { name: string } | null;
}): SerializedProduct {
  const variants = parseJSON<{ sizes?: string[]; colors?: { name: string; hex: string }[] }>(p.variants, {});
  return {
    id: p.id, sku: p.sku, name: p.name, slug: p.slug, short: p.short, description: p.description,
    price: p.price, salePrice: p.salePrice, stock: p.stock, sold: p.sold,
    categoryId: p.categoryId, categoryName: p.category?.name ?? null,
    collectionId: p.collectionId, collectionName: p.collection?.name ?? null,
    images: parseJSON<string[]>(p.images, []), videoUrl: p.videoUrl,
    sizes: variants.sizes ?? [], colors: variants.colors ?? [],
    materials: parseJSON<string[]>(p.materials, []), tags: parseJSON<string[]>(p.tags, []),
    featured: p.featured, bestseller: p.bestseller, isNew: p.isNew, published: p.published,
    seoTitle: p.seoTitle, seoDesc: p.seoDesc,
  };
}

export async function logAudit(actor: string, action: string, detail = "") {
  await prisma.auditLog.create({ data: { actor, action, detail: detail.slice(0, 300) } });
}

export async function ctxSettings() {
  return getSettings();
}

/* Resolve the uploads directory: absolute paths (e.g. $DATA_DIR on PaaS) win,
   relative paths stay rooted at the project directory. */
export function uploadRoot(): string {
  const dir = process.env.UPLOAD_DIR || "uploads";
  return path.isAbsolute(dir) ? dir : path.join(process.cwd(), dir);
}
