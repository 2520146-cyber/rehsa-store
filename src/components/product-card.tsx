"use client";
/* Product card with scroll fade-in, hover image swap, wishlist heart, quick view, 3D tilt */
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useCart } from "@/lib/cart-store";
import { Icons } from "@/components/icons";
import { Tilt } from "@/components/motion";
import type { SerializedProduct } from "@/lib/cms";

export default function ProductCard({ product, delay = 0 }: { product: SerializedProduct; delay?: number }) {
  const { toggleWish, hasWish, add } = useCart();
  const reduce = useReducedMotion();
  const soldOut = product.stock <= 0;
  const sale = product.salePrice != null && product.salePrice < product.price;
  const wished = hasWish(product.sku);
  const [quickOpen, setQuickOpen] = useState(false);

  return (
    <>
      <motion.article
        className="flex flex-col"
        initial={reduce ? false : { opacity: 0, y: 42, scale: 0.965 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "0px 0px -6% 0px" }}
        transition={{ duration: 0.85, delay: Math.min(delay, 7) * 0.09, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* 3D root must not clip (preserve-3d flattens under overflow-hidden);
            the inner surface clips, depth layers float above it */}
        <Tilt className="relative aspect-[4/5] group tilt-shadow" strength={7}>
          <div className="absolute inset-0 overflow-hidden bg-blush">
            <Link href={`/product/${product.slug}`} aria-label={product.name} className="absolute inset-0" data-tilt-depth="12">
              {product.images[0] && (
                <Image src={product.images[0]} alt={product.name} width={480} height={600} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              )}
              {product.images[1] && (
                <Image src={product.images[1]} alt={`${product.name} alternate view`} width={480} height={600} className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              )}
            </Link>
            <span className="tilt-glare" aria-hidden />
            {soldOut && <div className="absolute inset-0 bg-blush-2/50" data-tilt-depth="20" />}
          </div>
          <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5" data-tilt-depth="30">
            {product.isNew && <span className="badge badge-rose">New</span>}
            {sale && <span className="badge badge-gold">−{Math.round((1 - product.salePrice! / product.price) * 100)}%</span>}
            {soldOut && <span className="badge">Sold Out</span>}
            {!product.isNew && !sale && product.bestseller && <span className="badge">Best Seller</span>}
          </div>
          <div className="absolute top-3 right-3 z-10" data-tilt-depth="30">
            <button
              className={`w-[38px] h-[38px] grid place-items-center bg-blush-2/90 hover:text-gold-3 transition-all ${wished ? "text-gold-3" : ""} opacity-0 group-hover:opacity-100 focus-visible:opacity-100 max-md:opacity-100`}
              aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wished}
              onClick={() => toggleWish(product.sku)}
            >
              {wished ? <Icons.heartFill /> : <Icons.heart />}
            </button>
          </div>
          {!soldOut && (
            <div className="absolute inset-x-0 bottom-0 z-10 overflow-hidden" data-tilt-depth="38">
              <button
                className="w-full bg-blush-2/95 py-3.5 text-center text-[0.66rem] font-medium tracking-[0.26em] uppercase translate-y-[calc(100%+1px)] group-hover:translate-y-0 transition-transform duration-300 max-md:hidden"
                onClick={() => setQuickOpen(true)}
              >
                Quick View
              </button>
            </div>
          )}
        </Tilt>

        <div className="pt-4">
          <span className="text-[0.6rem] tracking-[0.28em] uppercase text-mocha/55">{product.categoryName ?? ""}</span>
          <h3 className="font-serif text-[1.18rem] font-normal leading-tight mt-1">
            <Link href={`/product/${product.slug}`} className="hover:text-gold-3 transition-colors">{product.name}</Link>
          </h3>
          <div className="price text-[0.95rem] mt-1.5">
            {sale ? (
              <>
                <span className="cur">Rs</span>{product.salePrice!.toLocaleString("en-PK")}
                <s>Rs {product.price.toLocaleString("en-PK")}</s>
                <span className="save">Save Rs {(product.price - product.salePrice!).toLocaleString("en-PK")}</span>
              </>
            ) : (
              <><span className="cur">Rs</span>{product.price.toLocaleString("en-PK")}</>
            )}
          </div>
        </div>
      </motion.article>

      {quickOpen && <QuickView product={product} onClose={() => setQuickOpen(false)} />}
    </>
  );
}

function QuickView({ product, onClose }: { product: SerializedProduct; onClose: () => void }) {
  const { add } = useCart();
  const [size, setSize] = useState(product.sizes[0] ?? "");
  const sale = product.salePrice != null && product.salePrice < product.price;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center" role="dialog" aria-label="Quick view">
      <div className="absolute inset-0 bg-mocha/50" onClick={onClose} />
      <div className="relative bg-blush-2 w-[min(880px,calc(100vw-2rem))] max-h-[calc(100vh-3rem)] overflow-y-auto grid md:grid-cols-2">
        <button className="absolute top-2.5 right-2.5 z-10 w-10 h-10 grid place-items-center bg-blush-2/90" aria-label="Close quick view" onClick={onClose}>
          <Icons.x />
        </button>
        <div className="aspect-[4/5] overflow-hidden max-md:aspect-square">
          {product.images[0] && <Image src={product.images[0]} alt={product.name} width={640} height={800} className="w-full h-full object-cover" />}
        </div>
        <div className="p-8">
          <span className="text-[0.6rem] tracking-[0.28em] uppercase text-mocha/55">{product.categoryName} · {product.sku}</span>
          <h2 className="font-serif text-[1.7rem] font-normal mt-2 mb-3">{product.name}</h2>
          <div className="price text-lg mb-4">
            {sale ? (
              <><span className="cur">Rs</span>{product.salePrice!.toLocaleString("en-PK")}<s>Rs {product.price.toLocaleString("en-PK")}</s></>
            ) : (<><span className="cur">Rs</span>{product.price.toLocaleString("en-PK")}</>)}
          </div>
          <p className="text-sm text-mocha/70 leading-relaxed">{product.short}</p>
          {product.sizes.length > 0 && (
            <div className="mt-6">
              <div className="text-[0.66rem] font-medium tracking-[0.24em] uppercase mb-3">Size</div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button key={s} className={`px-4 py-2 border text-sm transition-colors ${s === size ? "border-mocha bg-mocha text-blush" : "border-mocha/30 bg-white hover:border-mocha/70"}`} onClick={() => setSize(s)}>{s}</button>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-3 mt-8 flex-wrap">
            <button
              className="btn btn-solid flex-1 min-w-[200px] justify-center"
              onClick={() => { add(product.sku, size || product.sizes[0] || "", 1, product.stock); onClose(); }}
            >
              Add to Bag
            </button>
            <Link href={`/product/${product.slug}`} className="btn justify-center">Full Details</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
