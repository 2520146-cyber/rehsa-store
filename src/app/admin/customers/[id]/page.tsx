import { notFound } from "next/navigation";
import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";
import CustomerActions from "./customer-actions";
import { Icons } from "@/components/icons";

export const metadata = { title: "Customer" };

export default async function AdminCustomerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const customer = await prisma.customer.findUnique({ where: { id }, include: { orders: { include: { items: true }, orderBy: { createdAt: "desc" } } } });
  if (!customer) notFound();

  return (
    <AdminShell active="customers" title={customer.name} crumb={`Customers / ${customer.name}`}>
      <div className="grid xl:grid-cols-[1.3fr_.7fr] gap-4 items-start">
        <div className="adm-card">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Order History</span></div>
          <div className="overflow-x-auto">
            <table className="adm-tbl">
              <thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
              <tbody>
                {customer.orders.map((o) => (
                  <tr key={o.id}>
                    <td><a href={`/admin/orders/${o.orderNumber}`} className="font-mono text-[0.78rem] text-gold-2">{o.orderNumber}</a></td>
                    <td className="text-[0.78rem]">{new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</td>
                    <td>Rs {o.total.toLocaleString("en-PK")}</td>
                    <td><span className={`pill pill-${o.payStatus === "unpaid" ? "unpaid" : o.payStatus}`}>{o.payStatus}</span></td>
                    <td><span className={`pill pill-${o.status}`}>{o.status}</span></td>
                  </tr>
                ))}
                {!customer.orders.length && <tr><td colSpan={5} className="text-blush/45 text-center py-10">No orders yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="adm-card">
          <div className="px-5 py-4 border-b border-blush/[0.08]"><span className="font-serif text-lg text-blush">Profile</span></div>
          <div className="p-5">
            <div className="adm-kv"><span className="k">Name</span><span className="v text-blush">{customer.name}</span></div>
            <div className="adm-kv"><span className="k">Email</span><span className="v text-blush">{customer.email ?? "—"}</span></div>
            <div className="adm-kv"><span className="k">Phone</span><span className="v text-blush">{customer.phone}</span></div>
            <div className="adm-kv"><span className="k">Since</span><span className="v text-blush">{new Date(customer.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span></div>
            <div className="adm-kv"><span className="k">Lifetime value</span><span className="v text-gold-2 font-medium">Rs {customer.totalSpent.toLocaleString("en-PK")}</span></div>
            <div className="adm-kv"><span className="k">Account</span><span className="v text-blush">{customer.passwordHash ? "registered" : "guest (auto-created)"}</span></div>
            {customer.phone && (
              <a href={`https://wa.me/92${customer.phone.replace(/^0/, "").replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn-ghost adm-btn-sm mt-4">
                <Icons.whatsapp size={15} /> WhatsApp customer
              </a>
            )}
            <CustomerActions customerId={customer.id} status={customer.status} notes={customer.notes} />
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
