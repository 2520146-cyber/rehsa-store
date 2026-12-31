import type { Metadata } from "next";
import prisma from "@/lib/db";
import { serializeProduct } from "@/lib/cms";
import { Reveal, ImgReveal } from "@/components/motion";
import Link from "next/link";
import Image from "next/image";
import { Icons } from "@/components/icons";

/* CMS-driven page: always render fresh so admin edits appear immediately */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "The Collections" };

export default async function CollectionsPage() {
  const collections = await prisma.collection.findMany({ orderBy: { key: "asc" } });
  const counts = await prisma.product.groupBy({ by: ["collectionId"], where: { published: true }, _count: true });
  const countMap = new Map(counts.map((c) => [c.collectionId, c._count]));

  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs"><a href="/">Home</a> / <span>Collections</span></p>
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">The Collections</h1>
        </div>
      </div>
      <section className="pt-10 pb-24">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <div className="grid md:grid-cols-3 gap-6">
            {collections.map((c, i) => (
              <Reveal key={c.key} delay={i * 0.1}>
                <Link href={`/shop?collection=${c.key}`} className="group relative block overflow-hidden bg-blush-3">
                  <ImgReveal className="aspect-[3/4] overflow-hidden">
                    {c.image && <Image src={c.image} alt={c.name} width={600} height={800} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-[1.07]" />}
                  </ImgReveal>
                  <div className="absolute inset-x-0 bottom-0 pt-20 pb-6 px-6 bg-gradient-to-t from-[#2B1C19]/[0.94] via-[#2B1C19]/75 to-transparent text-blush flex items-end justify-between gap-4">
                    <div>
                      <span className="block text-[0.64rem] tracking-[0.26em] uppercase text-blush/95 mb-1.5">{countMap.get(c.id) ?? 0} pieces</span>
                      <span className="font-serif text-[clamp(1.4rem,2.4vw,1.9rem)] leading-tight">{c.name}</span>
                    </div>
                    <span className="w-11 h-11 border border-blush/50 rounded-full grid place-items-center shrink-0 transition-all duration-500 group-hover:bg-gold-3 group-hover:border-gold-3 group-hover:-rotate-45">
                      <Icons.arrow />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
