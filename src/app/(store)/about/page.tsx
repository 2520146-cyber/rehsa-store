import type { Metadata } from "next";
import Image from "next/image";
import { getPageData } from "@/lib/cms";
import { Reveal, ImgReveal } from "@/components/motion";

/* CMS-driven page: always render fresh so admin edits appear immediately */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "The House of REHSA" };

export default async function AboutPage() {
  const data = await getPageData("about");
  const heroImage = String(data.heroImage ?? "");
  const stats: [string, string][] = [data.stat1, data.stat2, data.stat3, data.stat4].filter(Boolean).map((s) => s as [string, string]);

  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs"><a href="/">Home</a> / <span>About</span></p>
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">The House of REHSA</h1>
        </div>
      </div>

      <section className="pt-10 pb-24">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <div className="grid md:grid-cols-2 min-h-[420px]">
            <ImgReveal className="relative overflow-hidden min-h-[380px]">
              {heroImage && <Image src={heroImage} alt="REHSA atelier" fill className="object-cover" sizes="50vw" />}
            </ImgReveal>
            <div className="p-10 md:p-20 flex flex-col justify-center">
              <Reveal>
                <span className="eyebrow">Est. 2021 · Lahore</span>
                <h2 className="display text-[clamp(1.8rem,3.6vw,2.6rem)] my-5">Where craft meets computation.</h2>
                <p className="lede">
                  REHSA was founded by a third-generation jeweller and a computational designer — one who understands gold,
                  one who understands light. Together they built an atelier where traditional Pakistani craft meets digital
                  sculpture: every piece is modelled, simulated and only then made.
                </p>
                <p className="lede mt-4">
                  Today our Lahore workshop ships to more than forty cities, and our bridal sets are worn at weddings
                  from Karachi to Toronto.
                </p>
              </Reveal>
            </div>
          </div>

          {stats.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 my-24 text-center">
              {stats.map(([b, s], i) => (
                <Reveal key={i} delay={i * 0.1}>
                  <b className="font-serif text-[clamp(2rem,4vw,3rem)] text-gold-3 block">{b}</b>
                  <span className="text-[0.8rem] text-mocha/55 tracking-[0.14em] uppercase">{s}</span>
                </Reveal>
              ))}
            </div>
          )}

          <div className="grid md:grid-cols-[1.05fr_.95fr] gap-10 md:gap-16 items-center">
            <Reveal>
              <span className="eyebrow">The Method</span>
              <h2 className="display text-[clamp(1.8rem,3.6vw,2.6rem)] my-5">Designed in light. Made by hand.</h2>
              <p className="lede">
                Every REHSA design begins as a three-dimensional light study — a simulation of how gold will catch a room.
                Only when the geometry satisfies the simulation does it reach the bench, where our craftspeople cast,
                set and finish entirely by hand.
              </p>
              <ul className="mt-8 grid gap-4">
                {[
                  "Digital sculpting with ray-traced light studies",
                  "Recycled sterling cores with 2.5-micron 18k vermeil",
                  "Microscope stone-setting, finished at 10× magnification",
                  "Lifetime polishing, re-plating and re-stringing",
                ].map((t, i) => (
                  <li key={i} className="flex gap-4 items-baseline text-[0.95rem] text-mocha/70">
                    <span className="w-[5px] h-[5px] bg-gold rotate-45 shrink-0" />{t}
                  </li>
                ))}
              </ul>
            </Reveal>
            <div className="relative pr-[10%] pb-[10%]">
              <ImgReveal className="w-[82%] aspect-[4/5] overflow-hidden">
                {heroImage && <Image src={heroImage} alt="Craftsman at work" width={700} height={875} className="w-full h-full object-cover" />}
              </ImgReveal>
              <ImgReveal className="absolute right-0 bottom-0 w-[46%] aspect-square overflow-hidden border-[10px] border-blush-2 bg-blush-2">
                {heroImage && <Image src={heroImage} alt="Finished piece" width={400} height={400} className="w-full h-full object-cover" />}
              </ImgReveal>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
