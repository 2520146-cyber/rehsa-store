import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import prisma from "@/lib/db";
import { getPageData } from "@/lib/cms";
import { getSettings as getSet } from "@/lib/settings";
import { Icons } from "@/components/icons";

export const metadata: Metadata = { title: "Order Confirmation" };

export default async function ConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const orderNumber = (Array.isArray(sp.order) ? sp.order[0] : sp.order) ?? "";
  const order = orderNumber ? await prisma.order.findUnique({ where: { orderNumber }, include: { items: true } }) : null;
  const [cms, settings] = await Promise.all([getPageData("checkout"), getSet()]);

  if (!order) {
    return (
      <div className="text-center py-24">
        <div className="font-serif text-3xl mb-2">Order not found</div>
        <Link href="/shop" className="btn mt-6">Back to the collection</Link>
      </div>
    );
  }

  const steps = ["Order Placed", order.payMethod === "easypaisa" ? "Verify Payment" : "Confirmed", "Shipped", "Delivered"];

  return (
    <section className="max-w-[1320px] mx-auto px-4 md:px-12 py-16">
      <div className="text-center pb-8">
        <div className="w-[84px] h-[84px] mx-auto mb-6 rounded-full border border-gold-3 grid place-items-center text-gold-3">
          <Icons.check size={34} />
        </div>
        <span className="eyebrow">
          {order.payMethod === "easypaisa" ? "Payment Submitted for Verification" : "Order Confirmed"}
        </span>
        <h1 className="display text-[clamp(2.2rem,5vw,3.6rem)] mt-3">{String(cms.thanksTitle ?? "Thank you — your order is in.")}</h1>
        <p className="lede mt-3">{String(cms.thanksSub ?? "")}</p>
        <p className="font-serif text-2xl mt-4">Order <b>{order.orderNumber}</b></p>
        {order.payMethod === "easypaisa" && (
          <div className="alert alert-warn max-w-[560px] mx-auto mt-6 text-left">
            <span className="mt-0.5"><Icons.clock /></span>
            <div>
              <b>Payment status: Pending Verification.</b> Our team will verify your Easypaisa payment (9am–9pm) and your order will move to Confirmed automatically. Keep your transaction ID <b>{order.tid ?? "—"}</b> handy.
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between max-w-[640px] mx-auto relative my-10 before:absolute before:top-[7px] before:left-[8%] before:right-[8%] before:h-px before:bg-mocha/10">
        {steps.map((s, i) => (
          <div key={s} className="relative text-center flex-1">
            <div className={`w-4 h-4 rounded-full mx-auto mb-2.5 relative z-10 ${i === 0 ? "bg-gold-3 border-gold-3" : "bg-blush-2 border border-mocha/30"}`} />
            <span className={`text-[0.62rem] tracking-[0.18em] uppercase ${i === 0 ? "text-mocha" : "text-mocha/55"}`}>{s}</span>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.3fr_.9fr] gap-6 max-w-[960px] mx-auto">
        <div className="card p-7">
          <h2 className="font-serif text-xl mb-5">Order Details</h2>
          {order.items.map((it) => (
            <div key={it.id} className="flex gap-4 py-3.5 border-b border-mocha/10">
              <div className="w-[62px] h-[76px] bg-blush overflow-hidden shrink-0">
                {it.image && <Image src={it.image} alt={it.name} width={62} height={76} className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-serif text-[1.02rem] leading-tight">{it.name}</div>
                <div className="text-[0.7rem] text-mocha/55">{it.variant} · Qty {it.qty}</div>
              </div>
              <span className="text-sm">Rs {it.lineTotal.toLocaleString("en-PK")}</span>
            </div>
          ))}
          <div className="mt-4">
            <div className="flex justify-between py-1.5 text-sm"><span>Subtotal</span><span>Rs {order.subtotal.toLocaleString("en-PK")}</span></div>
            {order.couponDiscount > 0 && <div className="flex justify-between py-1.5 text-sm text-gold-3"><span>Coupon ({order.couponCode})</span><span>−Rs {order.couponDiscount.toLocaleString("en-PK")}</span></div>}
            {order.advanceDiscount > 0 && <div className="flex justify-between py-1.5 text-sm text-gold-3"><span>Easypaisa Advance Discount</span><span>−Rs {order.advanceDiscount.toLocaleString("en-PK")}</span></div>}
            <div className="flex justify-between py-1.5 text-sm"><span>Shipping</span><span>{order.shippingFee ? `Rs ${order.shippingFee.toLocaleString("en-PK")}` : "Complimentary"}</span></div>
            <div className="flex justify-between items-center pt-3 mt-2 border-t border-mocha/30 font-medium">
              <span>Total ({order.payMethod === "easypaisa" ? "Advance" : "COD"})</span>
              <span className="font-serif text-2xl">Rs {order.total.toLocaleString("en-PK")}</span>
            </div>
          </div>
        </div>

        <div className="card p-7">
          <h2 className="font-serif text-xl mb-4">Delivery To</h2>
          <p className="text-sm leading-7">
            <b>{order.custName}</b><br />
            {order.address}<br />
            {order.area}, {order.city}<br />
            {order.custPhone}
          </p>
          <p className="text-sm text-mocha/55 mt-4"><b>Estimated delivery:</b> {order.etaDays || "3–5 days"}</p>
          {order.payMethod === "easypaisa" ? (
            <div className="alert alert-info mt-4 mb-0">
              <span className="mt-0.5"><Icons.phone /></span>
              <div>Pay <b>Rs {order.total.toLocaleString("en-PK")}</b> via Easypaisa to <b>{String(cms.epNumber ?? "")}</b> if not already done.</div>
            </div>
          ) : (
            <div className="alert alert-info mt-4 mb-0">
              <span className="mt-0.5"><Icons.wallet /></span>
              <div>Keep <b>Rs {order.total.toLocaleString("en-PK")}</b> ready — cash on delivery. CNIC or password required at handover.</div>
            </div>
          )}
          <Link href="/account" className="btn w-full justify-center mt-5">Track in My Account</Link>
        </div>
      </div>

      <div className="text-center py-16">
        <Link href="/shop" className="tlink">Continue Shopping <Icons.arrow /></Link>
      </div>
    </section>
  );
}
