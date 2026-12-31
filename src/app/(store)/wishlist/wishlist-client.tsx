"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart-store";
import ProductCard from "@/components/product-card";
import type { SerializedProduct } from "@/lib/cms";

export default function WishlistClient() {
  const wish = useCart((s) => s.wish);
  const [products, setProducts] = useState<SerializedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      if (!wish.length) { setProducts([]); setLoading(false); return; }
      const res = await fetch("/api/wishlist-products", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skus: wish }),
      }).then((r) => r.json()).catch(() => null);
      setProducts(res?.products ?? []);
      setLoading(false);
    })();
  }, [wish]);

  if (loading) return <div className="text-center py-20 text-mocha/50">Loading your wishlist…</div>;

  if (!products.length) {
    return (
      <div className="text-center py-20">
        <div className="font-serif text-3xl mb-2">Nothing saved yet</div>
        <p className="text-mocha/60">Tap the heart on any piece to keep it here.</p>
        <Link href="/shop" className="btn mt-6">Browse the Collection</Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-5 gap-y-8">
      {products.map((p, i) => <ProductCard key={p.sku} product={p} delay={i} />)}
    </div>
  );
}
