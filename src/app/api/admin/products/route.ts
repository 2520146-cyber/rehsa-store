import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { requireAdmin, adminName } from "@/lib/admin-guard";
import { serializeProduct } from "@/lib/cms";

const productSchema = z.object({
  action: z.literal("create"),
  sku: z.string().trim().regex(/^[A-Z0-9-]{3,20}$/),
  name: z.string().trim().min(2).max(120),
  short: z.string().trim().max(300).default(""),
  description: z.string().trim().max(5000).default(""),
  price: z.number().int().min(1).max(10_000_000),
  salePrice: z.number().int().min(0).max(10_000_000).nullable(),
  stock: z.number().int().min(0).max(100000),
  categoryId: z.string().nullable(),
  collectionId: z.string().nullable(),
  videoUrl: z.string().trim().max(300).nullable(),
  sizes: z.array(z.string().trim().max(40)).max(20),
  colors: z.array(z.object({ name: z.string().trim().max(40), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) })).max(12),
  materials: z.array(z.string().trim().max(60)).max(12),
  tags: z.array(z.string().trim().toLowerCase().max(30)).max(12),
  featured: z.boolean(), bestseller: z.boolean(), isNew: z.boolean(), published: z.boolean(),
  seoTitle: z.string().trim().max(80).nullable(),
  seoDesc: z.string().trim().max(200).nullable(),
  images: z.array(z.string().max(2000)).min(1).max(10),
});

const updateSchema = productSchema.extend({ action: z.literal("update") });

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "product";
}

export async function POST(req: Request) {
  const guard = await requireAdmin("products");
  if ("error" in guard) return guard.error;
  const actor = adminName(guard.admin);

  const body = await req.json().catch(() => null);

  // ---- simple actions (from the products table) ----
  if (body?.action === "duplicate" || body?.action === "delete" || body?.action === "toggle-publish") {
    const sku = String(body.sku ?? "");
    const product = await prisma.product.findUnique({ where: { sku }, include: { category: true, collection: true } });
    if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });

    if (body.action === "delete") {
      const orderCount = await prisma.orderItem.count({ where: { productId: product.id } });
      if (orderCount > 0) {
        // keep order history intact — unpublish instead of hard delete
        await prisma.product.update({ where: { id: product.id }, data: { published: false, stock: 0 } });
        await prisma.auditLog.create({ data: { actor, action: "product.delete-blocked", detail: `${sku} has ${orderCount} order items — unpublished instead` } });
        return NextResponse.json({ error: "Product has order history — unpublished and zeroed stock instead of deleting." }, { status: 409 });
      }
      await prisma.product.delete({ where: { id: product.id } });
      await prisma.auditLog.create({ data: { actor, action: "product.delete", detail: sku } });
      return NextResponse.json({ ok: true });
    }

    if (body.action === "duplicate") {
      let n = 2;
      while (await prisma.product.findUnique({ where: { sku: `${sku}-C${n}` } })) { n++; }
      const copy = await prisma.product.create({
        data: {
          ...product,
          id: undefined, sku: `${sku}-C${n}`, name: `${product.name} (Copy)`, slug: `${slugify(product.name)}-c${n}`,
          published: false, isNew: false, sold: 0, createdAt: undefined, updatedAt: undefined,
          category: undefined, collection: undefined,
          categoryId: product.categoryId, collectionId: product.collectionId,
        },
      });
      await prisma.auditLog.create({ data: { actor, action: "product.duplicate", detail: `${sku} → ${copy.sku}` } });
      return NextResponse.json({ ok: true, product: { ...serializeProduct(copy), published: false } });
    }

    // toggle-publish
    const updated = await prisma.product.update({ where: { id: product.id }, data: { published: !product.published } });
    await prisma.auditLog.create({ data: { actor, action: "product.publish", detail: `${sku} → ${updated.published}` } });
    return NextResponse.json({ ok: true, published: updated.published });
  }

  // ---- create / update with full validation ----
  const parsed = (body?.action === "create" ? productSchema : updateSchema).safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`) }, { status: 400 });
  }
  const d = parsed.data;

  const conflict = await prisma.product.findUnique({ where: { sku: d.sku } });
  if (d.action === "create" && conflict) return NextResponse.json({ errors: ["SKU already exists."] }, { status: 400 });
  if (d.action === "update" && conflict && conflict.id !== body?.id && conflict.sku !== body?.sku) {
    // editing keeps the same sku (locked in the UI); nothing to check further
  }
  if (d.salePrice && d.salePrice >= d.price) return NextResponse.json({ errors: ["Sale price must be lower than the regular price."] }, { status: 400 });

  const data = {
    name: d.name,
    slug: `${slugify(d.name)}-${d.sku.toLowerCase().slice(-6)}`,
    short: d.short, description: d.description,
    price: d.price, salePrice: d.salePrice, stock: d.stock,
    categoryId: d.categoryId || null, collectionId: d.collectionId || null,
    videoUrl: d.videoUrl,
    variants: JSON.stringify({ sizes: d.sizes, colors: d.colors }),
    materials: JSON.stringify(d.materials), tags: JSON.stringify(d.tags),
    images: JSON.stringify(d.images),
    featured: d.featured, bestseller: d.bestseller, isNew: d.isNew, published: d.published,
    seoTitle: d.seoTitle, seoDesc: d.seoDesc,
  };

  if (d.action === "create") {
    const created = await prisma.product.create({ data: { ...data, sku: d.sku }, include: { category: true, collection: true } });
    await prisma.auditLog.create({ data: { actor, action: "product.create", detail: `${d.sku} · ${d.name}` } });
    return NextResponse.json({ ok: true, product: serializeProduct(created) });
  }

  const updated = await prisma.product.update({ where: { sku: d.sku }, data, include: { category: true, collection: true } });
  await prisma.auditLog.create({ data: { actor, action: "product.update", detail: `${d.sku} · ${d.name}` } });
  return NextResponse.json({ ok: true, product: serializeProduct(updated) });
}
