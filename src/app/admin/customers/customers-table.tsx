"use client";
import Link from "next/link";
import { useState } from "react";

type Customer = {
  id: string; name: string; email: string; phone: string;
  orderCount: number; totalSpent: number; status: string; createdAt: string;
};

export default function CustomersTable({ customers }: { customers: Customer[] }) {
  const [q, setQ] = useState("");
  const filtered = customers.filter((c) => (c.name + " " + c.email + " " + c.phone).toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <input className="adm-input !w-72 mb-4" placeholder="Search name, email or phone…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" />
      <div className="overflow-x-auto -mx-5">
        <table className="adm-tbl">
          <thead>
            <tr><th>Customer</th><th>Contact</th><th>Orders</th><th>Lifetime Value</th><th>Since</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id}>
                <td>
                  <b className="text-blush">{c.name}</b><br />
                  <span className="text-[0.72rem] text-blush/45">{c.email || "no email"}</span>
                </td>
                <td>{c.phone}</td>
                <td>{c.orderCount}</td>
                <td className="text-blush">Rs {c.totalSpent.toLocaleString("en-PK")}</td>
                <td className="text-[0.78rem]">{new Date(c.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                <td><span className={`pill ${c.status === "blocked" ? "pill-cancelled" : "pill-delivered"}`}>{c.status}</span></td>
                <td><Link href={`/admin/customers/${c.id}`} className="adm-btn adm-btn-ghost adm-btn-sm">Open</Link></td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={7} className="text-blush/45 text-center py-10">No customers found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
