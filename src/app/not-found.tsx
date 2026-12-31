import Link from "next/link";
import prisma from "@/lib/db";
import { getSettings } from "@/lib/settings";
import SiteChrome from "@/components/site-chrome";
import Footer from "@/components/footer";

/* Root not-found renders outside the (store) group, so the storefront chrome
   (nav, cart drawer, footer) is included here explicitly. */
export default async function NotFound() {
  const settings = await getSettings();
  const [categories, collections, eclat] = await Promise.all([
    prisma.category.findMany({ orderBy: { key: "asc" } }),
    prisma.collection.findMany({ orderBy: { key: "asc" } }),
    prisma.collection.findUnique({ where: { key: "eclat" } }),
  ]);

  return (
    <>
      <SiteChrome
        data={{
          settings,
          categories: categories.map((c) => ({ key: c.key, name: c.name })),
          collections: collections.map((c) => ({ key: c.key, name: c.name })),
          megaImage: eclat?.image ? { url: eclat.image, name: eclat.name } : null,
        }}
      >
        <main className="flex-1 grid place-items-center text-center px-6 py-24">
          <div>
            <p className="eyebrow mb-3">Error 404</p>
            <div className="font-serif text-[clamp(5rem,16vw,11rem)] leading-none text-rose">404</div>
            <p className="text-mocha/70 mt-4">This page has slipped out of its setting.</p>
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              <Link href="/" className="btn btn-solid">Return Home</Link>
              <Link href="/shop" className="btn">Shop the Collection</Link>
            </div>
          </div>
        </main>
      </SiteChrome>
      <Footer data={{ settings, categories: categories.map((c) => ({ key: c.key, name: c.name })) }} />
    </>
  );
}
