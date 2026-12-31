import type { Metadata } from "next";
import prisma from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getPageData } from "@/lib/cms";
import { getCustomer } from "@/lib/auth";
import CheckoutClient from "./checkout-client";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const [settings, checkoutCms, zones, customer] = await Promise.all([
    getSettings(),
    getPageData("checkout"),
    prisma.shippingZone.findMany({ orderBy: { sortOrder: "asc" } }),
    getCustomer(),
  ]);

  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs"><a href="/">Home</a> / <span>Checkout</span></p>
          <h1 className="display text-[clamp(2.2rem,5vw,3.6rem)]">{String(checkoutCms.heading ?? "Secure Checkout")}</h1>
          <p className="lede mt-4">{String(checkoutCms.sub ?? "")}</p>
        </div>
      </div>
      <section className="pt-8 pb-24">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <CheckoutClient
            cms={JSON.parse(JSON.stringify(checkoutCms))}
            settings={JSON.parse(JSON.stringify(settings))}
            zones={zones.map((z) => ({ city: z.city, codAvailable: z.codAvailable }))}
            customer={customer ? { name: customer.name, phone: customer.phone, email: customer.email ?? "" } : null}
          />
        </div>
      </section>
    </>
  );
}
