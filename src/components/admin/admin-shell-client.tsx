"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

type NavItem = { key: string; label: string; href: string; badge: number };
type NavGroup = { label: string; items: NavItem[] };

export default function AdminShellClient({
  children, active, title, crumb, admin, groups, pendingCount,
}: {
  children: ReactNode;
  active: string;
  title: string;
  crumb: string;
  admin: { name: string; role: string };
  groups: NavGroup[];
  pendingCount: number;
}) {
  const [sideOpen, setSideOpen] = useState(false);
  const router = useRouter();

  const logout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    router.push("/admin/login");
  };

  return (
    <div className="adm-shell">
      <aside className={`adm-side flex-col ${sideOpen ? "open" : ""}`}>
        <div className="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-blush/[0.08]">
          <Image src="/logo-gold.png" alt="REHSA" width={110} height={30} style={{ height: 26, width: "auto" }} />
          <span className="text-[0.56rem] tracking-[0.3em] uppercase text-gold-2">Console</span>
        </div>
        <nav className="flex-1 px-3 py-4" aria-label="Admin">
          {groups.map((g) => (
            <div key={g.label}>
              <div className="text-[0.58rem] tracking-[0.28em] uppercase text-blush/45 px-3 pt-4 pb-2">{g.label}</div>
              {g.items.map((it) => (
                <Link
                  key={it.key}
                  href={it.href}
                  className={`adm-nav-link ${active === it.key ? "on" : ""}`}
                  onClick={() => setSideOpen(false)}
                >
                  {it.label}
                  {it.badge > 0 && (
                    <span className="ml-auto bg-gold-3 text-white text-[0.6rem] px-1.5 py-[1px] rounded-lg">{it.badge}</span>
                  )}
                </Link>
              ))}
            </div>
          ))}
          <div className="pt-4">
            <Link href="/" className="adm-nav-link" target="_blank">View Storefront ↗</Link>
          </div>
        </nav>
        <div className="px-5 py-4 border-t border-blush/[0.08] text-[0.7rem] text-blush/45">
          <b className="text-blush/75">{admin.name}</b><br />
          {admin.role}
          <button onClick={logout} className="adm-btn adm-btn-ghost adm-btn-sm mt-2.5">Sign out</button>
        </div>
      </aside>

      <div className="min-w-0 flex flex-col">
        <div className="sticky top-0 z-20 flex items-center gap-4 px-6 py-3.5 bg-[#2A1C19]/90 backdrop-blur border-b border-blush/[0.08]">
          <button className="md:hidden text-blush" aria-label="Toggle menu" onClick={() => setSideOpen(!sideOpen)}>☰</button>
          <div>
            <span className="block text-[0.64rem] tracking-[0.24em] uppercase text-blush/45">{crumb}</span>
            <span className="font-serif text-xl text-blush">{title}</span>
          </div>
          <div className="flex-1" />
          {pendingCount > 0 && (
            <Link href="/admin/orders?status=pending-verification" className="adm-btn adm-btn-sm">
              {pendingCount} payment{pendingCount > 1 ? "s" : ""} to verify
            </Link>
          )}
        </div>
        <div className="p-6 flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
