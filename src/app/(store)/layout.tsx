/* Storefront layout: fetches nav/footer data server-side and wraps pages.
   Maintenance mode blocks everything except /admin. */
import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import { getSettings } from "@/lib/settings";
import SiteChrome from "@/components/site-chrome";
import Footer from "@/components/footer";
import MaintenancePage from "@/components/maintenance";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  if (settings.maintenanceMode) return <MaintenancePage />;

  const [categories, collections, eclat] = await Promise.all([
    prisma.category.findMany({ orderBy: { key: "asc" } }),
    prisma.collection.findMany({ orderBy: { key: "asc" } }),
    prisma.collection.findUnique({ where: { key: "eclat" } }),
  ]);
  if (!categories.length) notFound();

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
        <main className="flex-1">{children}</main>
      </SiteChrome>
      <Footer data={{ settings, categories: categories.map((c) => ({ key: c.key, name: c.name })) }} />
    </>
  );
}
