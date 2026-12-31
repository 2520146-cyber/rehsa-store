"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";
import { Icons } from "@/components/icons";
import type { Quote } from "@/lib/types";

export default function CartClient() {
  const { lines, setQty, remove, coupon, setCoupon } = useCart();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [couponInput, setCouponInput] = useState(coupon ?? "");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      if (!lines.length) { setQuote(null); return; }
      const res = await fetch("/api/quote", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: lines, couponCode: coupon }),
      }).then((r) => r.json()).catch(() => null);
      if (res) setQuote(res);
    })();
  }, [lines, coupon]);

  if (!lines.length) {
    return (
      <div className="text-center py-20">
        <div className="font-serif text-3xl mb-2">Your bag is empty</div>
        <p className="text-mocha/60">Add something beautiful before checking out.</p>
        <Link href="/shop" className="btn mt-6">Shop the Collection</Link>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-[1.25fr_.9fr] gap-8 lg:gap-16 items-start">
      <div>
        {lines.map((l) => {
          const it = quote?.items.find((q) => q.sku === l.sku && q.variant === l.variant);
          return (
            <div key={`${l.sku}|${l.variant}`} className="card flex gap-4 p-5 mb-3">
              <Link href={`/product/${it?.slug ?? ""}`} className="w-[62px] h-[76px] bg-blush overflow-hidden shrink-0">
                {it?.image && <Image src={it.image} alt={it.name} width={62} height={76} className="w-full h-full object-cover" />}
              </Link>
              <div className="flex-1 min-w-0">
                <div className="font-serif text-[1.05rem] leading-tight">
                  <Link href={`/product/${it?.slug ?? ""}`}>{it?.name ?? l.sku}</Link>
                </div>
                <div className="text-[0.7rem] text-mocha/55 mt-0.5">{l.variant} · {l.sku}</div>
                <div className="flex items-center gap-4 mt-3">
                  <div className="inline-flex border border-mocha/30 bg-white">
                    <button className="w-[42px] grid place-items-center hover:bg-blush" aria-label="Decrease quantity" onClick={() => setQty(l.sku, l.variant, l.qty - 1)}><Icons.minus /></button>
                    <span className="w-[42px] text-center text-sm grid place-items-center">{l.qty}</span>
                    <button className="w-[42px] grid place-items-center hover:bg-blush" aria-label="Increase quantity" onClick={() => setQty(l.sku, l.variant, l.qty + 1)}><Icons.plus /></button>
                  </div>
                  <button className="text-[0.66rem] tracking-[0.18em] uppercase text-mocha/55 hover:text-mocha inline-flex items-center gap-1.5" onClick={() => remove(l.sku, l.variant)}>
                    <Icons.trash /> Remove
                  </button>
                </div>
              </div>
              <div className="text-right">
                <b className="text-[0.95rem]">Rs {((it?.unit ?? 0) * l.qty).toLocaleString("en-PK")}</b>
              </div>
            </div>
          );
        })}
        <Link href="/shop" className="tlink mt-4"><Icons.arrow /> Continue shopping</Link>
      </div>

      <aside className="lg:sticky lg:top-[96px]">
        <div className="card p-7">
          <h2 className="font-serif text-xl mb-5">Order Summary</h2>
          <div className="flex gap-2 mb-3">
            <input className="input !py-2.5 text-sm flex-1" placeholder="Discount code" value={couponInput} onChange={(e) => setCouponInput(e.target.value)} aria-label="Discount code" />
            <button
              className="btn btn-sm"
              onClick={async () => {
                const code = couponInput.trim() || null;
                setCoupon(code);
                const res = await fetch("/api/quote", {
                  method: "POST", headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ items: lines, couponCode: code }),
                }).then((r) => r.json()).catch(() => null);
                if (!res) return;
                setMsg(res.errors?.length ? `⚠ ${res.errors[0]}` : res.couponApplied ? `✓ Code ${res.couponApplied} applied — you save Rs ${(res.couponDiscount ?? 0).toLocaleString("en-PK")}.` : "");
              }}
            >
              Apply
            </button>
          </div>
          {msg && <p className={`text-[0.78rem] mb-3 ${msg.startsWith("✓") ? "text-gold-3" : "text-taupe"}`}>{msg}</p>}

          {quote && (
            <div>
              <div className="flex justify-between py-1.5 text-sm"><span>Subtotal</span><span>Rs {quote.subtotal.toLocaleString("en-PK")}</span></div>
              {quote.couponDiscount > 0 && (
                <div className="flex justify-between py-1.5 text-sm text-gold-3"><span>Coupon ({quote.couponApplied})</span><span>−Rs {quote.couponDiscount.toLocaleString("en-PK")}</span></div>
              )}
              <div className="flex justify-between py-1.5 text-sm"><span>Shipping</span><span className="text-mocha/55">Calculated at checkout</span></div>
              <div className="flex justify-between items-center pt-3 mt-2 border-t border-mocha/30 font-medium">
                <span>Subtotal</span>
                <span className="font-serif text-2xl">Rs {(quote.subtotal - quote.couponDiscount).toLocaleString("en-PK")}</span>
              </div>
            </div>
          )}
          <Link href="/checkout" className="btn btn-solid w-full justify-center mt-5">Proceed to Checkout</Link>
          <div className="alert alert-info mt-4 mb-0">
            <span className="mt-0.5"><Icons.wallet /></span>
            <div>Pay via Easypaisa in advance and save instantly at checkout.</div>
          </div>
        </div>
      </aside>
    </div>
  );
}
