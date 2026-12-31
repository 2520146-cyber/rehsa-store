import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPageData } from "@/lib/cms";
import Link from "next/link";
import { Icons } from "@/components/icons";

/* CMS-driven page: always render fresh so admin edits appear immediately */
export const dynamic = "force-dynamic";

const PAGES: Record<string, string> = {
  shipping: "Shipping Policy",
  returns: "Returns & Exchanges",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
};

type Params = Promise<{ page: string }>;

export function generateStaticParams() {
  return Object.keys(PAGES).map((page) => ({ page }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { page } = await params;
  return { title: PAGES[page] ?? "Not Found" };
}

export default async function PolicyPage({ params }: { params: Params }) {
  const { page } = await params;
  if (!PAGES[page]) notFound();
  const data = await getPageData(page);
  const title = String(data.title ?? PAGES[page]);
  const body = String(data.body ?? "");

  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs"><a href="/">Home</a> / <span>{title}</span></p>
          <h1 className="display text-[clamp(2rem,4.6vw,3.4rem)]">{title}</h1>
        </div>
      </div>
      <section className="pt-10 pb-24">
        <div className="max-w-[720px] mx-auto px-5">
          <div className="prose-rehsa">
            {body.split("\n\n").map((para, i) => (
              <p key={i} className="text-mocha/70 mb-5 leading-[1.85]">{para}</p>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-6 mt-10">
            {Object.entries(PAGES).filter(([k]) => k !== page).map(([k, t]) => (
              <Link key={k} href={`/${k}`} className="tlink">{t} <Icons.arrow /></Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
