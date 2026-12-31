import prisma from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getAdmin } from "@/lib/auth";
import AdminShell from "@/components/admin/shell";
import SettingsForm from "./settings-form";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const guard = await getAdmin();
  const [settings, admins, defaultFeeRow] = await Promise.all([
    getSettings(true),
    prisma.admin.findMany(),
    prisma.setting.findUnique({ where: { key: "defaultShipFee" } }),
  ]);
  const defaultFee = defaultFeeRow ? Number(JSON.parse(defaultFeeRow.value)) : 250;

  const isOwner = guard?.role === "owner";

  return (
    <AdminShell active="settings" title="Settings" crumb="System / Settings">
      <SettingsForm
        settings={JSON.parse(JSON.stringify(settings))}
        admins={admins.map((a) => ({ username: a.username, name: a.name, role: a.role }))}
        currentAdmin={guard ? { username: guard.username } : null}
        isOwner={isOwner}
        defaultFee={defaultFee}
      />
    </AdminShell>
  );
}
