import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";
import MediaManager from "./media-manager";

export const metadata = { title: "Media Library" };

export default async function AdminMediaPage() {
  const media = await prisma.media.findMany({ orderBy: { createdAt: "desc" } });
  const groups = [...new Set(media.map((m) => m.group))];

  return (
    <AdminShell active="media" title="Media Library" crumb="Website / Media">
      <MediaManager
        media={media.map((m) => ({ id: m.id, url: m.url, alt: m.alt, group: m.group, local: m.local }))}
        groups={groups}
      />
    </AdminShell>
  );
}
