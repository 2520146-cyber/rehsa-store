import type { Metadata } from "next";
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { serializeProduct, parseJSON } from "@/lib/cms";
import { getSettings } from "@/lib/settings";
import ProductDetail from "./product-detail";
import ProductCard from "@/components/product-card";

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  const products = await prisma.product.findMany({ where: { published: true }, select: { slug: true } });
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug }, include: { category: true, collection: true } });
  if (!p) return { title: "Not Found" };
  return {
    title: p.seoTitle || `${p.name} — REHSA`,
    description: p.seoDesc || p.short,
    openGraph: {
      title: p.seoTitle || p.name,
      description: p.seoDesc || p.short,
      images: parseJSON<string[]>(p.images, []).slice(0, 1),
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    prisma.product.findUnique({ where: { slug }, include: { category: true, collection: true } }),
    getSettings(),
  ]);
  if (!product || !product.published) notFound();

  const related = await prisma.product.findMany({
    where: { published: true, categoryId: product.categoryId, NOT: { id: product.id } },
    include: { category: true, collection: true },
    take: 4,
  });

  const sp = serializeProduct(product);
  const zone = await prisma.shippingZone.findFirst({ orderBy: { sortOrder: "asc" } });

  // Product structured data (schema.org)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: sp.name,
    sku: sp.sku,
    description: sp.short,
    image: sp.images,
    brand: { "@type": "Brand", name: settings.brandName },
    offers: {
      "@type": "Offer",
      priceCurrency: settings.currency,
      price: String(sp.salePrice ?? sp.price),
      availability: sp.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="pt-10 pb-24">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <ProductDetail product={sp} etaDays={zone?.days ?? "3–5 days"} freeShipThreshold={settings.freeShipThreshold} advancePct={settings.advanceDiscountPct} />
          {related.length > 0 && (
            <div className="mt-24">
              <div className="text-center max-w-[640px] mx-auto mb-10">
                <span className="eyebrow block mb-3">Complete the Look</span>
                <h2 className="display text-[clamp(1.8rem,3.6vw,2.6rem)]">You may also love</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8">
                {related.map((r, i) => <ProductCard key={r.sku} product={serializeProduct(r)} delay={i} />)}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
