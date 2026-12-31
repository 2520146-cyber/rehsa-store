import prisma from "@/lib/db";
import { getSettings } from "@/lib/settings";
import AdminShell from "@/components/admin/shell";
import DiscountsManager from "./discounts-manager";

export const metadata = { title: "Discounts" };

export default async function AdminDiscountsPage() {
  const [coupons, settings, settingRow] = await Promise.all([
    prisma.coupon.findMany({ orderBy: { createdAt: "asc" } }),
    getSettings(),
    prisma.setting.findUnique({ where: { key: "defaultShipFee" } }),
  ]);

  return (
    <AdminShell active="discounts" title="Discounts" crumb="Website / Discounts">
      <DiscountsManager
        coupons={coupons.map((c) => ({
          code: c.code, type: c.type, value: c.value, minOrder: c.minOrder,
          expires: c.expires ? c.expires.toISOString().slice(0, 10) : null,
          usageLimit: c.usageLimit, used: c.used, active: c.active, desc: c.desc,
        }))}
        advancePct={settings.advanceDiscountPct}
      />
    </AdminShell>
  );
}
