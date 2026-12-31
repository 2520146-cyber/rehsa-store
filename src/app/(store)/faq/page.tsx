import type { Metadata } from "next";
import prisma from "@/lib/db";
import Link from "next/link";
import { Icons } from "@/components/icons";

/* CMS-driven page: always render fresh so admin edits appear immediately */
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Questions, Answered" };

export default async function FaqPage() {
  const faqs = await prisma.faq.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs"><a href="/">Home</a> / <span>FAQ</span></p>
          <h1 className="display text-[clamp(2rem,4.6vw,3.4rem)]">Questions, Answered</h1>
        </div>
      </div>
      <section className="pt-10 pb-24">
        <div className="max-w-[720px] mx-auto px-5">
          {faqs.map((f, i) => (
            <details key={f.id} open={i === 0} className="border-b border-mocha/10 group">
              <summary className="cursor-pointer py-5 font-serif text-[1.15rem] flex justify-between gap-4 list-none [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-gold-3 text-lg transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-6 text-mocha/70 leading-7 text-[0.95rem]">{f.a}</p>
            </details>
          ))}
          <div className="text-center mt-16">
            <p className="text-mocha/70">Still curious?</p>
            <Link href="/contact" className="btn mt-4">Contact the Atelier</Link>
          </div>
        </div>
      </section>
    </>
  );
}
