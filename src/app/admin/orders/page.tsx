import Link from "next/link";
import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";

export const metadata = { title: "Orders" };

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const filter = ((Array.isArray(sp.status) ? sp.status[0] : sp.status) ?? "").toLowerCase();

  const where =
    filter === "pay-verify" ? { payStatus: "pending-verification" as const } :
    filter ? { status: filter as never } : {};

  const orders = await prisma.order.findMany({ where, include: { items: true }, orderBy: { createdAt: "desc" } });
  const allCount = await prisma.order.count();
  const statusCounts = await Promise.all(STATUSES.map(async (s) => ([s, await prisma.order.count({ where: { status: s } })] as const)));
  const pendingPayCount = await prisma.order.count({ where: { payStatus: "pending-verification" } });

  return (
    <AdminShell active="orders" title="Orders" crumb="Storefront / Orders">
      <div className="flex flex-wrap gap-1.5 mb-5">
        <Link href="/admin/orders" className={`adm-btn adm-btn-sm ${!filter ? "" : "adm-btn-ghost"}`}>All ({allCount})</Link>
        {statusCounts.filter(([, n]) => n > 0).map(([s, n]) => (
          <Link key={s} href={`/admin/orders?status=${s}`} className={`adm-btn adm-btn-sm ${filter === s ? "" : "adm-btn-ghost"}`}>
            {s} ({n})
          </Link>
        ))}
        <Link href="/admin/orders?status=pay-verify" className={`adm-btn adm-btn-sm ${filter === "pay-verify" ? "" : "adm-btn-ghost"}`}>
          Pay verification ({pendingPayCount})
        </Link>
      </div>

      <div className="adm-card">
        <div className="overflow-x-auto">
          <table className="adm-tbl">
            <thead>
              <tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th><th></th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><Link href={`/admin/orders/${o.orderNumber}`} className="font-mono text-[0.78rem] text-gold-2">{o.orderNumber}</Link></td>
                  <td>
                    <span className="text-blush">{o.custName}</span><br />
                    <span className="text-[0.72rem] text-blush/45">{o.custPhone}</span>
                  </td>
                  <td>{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                  <td className="text-blush font-medium">Rs {o.total.toLocaleString("en-PK")}</td>
                  <td>
                    <span className={`pill pill-${o.payStatus === "unpaid" ? "unpaid" : o.payStatus}`}>{o.payStatus}</span><br />
                    <span className="text-[0.72rem] text-blush/45">{o.payMethod === "cod" ? "COD" : "Easypaisa"}</span>
                  </td>
                  <td><span className={`pill pill-${o.status}`}>{o.status}</span></td>
                  <td className="text-[0.78rem]">{new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td>
                  <td><Link href={`/admin/orders/${o.orderNumber}`} className="adm-btn adm-btn-ghost adm-btn-sm">Open</Link></td>
                </tr>
              ))}
              {!orders.length && (
                <tr><td colSpan={8} className="text-blush/45 text-center py-10">No orders in this view.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminShell>
  );
}
