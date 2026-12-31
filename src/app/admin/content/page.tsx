import prisma from "@/lib/db";
import { getSections, getPageData } from "@/lib/cms";
import AdminShell from "@/components/admin/shell";
import ContentManager from "./content-manager";

export const metadata = { title: "Content & Sections" };

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const sub = ((Array.isArray(sp.page) ? sp.page[0] : sp.page) ?? "home") as string;

  const [sections, collections, media, faqs, testimonials, pages] = await Promise.all([
    getSections(),
    prisma.collection.findMany({ orderBy: { key: "asc" } }),
    prisma.media.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.faq.findMany({ orderBy: { order: "asc" } }),
    prisma.testimonial.findMany({ orderBy: { order: "asc" } }),
    Promise.all(["shipping", "returns", "privacy", "terms", "about"].map(async (k) => [k, await getPageData(k)] as const)),
  ]);

  const policyPages = Object.fromEntries(pages) as Record<string, Record<string, unknown>>;

  return (
    <AdminShell active="content" title="Content & Sections" crumb="Website / Content">
      <ContentManager
        sub={sub}
        sections={sections.map((s) => ({ key: s.key, label: s.label, order: s.order, visible: s.visible, data: JSON.stringify(s.data) }))}
        collections={collections.map((c) => ({ key: c.key, name: c.name, desc: c.desc, image: c.image, featured: c.featured, count: 0 }))}
        media={media.map((m) => ({ id: m.id, url: m.url, alt: m.alt, group: m.group }))}
        faqs={faqs.map((f) => ({ id: f.id, q: f.q, a: f.a }))}
        testimonials={testimonials.map((t) => ({ id: t.id, text: t.text, who: t.who, stars: t.stars }))}
        policyPages={JSON.stringify(policyPages)}
      />
    </AdminShell>
  );
}
