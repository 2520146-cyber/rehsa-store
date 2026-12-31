import Link from "next/link";
import prisma from "@/lib/db";
import AdminShell from "@/components/admin/shell";
import CustomersTable from "./customers-table";

export const metadata = { title: "Customers" };

export default async function AdminCustomersPage() {
  const customers = await prisma.customer.findMany({
    include: { _count: { select: { orders: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AdminShell active="customers" title="Customers" crumb="People / Customers">
      <div className="adm-card overflow-x-auto">
        <div className="p-5 border-b border-blush/[0.08]">
          <CustomersTable
            customers={customers.map((c) => ({
              id: c.id, name: c.name, email: c.email ?? "", phone: c.phone,
              orderCount: c._count.orders, totalSpent: c.totalSpent,
              status: c.status, createdAt: c.createdAt.toISOString(),
            }))}
          />
        </div>
      </div>
    </AdminShell>
  );
}
