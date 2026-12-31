import type { Metadata } from "next";
import prisma from "@/lib/db";
import { serializeProduct } from "@/lib/cms";
import { parseJSON } from "@/lib/cms";
import WishlistClient from "./wishlist-client";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  // wishlisted SKUs live in client storage; the page hydrates from /api/wishlist-products
  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs"><a href="/">Home</a> / <span>Wishlist</span></p>
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">Wishlist</h1>
        </div>
      </div>
      <section className="pt-10 pb-24">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <WishlistClient />
        </div>
      </section>
    </>
  );
}
