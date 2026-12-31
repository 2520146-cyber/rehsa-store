import type { Metadata } from "next";
import CartClient from "./cart-client";

export const metadata: Metadata = { title: "Your Bag" };

export default function CartPage() {
  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs"><a href="/">Home</a> / <span>Shopping Bag</span></p>
          <h1 className="display text-[clamp(2.4rem,5.4vw,4.2rem)]">Your Bag</h1>
        </div>
      </div>
      <section className="pt-10 pb-24">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <CartClient />
        </div>
      </section>
    </>
  );
}
