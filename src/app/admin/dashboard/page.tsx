import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";
import DashboardCharts from "./charts";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboard() {
  const [orders, customers, products] = await Promise.all([
    prisma.order.findMany({ include: { items: true }, orderBy: { createdAt: "desc" } }),
    prisma.customer.count(),
    prisma.product.count(),
  ]);

  const active = orders.filter((o) => !["cancelled", "returned"].includes(o.status));
  const revenue = active.reduce((n, o) => n + o.total, 0);
  const byStatus = (s: string) => orders.filter((o) => o.status === s).length;
  const pendingPay = orders.filter((o) => o.payStatus === "pending-verification").length;
  const codCount = orders.filter((o) => o.payMethod === "cod").length;
  const epCount = orders.filter((o) => o.payMethod === "easypaisa").length;
  const advanceGiven = orders.reduce((n, o) => n + o.advanceDiscount, 0);
  const couponGiven = orders.reduce((n, o) => n + o.couponDiscount, 0);

  // last 14 days revenue
  const days: { label: string; rev: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toDateString();
    const rev = orders.filter((o) => new Date(o.createdAt).toDateString() === key && o.status !== "cancelled").reduce((n, o) => n + o.total, 0);
    days.push({ label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), rev });
  }

  const best = await prisma.product.findMany({ orderBy: { sold: "desc" }, take: 5, include: { category: true } });
  const bestFiltered = best.filter((b) => b.sold > 0);

  const stats = [
    { label: "Total Sales", value: `Rs ${revenue.toLocaleString("en-PK")}`, sub: `${orders.length} orders all-time`, gold: true },
    { label: "Pending Verifications", value: String(pendingPay), sub: pendingPay ? "Action required" : "All clear", alert: pendingPay > 0 },
    { label: "Pending Orders", value: String(byStatus("pending")), sub: `${byStatus("confirmed")} confirmed · ${byStatus("processing")} processing` },
    { label: "Shipped / Delivered", value: String(byStatus("shipped") + byStatus("delivered")), sub: `${byStatus("shipped")} shipped · ${byStatus("delivered")} delivered` },
    { label: "Cancelled", value: String(byStatus("cancelled")) },
    { label: "Returned", value: String(byStatus("returned")) },
    { label: "Customers", value: String(customers) },
    { label: "Products", value: String(products) },
  ];

  return (
    <AdminShell active="dashboard" title="Dashboard" crumb="Overview">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {stats.map((s) => (
          <div key={s.label} className={`adm-card p-5 relative overflow-hidden ${s.alert ? "before:absolute before:inset-x-0 before:top-0 before:h-[2px] before:bg-gold-3" : ""}`}>
            <span className="text-[0.62rem] tracking-[0.22em] uppercase text-blush/50">{s.label}</span>
            <div className={`font-serif text-[1.9rem] mt-1 leading-none ${"gold" in s && s.gold ? "text-gold-2" : "text-blush"}`}>{s.value}</div>
            {s.sub && <span className="text-[0.72rem] text-blush/55">{s.sub}</span>}
          </div>
        ))}
      </div>

      <DashboardCharts days={days} codCount={codCount} epCount={epCount} avgOrder={orders.length ? Math.round(revenue / orders.length) : 0} advanceGiven={advanceGiven} couponGiven={couponGiven} />

      <div className="grid xl:grid-cols-2 gap-4 mt-5">
        <div className="adm-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
            <span className="font-serif text-lg text-blush">Best Sellers</span>
            <a href="/admin/products" className="adm-btn adm-btn-ghost adm-btn-sm">Manage</a>
          </div>
          <div className="overflow-x-auto">
            <table className="adm-tbl">
              <thead><tr><th>Product</th><th>Sold</th><th>Revenue</th><th>Stock</th></tr></thead>
              <tbody>
                {bestFiltered.length ? bestFiltered.map((p) => (
                  <tr key={p.id}>
                    <td className="text-blush font-medium">{p.name}</td>
                    <td>{p.sold}</td>
                    <td>Rs {((p.salePrice ?? p.price) * p.sold).toLocaleString("en-PK")}</td>
                    <td>{p.stock}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={4} className="text-blush/45 text-center py-8">No sales yet — they will appear here.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="adm-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
            <span className="font-serif text-lg text-blush">Recent Orders</span>
            <a href="/admin/orders" className="adm-btn adm-btn-ghost adm-btn-sm">All orders</a>
          </div>
          <div className="overflow-x-auto">
            <table className="adm-tbl">
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr></thead>
              <tbody>
                {orders.slice(0, 8).map((o) => (
                  <tr key={o.id}>
                    <td>
                      <a href={`/admin/orders/${o.orderNumber}`} className="font-mono text-[0.78rem] text-gold-2">{o.orderNumber}</a><br />
                      <span className="text-[0.72rem] text-blush/45">{new Date(o.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                    </td>
                    <td className="text-blush">{o.custName}</td>
                    <td>Rs {o.total.toLocaleString("en-PK")}</td>
                    <td>
                      <span className={`pill pill-${o.status}`}>{o.status}</span>{" "}
                      <span className={`pill pill-${o.payStatus === "unpaid" ? "unpaid" : o.payStatus}`}>{o.payStatus}</span>
                    </td>
                  </tr>
                ))}
                {!orders.length && <tr><td colSpan={4} className="text-blush/45 text-center py-8">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
