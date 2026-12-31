import type { Metadata } from "next";
import type { Prisma } from "@prisma/client";
import prisma from "@/lib/db";
import { serializeProduct } from "@/lib/cms";
import ShopClient from "./shop-client";

/* CMS-driven page: always render fresh so admin edits appear immediately */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Shop Fine Jewellery" };

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const get = (k: string) => (Array.isArray(sp[k]) ? sp[k]![0] : (sp[k] as string | undefined)) ?? "";

  const [categories, collections] = await Promise.all([
    prisma.category.findMany({ orderBy: { key: "asc" } }),
    prisma.collection.findMany({ orderBy: { key: "asc" } }),
  ]);

  // server-side filtering
  const where: Prisma.ProductWhereInput = { published: true };
  if (get("cat")) where.category = { key: get("cat") };
  if (get("collection")) where.collection = { key: get("collection") };
  if (get("tag")) where.tags = { contains: `"${get("tag")}"` };
  if (get("onsale") === "1") where.NOT = { salePrice: null };
  if (get("stock") === "1") where.stock = { gt: 0 };
  if (get("q")) {
    const s = get("q").toLowerCase();
    where.OR = [
      { name: { contains: s } },
      { short: { contains: s } },
      { sku: { contains: s.toUpperCase() } },
      { tags: { contains: s } },
    ];
  }
  const pmin = parseInt(get("pmin"), 10);
  const pmax = parseInt(get("pmax"), 10);
  if (!isNaN(pmin) || !isNaN(pmax)) {
    where.AND = [];
    if (!isNaN(pmin)) where.AND.push({ OR: [{ price: { gte: pmin } }, { salePrice: { gte: pmin } }] });
    if (!isNaN(pmax)) where.AND.push({ OR: [{ price: { lte: pmax } }, { salePrice: { lte: pmax } }] });
  }

  const sortMap: Record<string, Prisma.ProductOrderByWithRelationInput[]> = {
    "price-asc": [{ salePrice: "asc" }, { price: "asc" }],
    "price-desc": [{ salePrice: "desc" }, { price: "desc" }],
    newest: [{ isNew: "desc" }, { createdAt: "desc" }],
    bestseller: [{ bestseller: "desc" }, { sold: "desc" }],
    name: [{ name: "asc" }],
  };
  const orderBy = sortMap[get("sort")] ?? [{ createdAt: "asc" }];

  const products = await prisma.product.findMany({
    where,
    include: { category: true, collection: true },
    orderBy,
  });

  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs">
            <a href="/">Home</a> / <span>Shop</span>
          </p>
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">
            {get("q") ? `Search — “${get("q")}”` : get("cat") ? categories.find((c) => c.key === get("cat"))?.name ?? "Shop" : get("collection") ? collections.find((c) => c.key === get("collection"))?.name ?? "Shop" : get("tag") ? `${get("tag")[0].toUpperCase()}${get("tag").slice(1)}` : "The Full Collection"}
          </h1>
        </div>
      </div>
      <section className="pt-10 pb-24">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <ShopClient
            products={products.map(serializeProduct)}
            categories={categories.map((c) => ({ key: c.key, name: c.name, count: 0 }))}
            collections={collections.map((c) => ({ key: c.key, name: c.name, count: 0 }))}
            active={{ cat: get("cat"), col: get("collection"), tag: get("tag"), q: get("q"), sort: get("sort"), onsale: get("onsale") === "1", stock: get("stock") === "1", pmin: get("pmin"), pmax: get("pmax") }}
          />
        </div>
      </section>
    </>
  );
}
