import { notFound } from "next/navigation";
import Image from "next/image";
import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";
import OrderActions from "./order-actions";
import { Icons } from "@/components/icons";

export const metadata = { title: "Order Detail" };

export default async function AdminOrderDetail({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const order = await prisma.order.findUnique({
    where: { orderNumber: number.toUpperCase() },
    include: { items: true, events: { orderBy: { t: "desc" } }, customer: true },
  });
  if (!order) notFound();

  const canVerify = true; // role check happens server-side in the API

  // Proof may be a local path (proofs/xxx.jpg) or a full Blob URL on Vercel
  const proofUrl = order.proofPath
    ? order.proofPath.startsWith("http")
      ? order.proofPath
      : `/api/proof/${order.proofPath.replace("proofs/", "")}`
    : null;

  return (
    <AdminShell active="orders" title={`Order ${order.orderNumber}`} crumb={`Orders / ${order.orderNumber}`}>
      <div className="grid xl:grid-cols-[1.3fr_.7fr] gap-4 items-start">
        <div>
          <div className="adm-card mb-4">
            <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
              <span className="font-serif text-lg text-blush">Items</span>
              <span className={`pill pill-${order.status}`}>{order.status}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="adm-tbl">
                <thead><tr><th>Product</th><th>Variant</th><th>Qty</th><th>Unit</th><th>Total</th></tr></thead>
                <tbody>
                  {order.items.map((it) => (
                    <tr key={it.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-14 bg-[#2A1C19] overflow-hidden shrink-0">
                            {it.image && <Image src={it.image} alt="" width={44} height={56} className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <b className="text-blush">{it.name}</b><br />
                            <span className="font-mono text-[0.72rem] text-blush/45">{it.sku}</span>
                          </div>
                        </div>
                      </td>
                      <td>{it.variant}</td>
                      <td>{it.qty}</td>
                      <td>Rs {it.unitPrice.toLocaleString("en-PK")}</td>
                      <td>Rs {it.lineTotal.toLocaleString("en-PK")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="adm-card mb-4">
            <div className="flex items-center justify-between px-5 py-4 border-b border-blush/[0.08]">
              <span className="font-serif text-lg text-blush">Payment</span>
              <span className={`pill pill-${order.payStatus === "unpaid" ? "unpaid" : order.payStatus}`}>{order.payStatus}</span>
            </div>
            <div className="p-5">
              <div className="adm-kv"><span className="k">Method</span><span className="v text-blush">{order.payMethod === "cod" ? "Cash on Delivery" : "Easypaisa Advance"}</span></div>
              <div className="adm-kv"><span className="k">Subtotal</span><span className="v text-blush">Rs {order.subtotal.toLocaleString("en-PK")}</span></div>
              {order.couponDiscount > 0 && <div className="adm-kv"><span className="k">Coupon {order.couponCode}</span><span className="v text-gold-2">−Rs {order.couponDiscount.toLocaleString("en-PK")}</span></div>}
              {order.advanceDiscount > 0 && <div className="adm-kv"><span className="k">Advance discount</span><span className="v text-gold-2">−Rs {order.advanceDiscount.toLocaleString("en-PK")}</span></div>}
              <div className="adm-kv"><span className="k">Shipping</span><span className="v text-blush">{order.shippingFee ? `Rs ${order.shippingFee.toLocaleString("en-PK")}` : "Complimentary"}</span></div>
              <div className="adm-kv"><span className="k">Total</span><span className="v text-gold-2 text-base font-medium">Rs {order.total.toLocaleString("en-PK")}</span></div>

              {order.payMethod === "easypaisa" && (
                <div className="mt-5 pt-4 border-t border-blush/10">
                  <div className="adm-kv"><span className="k">Transaction ID / Reference</span><span className="v font-mono text-blush">{order.tid ?? "—"}</span></div>
                  <div className="adm-kv"><span className="k">Payment receipt</span><span className="v">{proofUrl ? <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="text-gold-2 underline">View proof ↗</a> : "Not provided"}</span></div>
                  {proofUrl && (
                    <a href={proofUrl} target="_blank" rel="noopener noreferrer" className="block mt-3 border border-blush/15 max-w-sm">
                      <Image src={proofUrl} alt={`Payment receipt for ${order.orderNumber}`} width={480} height={360} className="w-full h-auto" unoptimized />
                    </a>
                  )}
                  <p className="text-[0.78rem] text-blush/50 mt-4">
                    Verify the amount and sender against your Easypaisa merchant app before approving. Only authorised staff can change payment status.
                  </p>
                  {canVerify && (
                    <OrderActions
                      orderNumber={order.orderNumber}
                      payStatus={order.payStatus}
                      status={order.status}
                    />
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="adm-card">
            <div className="px-5 py-4 border-b border-blush/[0.08]">
              <span className="font-serif text-lg text-blush">Activity History</span>
            </div>
            <div className="p-5">
              <div className="relative pl-6 before:absolute before:left-[5px] before:top-1.5 before:bottom-1.5 before:w-px before:bg-blush/15">
                {order.events.map((ev) => (
                  <div key={ev.id} className="relative pb-4 pl-4 before:absolute before:-left-6 before:top-1 before:w-2.5 before:h-2.5 before:rounded-full before:bg-[#3A2823] before:border before:border-gold-3">
                    <div className="text-[0.8rem] text-blush">{ev.action}</div>
                    <div className="text-[0.68rem] text-blush/45 mt-0.5">
                      {new Date(ev.t).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · by {ev.actor}
                    </div>
                  </div>
                ))}
              </div>
              <OrderActions orderNumber={order.orderNumber} noteOnly />
            </div>
          </div>
        </div>

        <div>
          <div className="adm-card mb-4">
            <div className="px-5 py-4 border-b border-blush/[0.08]">
              <span className="font-serif text-lg text-blush">Customer</span>
            </div>
            <div className="p-5">
              <div className="adm-kv"><span className="k">Name</span><span className="v text-blush">{order.custName}</span></div>
              <div className="adm-kv"><span className="k">Phone</span><span className="v"><a href={`tel:${order.custPhone}`} className="text-gold-2">{order.custPhone}</a></span></div>
              <div className="adm-kv"><span className="k">Email</span><span className="v text-blush">{order.custEmail ?? "—"}</span></div>
              <div className="adm-kv"><span className="k">Address</span><span className="v text-blush">{order.address}<br />{order.area}, {order.city} {order.postal}</span></div>
              <div className="adm-kv"><span className="k">Notes</span><span className="v text-blush">{order.notes || "—"}</span></div>
              <div className="adm-kv"><span className="k">Lifetime value</span><span className="v text-gold-2">Rs {(order.customer?.totalSpent ?? order.total).toLocaleString("en-PK")}</span></div>
              <a
                href={`https://wa.me/92${order.custPhone.replace(/^0/, "").replace(/[^0-9]/g, "")}`}
                target="_blank" rel="noopener noreferrer"
                className="adm-btn adm-btn-ghost adm-btn-sm mt-4"
              >
                <Icons.whatsapp size={15} /> WhatsApp customer
              </a>
            </div>
          </div>

          <OrderActions orderNumber={order.orderNumber} status={order.status} statusOnly />
        </div>
      </div>
    </AdminShell>
  );
}
