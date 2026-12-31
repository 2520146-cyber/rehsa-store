import prisma from "@/lib/db";
import { getPageData,  } from "@/lib/cms";
import { getSettings as getSet } from "@/lib/settings";
import AdminShell from "@/components/admin/shell";
import CheckoutCmsForm from "./checkout-cms-form";

export const metadata = { title: "Checkout & Payments" };

export default async function AdminCheckoutCmsPage() {
  const [cms, settings] = await Promise.all([getPageData("checkout"), getSet()]);
  const pending = await prisma.order.count({ where: { payStatus: "pending-verification" } });

  return (
    <AdminShell active="checkout-cms" title="Checkout & Payments" crumb="Website / Checkout">
      <CheckoutCmsForm cms={JSON.parse(JSON.stringify(cms))} settings={JSON.parse(JSON.stringify(settings))} pending={pending} />
    </AdminShell>
  );
}
