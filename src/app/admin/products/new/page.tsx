import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";
import ProductForm from "../product-form";
import { serializeProduct } from "@/lib/cms";

export const metadata = { title: "New Product" };

export default async function NewProductPage() {
  const [categories, collections, media] = await Promise.all([
    prisma.category.findMany({ orderBy: { key: "asc" } }),
    prisma.collection.findMany({ orderBy: { key: "asc" } }),
    prisma.media.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <AdminShell active="products" title="New Product" crumb="Products / New">
      <ProductForm
        product={null}
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        collections={collections.map((c) => ({ id: c.id, name: c.name }))}
        media={media.map((m) => ({ id: m.id, url: m.url, alt: m.alt, group: m.group }))}
      />
    </AdminShell>
  );
}
