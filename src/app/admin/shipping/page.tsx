import prisma from "@/lib/db";
import { getSettings } from "@/lib/settings";
import AdminShell from "@/components/admin/shell";
import ShippingManager from "./shipping-manager";

export const metadata = { title: "Shipping" };

export default async function AdminShippingPage() {
  const [zones, settings, defaultFeeRow] = await Promise.all([
    prisma.shippingZone.findMany({ orderBy: { sortOrder: "asc" } }),
    getSettings(),
    prisma.setting.findUnique({ where: { key: "defaultShipFee" } }),
  ]);
  const defaultFee = defaultFeeRow ? Number(JSON.parse(defaultFeeRow.value)) : 250;

  return (
    <AdminShell active="shipping" title="Shipping" crumb="Website / Shipping">
      <ShippingManager
        zones={zones.map((z) => ({ city: z.city, fee: z.fee, codAvailable: z.codAvailable, days: z.days }))}
        freeThreshold={settings.freeShipThreshold}
        defaultFee={defaultFee}
      />
    </AdminShell>
  );
}
