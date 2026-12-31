import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";
import ProductsTable from "./products-table";
import { serializeProduct } from "@/lib/cms";

export const metadata = { title: "Products" };

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ include: { category: true, collection: true }, orderBy: { createdAt: "asc" } }),
    prisma.category.findMany(),
  ]);

  return (
    <AdminShell active="products" title="Products" crumb="Catalogue / Products">
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <ProductsTable
          products={products.map(serializeProduct)}
          categories={categories.map((c) => ({ key: c.key, name: c.name }))}
        />
        <Link href="/admin/products/new" className="adm-btn">+ New Product</Link>
      </div>
    </AdminShell>
  );
}
