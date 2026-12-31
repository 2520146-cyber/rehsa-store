import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import prisma from "@/lib/db";
import { Icons } from "@/components/icons";
import AdminShellClient from "./admin-shell-client";

export default async function AdminShell({
  children,
  active,
  title,
  crumb,
}: {
  children: React.ReactNode;
  active: string;
  title: string;
  crumb: string;
}) {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");

  const pendingCount = await prisma.order.count({ where: { payStatus: "pending-verification" } });

  const groups: { label: string; items: [string, string, string, React.ReactNode, number?][] }[] = [
    {
      label: "Overview",
      items: [
        ["dashboard", "Dashboard", "/admin/dashboard", <Icons.chart key="a" />],
        ["orders", "Orders", "/admin/orders", <Icons.box key="b" />, pendingCount],
      ],
    },
    {
      label: "Catalogue",
      items: [
        ["products", "Products", "/admin/products", <Icons.gem key="c" />],
        ["customers", "Customers", "/admin/customers", <Icons.users key="d" />],
      ],
    },
    {
      label: "Website",
      items: [
        ["content", "Content & Sections", "/admin/content", <Icons.edit key="e" />],
        ["checkout-cms", "Checkout & Payments", "/admin/checkout-cms", <Icons.wallet key="f" />],
        ["discounts", "Discounts", "/admin/discounts", <Icons.tag key="g" />],
        ["shipping", "Shipping", "/admin/shipping", <Icons.truck key="h" />],
        ["media", "Media Library", "/admin/media", <Icons.image key="i" />],
      ],
    },
    {
      label: "System",
      items: [
        ["settings", "Settings", "/admin/settings", <Icons.cog key="j" />],
        ["audit", "Audit Log", "/admin/audit", <Icons.shield key="k" />],
      ],
    },
  ];

  return (
    <AdminShellClient
      active={active}
      title={title}
      crumb={crumb}
      admin={{ name: admin.name, role: admin.role }}
      groups={groups.map((g) => ({ label: g.label, items: g.items.map(([key, label, href, icon, badge]) => ({ key, label, href, badge: badge ?? 0 })) }))}
      pendingCount={pendingCount}
    >
      {children}
    </AdminShellClient>
  );
}

export function AdminLogo() {
  return <Image src="/logo-gold.png" alt="REHSA" width={110} height={32} style={{ height: 26, width: "auto" }} />;
}

export { Link as AdminLink };
