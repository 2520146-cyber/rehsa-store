"use client";
/* Product detail: gallery with zoom, variants, qty, add/buy, accordions, sticky mobile bar */
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "@/lib/cart-store";
import { Icons, Stars } from "@/components/icons";
import type { SerializedProduct } from "@/lib/cms";

export default function ProductDetail({
  product, etaDays, freeShipThreshold, advancePct,
}: {
  product: SerializedProduct;
  etaDays: string;
  freeShipThreshold: number;
  advancePct: number;
}) {
  const { add, toggleWish, hasWish } = useCart();
  const [imgIdx, setImgIdx] = useState(0);
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const [color, setColor] = useState(product.colors[0]?.name ?? "");
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const soldOut = product.stock <= 0;
  const sale = product.salePrice != null && product.salePrice < product.price;
  const wished = hasWish(product.sku);
  const variantLabel = [size, color].filter(Boolean).join(" · ");

  const buyNow = () => {
    add(product.sku, variantLabel || product.sizes[0] || "", qty, product.stock);
    window.location.href = "/checkout";
  };

  return (
    <>
      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-8 lg:gap-16 items-start">
        {/* gallery */}
        <div className="lg:sticky lg:top-[96px] grid grid-cols-[84px_1fr] gap-4 items-start max-md:grid-cols-1">
          <div className="grid gap-3 max-md:flex max-md:overflow-x-auto">
            {product.images.map((u, i) => (
              <button
                key={i}
                className={`w-[84px] aspect-[4/5] overflow-hidden bg-blush border transition-colors max-md:flex-none max-md:w-16 ${i === imgIdx ? "border-gold" : "border-transparent"}`}
                onClick={() => setImgIdx(i)}
                aria-label={`Show image ${i + 1}`}
                aria-pressed={i === imgIdx}
              >
                <Image src={u} alt={`${product.name} view ${i + 1}`} width={168} height={210} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
          <div
            className={`relative overflow-hidden aspect-[4/5] bg-blush cursor-zoom-in ${zoom ? "zooming" : ""}`}
            onPointerDown={(e) => {
              /* tap-to-zoom on touch devices (toggle) */
              if (e.pointerType !== "touch") return;
              const r = e.currentTarget.getBoundingClientRect();
              setZoom(zoom ? null : { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onMouseLeave={() => setZoom(null)}
          >
            {product.images[imgIdx] && (
              <Image
                src={product.images[imgIdx]}
                alt={product.name}
                width={960}
                height={1200}
                priority
                className="w-full h-full object-cover transition-transform duration-300"
                style={zoom ? { transform: "scale(2.1)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              />
            )}
            <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
              {product.isNew && <span className="badge badge-rose">New</span>}
              {sale && <span className="badge badge-gold">−{Math.round((1 - product.salePrice! / product.price) * 100)}%</span>}
              {soldOut && <span className="badge">Sold Out</span>}
            </div>
            <span className="absolute right-3 bottom-3 bg-blush-2/90 text-[0.6rem] tracking-[0.22em] uppercase px-3 py-1.5 pointer-events-none hidden md:block">
              Hover to zoom
            </span>
            <span className="absolute right-3 bottom-3 bg-blush-2/90 text-[0.6rem] tracking-[0.22em] uppercase px-3 py-1.5 pointer-events-none md:hidden">
              Tap to zoom
            </span>
          </div>
        </div>

        {/* info */}
        <div>
          <p className="text-[0.62rem] tracking-[0.22em] uppercase text-mocha/55 mb-4">
            <Link href="/" className="hover:text-mocha">Home</Link> / <Link href="/shop" className="hover:text-mocha">Shop</Link> / <span>{product.name}</span>
          </p>
          <h1 className="display text-[clamp(2rem,4vw,2.9rem)] mb-3">{product.name}</h1>
          <div className="flex items-center gap-4">
            <Stars n={5} className="text-gold-3 tracking-[0.4em] text-[0.8rem]" />
            <span className="text-[0.7rem] tracking-[0.18em] uppercase text-mocha/55">SKU {product.sku}</span>
          </div>
          <div className="price text-2xl my-5">
            {sale ? (
              <>
                <span className="cur">Rs</span>{product.salePrice!.toLocaleString("en-PK")}
                <s>Rs {product.price.toLocaleString("en-PK")}</s>
                <span className="save">You save Rs {(product.price - product.salePrice!).toLocaleString("en-PK")}</span>
              </>
            ) : (<><span className="cur">Rs</span>{product.price.toLocaleString("en-PK")}</>)}
          </div>
          <p className="text-mocha/70 leading-relaxed">{product.short}</p>

          <p className={`flex items-center gap-2.5 text-[0.78rem] tracking-wide mt-5 ${soldOut ? "" : product.stock <= 5 ? "text-gold-3" : ""}`}>
            <span className={`w-2 h-2 rounded-full ${soldOut ? "bg-taupe" : product.stock <= 5 ? "bg-gold-3" : "bg-[#7da87b]"}`} />
            {soldOut ? "Out of stock — join the waitlist via WhatsApp" : product.stock <= 5 ? `Only ${product.stock} left in the atelier` : "In stock · ships within 24 hours"}
          </p>

          {product.sizes.length > 0 && (
            <div className="mt-7">
              <div className="text-[0.66rem] font-medium tracking-[0.24em] uppercase mb-3">Size <span className="req">*</span></div>
              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    className={`min-w-[52px] px-4 py-2.5 border text-sm transition-colors ${s === size ? "border-mocha bg-mocha text-blush" : "border-mocha/30 bg-white hover:border-mocha/70"}`}
                    onClick={() => setSize(s)}
                    aria-pressed={s === size}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p className="text-[0.72rem] text-mocha/55 mt-2">Not sure? We resize free, for life.</p>
            </div>
          )}

          {product.colors.length > 0 && (
            <div className="mt-6">
              <div className="text-[0.66rem] font-medium tracking-[0.24em] uppercase mb-3">Finish <span className="req">*</span></div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    className={`min-w-[52px] px-4 py-2.5 border text-sm transition-colors inline-flex items-center gap-2 ${c.name === color ? "border-mocha bg-mocha text-blush" : "border-mocha/30 bg-white hover:border-mocha/70"}`}
                    onClick={() => setColor(c.name)}
                    aria-pressed={c.name === color}
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: c.hex }} />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6">
            <div className="text-[0.66rem] font-medium tracking-[0.24em] uppercase mb-3">Quantity</div>
            <div className="inline-flex border border-mocha/30 bg-white">
              <button className="w-[42px] grid place-items-center hover:bg-blush" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))}><Icons.minus /></button>
              <input
                className="w-[46px] text-center bg-transparent border-0 outline-none font-normal [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                type="number" min={1} max={Math.max(1, product.stock)} value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(product.stock || 99, parseInt(e.target.value) || 1)))}
                aria-label="Quantity"
              />
              <button className="w-[42px] grid place-items-center hover:bg-blush" aria-label="Increase quantity" onClick={() => setQty(Math.min(product.stock || 99, qty + 1))}><Icons.plus /></button>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-8 mb-5">
            <button
              className="btn btn-solid flex-1 min-w-[200px] justify-center"
              disabled={soldOut}
              onClick={() => add(product.sku, variantLabel || product.sizes[0] || "", qty, product.stock)}
            >
              {soldOut ? "Sold Out" : "Add to Bag"}
            </button>
            <button className="btn justify-center" aria-pressed={wished} onClick={() => toggleWish(product.sku)}>
              {wished ? "In Wishlist" : "Wishlist"}
            </button>
          </div>
          <button className="btn btn-gold w-full justify-center mb-6" disabled={soldOut} onClick={buyNow}>
            Buy Now — Express Checkout
          </button>

          <div className="alert alert-info">
            <span className="mt-0.5"><Icons.truck /></span>
            <div>
              <b>Estimated delivery:</b> {etaDays} to major cities · Insured &amp; tracked · <b>Free above Rs {freeShipThreshold.toLocaleString("en-PK")}</b>
            </div>
          </div>
          <div className="alert alert-ok">
            <span className="mt-0.5"><Icons.wallet /></span>
            <div>
              <b>Pay via Easypaisa &amp; save {advancePct}%</b> — discount applied automatically at checkout.
            </div>
          </div>

          {/* accordions */}
          <div className="border-t border-mocha/10 mt-8">
            <details open className="acc border-b border-mocha/10">
              <summary className="flex justify-between items-center py-4 text-[0.72rem] font-medium tracking-[0.26em] uppercase cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                Description <span className="acc-sign text-gold-3 text-lg leading-none">+</span>
              </summary>
              <p className="pb-6 text-sm text-mocha/70 leading-7">{product.description}</p>
            </details>
            <details className="acc border-b border-mocha/10">
              <summary className="flex justify-between items-center py-4 text-[0.72rem] font-medium tracking-[0.26em] uppercase cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                Materials &amp; Care <span className="acc-sign text-gold-3 text-lg leading-none">+</span>
              </summary>
              <table className="w-full text-sm pb-4">
                <tbody>
                  {product.materials.map((m) => (
                    <tr key={m}><td className="py-1.5 text-mocha/55 w-[44%] border-b border-dashed border-mocha/10">Material</td><td className="border-b border-dashed border-mocha/10">{m}</td></tr>
                  ))}
                  <tr><td className="py-1.5 text-mocha/55 border-b border-dashed border-mocha/10">Care</td><td className="border-b border-dashed border-mocha/10">Store in the pouch provided; polish with the included cloth. Free lifetime re-plating.</td></tr>
                  <tr><td className="py-1.5 text-mocha/55">Origin</td><td>Hand-finished at the REHSA atelier, Lahore</td></tr>
                </tbody>
              </table>
            </details>
            <details className="acc border-b border-mocha/10">
              <summary className="flex justify-between items-center py-4 text-[0.72rem] font-medium tracking-[0.26em] uppercase cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                Delivery &amp; Returns <span className="acc-sign text-gold-3 text-lg leading-none">+</span>
              </summary>
              <table className="w-full text-sm pb-4">
                <tbody>
                  <tr><td className="py-1.5 text-mocha/55 w-[44%] border-b border-dashed border-mocha/10">Dispatch</td><td className="border-b border-dashed border-mocha/10">Within 24h on working days</td></tr>
                  <tr><td className="py-1.5 text-mocha/55 border-b border-dashed border-mocha/10">Lahore / Islamabad</td><td className="border-b border-dashed border-mocha/10">1–2 working days</td></tr>
                  <tr><td className="py-1.5 text-mocha/55 border-b border-dashed border-mocha/10">Karachi &amp; major cities</td><td className="border-b border-dashed border-mocha/10">2–3 working days</td></tr>
                  <tr><td className="py-1.5 text-mocha/55 border-b border-dashed border-mocha/10">Other areas</td><td className="border-b border-dashed border-mocha/10">3–5 working days</td></tr>
                  <tr><td className="py-1.5 text-mocha/55">Returns</td><td>7 days, unworn, full refund</td></tr>
                </tbody>
              </table>
            </details>
          </div>
        </div>
      </div>

      {/* sticky mobile add-to-bag (right padding clears the floating WhatsApp button) */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-blush-2/95 backdrop-blur border-t border-mocha/10 pl-4 pr-[84px] py-3 flex items-center gap-4 md:hidden">
        <span className="font-serif text-base flex-1 leading-tight truncate">{product.name}</span>
        <span className="text-[0.95rem] whitespace-nowrap">Rs {(product.salePrice ?? product.price).toLocaleString("en-PK")}</span>
        <button className="btn btn-solid btn-sm !px-5 whitespace-nowrap" disabled={soldOut} onClick={() => add(product.sku, variantLabel || product.sizes[0] || "", qty, product.stock)}>
          {soldOut ? "Sold Out" : "Add to Bag"}
        </button>
      </div>

      <style jsx>{`
        @media (max-width: 768px) { body { padding-bottom: 60px; } }
      `}</style>
    </>
  );
}
