import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";
import ProductForm from "../product-form";
import { serializeProduct } from "@/lib/cms";

export const metadata = { title: "Edit Product" };

export default async function EditProductPage({ params }: { params: Promise<{ sku: string }> }) {
  const { sku } = await params;
  const [product, categories, collections, media] = await Promise.all([
    prisma.product.findUnique({ where: { sku: decodeURIComponent(sku) }, include: { category: true, collection: true } }),
    prisma.category.findMany({ orderBy: { key: "asc" } }),
    prisma.collection.findMany({ orderBy: { key: "asc" } }),
    prisma.media.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  if (!product) notFound();

  return (
    <AdminShell active="products" title={`Edit — ${product.name}`} crumb={`Products / ${product.sku}`}>
      <ProductForm
        product={serializeProduct(product)}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        collections={collections.map((c) => ({ id: c.id, name: c.name }))}
        media={media.map((m) => ({ id: m.id, url: m.url, alt: m.alt, group: m.group }))}
      />
    </AdminShell>
  );
}
