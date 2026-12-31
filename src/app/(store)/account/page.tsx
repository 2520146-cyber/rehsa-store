import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomer } from "@/lib/auth";
import prisma from "@/lib/db";
import AccountClient from "./account-client";

export const metadata: Metadata = { title: "My Account" };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const customer = await getCustomer();
  if (!customer) redirect("/login");
  const sp = await searchParams;
  const tab = ((Array.isArray(sp.tab) ? sp.tab[0] : sp.tab) ?? "orders") as string;

  const orders = await prisma.order.findMany({
    where: { customerId: customer.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <div className="bg-blush pt-16 pb-12 text-center">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <p className="crumbs"><a href="/">Home</a> / <span>Account</span></p>
          <h1 className="display text-[clamp(2rem,4.5vw,3.2rem)]">Hello, {customer.name.split(" ")[0]}</h1>
        </div>
      </div>
      <section className="pt-8 pb-24">
        <div className="max-w-[1320px] mx-auto px-4 md:px-12">
          <AccountClient
            customer={{ name: customer.name, email: customer.email ?? "", phone: customer.phone, totalSpent: customer.totalSpent }}
            orders={orders.map((o) => ({
              id: o.orderNumber,
              createdAt: o.createdAt.toISOString(),
              status: o.status,
              payStatus: o.payStatus,
              payMethod: o.payMethod,
              total: o.total,
              etaDays: o.etaDays,
              items: o.items.map((it) => ({ name: it.name, variant: it.variant, qty: it.qty, lineTotal: it.lineTotal, image: it.image })),
            }))}
            initialTab={tab}
          />
        </div>
      </section>
    </>
  );
}
