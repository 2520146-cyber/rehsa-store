import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";

/* Shared admin API guard: session + role capability check. */
const CAPS: Record<string, string[]> = {
  owner: ["*"],
  manager: ["dashboard", "orders", "products", "customers", "content", "checkout", "discounts", "shipping", "media", "reports"],
  staff: ["dashboard", "orders", "products", "media"],
};

export async function requireAdmin(capability?: string) {
  const admin = await getAdmin();
  if (!admin) return { error: NextResponse.json({ error: "unauthorized" }, { status: 401 }) } as const;
  if (capability) {
    const allowed = CAPS[admin.role] ?? [];
    if (!allowed.includes("*") && !allowed.includes(capability)) {
      return { error: NextResponse.json({ error: "forbidden" }, { status: 403 }) } as const;
    }
  }
  return { admin } as const;
}

export function adminName(admin: { username: string }) {
  return `admin:${admin.username}`;
}
