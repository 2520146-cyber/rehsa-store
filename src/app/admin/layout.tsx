import type { Metadata } from "next";
import "../globals-admin.css";

export const metadata: Metadata = {
  title: { default: "Atelier Console — REHSA", template: "%s — Atelier Console" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="admin-root">{children}</div>;
}
