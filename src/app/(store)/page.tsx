import type { Metadata } from "next";
import prisma from "@/lib/db";
import { getSections, serializeProduct } from "@/lib/cms";
import HomeHero from "@/components/home-hero";
import NewsletterForm from "@/components/newsletter-form";
import ProductCard from "@/components/product-card";
import { Reveal, ImgReveal, Parallax } from "@/components/motion";
import Link from "next/link";
import Image from "next/image";
import { Icons } from "@/components/icons";

/* CMS-driven page: always render fresh so admin edits appear immediately */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "REHSA — Fine Futuristic Jewellery",
  description: "Sculptural fine jewellery cast in champagne gold and blush rose. Hand-finished in Lahore, delivered insured across Pakistan.",
};

type Section = { key: string; label: string; order: number; visible: boolean; data: Record<string, unknown> };

export default async function HomePage() {
  const [sections, bestSellers, newArrivals, collections, testimonials] = await Promise.all([
    getSections(),
    prisma.product.findMany({ where: { bestseller: true, published: true }, include: { category: true, collection: true }, take: 4 }),
    prisma.product.findMany({ where: { isNew: true, published: true }, include: { category: true, collection: true }, take: 4 }),
    prisma.collection.findMany({ where: { featured: true }, orderBy: { key: "asc" } }),
    prisma.testimonial.findMany({ orderBy: { order: "asc" } }),
  ]);

  const visible = sections.filter((s) => s.visible).sort((a, b) => a.order - b.order);

  return (
    <>
      {visible.map((s) => {
        switch (s.key) {
          case "hero":
            return <HomeHero key={s.key} data={s.data} />;
          case "marquee":
            return <Marquee key={s.key} data={s.data} />;
          case "collections":
            return <CollectionsSection key={s.key} data={s.data} collections={collections.map((c) => ({ key: c.key, name: c.name, desc: c.desc, image: c.image }))} />;
          case "bestsellers":
            return <ProductsSection key={s.key} data={s.data} products={bestSellers.map(serializeProduct)} eyebrow={String(s.data.eyebrow ?? "")} title={String(s.data.title ?? "")} />;
          case "editorial":
            return <EditorialSection key={s.key} data={s.data} />;
          case "newarrivals":
            return <ProductsSection key={s.key} data={s.data} products={newArrivals.map(serializeProduct)} eyebrow={String(s.data.eyebrow ?? "")} title={String(s.data.title ?? "")} bg="bg-blush" />;
          case "floatshow":
            return <FloatShow key={s.key} data={s.data} />;
          case "story":
            return <StorySection key={s.key} data={s.data} />;
          case "promo":
            return <PromoSection key={s.key} data={s.data} />;
          case "testimonials":
            return <Testimonials key={s.key} data={s.data} items={testimonials} />;
          case "insta":
            return <InstaSection key={s.key} data={s.data} />;
          case "newsletter":
            return <NewsletterSection key={s.key} data={s.data} />;
          default:
            return null;
        }
      })}
    </>
  );
}

/* ---------------- sections ---------------- */

function Marquee({ data }: { data: Record<string, unknown> }) {
  const items = String(data.items ?? "").split("·").map((s) => s.trim()).filter(Boolean);
  const seq = items.map((t, i) => (
    <span key={i} className="text-[0.68rem] tracking-[0.34em] uppercase whitespace-nowrap text-blush/75 flex items-center gap-14">
      {t} <span className="text-gold-2">✦</span>
    </span>
  ));
  return (
    <div className="bg-mocha overflow-hidden py-3.5 border-t border-blush/10 max-w-full" aria-hidden>
      <div className="flex gap-14 w-max animate-marq">
        <div className="flex gap-14">{seq}</div>
        <div className="flex gap-14">{seq}</div>
      </div>
    </div>
  );
}

function CollectionsSection({ data, collections }: { data: Record<string, unknown>; collections: { key: string; name: string; desc: string; image: string | null }[] }) {
  return (
    <section className="py-24" aria-labelledby="h-collections">
      <div className="max-w-[1320px] mx-auto px-4 md:px-12">
        <Reveal className="max-w-[640px] mx-auto text-center mb-12">
          <span className="eyebrow block mb-4">{String(data.eyebrow ?? "")}</span>
          <h2 id="h-collections" className="display text-[clamp(2.2rem,5vw,3.6rem)]">{String(data.title ?? "")}</h2>
        </Reveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {collections.map((c, i) => (
            <Reveal key={c.key} delay={i * 0.12}>
              <Link href={`/shop?collection=${c.key}`} className="group relative block overflow-hidden bg-blush-3">
                <ImgReveal className="aspect-[3/4] overflow-hidden">
                  {c.image && <Image src={c.image} alt={c.name} width={600} height={800} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-[1.07]" />}
                </ImgReveal>
                <div className="absolute inset-x-0 bottom-0 pt-20 pb-6 px-6 bg-gradient-to-t from-[#2B1C19]/[0.94] via-[#2B1C19]/75 to-transparent text-blush flex items-end justify-between gap-4">
                  <div>
                    <span className="block text-[0.64rem] tracking-[0.26em] uppercase text-blush/95 mb-1.5">{c.desc}</span>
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
  );
}

function ProductsSection({ data, products, eyebrow, title, bg = "" }: { data: Record<string, unknown>; products: Parameters<typeof ProductCard>[0]["product"][]; eyebrow: string; title: string; bg?: string }) {
  if (!products.length) return null;
  return (
    <section className={`py-24 ${bg}`} aria-labelledby="h-prods">
      <div className="max-w-[1320px] mx-auto px-4 md:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
          <Reveal>
            <span className="eyebrow block mb-3">{eyebrow}</span>
            <h2 id="h-prods" className="display text-[clamp(2.2rem,5vw,3.6rem)]">{title}</h2>
          </Reveal>
          <Link href="/shop" className="tlink">View All <Icons.arrow /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8">
          {products.map((p, i) => <ProductCard key={p.sku} product={p} delay={i} />)}
        </div>
      </div>
    </section>
  );
}

function EditorialSection({ data }: { data: Record<string, unknown> }) {
  return (
    <section className="grid md:grid-cols-2 min-h-[640px]" aria-labelledby="h-edi">
      <ImgReveal className="relative overflow-hidden min-h-[380px]">
        {String(data.image ?? "") && (
          <Image src={String(data.image)} alt="REHSA editorial" fill className="object-cover" sizes="50vw" />
        )}
      </ImgReveal>
      <div className="p-10 md:p-20 flex flex-col justify-center">
        <Reveal>
          <span className="eyebrow">{String(data.eyebrow ?? "")}</span>
          <h2 id="h-edi" className="display text-[clamp(1.8rem,3.6vw,2.6rem)] my-5">{String(data.title ?? "")}</h2>
          <p className="lede">{String(data.body ?? "")}</p>
          <ul className="my-8 grid gap-4">
            {((data.points as string[]) ?? []).map((pt, i) => (
              <li key={i} className="flex gap-4 items-baseline text-[0.95rem] text-mocha/70">
                <span className="w-[5px] h-[5px] bg-gold rotate-45 shrink-0" />{pt}
              </li>
            ))}
          </ul>
          {data.link ? <Link href={String(data.link)} className="tlink">{String(data.linkText ?? "Explore")} <Icons.arrow /></Link> : null}
        </Reveal>
      </div>
    </section>
  );
}

function FloatShow({ data }: { data: Record<string, unknown> }) {
  return (
    <section className="py-24 bg-mocha" aria-labelledby="h-float">
      <div className="max-w-[1320px] mx-auto px-4 md:px-12">
        <Reveal className="max-w-[640px] mx-auto text-center mb-12">
          <span className="eyebrow eyebrow-on-dark block mb-4">{String(data.eyebrow ?? "")}</span>
          <h2 id="h-float" className="display text-[clamp(2.2rem,5vw,3.6rem)] text-blush">{String(data.title ?? "")}</h2>
        </Reveal>
        <div className="relative min-h-[440px] md:min-h-[560px]">
          <Parallax rate={0.06} className="absolute left-0 top-[6%] w-[58%] aspect-[3/4] overflow-hidden shadow-[0_30px_70px_-25px_rgba(73,51,47,0.5)] z-[2]">
            {String(data.img1 ?? "") && <Image src={String(data.img1)} alt="Pearl composition" fill className="object-cover" sizes="58vw" />}
          </Parallax>
          <Parallax rate={0.14} className="absolute right-[4%] top-0 w-[40%] md:w-[44%] aspect-square overflow-hidden z-[1]">
            {String(data.img2 ?? "") && <Image src={String(data.img2)} alt="Diamond macro" fill className="object-cover" sizes="44vw" />}
          </Parallax>
          <Parallax rate={0.22} className="absolute right-[12%] bottom-0 w-[36%] md:w-[36%] aspect-[3/4] overflow-hidden shadow-[0_30px_70px_-25px_rgba(73,51,47,0.5)] z-[3]">
            {String(data.img3 ?? "") && <Image src={String(data.img3)} alt="Hands with jewellery" fill className="object-cover" sizes="36vw" />}
          </Parallax>
          <div className="absolute left-[4%] md:left-[46%] bottom-[2%] md:bottom-[12%] z-[4] bg-blush-2 border border-gold-2 p-5 max-w-[220px]">
            <span className="eyebrow block mb-2">{String(data.body ?? "")}</span>
            <Link href={String(data.link ?? "/shop")} className="tlink text-gold-3">{String(data.linkText ?? "Shop")} <Icons.arrow /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function StorySection({ data }: { data: Record<string, unknown> }) {
  return (
    <section className="py-24" aria-labelledby="h-story">
      <div className="max-w-[1320px] mx-auto px-4 md:px-12">
        <div className="grid md:grid-cols-[1.05fr_.95fr] gap-10 md:gap-16 items-center">
          <div className="relative pr-[14%] pb-[14%]">
            <ImgReveal className="w-[82%] aspect-[4/5] overflow-hidden">
              {String(data.img1 ?? "") && <Image src={String(data.img1)} alt="REHSA atelier" width={700} height={875} className="w-full h-full object-cover" />}
            </ImgReveal>
            <ImgReveal className="absolute right-0 bottom-0 w-[46%] aspect-square overflow-hidden border-[10px] border-blush-2 bg-blush-2">
              {String(data.img2 ?? "") && <Image src={String(data.img2)} alt="Craft detail" width={400} height={400} className="w-full h-full object-cover" />}
            </ImgReveal>
          </div>
          <Reveal delay={0.12}>
            <span className="eyebrow">{String(data.eyebrow ?? "")}</span>
            <h2 id="h-story" className="display text-[clamp(2.2rem,5vw,3.6rem)] my-5">{String(data.title ?? "")}</h2>
            <p className="lede">{String(data.body ?? "")}</p>
            <p className="lede mt-4">{String(data.body2 ?? "")}</p>
            <p className="font-serif italic text-2xl text-gold-3 mt-7">{String(data.sig ?? "")}</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function PromoSection({ data }: { data: Record<string, unknown> }) {
  return (
    <section className="relative overflow-hidden min-h-[70vh] grid place-items-center" aria-labelledby="h-promo">
      <Parallax rate={0.18} className="absolute -inset-y-[12%] inset-x-0">
        {String(data.image ?? "") && <Image src={String(data.image)} alt="REHSA campaign" fill className="object-cover" sizes="100vw" priority={false} />}
      </Parallax>
      <div className="absolute inset-0 bg-[#2B1C19]/45" />
      <div className="relative z-10 text-center text-blush p-8 max-w-[720px]">
        <Reveal><span className="eyebrow eyebrow-on-dark">{String(data.eyebrow ?? "")}</span></Reveal>
        <Reveal delay={0.1}><h2 id="h-promo" className="display text-[clamp(2.2rem,5vw,3.6rem)] my-4">{String(data.title ?? "")}</h2></Reveal>
        <Reveal delay={0.2}><p className="text-blush/85 max-w-[520px] mx-auto">{String(data.body ?? "")}</p></Reveal>
        <Reveal delay={0.3}>
          <Link href={String(data.ctaLink ?? "/shop")} className="btn mt-8 bg-gold-3 border-gold-3 text-white hover:text-white">{String(data.ctaText ?? "")} <Icons.arrow /></Link>
        </Reveal>
      </div>
    </section>
  );
}

function Testimonials({ data, items }: { data: Record<string, unknown>; items: { id: string; text: string; who: string; stars: number }[] }) {
  return (
    <section className="py-24 bg-mocha text-blush" aria-labelledby="h-testi">
      <div className="max-w-[1320px] mx-auto px-4 md:px-12">
        <Reveal className="max-w-[640px] mx-auto text-center mb-12">
          <span className="eyebrow eyebrow-on-dark block mb-4">{String(data.eyebrow ?? "")}</span>
          <h2 id="h-testi" className="display text-[clamp(2.2rem,5vw,3.6rem)]">{String(data.title ?? "")}</h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-8">
          {items.map((t, i) => (
            <Reveal key={t.id} delay={i * 0.12} className="text-center px-4">
              <div className="text-gold-2 tracking-[0.4em] text-[0.8rem]" aria-label={`${t.stars} of 5`}>
                {"★".repeat(t.stars)}
              </div>
              <blockquote className="font-serif italic text-[clamp(1.2rem,2vw,1.5rem)] leading-relaxed my-6">“{t.text}”</blockquote>
              <div className="text-[0.68rem] tracking-[0.3em] uppercase text-gold-2">{t.who}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function InstaSection({ data }: { data: Record<string, unknown> }) {
  const images = (data.images as string[]) ?? [];
  return (
    <section className="py-24" aria-labelledby="h-insta">
      <div className="max-w-[1320px] mx-auto px-4 md:px-12">
        <Reveal className="max-w-[640px] mx-auto text-center mb-12">
          <span className="eyebrow block mb-4">{String(data.eyebrow ?? "")}</span>
          <h2 id="h-insta" className="display text-[clamp(2.2rem,5vw,3.6rem)]">{String(data.title ?? "")}</h2>
        </Reveal>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-2.5">
          {images.map((u, i) => (
            <a key={i} href="https://instagram.com/" target="_blank" rel="noopener noreferrer" className="relative aspect-square overflow-hidden group" aria-label={`Instagram post ${i + 1}`}>
              <Image src={u} alt="REHSA on Instagram" width={300} height={300} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.08]" />
              <span className="absolute inset-0 grid place-items-center bg-mocha/45 text-blush opacity-0 group-hover:opacity-100 transition-opacity"><Icons.instagram size={24} /></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function NewsletterSection({ data }: { data: Record<string, unknown> }) {
  return (
    <section className="py-24 bg-mocha text-blush" aria-labelledby="h-news">
      <div className="max-w-[760px] mx-auto px-4 md:px-8 text-center">
        <Reveal><span className="eyebrow eyebrow-on-dark block mb-4">{String(data.eyebrow ?? "")}</span></Reveal>
        <Reveal delay={0.1}><h2 id="h-news" className="display text-[clamp(2.2rem,5vw,3.6rem)]">{String(data.title ?? "")}</h2></Reveal>
        <Reveal delay={0.2}><p className="text-blush/70 mt-4">{String(data.body ?? "")}</p></Reveal>
        <Reveal delay={0.3}>
          <NewsletterForm />
          <p className="text-blush/50 text-sm mt-4">No spam — only first looks and private sales. Unsubscribe anytime.</p>
        </Reveal>
      </div>
    </section>
  );
}
